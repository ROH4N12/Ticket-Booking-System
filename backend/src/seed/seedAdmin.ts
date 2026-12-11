import { UserRepository } from '../repositories/userRepository';
import { PasswordService } from '../services/passwordService';
import { validateRegisterInput } from '../utils/authValidation';

export interface SeedAdminInput {
  name: string;
  email: string;
  password: string;
}

export interface SeedAdminResult {
  created: boolean;
}

export async function seedAdmin(
  input: SeedAdminInput,
  userRepository: UserRepository,
  passwordService: PasswordService
): Promise<SeedAdminResult> {
  const validated = validateRegisterInput(input);

  const existing = await userRepository.findByEmail(validated.email);
  if (existing) {
    if (existing.role === 'ADMIN') {
      return { created: false };
    }
    throw new Error(
      'Cannot seed admin: an existing user with role USER already uses this email. Please resolve the conflict manually.'
    );
  }

  const passwordHash = await passwordService.hash(validated.password);
  await userRepository.create({
    name: validated.name,
    email: validated.email,
    passwordHash,
    role: 'ADMIN',
  });

  return { created: true };
}
