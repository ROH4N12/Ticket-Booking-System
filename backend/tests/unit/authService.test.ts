import { EmailAlreadyRegisteredError } from '../../src/errors/authErrors';
import { CreateUserData, UserRecord, UserRepository } from '../../src/repositories/userRepository';
import { AuthService } from '../../src/services/authService';
import { PasswordService } from '../../src/services/passwordService';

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

describe('AuthService.register', () => {
  it('passes a lowercase email and hashed password to the repository', async () => {
    const userRepository = new InMemoryUserRepository();
    const passwordService = new PasswordService();
    const authService = new AuthService(userRepository, passwordService);

    await authService.register({
      name: 'Alice Example',
      email: '  Alice@Example.COM  ',
      password: 'Password123',
    });

    expect(userRepository.users).toHaveLength(1);
    expect(userRepository.users[0].email).toBe('alice@example.com');
    expect(userRepository.users[0].passwordHash).not.toBe('Password123');
    await expect(
      passwordService.verify('Password123', userRepository.users[0].passwordHash)
    ).resolves.toBe(true);
  });

  it('throws EmailAlreadyRegisteredError when the email already exists', async () => {
    const userRepository = new InMemoryUserRepository();
    const passwordService = new PasswordService();
    const authService = new AuthService(userRepository, passwordService);

    await authService.register({
      name: 'Alice Example',
      email: 'alice@example.com',
      password: 'Password123',
    });

    await expect(
      authService.register({
        name: 'Alice Duplicate',
        email: 'ALICE@example.com',
        password: 'Password456',
      })
    ).rejects.toThrow(EmailAlreadyRegisteredError);
  });

  it('returns the created user without passwordHash', async () => {
    const userRepository = new InMemoryUserRepository();
    const passwordService = new PasswordService();
    const authService = new AuthService(userRepository, passwordService);

    const result = await authService.register({
      name: 'Alice Example',
      email: 'alice@example.com',
      password: 'Password123',
    });

    expect(result).toEqual({
      id: 1,
      name: 'Alice Example',
      email: 'alice@example.com',
      role: 'USER',
    });
    expect(result).not.toHaveProperty('passwordHash');
  });
});
