import jwt from 'jsonwebtoken';
import request from 'supertest';
import { createApp } from '../../src/app';
import { env } from '../../src/config/env';
import { prisma } from '../../src/config/prisma';
import { resetDatabase } from '../helpers/resetDatabase';

describe('POST /api/auth/login', () => {
  const app = createApp();

  async function registerSampleUser() {
    const response = await request(app).post('/api/auth/register').send({
      name: 'Alice Example',
      email: 'alice@example.com',
      password: 'Password123',
    });
    return response.body as { id: number; name: string; email: string; role: string };
  }

  beforeEach(async () => {
    await resetDatabase();
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  it('returns 200 with a token string and user details for valid credentials', async () => {
    const registered = await registerSampleUser();

    const response = await request(app).post('/api/auth/login').send({
      email: 'alice@example.com',
      password: 'Password123',
    });

    expect(response.status).toBe(200);
    expect(typeof response.body.token).toBe('string');
    expect(response.body.token.length).toBeGreaterThan(0);
    expect(response.body.user).toEqual({
      id: registered.id,
      name: 'Alice Example',
      email: 'alice@example.com',
      role: 'USER',
    });
  });

  it('never includes password or passwordHash in the login response', async () => {
    await registerSampleUser();

    const response = await request(app).post('/api/auth/login').send({
      email: 'alice@example.com',
      password: 'Password123',
    });

    expect(response.status).toBe(200);
    expect(response.body).not.toHaveProperty('password');
    expect(response.body).not.toHaveProperty('passwordHash');
    expect(response.body.user).not.toHaveProperty('password');
    expect(response.body.user).not.toHaveProperty('passwordHash');
  });

  it('issues a JWT verifiable with JWT_SECRET containing sub as user id and role', async () => {
    const registered = await registerSampleUser();

    const response = await request(app).post('/api/auth/login').send({
      email: 'alice@example.com',
      password: 'Password123',
    });

    expect(response.status).toBe(200);
    const decoded = jwt.verify(response.body.token, env.jwtSecret) as jwt.JwtPayload;
    expect(decoded.sub).toBe(String(registered.id));
    expect(decoded.role).toBe('USER');
  });

  it('sets token expiration to 3600 seconds after issuance by default', async () => {
    await registerSampleUser();

    const response = await request(app).post('/api/auth/login').send({
      email: 'alice@example.com',
      password: 'Password123',
    });

    expect(response.status).toBe(200);
    const decoded = jwt.verify(response.body.token, env.jwtSecret) as jwt.JwtPayload;
    expect(typeof decoded.iat).toBe('number');
    expect(typeof decoded.exp).toBe('number');
    expect(decoded.exp! - decoded.iat!).toBe(3600);
  });

  it('logs in when email has different letter case and surrounding spaces', async () => {
    await registerSampleUser();

    const response = await request(app).post('/api/auth/login').send({
      email: '  ALICE@Example.COM  ',
      password: 'Password123',
    });

    expect(response.status).toBe(200);
    expect(response.body.user.email).toBe('alice@example.com');
  });

  it('returns 401 with code INVALID_CREDENTIALS for a wrong password', async () => {
    await registerSampleUser();

    const response = await request(app).post('/api/auth/login').send({
      email: 'alice@example.com',
      password: 'WrongPassword123',
    });

    expect(response.status).toBe(401);
    expect(response.body).toEqual({
      error: {
        code: 'INVALID_CREDENTIALS',
        message: expect.any(String),
      },
    });
  });

  it('returns 401 with code INVALID_CREDENTIALS for an unknown email', async () => {
    const response = await request(app).post('/api/auth/login').send({
      email: 'nobody@example.com',
      password: 'Password123',
    });

    expect(response.status).toBe(401);
    expect(response.body).toEqual({
      error: {
        code: 'INVALID_CREDENTIALS',
        message: expect.any(String),
      },
    });
  });

  it('returns an identical response body for a wrong password and an unknown email', async () => {
    await registerSampleUser();

    const wrongPasswordRes = await request(app).post('/api/auth/login').send({
      email: 'alice@example.com',
      password: 'WrongPassword123',
    });

    const unknownEmailRes = await request(app).post('/api/auth/login').send({
      email: 'nobody@example.com',
      password: 'Password123',
    });

    expect(wrongPasswordRes.status).toBe(401);
    expect(unknownEmailRes.status).toBe(401);
    expect(wrongPasswordRes.body).toEqual(unknownEmailRes.body);
  });

  it('returns 400 with code VALIDATION_ERROR when email is missing', async () => {
    const response = await request(app).post('/api/auth/login').send({
      password: 'Password123',
    });

    expect(response.status).toBe(400);
    expect(response.body).toEqual({
      error: {
        code: 'VALIDATION_ERROR',
        message: expect.any(String),
      },
    });
  });

  it('returns 400 with code VALIDATION_ERROR when password is missing', async () => {
    const response = await request(app).post('/api/auth/login').send({
      email: 'alice@example.com',
    });

    expect(response.status).toBe(400);
    expect(response.body).toEqual({
      error: {
        code: 'VALIDATION_ERROR',
        message: expect.any(String),
      },
    });
  });

  it('returns 400 with code VALIDATION_ERROR when email is not a string', async () => {
    const response = await request(app).post('/api/auth/login').send({
      email: 12345,
      password: 'Password123',
    });

    expect(response.status).toBe(400);
    expect(response.body).toEqual({
      error: {
        code: 'VALIDATION_ERROR',
        message: expect.any(String),
      },
    });
  });

  it('returns 400 with code VALIDATION_ERROR when password is not a string', async () => {
    const response = await request(app).post('/api/auth/login').send({
      email: 'alice@example.com',
      password: 12345678,
    });

    expect(response.status).toBe(400);
    expect(response.body).toEqual({
      error: {
        code: 'VALIDATION_ERROR',
        message: expect.any(String),
      },
    });
  });
});
