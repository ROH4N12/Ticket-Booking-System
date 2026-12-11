import { NextFunction, Request, Response } from 'express';
import { ForbiddenError, UnauthenticatedError } from '../errors/authErrors';

export function requireAdmin(req: Request, _res: Response, next: NextFunction): void {
  if (!req.user) {
    next(new UnauthenticatedError());
    return;
  }

  if (req.user.role !== 'ADMIN') {
    next(new ForbiddenError());
    return;
  }

  next();
}
