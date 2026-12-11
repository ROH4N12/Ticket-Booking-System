import { NextFunction, Request, RequestHandler, Response } from 'express';
import { UnauthenticatedError } from '../errors/authErrors';
import { TokenService } from '../services/tokenService';

export function createAuthenticate(tokenService: TokenService): RequestHandler {
  return (req: Request, _res: Response, next: NextFunction): void => {
    const authHeader = req.headers.authorization;
    if (typeof authHeader !== 'string' || !authHeader.startsWith('Bearer ')) {
      next(new UnauthenticatedError());
      return;
    }

    const token = authHeader.slice('Bearer '.length).trim();
    if (!token) {
      next(new UnauthenticatedError());
      return;
    }

    try {
      const payload = tokenService.verify(token);
      req.user = {
        id: payload.userId,
        role: payload.role,
      };
      next();
    } catch (error) {
      next(error);
    }
  };
}
