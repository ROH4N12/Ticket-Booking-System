import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import { AppRoutes } from '../AppRoutes';
import { AuthProvider } from '../auth/AuthProvider';
import {
  adminUser,
  createFakeApi,
  createFakeStorage,
  regularUser,
} from '../test/authTestHelpers';

describe('Document title routing', () => {
  it('sets titles for /login (Sign in and Register), /events, /bookings, /admin (admin and non-admin), and unknown paths', async () => {
    const user = userEvent.setup();

    const { unmount: u1 } = render(
      <AuthProvider api={createFakeApi()} storage={createFakeStorage(null)}>
        <MemoryRouter initialEntries={['/login']}>
          <AppRoutes />
        </MemoryRouter>
      </AuthProvider>
    );
    expect(document.title).toBe('Sign in · Encore');
    await user.click(screen.getByRole('tab', { name: 'Register' }));
    expect(document.title).toBe('Register · Encore');
    u1();

    const { unmount: u2 } = render(
      <AuthProvider
        api={createFakeApi()}
        storage={createFakeStorage({ token: 'tok-1', user: regularUser })}
      >
        <MemoryRouter initialEntries={['/events']}>
          <AppRoutes />
        </MemoryRouter>
      </AuthProvider>
    );
    await screen.findByRole('heading', { level: 1, name: 'Upcoming events' });
    expect(document.title).toBe('Upcoming events · Encore');
    u2();

    const { unmount: u3 } = render(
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
    expect(document.title).toBe('My Bookings · Encore');
    u3();

    const { unmount: u4 } = render(
      <AuthProvider
        api={createFakeApi()}
        storage={createFakeStorage({ token: 'tok-admin', user: adminUser })}
      >
        <MemoryRouter initialEntries={['/admin']}>
          <AppRoutes />
        </MemoryRouter>
      </AuthProvider>
    );
    await screen.findByRole('heading', { level: 1, name: 'Event Management' });
    expect(document.title).toBe('Event Management · Encore');
    u4();

    const { unmount: u5 } = render(
      <AuthProvider
        api={createFakeApi()}
        storage={createFakeStorage({ token: 'tok-1', user: regularUser })}
      >
        <MemoryRouter initialEntries={['/admin']}>
          <AppRoutes />
        </MemoryRouter>
      </AuthProvider>
    );
    expect(document.title).toBe('No access · Encore');
    u5();

    render(
      <AuthProvider
        api={createFakeApi()}
        storage={createFakeStorage({ token: 'tok-1', user: regularUser })}
      >
        <MemoryRouter initialEntries={['/does-not-exist']}>
          <AppRoutes />
        </MemoryRouter>
      </AuthProvider>
    );
    expect(document.title).toBe('Page not found · Encore');
  });

  it('updates document.title each time when navigating between pages', async () => {
    const user = userEvent.setup();
    render(
      <AuthProvider
        api={createFakeApi()}
        storage={createFakeStorage({ token: 'tok-admin', user: adminUser })}
      >
        <MemoryRouter initialEntries={['/events']}>
          <AppRoutes />
        </MemoryRouter>
      </AuthProvider>
    );

    await screen.findByRole('heading', { level: 1, name: 'Upcoming events' });
    expect(document.title).toBe('Upcoming events · Encore');

    await user.click(screen.getByRole('link', { name: 'My Bookings' }));
    await screen.findByRole('heading', { level: 1, name: 'My Bookings' });
    expect(document.title).toBe('My Bookings · Encore');

    await user.click(screen.getByRole('link', { name: 'Admin' }));
    await screen.findByRole('heading', { level: 1, name: 'Event Management' });
    expect(document.title).toBe('Event Management · Encore');
  });
});
