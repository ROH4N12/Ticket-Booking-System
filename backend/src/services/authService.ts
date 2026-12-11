import { Role } from '@prisma/client';
import {
  EmailAlreadyRegisteredError,
  InvalidCredentialsError,
} from '../errors/authErrors';
import { UserRepository } from '../repositories/userRepository';
import {
  validateLoginInput,
  validateRegisterInput,
} from '../utils/authValidation';
import { PasswordService } from './passwordService';
import { TokenService } from './tokenService';

export interface PublicUser {
  id: number;
  name: string;
  email: string;
  role: Role;
}

export interface LoginResult {
  token: string;
  user: PublicUser;
}

const DUMMY_BCRYPT_HASH =
  '$2b$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy';

export class AuthService {
  constructor(
    private readonly userRepository: UserRepository,
    private readonly passwordService: PasswordService,
    private readonly tokenService?: TokenService
  ) {}

  async register(rawInput: unknown): Promise<PublicUser> {
    const input = validateRegisterInput(rawInput);

    const existingUser = await this.userRepository.findByEmail(input.email);
    if (existingUser) {
      throw new EmailAlreadyRegisteredError();
    }

    const passwordHash = await this.passwordService.hash(input.password);
    const createdUser = await this.userRepository.create({
      name: input.name,
      email: input.email,
      passwordHash,
    });

    return {
      id: createdUser.id,
      name: createdUser.name,
      email: createdUser.email,
      role: createdUser.role,
    };
  }

  async login(rawInput: unknown): Promise<LoginResult> {
    const input = validateLoginInput(rawInput);
    const user = await this.userRepository.findByEmail(input.email);

    const passwordMatches = await this.passwordService.verify(
      input.password,
      user ? user.passwordHash : DUMMY_BCRYPT_HASH
    );

    if (!user || !passwordMatches) {
      throw new InvalidCredentialsError();
    }

    if (!this.tokenService) {
      throw new Error('TokenService is required for login');
    }

    const token = this.tokenService.sign({
      userId: user.id,
      role: user.role,
    });

    return {
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    };
  }
}
