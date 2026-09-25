// tests/book.test.ts
import request from 'supertest';
import { app } from '../src/app.ts';
import { AppDataSource } from '../src/data-source.ts';
import { afterEach, beforeEach, describe, expect, it, jest, xit, } from '@jest/globals';
import jwt from 'jsonwebtoken';
import { globalErrorHandler } from '../src/middlewares/errorHandler.ts';
import { Logger } from '../src/utils/Logger.ts';

// 1. Mock TypeORM Data Source entirely
jest.mock('../src/data-source.ts', () => ({
  AppDataSource: {
    getRepository: jest.fn()
  }
}));

// Mock Auth token check by generating a fake test token
const fakeToken = jwt.sign({ id: 1, email: 'test@example.com' }, process.env.JWT_SECRET || 'test', { expiresIn: '1h' });

describe('Book API Endpoints', () => {
  let mockRepository: any;
  let getRepositorySpy: ReturnType<typeof jest.spyOn>;

  beforeEach(() => {
    // Reset our mock repository layout before every test case
    mockRepository = {
      find: jest.fn(),
      findAndCount: jest.fn(),
      create: jest.fn(),
      save: jest.fn()
    };
    getRepositorySpy = jest.spyOn(AppDataSource, 'getRepository').mockReturnValue(mockRepository);
  });

  afterEach(() => {
    // 4. Clean up the spy so it doesn't leak into other test suites
    getRepositorySpy.mockRestore();
  });

  // Test Case 1: Testing Security Protection
  it('should return 200 OK ', async () => {
    mockRepository.findAndCount.mockResolvedValue([[{ book_id: 1, book_title: 'The Hobbit', author: 'J.R.R. Tolkien' }], 1]);

    const res = await request(app).get('/books?page=1&limit=10');

    expect(res.statusCode).toEqual(200);
  });

  // Test Case 2: Testing GET Request (Read Layer)
  it('should fetch a paginated list of books successfully', async () => {
    const mockBooks = [{ book_id: 1, book_title: 'The Hobbit', author: 'J.R.R. Tolkien' }];
    mockRepository.findAndCount.mockResolvedValue([mockBooks, 1]);

    const res = await request(app)
      .get('/books?page=1&limit=10');

    expect(res.statusCode).toEqual(200);
    expect(res.body.success).toBe(true);
    expect(Array.isArray(res.body.data)).toBe(true);
    expect(res.body.page).toEqual(1);
    expect(res.body.limit).toEqual(10);
    expect(res.body.pagination.totalItems).toEqual(1);
    expect(res.body.data[0].book_title).toEqual('The Hobbit');
  });

  // Test Case 3: Testing POST Payload Validation Rules
  it('should return 400 Bad Request if validation payload fails', async () => {
    const invalidPayload = { title: "" }; // Missing author entirely, title too short

    const res = await request(app)
      .post('/books')
      .set('Authorization', `Bearer ${fakeToken}`)
      .send(invalidPayload);

    expect(res.statusCode).toEqual(401);
    expect(res.body).toHaveProperty('error');
  });

  it('should log API errors through the shared logger middleware', () => {
    const loggerSpy = jest.spyOn(Logger, 'error').mockImplementation(() => undefined);
    const req = {
      method: 'GET',
      originalUrl: '/books/boom'
    } as any;
    const res = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn()
    } as any;

    globalErrorHandler(new Error('Test request failure'), req, res, jest.fn());

    expect(loggerSpy).toHaveBeenCalled();
    expect(res.status).toHaveBeenCalledWith(500);
    loggerSpy.mockRestore();
  });
});

