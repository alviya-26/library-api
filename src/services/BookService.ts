import { ILike } from 'typeorm';
import { AppDataSource } from '../data-source.ts';
import { Book } from '../entities/Book.ts';
import { Logger } from '../utils/Logger.ts';
import { ensureDatabaseConnection } from '../utils/dbConnection.ts';

export class BookService {
  private async resolveBookRepository() {
    await ensureDatabaseConnection();
    return AppDataSource.getRepository(Book);
  }

  // GET: ALL
  public async getAllBooks(page: number, limit: number): Promise<{ // clean the fn
    books: Book[];
    pagination: {
      totalItems: number;
      itemsPerPage: number;
      currentPage: number;
      totalPages: number;
      hasNextPage: boolean;
      hasPreviousPage: boolean;
    };
  }> {
    Logger.debug(`BookService: Fetching all books`);
    const bookRepository = await this.resolveBookRepository();

    const skip = (page - 1) * limit;

    // Now you can call TypeORM methods normally
    const [books, total] = await bookRepository.findAndCount({
      order: {
        book_title: "ASC" 
      },
      skip: skip,
      take: limit
    });

    const totalPages = Math.ceil(total / limit);

    return {
      books,
      pagination: {
        totalItems: total,
        itemsPerPage: limit,
        currentPage: page,
        totalPages: totalPages,
        hasNextPage: page < totalPages,
        hasPreviousPage: page > 1
      }
    };
  }

  // GET: ID
  public async findBookById(book_id: number): Promise<Book | null> {
    Logger.debug(`BookService: Fetching book by id`, { book_id });
    const bookRepository = await this.resolveBookRepository();
    return await bookRepository.findOneBy({ book_id });
  }

  // GET: Title
  public async findBooksByTitle(book_title: string): Promise<Book[]> {
    Logger.debug(`BookService: Fetching books by title`, { book_title });
    const bookRepository = await this.resolveBookRepository();
    return await bookRepository.find({ where: { book_title: ILike(`%${book_title}%`) }, order: { book_title: "ASC" } });
  }

  // POST: 
  public async createBook(book_title: string, author: string, publishedYear: number = 0): Promise<Book> {
    Logger.debug(`BookService: Creating a book`, { book_title, author, publishedYear });
    const bookRepository = await this.resolveBookRepository();
    const newBook = bookRepository.create({ book_title, author, publishedYear });
    return await bookRepository.save(newBook);
  }

  // POST: Create multiple books
  public async bulkInsert(booksData: any[]): Promise<Book[]> {
    Logger.debug(`BookService: Processing bulk insert for ${booksData.length} records`);
    const bookRepository = await this.resolveBookRepository();

    // .create prepares the array of objects into an array of TypeORM Book Entities
    const entities = bookRepository.create(booksData);
    // .save automatically executes a bulk SQL insert
    return await bookRepository.save(entities);
  }

  // PUT
  public async updateBook(book: Book, updates: { book_title?: string; author?: string; publishedYear?: number }): Promise<Book | null> {
    Logger.debug(`BookService: Updating book`, { book_id: book.book_id, updates });
    const bookRepository = await this.resolveBookRepository();
    Object.assign(book, updates);
    return await bookRepository.save(book);
  }

  // DELETE
  public async deleteBook(book: Book): Promise<Book | null> {
    Logger.debug(`BookService: Deleting book`, { book_id: book.book_id });
    const bookRepository = await this.resolveBookRepository();
    await bookRepository.remove(book);
    return book;
  }
}
