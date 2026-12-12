export type Role = 'USER' | 'ADMIN';

export type Category = 'concert' | 'conference' | 'sports' | 'theatre';

export type BookingStatus = 'CONFIRMED' | 'CANCELLED';

export interface User {
  id: number;
  name: string;
  email: string;
  role: Role;
}

export interface EventDto {
  id: number;
  code: string;
  name: string;
  venue: string;
  category: Category;
  startsAt: string;
  priceCents: number;
  seatsAvailable: number;
  createdAt?: string;
  updatedAt?: string;
}

export interface BookingEventSummary {
  id: number;
  code: string;
  name: string;
  venue: string;
  category: Category;
  startsAt: string;
}

export interface BookingDto {
  id: number;
  eventId: number;
  tickets: number;
  totalPriceCents: number;
  status: BookingStatus;
  bookedAt: string;
  cancelledAt?: string | null;
  event: BookingEventSummary;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface LoginResponse {
  token: string;
  user: User;
}

export interface RegisterRequest {
  name: string;
  email: string;
  password: string;
}

export interface CreateEventInput {
  code: string;
  name: string;
  venue: string;
  category: Category;
  startsAt: string;
  priceCents: number;
  seatsAvailable: number;
}

export type UpdateEventInput = Partial<Omit<CreateEventInput, 'seatsAvailable'>>;

export interface EventSearchParams {
  q?: string;
  category?: Category;
  from?: string;
  to?: string;
  minPrice?: number;
  maxPrice?: number;
}
