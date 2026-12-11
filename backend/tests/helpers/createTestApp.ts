import express, { Express, Request, Response } from 'express';
import { env } from '../../src/config/env';
import { createAuthenticate } from '../../src/middleware/authenticate';
import { errorHandler } from '../../src/middleware/errorHandler';
import { requireAdmin } from '../../src/middleware/requireAdmin';
import { TokenService } from '../../src/services/tokenService';

export function createTestApp(): Express {
  const app = express();
  app.use(express.json());

  const tokenService = new TokenService(env.jwtSecret, env.jwtExpiresIn);
  const authenticate = createAuthenticate(tokenService);

  app.get('/protected', authenticate, (_req: Request, res: Response) => {
    res.status(200).json({ ok: true });
  });

  app.get('/admin-only', authenticate, requireAdmin, (_req: Request, res: Response) => {
    res.status(200).json({ ok: true });
  });

  app.use(errorHandler);
  return app;
}
