import jwt from 'jsonwebtoken';
import { InvalidTokenError } from '../../src/errors/authErrors';
import { TokenService } from '../../src/services/tokenService';

describe('TokenService', () => {
  const secret = 'test-jwt-secret-that-is-at-least-32-chars';
  const tokenService = new TokenService(secret, '1h');

  it('includes sub and role in the signed token payload', () => {
    const token = tokenService.sign({ userId: 42, role: 'USER' });
    const decoded = jwt.decode(token) as jwt.JwtPayload;

    expect(decoded.sub).toBe('42');
    expect(decoded.role).toBe('USER');
  });

  it('returns the payload for a valid token', () => {
    const token = tokenService.sign({ userId: 7, role: 'ADMIN' });
    const payload = tokenService.verify(token);

    expect(payload).toEqual({
      userId: 7,
      role: 'ADMIN',
    });
  });

  it('throws InvalidTokenError for a tampered token', () => {
    const token = tokenService.sign({ userId: 7, role: 'USER' });
    const parts = token.split('.');
    const tampered = `${parts[0]}.${parts[1]}.tamperedsignature`;

    expect(() => tokenService.verify(tampered)).toThrow(InvalidTokenError);
  });

  it('throws InvalidTokenError for a token signed with a different secret', () => {
    const otherService = new TokenService('another-different-secret-at-least-32-chars', '1h');
    const token = otherService.sign({ userId: 7, role: 'USER' });

    expect(() => tokenService.verify(token)).toThrow(InvalidTokenError);
  });

  it('throws InvalidTokenError for an expired token', () => {
    const expiredToken = jwt.sign({ sub: '7', role: 'USER' }, secret, {
      expiresIn: -10,
    });

    expect(() => tokenService.verify(expiredToken)).toThrow(InvalidTokenError);
  });
});
