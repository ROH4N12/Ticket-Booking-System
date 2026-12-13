import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import { AppRoutes } from '../AppRoutes';
import { AuthProvider } from '../auth/AuthProvider';
import {
  createFakeApi,
  createFakeStorage,
  regularUser,
} from '../test/authTestHelpers';

describe('Bookings routing', () => {
  it('shows MyBookingsPage heading for an authenticated user at /bookings', async () => {
    render(
      <AuthProvider
        api={createFakeApi()}
        storage={createFakeStorage({ token: 'tok-1', user: regularUser })}
      >
        <MemoryRouter initialEntries={['/bookings']}>
          <AppRoutes />
        </MemoryRouter>
      </AuthProvider>
    );

    expect(
      await screen.findByRole('heading', { level: 1, name: 'My Bookings' })
    ).toBeInTheDocument();
  });

  it('redirects unauthenticated visitor from /bookings to /login and returns after sign in', async () => {
    const user = userEvent.setup();
    const fakeApi = createFakeApi({
      login: vi.fn().mockResolvedValue({ token: 'tok-1', user: regularUser }),
    });

    render(
      <AuthProvider api={fakeApi} storage={createFakeStorage(null)}>
        <MemoryRouter initialEntries={['/bookings']}>
          <AppRoutes />
        </MemoryRouter>
      </AuthProvider>
    );

    expect(
      screen.getByRole('heading', { level: 1, name: 'Welcome to Encore' })
    ).toBeInTheDocument();

    await user.type(screen.getByLabelText('Email'), 'ada@example.com');
    await user.type(screen.getByLabelText('Password'), 'password123');
    await user.click(screen.getByRole('button', { name: 'Sign in' }));

    expect(
      await screen.findByRole('heading', { level: 1, name: 'My Bookings' })
    ).toBeInTheDocument();
  });

  it('marks the My Bookings nav link with aria-current="page" on /bookings', async () => {
    render(
      <AuthProvider
        api={createFakeApi()}
        storage={createFakeStorage({ token: 'tok-1', user: regularUser })}
      >
        <MemoryRouter initialEntries={['/bookings']}>
          <AppRoutes />
        </MemoryRouter>
      </AuthProvider>
    );

    await screen.findByRole('heading', { level: 1, name: 'My Bookings' });
    expect(screen.getByRole('link', { name: 'My Bookings' })).toHaveAttribute(
      'aria-current',
      'page'
    );
  });
});
