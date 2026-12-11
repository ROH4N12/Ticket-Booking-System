import { NextFunction, Request, Response } from 'express';
import { AuthService } from '../services/authService';

export function createAuthController(authService: AuthService) {
  return {
    register: async (req: Request, res: Response, next: NextFunction): Promise<void> => {
      try {
        const user = await authService.register(req.body);
        res.status(201).json(user);
      } catch (error) {
        next(error);
      }
    },
  };
}
