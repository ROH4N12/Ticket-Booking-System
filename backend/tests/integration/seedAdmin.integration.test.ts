import request from 'supertest';
import { createApp } from '../../src/app';
import { prisma } from '../../src/config/prisma';
import { PrismaUserRepository } from '../../src/repositories/userRepository';
import { seedAdmin } from '../../src/seed/seedAdmin';
import { PasswordService } from '../../src/services/passwordService';
import { resetDatabase } from '../helpers/resetDatabase';

describe('seedAdmin integration', () => {
  const app = createApp();

  beforeEach(async () => {
    await resetDatabase();
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  it('allows the seeded admin to log in through POST /api/auth/login with role ADMIN', async () => {
    const userRepository = new PrismaUserRepository(prisma);
    const passwordService = new PasswordService();

    const seedResult = await seedAdmin(
      {
        name: 'System Admin',
        email: 'admin@example.com',
        password: 'AdminPassword123',
      },
      userRepository,
      passwordService
    );

    expect(seedResult).toEqual({ created: true });

    const loginRes = await request(app).post('/api/auth/login').send({
      email: 'admin@example.com',
      password: 'AdminPassword123',
    });

    expect(loginRes.status).toBe(200);
    expect(typeof loginRes.body.token).toBe('string');
    expect(loginRes.body.user).toEqual({
      id: expect.any(Number),
      name: 'System Admin',
      email: 'admin@example.com',
      role: 'ADMIN',
    });
  });
});
