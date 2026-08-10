import request from 'supertest';
import { afterEach, beforeAll, beforeEach, describe, expect, it, jest } from '@jest/globals';

jest.mock('../src/data-source.ts', () => ({
  AppDataSource: { getRepository: jest.fn() }
}));

let app: any;
let currentRepoInner: any = {};

const repoProxy = new Proxy({}, {
  get(_, prop: string) {
    return (...args: any[]) => {
      const fn = currentRepoInner[prop];
      if (typeof fn === 'function') return fn.apply(currentRepoInner, args);
      return undefined;
    };
  }
});

beforeAll(async () => {
  const ds = await import('../src/data-source.ts');
  ds.AppDataSource.getRepository = jest.fn(() => repoProxy);
  const mod = await import('../src/app.ts');
  app = mod.app;
});

describe('Auth endpoints', () => {
  let mockRepository: any;

  beforeEach(() => {
    mockRepository = {
      findOneBy: jest.fn(),
      findOne: jest.fn(),
      create: jest.fn(),
      save: jest.fn()
    };
    currentRepoInner = mockRepository;
  });

  afterEach(() => {
    currentRepoInner = {};
    jest.clearAllMocks();
  });

  it('POST /auth/register should assign default role_id 2', async () => {
    mockRepository.findOneBy.mockResolvedValue(null);
    mockRepository.create.mockReturnValue({
      user_email: 'new@example.com',
      password: 'hashed-password',
      role: { role_id: 2 }
    });
    mockRepository.save.mockResolvedValue({ raw: [], generatedMaps: [] });

    const res = await request(app)
      .post('/auth/register')
      .send({ email: 'New@Example.com', password: 'secret123' });

    expect(res.status).toBe(201);
    expect(mockRepository.create).toHaveBeenCalledWith(
      expect.objectContaining({
        user_email: 'new@example.com',
        password: expect.any(String),
        role: expect.objectContaining({ role_id: 2 })
      })
    );
  });

  it('POST /auth/login should recover legacy plaintext passwords', async () => {
    mockRepository.findOne.mockResolvedValue({
      user_id: 1,
      user_email: 'legacy@example.com',
      password: 'secret123',
      role: { role_name: 'member' }
    });
    mockRepository.save.mockResolvedValue({});

    const res = await request(app)
      .post('/auth/login')
      .send({ email: 'Legacy@Example.com', password: 'secret123' });

    expect(res.status).toBe(200);
    expect(res.body.token).toEqual(expect.any(String));
    expect(mockRepository.save).toHaveBeenCalledWith(
      expect.objectContaining({
        user_email: 'legacy@example.com',
        password: expect.any(String)
      })
    );
  });
});
