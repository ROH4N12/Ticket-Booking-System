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
    login: async (req: Request, res: Response, next: NextFunction): Promise<void> => {
      try {
        const result = await authService.login(req.body);
        res.status(200).json(result);
      } catch (error) {
        next(error);
      }
    },
  };
}
