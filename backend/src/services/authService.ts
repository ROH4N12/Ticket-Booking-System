import { Role } from '@prisma/client';
import { EmailAlreadyRegisteredError } from '../errors/authErrors';
import { UserRepository } from '../repositories/userRepository';
import { validateRegisterInput } from '../utils/authValidation';
import { PasswordService } from './passwordService';

export interface PublicUser {
  id: number;
  name: string;
  email: string;
  role: Role;
}

export class AuthService {
  constructor(
    private readonly userRepository: UserRepository,
    private readonly passwordService: PasswordService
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
}
