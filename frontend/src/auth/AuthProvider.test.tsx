import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { ApiError } from '../api/client';
import type { User } from '../api/types';
import type { StoredSession } from './authStorage';
import { AuthProvider, useAuth } from './AuthProvider';

const regularUser: User = {
  id: 1,
  name: 'Ada Lovelace',
  email: 'ada@example.com',
  role: 'USER',
};

const adminUser: User = {
  id: 2,
  name: 'Grace Hopper',
  email: 'grace@example.com',
  role: 'ADMIN',
};

function createFakeStorage(initial: StoredSession | null = null) {
  let current = initial;
  return {
    loadSession: vi.fn(() => current),
    saveSession: vi.fn((session: StoredSession) => {
      current = session;
    }),
    clearSession: vi.fn(() => {
      current = null;
    }),
  };
}

function createFakeApi(overrides: Record<string, unknown> = {}) {
  return {
    login: vi.fn().mockResolvedValue({ token: 'tok-1', user: regularUser }),
    register: vi.fn().mockResolvedValue(regularUser),
    listEvents: vi.fn().mockResolvedValue({ events: [] }),
    searchEvents: vi.fn().mockResolvedValue({ events: [] }),
    createEvent: vi.fn(),
    updateEvent: vi.fn(),
    deleteEvent: vi.fn(),
    addSeats: vi.fn(),
    bookTickets: vi.fn(),
    cancelBooking: vi.fn(),
    myBookings: vi.fn().mockResolvedValue({ bookings: [] }),
    ...overrides,
  };
}

function AuthConsumer({ onError }: { onError?: (err: unknown) => void }) {
  const auth = useAuth();
  return (
    <div>
      <span data-testid="authenticated">{String(auth.isAuthenticated)}</span>
      <span data-testid="is-admin">{String(auth.isAdmin)}</span>
      <span data-testid="user-name">{auth.user?.name ?? 'none'}</span>
      <span data-testid="token">{auth.token ?? 'none'}</span>
      <span data-testid="session-expired">{String(auth.sessionExpired)}</span>
      <button
        type="button"
        onClick={() => {
          auth.login('ada@example.com', 'password123').catch((e) => onError?.(e));
        }}
      >
        Do Login
      </button>
      <button
        type="button"
        onClick={() => {
          auth
            .register('Ada Lovelace', 'ada@example.com', 'password123')
            .catch((e) => onError?.(e));
        }}
      >
        Do Register
      </button>
      <button type="button" onClick={() => auth.logout()}>
        Do Logout
      </button>
      <button type="button" onClick={() => auth.dismissSessionExpired()}>
        Dismiss Expired
      </button>
    </div>
  );
}

describe('AuthProvider', () => {
  it('reads initial state from the stored session', () => {
    const storage = createFakeStorage({ token: 'stored-jwt', user: regularUser });
    const api = createFakeApi();

    render(
      <AuthProvider api={api} storage={storage}>
        <AuthConsumer />
      </AuthProvider>
    );

    expect(screen.getByTestId('authenticated')).toHaveTextContent('true');
    expect(screen.getByTestId('user-name')).toHaveTextContent('Ada Lovelace');
    expect(screen.getByTestId('token')).toHaveTextContent('stored-jwt');
  });

  it('sets isAuthenticated to false when no stored session exists', () => {
    const storage = createFakeStorage(null);
    const api = createFakeApi();

    render(
      <AuthProvider api={api} storage={storage}>
        <AuthConsumer />
      </AuthProvider>
    );

    expect(screen.getByTestId('authenticated')).toHaveTextContent('false');
    expect(screen.getByTestId('user-name')).toHaveTextContent('none');
    expect(screen.getByTestId('token')).toHaveTextContent('none');
  });

  it('stores session and updates user, token, and isAuthenticated on login success', async () => {
    const user = userEvent.setup();
    const storage = createFakeStorage(null);
    const api = createFakeApi({
      login: vi.fn().mockResolvedValue({ token: 'new-jwt', user: regularUser }),
    });

    render(
      <AuthProvider api={api} storage={storage}>
        <AuthConsumer />
      </AuthProvider>
    );

    await user.click(screen.getByRole('button', { name: 'Do Login' }));

    expect(storage.saveSession).toHaveBeenCalledWith({
      token: 'new-jwt',
      user: regularUser,
    });
    expect(screen.getByTestId('authenticated')).toHaveTextContent('true');
    expect(screen.getByTestId('user-name')).toHaveTextContent('Ada Lovelace');
    expect(screen.getByTestId('token')).toHaveTextContent('new-jwt');
  });

  it('leaves state unchanged and rethrows ApiError on login failure', async () => {
    const user = userEvent.setup();
    const storage = createFakeStorage(null);
    const apiError = new ApiError(401, 'INVALID_CREDENTIALS', 'Invalid credentials');
    const api = createFakeApi({
      login: vi.fn().mockRejectedValue(apiError),
    });
    const onError = vi.fn();

    render(
      <AuthProvider api={api} storage={storage}>
        <AuthConsumer onError={onError} />
      </AuthProvider>
    );

    await user.click(screen.getByRole('button', { name: 'Do Login' }));

    expect(onError).toHaveBeenCalledWith(apiError);
    expect(storage.saveSession).not.toHaveBeenCalled();
    expect(screen.getByTestId('authenticated')).toHaveTextContent('false');
  });

  it('sets isAdmin to true only for ADMIN role', () => {
    const storage = createFakeStorage({ token: 'admin-jwt', user: adminUser });
    const api = createFakeApi();

    render(
      <AuthProvider api={api} storage={storage}>
        <AuthConsumer />
      </AuthProvider>
    );

    expect(screen.getByTestId('is-admin')).toHaveTextContent('true');
  });

  it('register calls API register and then login with the same credentials', async () => {
    const user = userEvent.setup();
    const storage = createFakeStorage(null);
    const api = createFakeApi();

    render(
      <AuthProvider api={api} storage={storage}>
        <AuthConsumer />
      </AuthProvider>
    );

    await user.click(screen.getByRole('button', { name: 'Do Register' }));

    expect(api.register).toHaveBeenCalledWith({
      name: 'Ada Lovelace',
      email: 'ada@example.com',
      password: 'password123',
    });
    expect(api.login).toHaveBeenCalledWith({
      email: 'ada@example.com',
      password: 'password123',
    });
    expect(screen.getByTestId('authenticated')).toHaveTextContent('true');
  });

  it('register failure does not call login and rethrows ApiError', async () => {
    const user = userEvent.setup();
    const storage = createFakeStorage(null);
    const apiError = new ApiError(
      409,
      'EMAIL_ALREADY_REGISTERED',
      'Email already registered'
    );
    const api = createFakeApi({
      register: vi.fn().mockRejectedValue(apiError),
    });
    const onError = vi.fn();

    render(
      <AuthProvider api={api} storage={storage}>
        <AuthConsumer onError={onError} />
      </AuthProvider>
    );

    await user.click(screen.getByRole('button', { name: 'Do Register' }));

    expect(api.login).not.toHaveBeenCalled();
    expect(onError).toHaveBeenCalledWith(apiError);
  });

  it('logout clears state and stored session', async () => {
    const user = userEvent.setup();
    const storage = createFakeStorage({ token: 'stored-jwt', user: regularUser });
    const api = createFakeApi();

    render(
      <AuthProvider api={api} storage={storage}>
        <AuthConsumer />
      </AuthProvider>
    );

    await user.click(screen.getByRole('button', { name: 'Do Logout' }));

    expect(storage.clearSession).toHaveBeenCalled();
    expect(screen.getByTestId('authenticated')).toHaveTextContent('false');
    expect(screen.getByTestId('user-name')).toHaveTextContent('none');
    expect(screen.getByTestId('token')).toHaveTextContent('none');
  });

  it('clears state and sets sessionExpired true when API triggers onUnauthorized', () => {
    const storage = createFakeStorage({ token: 'stored-jwt', user: regularUser });
    let capturedOnUnauthorized: (() => void) | undefined;

    render(
      <AuthProvider
        api={({ onUnauthorized }) => {
          capturedOnUnauthorized = onUnauthorized;
          return createFakeApi();
        }}
        storage={storage}
      >
        <AuthConsumer />
      </AuthProvider>
    );

    act(() => {
      capturedOnUnauthorized?.();
    });

    expect(storage.clearSession).toHaveBeenCalled();
    expect(screen.getByTestId('authenticated')).toHaveTextContent('false');
    expect(screen.getByTestId('session-expired')).toHaveTextContent('true');
  });

  it('dismissSessionExpired sets sessionExpired to false', async () => {
    const user = userEvent.setup();
    const storage = createFakeStorage({ token: 'stored-jwt', user: regularUser });
    let capturedOnUnauthorized: (() => void) | undefined;

    render(
      <AuthProvider
        api={({ onUnauthorized }) => {
          capturedOnUnauthorized = onUnauthorized;
          return createFakeApi();
        }}
        storage={storage}
      >
        <AuthConsumer />
      </AuthProvider>
    );

    act(() => {
      capturedOnUnauthorized?.();
    });
    expect(screen.getByTestId('session-expired')).toHaveTextContent('true');

    await user.click(screen.getByRole('button', { name: 'Dismiss Expired' }));
    expect(screen.getByTestId('session-expired')).toHaveTextContent('false');
  });

  it('resets sessionExpired to false after a successful login', async () => {
    const user = userEvent.setup();
    const storage = createFakeStorage({ token: 'stored-jwt', user: regularUser });
    let capturedOnUnauthorized: (() => void) | undefined;

    render(
      <AuthProvider
        api={({ onUnauthorized }) => {
          capturedOnUnauthorized = onUnauthorized;
          return createFakeApi();
        }}
        storage={storage}
      >
        <AuthConsumer />
      </AuthProvider>
    );

    act(() => {
      capturedOnUnauthorized?.();
    });
    expect(screen.getByTestId('session-expired')).toHaveTextContent('true');

    await user.click(screen.getByRole('button', { name: 'Do Login' }));
    expect(screen.getByTestId('session-expired')).toHaveTextContent('false');
    expect(screen.getByTestId('authenticated')).toHaveTextContent('true');
  });
});
