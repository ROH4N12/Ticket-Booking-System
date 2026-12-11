import { Router } from 'express';
import { prisma } from '../config/prisma';
import { createAuthController } from '../controllers/auth.controller';
import { PrismaUserRepository } from '../repositories/userRepository';
import { AuthService } from '../services/authService';
import { PasswordService } from '../services/passwordService';

const userRepository = new PrismaUserRepository(prisma);
const passwordService = new PasswordService();
const authService = new AuthService(userRepository, passwordService);
const authController = createAuthController(authService);

const authRouter = Router();

authRouter.post('/register', authController.register);

export { authRouter };
