# Library Management API

A REST API for managing a library's books, users, and loans, built with **Node.js**, **TypeScript**, **Express 5**, and **TypeORM** (PostgreSQL). It includes JWT-based authentication, role-based authorization, Swagger/OpenAPI docs, and CSV bulk import for books.

## Tech Stack

| Layer | Technology |
|---|---|
| Runtime | Node.js (ESM), [`tsx`](https://github.com/privatenumber/tsx) for TS execution |
| Web framework | Express 5 |
| Database | PostgreSQL via TypeORM |
| Auth | JSON Web Tokens (`jsonwebtoken`) + `bcryptjs` password hashing |
| API docs | `swagger-ui-express` (served at `/docs`) |
| Logging | Custom `Logger` utility (console-based, structured metadata) |
| Testing | Jest + Supertest |

## Project Structure

```
src/
├── controllers/        # Request handling, validation, HTTP responses
│   ├── AuthController.ts
│   ├── BookController.ts
│   ├── LoanController.ts
│   ├── RoleController.ts
│   └── UserController.ts
├── services/            # Business logic + TypeORM repository access
│   ├── AuthService.ts
│   ├── BookService.ts
│   ├── LoanService.ts
│   ├── RoleService.ts
│   └── UserService.ts
├── entities/            # TypeORM entity/table definitions
│   ├── Book.ts
│   ├── User.ts
│   ├── Role.ts
│   └── Loan.ts
├── routes/              # Express routers mapping URLs to controllers
│   ├── authRouter.ts
│   ├── bookRouter.ts
│   ├── loanRoutes.ts
│   ├── roleRoutes.ts
│   └── userRouter.ts
├── middlewares/
│   ├── authMiddleware.ts     # JWT verification (authenticateToken)
│   ├── authorizeRoles.ts     # Role-based access control
│   └── errorHandler.ts       # Global error handler
├── interfaces/
│   └── auth.interface.ts     # Auth request/response types
├── migrations/          # TypeORM migrations
├── utils/
│   ├── Logger.ts             # Structured console logger
│   └── dbConnection.ts       # DB connection readiness helper
├── books.csv            # Sample data for bulk book import
├── data-source.ts       # TypeORM DataSource configuration
├── swagger.ts            # OpenAPI spec served at /docs
├── app.ts                # Express app setup (middleware + routes)
└── server.ts              # Entry point — connects DB, runs migrations, starts server
tests/                   # Jest + Supertest integration tests
```

## Data Model

- **Book** — `book_id`, `book_title`, `author`, `publishedYear` (nullable)
- **Role** — `role_id`, `role_name` (unique), `description`; has many `User`
- **User** — `user_id`, `user_email` (unique), `password` (hashed), belongs to one `Role` (eager-loaded; `role_id` set to `NULL` if the role is deleted)
- **Loan** — `loan_id`, references `Book` and `User`, `issue_date`, `due_date`, `returned_date` (nullable), `status` (`Issued` | `Returned` | `Overdue`, defaults to `Issued`)

Relationships:
- `Role` 1 — N `User`
- `Book` 1 — N `Loan`
- `User` 1 — N `Loan`

## How TypeORM Is Used

The project uses TypeORM's **data-mapper** pattern with a single `DataSource` (`src/data-source.ts`) shared across all services. Entities (`Book`, `User`, `Role`, `Loan`) are decorator-based classes that map directly to Postgres tables; each service calls `AppDataSource.getRepository(Entity)` to get a typed `Repository`, then uses `create()` to build an entity instance in memory and `save()` to insert or update it (TypeORM decides insert vs. update based on whether the primary key is set), or `find()`/`findOne()`/`remove()`/`delete()` for reads and deletes. Since `synchronize: false` is set, the schema is never auto-generated from entities — instead, changes are captured as **migrations**: running `npm run typeorm migration:generate ./src/migrations/<Name>` compares the current entity definitions against the live database and writes a timestamped migration file (see `src/migrations/1783679193622-AddAllTables.ts`) containing explicit `up()`/`down()` SQL to apply or roll back the change. These migration files are checked into the repo and are applied automatically on every server start (`AppDataSource.runMigrations()` in `server.ts`), or manually via `npm run typeorm migration:run`, ensuring the database schema stays version-controlled and reproducible across environments.

## Authentication & Authorization

- Passwords are hashed with **bcryptjs** before storage.
- On login, a **JWT** is issued (1 hour expiry) containing `id`, `email`, and `role.role_name`, signed with `JWT_SECRET`.
- New self-registered users default to `role_id: 2`.
- Protected routes use two middlewares:
  - `authenticateToken` — verifies the `Authorization: Bearer <token>` header and attaches the decoded payload to `req.user`.
  - `authorizeRoles(...roles)` — checks `req.user.role.role_name` against an allow-list, returning `403` if the user's role isn't permitted.

> ⚠️ `JWT_SECRET` falls back to a hardcoded default (`your_jwt_secret`) if the environment variable isn't set. Always set `JWT_SECRET` in production.

## Environment Variables

Create a `.env` file in the project root:

```env
DB_HOST=localhost
DB_PORT=port_number
DB_USER=your_username
DB_PASS=your_password
DB_NAME=your_db_name
JWT_SECRET=your_jwt_secret
```

## Getting Started

```bash
# Install dependencies
npm install

# Ensure PostgreSQL is running and DB_NAME database exists

# Start in dev mode (auto-restarts on change)
npm run dev

# Or run once
npm start
```

On startup, `server.ts`:
1. Initializes the TypeORM `DataSource`.
2. **Automatically runs pending migrations.**
3. Starts the Express server on port **3000**.

- API root: `http://localhost:3000/`
- Swagger UI: `http://localhost:3000/docs`

### Database Migrations

```bash
# Run all pending migrations manually
npm run typeorm migration:run

# Revert the last migration
npm run typeorm migration:revert

# Generate a new migration from entity changes
npm run typeorm migration:generate ./src/migrations/MigrationName
```

### Tests

```bash
npm test
```

Runs the Jest suite (`tests/*.spec.ts`) covering auth, books, bulk import, loans, and roles, using Supertest against the Express app.

## API Reference

Base URL: `http://localhost:3000`
Auth: send `Authorization: Bearer <token>` for protected routes (🔒 below).

### Auth

| Method | Endpoint | Access | Description |
|---|---|---|---|
| POST | `/auth/register` | Public | Register a new user (`email`, `password`). Defaults to `role_id: 2`. |
| POST | `/auth/login` | Public | Log in with `email`/`password`; returns `{ token }`. |

### Books

| Method | Endpoint | Access | Description |
|---|---|---|---|
| GET | `/books` | Public | List all books, ordered by `book_id`. |
| GET | `/books/:id` | Public | Get a single book by ID. |
| POST | `/books` | 🔒 Admin | Create a book (`title`, `author`, `publishedYear?`). |
| POST | `/books/bulk-import` | 🔒 Admin | Bulk import books from a server-side CSV file (`filePath` in body). CSV header must be `title,author,publishedYear`. |
| PUT | `/books/:id` | 🔒 Admin | Update a book (any of `title`, `author`, `publishedYear`). |
| DELETE | `/books/:id` | 🔒 Admin | Delete a book. |

### Loans

| Method | Endpoint | Access | Description |
|---|---|---|---|
| POST | `/loans/issue` | 🔒 Admin | Issue a book to a user (`user_id`, `book_id`, `due_date`). |
| GET | `/loans/my-loans` | 🔒 User | Get loans belonging to the authenticated user. |
| GET | `/loans/:id` | 🔒 Admin | Get an issued loan by ID (must have status `Issued`). |
| POST | `/loans/return/:id` | 🔒 Admin | Mark a loan as returned (sets `returned_date`, status `Returned`). |

### Roles

| Method | Endpoint | Access | Description |
|---|---|---|---|
| POST | `/roles` | 🔒 Admin | Create a role (`role_name`, `description?`). |

### Users

| Method | Endpoint | Access | Description |
|---|---|---|---|
| GET | `/users` | 🔒 Admin | List all users (passwords excluded). |
| GET | `/users/:email` | 🔒 Admin | Find a user by email. |
| DELETE | `/users/:id` | 🔒 Admin | Delete a user by ID. |

Full interactive documentation (request/response schemas) is available via Swagger UI at `/docs` once the server is running.

## Error Handling

All controllers funnel errors to a **global error handler** (`errorHandler.ts`), which maps them to HTTP status codes:

| Condition | Status |
|---|---|
| Error message contains `"not found"` | 404 |
| Error message contains `"already exists"` or `"Conflict"` | 409 |
| `QueryFailedError` (DB constraint violation) | 400 |
| Anything else | 500 |

## Bulk Book Import (CSV)

`POST /books/bulk-import` reads a CSV file **already present on the server** at the given `filePath`. The file must:
- Have a header row of exactly `title,author,publishedYear` (case-insensitive).
- Contain at least one data row.
- Have every row populated with a `title`, `author`, and a numeric `publishedYear`.

A sample file is provided at `src/books.csv`.

## Notes & Known Considerations

- `synchronize` is disabled in `data-source.ts` — schema changes must go through migrations.
- `User.role` is eager-loaded, so every user fetch also loads its role.
- The `Loan` entity's table name defaults to `loan` (singular), while `Book`/`Role`/`User` are explicitly named `books`/`roles`/`users`.
- `ensureDatabaseConnection` in `dbConnection.ts` contains a retry/sleep loop but does not verify an actual DB ping — it currently always resolves to "connected" after its delay loop.
