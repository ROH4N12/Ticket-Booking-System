import { NextFunction, Request, Response } from 'express';
import { ForbiddenError, UnauthenticatedError } from '../../src/errors/authErrors';
import { requireAdmin } from '../../src/middleware/requireAdmin';

describe('requireAdmin middleware', () => {
  function createMocks(user?: { id: number; role: 'USER' | 'ADMIN' }) {
    const req = (user ? { user } : {}) as unknown as Request;
    const res = {} as Response;
    const next = jest.fn() as jest.MockedFunction<NextFunction>;
    return { req, res, next };
  }

  it('calls next without an error when req.user has role ADMIN', () => {
    const { req, res, next } = createMocks({ id: 1, role: 'ADMIN' });

    requireAdmin(req, res, next);

    expect(next).toHaveBeenCalledTimes(1);
    expect(next).toHaveBeenCalledWith();
  });

  it('passes ForbiddenError to next when req.user has role USER', () => {
    const { req, res, next } = createMocks({ id: 2, role: 'USER' });

    requireAdmin(req, res, next);

    expect(next).toHaveBeenCalledTimes(1);
    expect(next.mock.calls[0][0]).toBeInstanceOf(ForbiddenError);
  });

  it('passes UnauthenticatedError to next when req.user is missing', () => {
    const { req, res, next } = createMocks(undefined);

    requireAdmin(req, res, next);

    expect(next).toHaveBeenCalledTimes(1);
    expect(next.mock.calls[0][0]).toBeInstanceOf(UnauthenticatedError);
  });
});
