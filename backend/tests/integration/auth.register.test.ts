import bcrypt from 'bcryptjs';
import request from 'supertest';
import { createApp } from '../../src/app';
import { prisma } from '../../src/config/prisma';
import { resetDatabase } from '../helpers/resetDatabase';

describe('POST /api/auth/register', () => {
  const app = createApp();

  beforeEach(async () => {
    await resetDatabase();
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  it('returns 201 and a user with id, name, email, and role for valid input', async () => {
    const response = await request(app).post('/api/auth/register').send({
      name: 'Alice Example',
      email: 'alice@example.com',
      password: 'Password123',
    });

    expect(response.status).toBe(201);
    expect(response.body).toEqual({
      id: expect.any(Number),
      name: 'Alice Example',
      email: 'alice@example.com',
      role: 'USER',
    });
  });

  it('never includes password or passwordHash in the registration response', async () => {
    const response = await request(app).post('/api/auth/register').send({
      name: 'Alice Example',
      email: 'alice@example.com',
      password: 'Password123',
    });

    expect(response.status).toBe(201);
    expect(response.body).not.toHaveProperty('password');
    expect(response.body).not.toHaveProperty('passwordHash');
  });

  it('assigns role USER even when the request body specifies role ADMIN', async () => {
    const response = await request(app).post('/api/auth/register').send({
      name: 'Alice Example',
      email: 'alice@example.com',
      password: 'Password123',
      role: 'ADMIN',
    });

    expect(response.status).toBe(201);
    expect(response.body.role).toBe('USER');
  });

  it('stores the password as a bcrypt hash rather than plain text', async () => {
    const plainPassword = 'Password123';

    const response = await request(app).post('/api/auth/register').send({
      name: 'Alice Example',
      email: 'alice@example.com',
      password: plainPassword,
    });

    expect(response.status).toBe(201);

    const savedUser = await prisma.user.findUnique({
      where: { email: 'alice@example.com' },
    });

    expect(savedUser).not.toBeNull();
    expect(savedUser?.passwordHash).not.toBe(plainPassword);
    await expect(bcrypt.compare(plainPassword, savedUser!.passwordHash)).resolves.toBe(true);
  });

  it('trims and lowercases the email before storing it', async () => {
    const response = await request(app).post('/api/auth/register').send({
      name: 'Alice Example',
      email: '  Alice.User@Example.COM  ',
      password: 'Password123',
    });

    expect(response.status).toBe(201);
    expect(response.body.email).toBe('alice.user@example.com');

    const savedUser = await prisma.user.findUnique({
      where: { email: 'alice.user@example.com' },
    });
    expect(savedUser).not.toBeNull();
  });

  it('returns 409 with code EMAIL_ALREADY_REGISTERED for a duplicate email', async () => {
    await request(app).post('/api/auth/register').send({
      name: 'Alice Example',
      email: 'alice@example.com',
      password: 'Password123',
    });

    const duplicateResponse = await request(app).post('/api/auth/register').send({
      name: 'Alice Two',
      email: 'alice@example.com',
      password: 'Password456',
    });

    expect(duplicateResponse.status).toBe(409);
    expect(duplicateResponse.body).toEqual({
      error: {
        code: 'EMAIL_ALREADY_REGISTERED',
        message: expect.any(String),
      },
    });
  });

  it('treats duplicate emails as case-insensitive', async () => {
    await request(app).post('/api/auth/register').send({
      name: 'Alice Example',
      email: 'alice@example.com',
      password: 'Password123',
    });

    const duplicateResponse = await request(app).post('/api/auth/register').send({
      name: 'Alice Upper',
      email: 'ALICE@EXAMPLE.COM',
      password: 'Password456',
    });

    expect(duplicateResponse.status).toBe(409);
    expect(duplicateResponse.body.error.code).toBe('EMAIL_ALREADY_REGISTERED');
  });

  it('returns 400 with code VALIDATION_ERROR for an invalid email', async () => {
    const response = await request(app).post('/api/auth/register').send({
      name: 'Alice Example',
      email: 'not-an-email',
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

  it('returns 400 with code VALIDATION_ERROR when password is shorter than 8 characters', async () => {
    const response = await request(app).post('/api/auth/register').send({
      name: 'Alice Example',
      email: 'alice@example.com',
      password: 'short',
    });

    expect(response.status).toBe(400);
    expect(response.body).toEqual({
      error: {
        code: 'VALIDATION_ERROR',
        message: expect.any(String),
      },
    });
  });

  it('returns 400 with code VALIDATION_ERROR when name is missing', async () => {
    const response = await request(app).post('/api/auth/register').send({
      email: 'alice@example.com',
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

  it('returns 400 with code VALIDATION_ERROR for an empty request body', async () => {
    const response = await request(app).post('/api/auth/register').send({});

    expect(response.status).toBe(400);
    expect(response.body).toEqual({
      error: {
        code: 'VALIDATION_ERROR',
        message: expect.any(String),
      },
    });
  });

  it('creates no user row when registration is rejected', async () => {
    await request(app).post('/api/auth/register').send({
      name: 'Alice Example',
      email: 'invalid-email',
      password: 'short',
    });

    const userCount = await prisma.user.count();
    expect(userCount).toBe(0);
  });
});
