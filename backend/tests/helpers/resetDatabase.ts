import { env } from '../../src/config/env';
import { prisma } from '../../src/config/prisma';

export async function resetDatabase(): Promise<void> {
  const rows = await prisma.$queryRaw<Array<{ db: string }>>`
    SELECT current_database() AS db
  `;
  const currentDb = rows[0]?.db;
  const expectedTestDb = new URL(env.testDatabaseUrl).pathname.replace(/^\//, '');

  if (currentDb !== expectedTestDb) {
    throw new Error(
      `Refusing to reset database "${currentDb ?? 'unknown'}": expected test database "${expectedTestDb}"`
    );
  }

  const tables = await prisma.$queryRaw<Array<{ tablename: string }>>`
    SELECT tablename
    FROM pg_tables
    WHERE schemaname = 'public' AND tablename <> '_prisma_migrations'
  `;

  if (tables.length === 0) {
    return;
  }

  const quotedTables = tables
    .map((table) => `"${table.tablename.replace(/"/g, '""')}"`)
    .join(', ');

  await prisma.$executeRawUnsafe(
    `TRUNCATE TABLE ${quotedTables} RESTART IDENTITY CASCADE`
  );
}
