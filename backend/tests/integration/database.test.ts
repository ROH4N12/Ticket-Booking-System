import { env } from '../../src/config/env';
import { prisma } from '../../src/config/prisma';

describe('Database connectivity', () => {
  afterAll(async () => {
    await prisma.$disconnect();
  });

  it('executes a SELECT 1 raw query against the test database', async () => {
    const rows = await prisma.$queryRaw<Array<{ result: number }>>`SELECT 1 AS result`;

    expect(Number(rows[0]?.result)).toBe(1);
  });

  it('connects to the database named in TEST_DATABASE_URL rather than DATABASE_URL', async () => {
    const rows = await prisma.$queryRaw<Array<{ db: string }>>`SELECT current_database() AS db`;
    const expectedTestDb = new URL(env.testDatabaseUrl).pathname.slice(1);
    const devDb = new URL(env.databaseUrl).pathname.slice(1);

    expect(rows[0]?.db).toBe(expectedTestDb);
    expect(rows[0]?.db).not.toBe(devDb);
  });
});
