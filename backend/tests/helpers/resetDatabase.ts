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

  await prisma.booking.deleteMany();
  await prisma.event.deleteMany();
  await prisma.user.deleteMany();
}
