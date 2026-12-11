import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '@prisma/client';
import { assertSeparateTestDatabase } from './databaseGuard';
import { env } from './env';

assertSeparateTestDatabase(env.databaseUrl, env.testDatabaseUrl);

const connectionString =
  env.nodeEnv === 'test' ? env.testDatabaseUrl : env.databaseUrl;

const adapter = new PrismaPg({ connectionString });

export const prisma = new PrismaClient({ adapter });
