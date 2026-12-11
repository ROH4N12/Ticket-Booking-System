import { execSync } from 'node:child_process';
import path from 'node:path';
import dotenv from 'dotenv';
import { assertSeparateTestDatabase } from '../../src/config/databaseGuard';

export default async function globalSetup(): Promise<void> {
  const backendRoot = path.resolve(__dirname, '../..');
  dotenv.config({ path: path.join(backendRoot, '.env'), quiet: true });

  const testDatabaseUrl = process.env.TEST_DATABASE_URL?.trim();
  if (!testDatabaseUrl) {
    throw new Error('Missing required environment variable: TEST_DATABASE_URL');
  }

  const databaseUrl = process.env.DATABASE_URL?.trim();
  if (databaseUrl) {
    assertSeparateTestDatabase(databaseUrl, testDatabaseUrl);
  }

  execSync('npx prisma migrate deploy', {
    cwd: backendRoot,
    env: {
      ...process.env,
      DATABASE_URL: testDatabaseUrl,
    },
    stdio: 'pipe',
  });
}
