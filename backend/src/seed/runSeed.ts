import dotenv from 'dotenv';
import { prisma } from '../config/prisma';
import { PrismaUserRepository } from '../repositories/userRepository';
import { PasswordService } from '../services/passwordService';
import { seedAdmin } from './seedAdmin';

dotenv.config({ quiet: true });

async function main(): Promise<void> {
  const email = process.env.ADMIN_EMAIL?.trim();
  const password = process.env.ADMIN_PASSWORD;
  const name = process.env.ADMIN_NAME?.trim() || 'Administrator';

  if (!email) {
    throw new Error('Missing required environment variable: ADMIN_EMAIL');
  }
  if (!password) {
    throw new Error('Missing required environment variable: ADMIN_PASSWORD');
  }

  const userRepository = new PrismaUserRepository(prisma);
  const passwordService = new PasswordService();
  const result = await seedAdmin({ email, password, name }, userRepository, passwordService);

  console.log(result.created ? 'Admin created' : 'Admin already exists');
}

main()
  .catch((error: unknown) => {
    const message = error instanceof Error ? error.message : 'Admin seed failed';
    console.error(message);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
