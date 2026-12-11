import { NextFunction, Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import {
  InvalidTokenError,
  TokenExpiredError,
  UnauthenticatedError,
} from '../../src/errors/authErrors';
import { createAuthenticate } from '../../src/middleware/authenticate';
import { TokenService } from '../../src/services/tokenService';

describe('authenticate middleware', () => {
  const secret = 'test-jwt-secret-that-is-at-least-32-chars';
  const tokenService = new TokenService(secret, '1h');
  const authenticate = createAuthenticate(tokenService);

  function createMocks(authorization?: string) {
    const req = {
      headers: authorization !== undefined ? { authorization } : {},
    } as unknown as Request & { user?: { id: number; role: string } };
    const res = {} as Response;
    const next = jest.fn() as jest.MockedFunction<NextFunction>;
    return { req, res, next };
  }

  it('sets req.user with numeric id and role and calls next for a valid token', () => {
    const token = tokenService.sign({ userId: 42, role: 'USER' });
    const { req, res, next } = createMocks(`Bearer ${token}`);

    authenticate(req, res, next);

    expect(req.user).toEqual({ id: 42, role: 'USER' });
    expect(next).toHaveBeenCalledTimes(1);
    expect(next).toHaveBeenCalledWith();
  });

  it('passes UnauthenticatedError to next when Authorization header is missing', () => {
    const { req, res, next } = createMocks(undefined);

    authenticate(req, res, next);

    expect(next).toHaveBeenCalledTimes(1);
    expect(next.mock.calls[0][0]).toBeInstanceOf(UnauthenticatedError);
  });

  it('passes UnauthenticatedError to next when header does not use Bearer scheme', () => {
    const token = tokenService.sign({ userId: 42, role: 'USER' });
    const { req, res, next } = createMocks(`Basic ${token}`);

    authenticate(req, res, next);

    expect(next).toHaveBeenCalledTimes(1);
    expect(next.mock.calls[0][0]).toBeInstanceOf(UnauthenticatedError);
  });

  it('passes UnauthenticatedError to next when token after Bearer is empty', () => {
    const { req, res, next } = createMocks('Bearer   ');

    authenticate(req, res, next);

    expect(next).toHaveBeenCalledTimes(1);
    expect(next.mock.calls[0][0]).toBeInstanceOf(UnauthenticatedError);
  });

  it('passes InvalidTokenError to next for a tampered token', () => {
    const token = tokenService.sign({ userId: 42, role: 'USER' });
    const parts = token.split('.');
    const tampered = `${parts[0]}.${parts[1]}.tamperedsignature`;
    const { req, res, next } = createMocks(`Bearer ${tampered}`);

    authenticate(req, res, next);

    expect(next).toHaveBeenCalledTimes(1);
    expect(next.mock.calls[0][0]).toBeInstanceOf(InvalidTokenError);
  });

  it('passes InvalidTokenError to next for a token signed with another secret', () => {
    const otherToken = new TokenService('other-secret-that-is-at-least-32-chars', '1h').sign({
      userId: 42,
      role: 'USER',
    });
    const { req, res, next } = createMocks(`Bearer ${otherToken}`);

    authenticate(req, res, next);

    expect(next).toHaveBeenCalledTimes(1);
    expect(next.mock.calls[0][0]).toBeInstanceOf(InvalidTokenError);
  });

  it('passes TokenExpiredError to next for an expired token', () => {
    const expiredToken = jwt.sign({ sub: '42', role: 'USER' }, secret, { expiresIn: -10 });
    const { req, res, next } = createMocks(`Bearer ${expiredToken}`);

    authenticate(req, res, next);

    expect(next).toHaveBeenCalledTimes(1);
    expect(next.mock.calls[0][0]).toBeInstanceOf(TokenExpiredError);
  });

  it('passes InvalidTokenError to next when token role is not USER or ADMIN', () => {
    const invalidRoleToken = jwt.sign({ sub: '42', role: 'SUPERUSER' }, secret, {
      expiresIn: '1h',
    });
    const { req, res, next } = createMocks(`Bearer ${invalidRoleToken}`);

    authenticate(req, res, next);

    expect(next).toHaveBeenCalledTimes(1);
    expect(next.mock.calls[0][0]).toBeInstanceOf(InvalidTokenError);
  });

  it('passes InvalidTokenError to next when token has no sub claim', () => {
    const missingSubToken = jwt.sign({ role: 'USER' }, secret, { expiresIn: '1h' });
    const { req, res, next } = createMocks(`Bearer ${missingSubToken}`);

    authenticate(req, res, next);

    expect(next).toHaveBeenCalledTimes(1);
    expect(next.mock.calls[0][0]).toBeInstanceOf(InvalidTokenError);
  });
});
