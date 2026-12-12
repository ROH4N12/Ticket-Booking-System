import express, { Express } from 'express';
import { errorHandler } from './middleware/errorHandler';
import { authRouter } from './routes/auth.routes';
import { createEventRouter } from './routes/event.routes';
import { healthRouter } from './routes/health.routes';
import { Clock, systemClock } from './utils/clock';

export interface CreateAppOptions {
  clock?: Clock;
}

export function createApp(options: CreateAppOptions = {}): Express {
  const clock = options.clock ?? systemClock;
  const app = express();
  app.use(express.json());
  app.use('/api', healthRouter);
  app.use('/api/auth', authRouter);
  app.use('/api/events', createEventRouter(clock));
  app.use(errorHandler);
  return app;
}
