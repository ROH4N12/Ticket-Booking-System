import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import request from 'supertest';
import { createApp } from '../../src/app';
import { env } from '../../src/config/env';
import { prisma } from '../../src/config/prisma';
import { createTestApp } from '../helpers/createTestApp';
import { resetDatabase } from '../helpers/resetDatabase';

describe('Auth middleware integration', () => {
  const authApp = createApp();
  const testApp = createTestApp();

  async function registerAndLoginUser(): Promise<string> {
    await request(authApp).post('/api/auth/register').send({
      name: 'Regular User',
      email: 'user@example.com',
      password: 'Password123',
    });

    const loginRes = await request(authApp).post('/api/auth/login').send({
      email: 'user@example.com',
      password: 'Password123',
    });

    return loginRes.body.token as string;
  }

  async function createAndLoginAdmin(): Promise<string> {
    const passwordHash = await bcrypt.hash('AdminPassword123', 10);
    await prisma.user.create({
      data: {
        name: 'Admin User',
        email: 'admin@example.com',
        passwordHash,
        role: 'ADMIN',
      },
    });

    const loginRes = await request(authApp).post('/api/auth/login').send({
      email: 'admin@example.com',
      password: 'AdminPassword123',
    });

    return loginRes.body.token as string;
  }

  beforeEach(async () => {
    await resetDatabase();
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  it('GET /protected returns 200 with a valid user token', async () => {
    const token = await registerAndLoginUser();

    const response = await request(testApp)
      .get('/protected')
      .set('Authorization', `Bearer ${token}`);

    expect(response.status).toBe(200);
  });

  it('GET /protected returns 401 with code UNAUTHENTICATED when no token is sent', async () => {
    const response = await request(testApp).get('/protected');

    expect(response.status).toBe(401);
    expect(response.body.error.code).toBe('UNAUTHENTICATED');
  });

  it('GET /protected returns 401 with code TOKEN_EXPIRED for an expired token', async () => {
    const expiredToken = jwt.sign({ sub: '1', role: 'USER' }, env.jwtSecret, {
      expiresIn: -10,
    });

    const response = await request(testApp)
      .get('/protected')
      .set('Authorization', `Bearer ${expiredToken}`);

    expect(response.status).toBe(401);
    expect(response.body.error.code).toBe('TOKEN_EXPIRED');
  });

  it('GET /protected returns 401 with code INVALID_TOKEN for a tampered token', async () => {
    const token = await registerAndLoginUser();
    const parts = token.split('.');
    const tamperedToken = `${parts[0]}.${parts[1]}.tamperedsignature`;

    const response = await request(testApp)
      .get('/protected')
      .set('Authorization', `Bearer ${tamperedToken}`);

    expect(response.status).toBe(401);
    expect(response.body.error.code).toBe('INVALID_TOKEN');
  });

  it('GET /admin-only returns 200 for an admin token', async () => {
    const adminToken = await createAndLoginAdmin();

    const response = await request(testApp)
      .get('/admin-only')
      .set('Authorization', `Bearer ${adminToken}`);

    expect(response.status).toBe(200);
  });

  it('GET /admin-only returns 403 with code FORBIDDEN for a user token', async () => {
    const userToken = await registerAndLoginUser();

    const response = await request(testApp)
      .get('/admin-only')
      .set('Authorization', `Bearer ${userToken}`);

    expect(response.status).toBe(403);
    expect(response.body.error.code).toBe('FORBIDDEN');
  });

  it('GET /admin-only returns 401 with code UNAUTHENTICATED when no token is sent', async () => {
    const response = await request(testApp).get('/admin-only');

    expect(response.status).toBe(401);
    expect(response.body.error.code).toBe('UNAUTHENTICATED');
  });

  it('returns { error: { code, message } } without the token on 401 and 403 responses', async () => {
    const userToken = await registerAndLoginUser();
    const tamperedToken = `${userToken.split('.')[0]}.${userToken.split('.')[1]}.tampered`;

    const unauthorizedRes = await request(testApp)
      .get('/protected')
      .set('Authorization', `Bearer ${tamperedToken}`);
    const forbiddenRes = await request(testApp)
      .get('/admin-only')
      .set('Authorization', `Bearer ${userToken}`);

    expect(unauthorizedRes.status).toBe(401);
    expect(unauthorizedRes.body).toEqual({
      error: {
        code: expect.any(String),
        message: expect.any(String),
      },
    });
    expect(JSON.stringify(unauthorizedRes.body)).not.toContain(tamperedToken);

    expect(forbiddenRes.status).toBe(403);
    expect(forbiddenRes.body).toEqual({
      error: {
        code: expect.any(String),
        message: expect.any(String),
      },
    });
    expect(JSON.stringify(forbiddenRes.body)).not.toContain(userToken);
  });
});
