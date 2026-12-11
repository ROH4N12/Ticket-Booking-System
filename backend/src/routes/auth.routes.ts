import { Router } from 'express';
import { env } from '../config/env';
import { prisma } from '../config/prisma';
import { createAuthController } from '../controllers/auth.controller';
import { PrismaUserRepository } from '../repositories/userRepository';
import { AuthService } from '../services/authService';
import { PasswordService } from '../services/passwordService';
import { TokenService } from '../services/tokenService';

const userRepository = new PrismaUserRepository(prisma);
const passwordService = new PasswordService();
const tokenService = new TokenService(env.jwtSecret, env.jwtExpiresIn);
const authService = new AuthService(userRepository, passwordService, tokenService);
const authController = createAuthController(authService);

const authRouter = Router();

authRouter.post('/register', authController.register);
authRouter.post('/login', authController.login);

export { authRouter };
