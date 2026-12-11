import { InvalidCredentialsError } from '../../src/errors/authErrors';
import { CreateUserData, UserRecord, UserRepository } from '../../src/repositories/userRepository';
import { AuthService } from '../../src/services/authService';
import { PasswordService } from '../../src/services/passwordService';
import { TokenService } from '../../src/services/tokenService';

class InMemoryUserRepository implements UserRepository {
  public readonly users: UserRecord[] = [];
  private nextId = 1;

  async findByEmail(email: string): Promise<UserRecord | null> {
    return this.users.find((user) => user.email === email) ?? null;
  }

  async create(data: CreateUserData): Promise<UserRecord> {
    const user: UserRecord = {
      id: this.nextId++,
      name: data.name,
      email: data.email,
      passwordHash: data.passwordHash,
      role: 'USER',
      createdAt: new Date('2026-01-01T00:00:00.000Z'),
    };
    this.users.push(user);
    return user;
  }
}

describe('AuthService.login', () => {
  const jwtSecret = 'unit-test-jwt-secret-at-least-32-characters';

  it('returns a token and user without passwordHash for valid credentials', async () => {
    const userRepository = new InMemoryUserRepository();
    const passwordService = new PasswordService();
    const tokenService = new TokenService(jwtSecret, '1h');
    const authService = new AuthService(userRepository, passwordService, tokenService);

    await authService.register({
      name: 'Alice Example',
      email: 'alice@example.com',
      password: 'Password123',
    });

    const result = await authService.login({
      email: 'alice@example.com',
      password: 'Password123',
    });

    expect(typeof result.token).toBe('string');
    expect(result.user).toEqual({
      id: 1,
      name: 'Alice Example',
      email: 'alice@example.com',
      role: 'USER',
    });
    expect(result.user).not.toHaveProperty('passwordHash');
  });

  it('throws the same InvalidCredentialsError message for unknown email and wrong password', async () => {
    const userRepository = new InMemoryUserRepository();
    const passwordService = new PasswordService();
    const tokenService = new TokenService(jwtSecret, '1h');
    const authService = new AuthService(userRepository, passwordService, tokenService);

    await authService.register({
      name: 'Alice Example',
      email: 'alice@example.com',
      password: 'Password123',
    });

    let unknownEmailError: Error | undefined;
    try {
      await authService.login({ email: 'nobody@example.com', password: 'Password123' });
    } catch (error) {
      unknownEmailError = error as Error;
    }

    let wrongPasswordError: Error | undefined;
    try {
      await authService.login({ email: 'alice@example.com', password: 'WrongPassword' });
    } catch (error) {
      wrongPasswordError = error as Error;
    }

    expect(unknownEmailError).toBeInstanceOf(InvalidCredentialsError);
    expect(wrongPasswordError).toBeInstanceOf(InvalidCredentialsError);
    expect(unknownEmailError?.message).toBe(wrongPasswordError?.message);
  });

  it('normalizes email before looking up the user', async () => {
    const userRepository = new InMemoryUserRepository();
    const passwordService = new PasswordService();
    const tokenService = new TokenService(jwtSecret, '1h');
    const authService = new AuthService(userRepository, passwordService, tokenService);

    await authService.register({
      name: 'Alice Example',
      email: 'alice@example.com',
      password: 'Password123',
    });

    const result = await authService.login({
      email: '  ALICE@Example.COM  ',
      password: 'Password123',
    });

    expect(result.user.email).toBe('alice@example.com');
  });
});
