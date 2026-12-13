import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import { AppRoutes } from '../AppRoutes';
import { AuthProvider } from '../auth/AuthProvider';
import {
  adminUser,
  createFakeApi,
  createFakeStorage,
  regularUser,
} from '../test/authTestHelpers';

describe('Admin routing', () => {
  it('shows Event Management heading and calls listEvents for an admin at /admin', async () => {
    const fakeApi = createFakeApi();
    render(
      <AuthProvider
        api={fakeApi}
        storage={createFakeStorage({ token: 'tok-admin', user: adminUser })}
      >
        <MemoryRouter initialEntries={['/admin']}>
          <AppRoutes />
        </MemoryRouter>
      </AuthProvider>
    );

    expect(
      await screen.findByRole('heading', { level: 1, name: 'Event Management' })
    ).toBeInTheDocument();
    expect(fakeApi.listEvents).toHaveBeenCalledTimes(1);
  });

  it('shows access denied and makes no events request for a signed-in non-admin at /admin', () => {
    const fakeApi = createFakeApi();
    render(
      <AuthProvider
        api={fakeApi}
        storage={createFakeStorage({ token: 'tok-user', user: regularUser })}
      >
        <MemoryRouter initialEntries={['/admin']}>
          <AppRoutes />
        </MemoryRouter>
      </AuthProvider>
    );

    expect(
      screen.getByText("You don't have access to this page")
    ).toBeInTheDocument();
    expect(fakeApi.listEvents).not.toHaveBeenCalled();
  });

  it('redirects unauthenticated visitor from /admin to /login and returns after signing in as admin', async () => {
    const user = userEvent.setup();
    const fakeApi = createFakeApi({
      login: vi.fn().mockResolvedValue({ token: 'tok-admin', user: adminUser }),
    });

    render(
      <AuthProvider api={fakeApi} storage={createFakeStorage(null)}>
        <MemoryRouter initialEntries={['/admin']}>
          <AppRoutes />
        </MemoryRouter>
      </AuthProvider>
    );

    expect(
      screen.getByRole('heading', { level: 1, name: 'Welcome to Encore' })
    ).toBeInTheDocument();

    await user.type(screen.getByLabelText('Email'), 'grace@example.com');
    await user.type(screen.getByLabelText('Password'), 'password123');
    await user.click(screen.getByRole('button', { name: 'Sign in' }));

    expect(
      await screen.findByRole('heading', { level: 1, name: 'Event Management' })
    ).toBeInTheDocument();
  });

  it('marks the Admin nav link with aria-current="page" on /admin', async () => {
    render(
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
    expect(screen.getByRole('link', { name: 'Admin' })).toHaveAttribute(
      'aria-current',
      'page'
    );
  });
});
