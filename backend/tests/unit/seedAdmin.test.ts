import { CreateUserData, UserRecord, UserRepository } from '../../src/repositories/userRepository';
import { seedAdmin } from '../../src/seed/seedAdmin';
import { PasswordService } from '../../src/services/passwordService';

class InMemoryUserRepository implements UserRepository {
  public readonly users: UserRecord[] = [];
  private nextId = 1;

  async findByEmail(email: string): Promise<UserRecord | null> {
    return this.users.find((user) => user.email === email) ?? null;
  }

  async create(data: CreateUserData): Promise<UserRecord> {
    const role = (data as CreateUserData & { role?: 'USER' | 'ADMIN' }).role ?? 'USER';
    const user: UserRecord = {
      id: this.nextId++,
      name: data.name,
      email: data.email,
      passwordHash: data.passwordHash,
      role,
      createdAt: new Date('2026-01-01T00:00:00.000Z'),
    };
    this.users.push(user);
    return user;
  }
}

describe('seedAdmin', () => {
  const passwordService = new PasswordService();

  it('creates a user with the role ADMIN and the lowercase email', async () => {
    const userRepository = new InMemoryUserRepository();

    const result = await seedAdmin(
      {
        name: 'System Admin',
        email: '  Admin@Example.COM  ',
        password: 'AdminPassword123',
      },
      userRepository,
      passwordService
    );

    expect(result).toEqual({ created: true });
    expect(userRepository.users).toHaveLength(1);
    expect(userRepository.users[0].email).toBe('admin@example.com');
    expect(userRepository.users[0].role).toBe('ADMIN');
  });

  it('stores a bcrypt hash and never the plain password', async () => {
    const userRepository = new InMemoryUserRepository();
    const plainPassword = 'AdminPassword123';

    await seedAdmin(
      {
        name: 'System Admin',
        email: 'admin@example.com',
        password: plainPassword,
      },
      userRepository,
      passwordService
    );

    expect(userRepository.users[0].passwordHash).not.toBe(plainPassword);
    await expect(
      passwordService.verify(plainPassword, userRepository.users[0].passwordHash)
    ).resolves.toBe(true);
  });

  it('leaves exactly one admin and returns created false when run twice', async () => {
    const userRepository = new InMemoryUserRepository();
    const input = {
      name: 'System Admin',
      email: 'admin@example.com',
      password: 'AdminPassword123',
    };

    const first = await seedAdmin(input, userRepository, passwordService);
    const second = await seedAdmin(input, userRepository, passwordService);

    expect(first).toEqual({ created: true });
    expect(second).toEqual({ created: false });
    expect(userRepository.users).toHaveLength(1);
  });

  it('does not change the existing admin password hash on a second run', async () => {
    const userRepository = new InMemoryUserRepository();

    await seedAdmin(
      {
        name: 'System Admin',
        email: 'admin@example.com',
        password: 'AdminPassword123',
      },
      userRepository,
      passwordService
    );
    const initialHash = userRepository.users[0].passwordHash;

    await seedAdmin(
      {
        name: 'System Admin',
        email: 'admin@example.com',
        password: 'DifferentPassword456',
      },
      userRepository,
      passwordService
    );

    expect(userRepository.users[0].passwordHash).toBe(initialHash);
  });

  it('refuses to touch an existing USER with the same email and throws a clear error', async () => {
    const userRepository = new InMemoryUserRepository();
    const existingHash = await passwordService.hash('UserPassword123');
    await userRepository.create({
      name: 'Regular User',
      email: 'admin@example.com',
      passwordHash: existingHash,
    });

    await expect(
      seedAdmin(
        {
          name: 'System Admin',
          email: 'admin@example.com',
          password: 'AdminPassword123',
        },
        userRepository,
        passwordService
      )
    ).rejects.toThrow(/role|resolve|existing/i);

    expect(userRepository.users[0].role).toBe('USER');
    expect(userRepository.users[0].passwordHash).toBe(existingHash);
  });

  it('throws when the password is shorter than 8 characters', async () => {
    const userRepository = new InMemoryUserRepository();

    await expect(
      seedAdmin(
        {
          name: 'System Admin',
          email: 'admin@example.com',
          password: 'short',
        },
        userRepository,
        passwordService
      )
    ).rejects.toThrow();
  });

  it('throws when the email is invalid', async () => {
    const userRepository = new InMemoryUserRepository();

    await expect(
      seedAdmin(
        {
          name: 'System Admin',
          email: 'not-an-email',
          password: 'AdminPassword123',
        },
        userRepository,
        passwordService
      )
    ).rejects.toThrow();
  });

  it('never includes the password in any error message', async () => {
    const userRepository = new InMemoryUserRepository();
    const shortSecret = 'Sec123';
    const validSecret = 'AdminSecretPassword987';

    let shortError: Error | undefined;
    try {
      await seedAdmin(
        { name: 'System Admin', email: 'admin@example.com', password: shortSecret },
        userRepository,
        passwordService
      );
    } catch (error) {
      shortError = error as Error;
    }

    let emailError: Error | undefined;
    try {
      await seedAdmin(
        { name: 'System Admin', email: 'bad-email', password: validSecret },
        userRepository,
        passwordService
      );
    } catch (error) {
      emailError = error as Error;
    }

    expect(shortError).toBeInstanceOf(Error);
    expect(shortError?.message).not.toContain(shortSecret);
    expect(emailError).toBeInstanceOf(Error);
    expect(emailError?.message).not.toContain(validSecret);
  });
});
