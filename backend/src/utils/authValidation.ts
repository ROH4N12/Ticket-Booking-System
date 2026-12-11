import { ValidationError } from '../errors/authErrors';

export interface ValidatedRegisterInput {
  name: string;
  email: string;
  password: string;
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validateRegisterInput(raw: unknown): ValidatedRegisterInput {
  if (!raw || typeof raw !== 'object') {
    throw new ValidationError('Request body must be a JSON object');
  }

  const body = raw as Record<string, unknown>;

  if (typeof body.name !== 'string' || body.name.trim().length === 0) {
    throw new ValidationError('Name is required');
  }

  if (typeof body.email !== 'string') {
    throw new ValidationError('Valid email is required');
  }

  const normalizedEmail = body.email.trim().toLowerCase();
  if (!EMAIL_REGEX.test(normalizedEmail)) {
    throw new ValidationError('Valid email is required');
  }

  if (typeof body.password !== 'string' || body.password.length < 8) {
    throw new ValidationError('Password must be at least 8 characters long');
  }

  return {
    name: body.name.trim(),
    email: normalizedEmail,
    password: body.password,
  };
}

export interface ValidatedLoginInput {
  email: string;
  password: string;
}

export function validateLoginInput(raw: unknown): ValidatedLoginInput {
  if (!raw || typeof raw !== 'object') {
    throw new ValidationError('Request body must be a JSON object');
  }

  const body = raw as Record<string, unknown>;

  if (typeof body.email !== 'string') {
    throw new ValidationError('Valid email is required');
  }

  const normalizedEmail = body.email.trim().toLowerCase();
  if (!EMAIL_REGEX.test(normalizedEmail)) {
    throw new ValidationError('Valid email is required');
  }

  if (typeof body.password !== 'string' || body.password.length === 0) {
    throw new ValidationError('Password is required');
  }

  return {
    email: normalizedEmail,
    password: body.password,
  };
}
