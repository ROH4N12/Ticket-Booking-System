import { AppError } from './appError';

export class DuplicateEventCodeError extends AppError {
  constructor(message = 'Event code already exists') {
    super(409, 'DUPLICATE_EVENT_CODE', message);
  }
}

export class EventNotFoundError extends AppError {
  constructor(message = 'Event not found') {
    super(404, 'EVENT_NOT_FOUND', message);
  }
}
