import { Role } from '@prisma/client';
import jwt from 'jsonwebtoken';
import { InvalidTokenError, TokenExpiredError } from '../errors/authErrors';

export interface TokenPayload {
  userId: number;
  role: Role;
}

export class TokenService {
  constructor(
    private readonly secret: string,
    private readonly expiresIn: string
  ) {}

  sign(payload: TokenPayload): string {
    return jwt.sign({ role: payload.role }, this.secret, {
      subject: String(payload.userId),
      expiresIn: this.expiresIn as jwt.SignOptions['expiresIn'],
    });
  }

  verify(token: string): TokenPayload {
    try {
      const decoded = jwt.verify(token, this.secret);
      if (
        typeof decoded !== 'object' ||
        decoded === null ||
        typeof decoded.sub !== 'string' ||
        (decoded.role !== 'USER' && decoded.role !== 'ADMIN')
      ) {
        throw new InvalidTokenError();
      }

      const userId = Number(decoded.sub);
      if (!Number.isInteger(userId) || userId <= 0) {
        throw new InvalidTokenError();
      }

      return {
        userId,
        role: decoded.role,
      };
    } catch (error) {
      if (error instanceof jwt.TokenExpiredError) {
        throw new TokenExpiredError();
      }
      throw new InvalidTokenError();
    }
  }
}
