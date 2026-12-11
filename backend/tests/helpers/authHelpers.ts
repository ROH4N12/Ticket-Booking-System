import { Role } from '@prisma/client';
import bcrypt from 'bcryptjs';
import { env } from '../../src/config/env';
import { prisma } from '../../src/config/prisma';
import { TokenService } from '../../src/services/tokenService';

let userCounter = 0;

export interface TestAuthUser {
  user: {
    id: number;
    name: string;
    email: string;
    role: Role;
  };
  token: string;
}

export async function createUserWithToken(
  role: Role = 'USER',
  overrides?: { email?: string; name?: string; password?: string }
): Promise<TestAuthUser> {
  userCounter += 1;
  const email = (overrides?.email ?? `${role.toLowerCase()}-${userCounter}@example.com`)
    .trim()
    .toLowerCase();
  const name = overrides?.name ?? `${role} ${userCounter}`;
  const passwordHash = await bcrypt.hash(overrides?.password ?? 'Password123', 10);

  const created = await prisma.user.create({
    data: {
      name,
      email,
      passwordHash,
      role,
    },
  });

  const tokenService = new TokenService(env.jwtSecret, env.jwtExpiresIn);
  const token = tokenService.sign({ userId: created.id, role: created.role });

  return {
    user: {
      id: created.id,
      name: created.name,
      email: created.email,
      role: created.role,
    },
    token,
  };
}

export async function createAdminWithToken(
  overrides?: { email?: string; name?: string; password?: string }
): Promise<TestAuthUser> {
  return createUserWithToken('ADMIN', overrides);
}
