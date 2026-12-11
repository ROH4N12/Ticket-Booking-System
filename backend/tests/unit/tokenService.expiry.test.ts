import jwt from 'jsonwebtoken';
import { InvalidTokenError, TokenExpiredError } from '../../src/errors/authErrors';
import { TokenService } from '../../src/services/tokenService';

describe('TokenService expiry error', () => {
  const secret = 'test-jwt-secret-that-is-at-least-32-chars';
  const tokenService = new TokenService(secret, '1h');

  it('throws TokenExpiredError for an expired token and it is an instance of InvalidTokenError', () => {
    const expiredToken = jwt.sign({ sub: '7', role: 'USER' }, secret, {
      expiresIn: -10,
    });

    let caughtError: unknown;
    try {
      tokenService.verify(expiredToken);
    } catch (error) {
      caughtError = error;
    }

    expect(caughtError).toBeInstanceOf(TokenExpiredError);
    expect(caughtError).toBeInstanceOf(InvalidTokenError);
  });
});
