function extractDatabaseName(connectionUrl: string, label: string): string {
  let parsed: URL;
  try {
    parsed = new URL(connectionUrl);
  } catch {
    throw new Error(`Invalid ${label} connection URL`);
  }

  const dbName = parsed.pathname.replace(/^\//, '');
  if (!dbName) {
    throw new Error(`Missing database name in ${label} connection URL`);
  }

  return dbName;
}

export function assertSeparateTestDatabase(devUrl: string, testUrl: string): void {
  const devDb = extractDatabaseName(devUrl, 'DATABASE_URL');
  const testDb = extractDatabaseName(testUrl, 'TEST_DATABASE_URL');

  if (devDb === testDb) {
    throw new Error(
      `TEST_DATABASE_URL must point to a different database than DATABASE_URL (both use "${devDb}")`
    );
  }
}
