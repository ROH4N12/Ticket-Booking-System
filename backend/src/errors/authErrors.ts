import { AppError } from './appError';

export class ValidationError extends AppError {
  constructor(message: string) {
    super(400, 'VALIDATION_ERROR', message);
  }
}

export class EmailAlreadyRegisteredError extends AppError {
  constructor(message = 'Email is already registered') {
    super(409, 'EMAIL_ALREADY_REGISTERED', message);
  }
}

export class InvalidCredentialsError extends AppError {
  constructor(message = 'Invalid email or password') {
    super(401, 'INVALID_CREDENTIALS', message);
  }
}

export class InvalidTokenError extends AppError {
  constructor(message = 'Invalid or expired token') {
    super(401, 'INVALID_TOKEN', message);
  }
}
