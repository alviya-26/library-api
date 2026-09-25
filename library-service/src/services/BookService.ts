import { ILike } from 'typeorm';
import { AppDataSource } from '../data-source.ts';
import { Book } from '../entities/Book.ts';
import { redis } from "../config/redis.js";
import { Logger } from '../utils/Logger.ts';
import { ensureDatabaseConnection } from '../utils/dbConnection.ts';

export interface PaginatedBooks {
  books: Book[];
  pagination: {
    totalItems: number;
    itemsPerPage: number;
    currentPage: number;
    totalPages: number;
    hasNextPage: boolean;
    hasPreviousPage: boolean;
  };
}

export class BookService {
  private async resolveBookRepository() {
    await ensureDatabaseConnection();
    return AppDataSource.getRepository(Book);
  }

  private CACHE_TTL = 300; // Cache time-to-live: 5 minutes (300 seconds)

  // Helper method to clear ALL cached list responses
  private async clearListCache(): Promise<void> {
    try {
      // Find all keys matching the list pattern
      const keys = await redis.keys("books:list:*");
      if (keys.length > 0) {
        await redis.del(...keys); // indefinite multiple value is represented in "..."
        Logger.info(`[CACHE CLEAR] Purged ${keys.length} paginated list key(s) from Redis`);
      }
    } catch (error) {
      Logger.error("[CACHE ERROR] Failed to clear list cache from Redis:", error);
    }
  }

  // GET: ALL
  public async getAllBooks(page: number, limit: number): Promise<PaginatedBooks> { // clean the fn
    Logger.debug(`BookService: Fetching all books`);

    const cacheKey = `books:list:page:${page}:limit:${limit}`;

    // 1. Check Redis Cache
    const cachedResult = await redis.get(cacheKey);
    if (cachedResult) {
      Logger.info(`[CACHE HIT] Paginated list retrieved for Page ${page}`);
      return JSON.parse(cachedResult);
    }

    // 2. Cache Miss: Query PostgreSQL with offset/limit
    Logger.info(`[CACHE MISS] Fetching Page ${page} from PostgreSQL`);
    const bookRepository = await this.resolveBookRepository();

    // Now you can call TypeORM methods normally
    const [books, total] = await bookRepository.findAndCount({
      order: {
        book_title: "ASC" 
      },
      skip: (page - 1) * limit,
      take: limit
    });
    Logger.info(`BookService: Retrieved books from database`, { page, limit, count: books.length, total });

    const totalPages = Math.ceil(total / limit);

   const result: PaginatedBooks = {
      books,
      pagination: {
        totalItems: total,
        itemsPerPage: limit,
        currentPage: page,
        totalPages: totalPages,
        hasNextPage: page < totalPages,
        hasPreviousPage: page > 1,
      },
    };

    //Save response to Redis
    try {
      await redis.setex(cacheKey, this.CACHE_TTL, JSON.stringify(result));
    } catch (err) {
      Logger.error("[CACHE ERROR] Failed to save list cache to Redis:", err);
    }

    return result;
  }

  // GET: ID
  public async findBookById(book_id: number): Promise<Book | null> {
    Logger.debug(`BookService: Fetching book by id`, { book_id });

    const cacheKey = `book:${book_id}`;
    
    const bookRepository = await this.resolveBookRepository();
    // 1. Check Redis Cache
    const cachedBook = await redis.get(cacheKey);
    if (cachedBook) {
      Logger.debug(`[CACHE HIT] Book ID ${book_id} retrieved from Redis`);
      return JSON.parse(cachedBook);
    }

    // 2. Cache Miss: Query Database
    Logger.debug(`[CACHE MISS] Fetching Book ID ${book_id} from PostgreSQL`);
    const book = await bookRepository.findOneBy({ book_id });
    Logger.debug(`BookService: Book lookup completed`, { book_id, found: Boolean(book) });

    // 3. Store in Redis with TTL if found
    if (book) {
      try {
        await redis.setex(cacheKey, this.CACHE_TTL, JSON.stringify(book));
      } catch (error) {
        Logger.error(`BookService: Failed to cache book`, { book_id, error });
      }
    }

    return book;
  }

  // GET: Title
  public async findBooksByTitle(book_title: string): Promise<Book[]> {
    Logger.debug(`BookService: Fetching books by title`, { book_title });
    const bookRepository = await this.resolveBookRepository();
    const books = await bookRepository.find({ where: { book_title: ILike(`%${book_title}%`) }, order: { book_title: "ASC" } });
    Logger.info(`BookService: Retrieved books by title`, { book_title, count: books.length });
    return books;
  }

  // POST: 
  public async createBook(book_title: string, author: string, publishedYear: number = 0): Promise<Book> {
    Logger.debug(`BookService: Creating a book`, { book_title, author, publishedYear });
    const bookRepository = await this.resolveBookRepository();
    const newBook = bookRepository.create({ book_title, author, publishedYear });
    const savedBook = await bookRepository.save(newBook);
    Logger.info(`BookService: Book persisted`, { book_id: savedBook.book_id });
    return savedBook;
  }

  // POST: Create multiple books
  public async bulkInsert(booksData: any[]): Promise<Book[]> {
    Logger.debug(`BookService: Processing bulk insert for ${booksData.length} records`);
    const bookRepository = await this.resolveBookRepository();

    // .create prepares the array of objects into an array of TypeORM Book Entities
    const entities = bookRepository.create(booksData);
    // .save automatically executes a bulk SQL insert
    const savedBooks = await bookRepository.save(entities);
    Logger.info(`BookService: Bulk books persisted`, { count: savedBooks.length });
    return savedBooks;
  }

  // PUT
  public async updateBook(book: Book, updates: { book_title?: string; author?: string; publishedYear?: number }): Promise<Book | null> {
    Logger.debug(`BookService: Updating book`, { book_id: book.book_id, updates });
    const bookRepository = await this.resolveBookRepository();
    Object.assign(book, updates);
    const updatedBook = await bookRepository.save(book);

    if (updatedBook) {
      const individualCacheKey = `book:${updatedBook.book_id}`;

      // Option A: Delete the stale single-item cache key (Recommended: next GET re-fetches fresh data)
      await redis.del(individualCacheKey);
      Logger.info(`[CACHE INVALIDATED] Removed key ${individualCacheKey} from Redis`);

      // Option B (Alternative): Overwrite with fresh updated data immediately
      // await redis.setex(individualCacheKey, 300, JSON.stringify(updatedBook));

      // Clear all paginated list caches (e.g., books:list:page:1:limit:10)
      await this.clearListCache();
      Logger.info(`BookService: Book updated`, { book_id: updatedBook.book_id });
    }

    return updatedBook;
  }

  // DELETE
  public async deleteBook(book: Book): Promise<Book | null> {
    return await AppDataSource.transaction(async (manager) => {
      Logger.debug(`BookService: Deleting book`, { book_id: book.book_id });

      await manager.remove(book);

      // 2. Cache Eviction Phase
      try {
        const individualCacheKey = `book:${book.book_id}`;

        // Evict individual book cache
        await redis.del(individualCacheKey);
        Logger.info(`[CACHE EVICTED] Deleted key ${individualCacheKey} from Redis`);

        // Purge all paginated list caches (e.g., books:list:page:1:limit:10)
        await this.clearListCache();
      } catch (error) {
        // Log cache failure, but don't crash since DB deletion succeeded
        Logger.error(`[CACHE EVICTION ERROR] Failed to evict cache for book ID ${book.book_id}:`, error);
      }

      return book;
    });
  }
}
