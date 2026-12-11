import { assertSeparateTestDatabase } from '../../src/config/databaseGuard';

describe('assertSeparateTestDatabase', () => {
  it('throws a clear error when both URLs point to the same database name', () => {
    const devUrl = 'postgresql://user:DevSecret123@localhost:5432/ticket_booking';
    const testUrl = 'postgresql://user:TestSecret456@localhost:5432/ticket_booking';

    expect(() => assertSeparateTestDatabase(devUrl, testUrl)).toThrow(/database/i);
  });

  it('does not throw when the database names differ', () => {
    const devUrl = 'postgresql://user:DevSecret123@localhost:5432/ticket_booking';
    const testUrl = 'postgresql://user:TestSecret456@localhost:5432/ticket_booking_test';

    expect(() => assertSeparateTestDatabase(devUrl, testUrl)).not.toThrow();
  });

  it('does not include passwords from either URL in the error message', () => {
    const devSecret = 'DevSecretPassword987';
    const testSecret = 'TestSecretPassword654';
    const devUrl = `postgresql://user:${devSecret}@localhost:5432/ticket_booking`;
    const testUrl = `postgresql://user:${testSecret}@localhost:5432/ticket_booking`;

    let caughtError: Error | undefined;
    try {
      assertSeparateTestDatabase(devUrl, testUrl);
    } catch (error) {
      caughtError = error as Error;
    }

    expect(caughtError).toBeInstanceOf(Error);
    expect(caughtError?.message).not.toContain(devSecret);
    expect(caughtError?.message).not.toContain(testSecret);
  });
});
