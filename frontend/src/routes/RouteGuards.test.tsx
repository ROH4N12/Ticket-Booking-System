import { render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes, useLocation } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import { AppRoutes } from '../AppRoutes';
import type { User } from '../api/types';
import { AuthProvider } from '../auth/AuthProvider';
import type { StoredSession } from '../auth/authStorage';
import { AdminRoute } from './AdminRoute';
import { GuestRoute } from './GuestRoute';
import { ProtectedRoute } from './ProtectedRoute';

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

function createFakeStorage(initial: StoredSession | null) {
  return {
    loadSession: vi.fn(() => initial),
    saveSession: vi.fn(),
    clearSession: vi.fn(),
  };
}

function createFakeApi() {
  return {
    login: vi.fn(),
    register: vi.fn(),
    listEvents: vi.fn().mockResolvedValue({ events: [] }),
    searchEvents: vi.fn().mockResolvedValue({ events: [] }),
    createEvent: vi.fn(),
    updateEvent: vi.fn(),
    deleteEvent: vi.fn(),
    addSeats: vi.fn(),
    bookTickets: vi.fn(),
    cancelBooking: vi.fn(),
    myBookings: vi.fn().mockResolvedValue({ bookings: [] }),
  };
}

function LoginLocationProbe() {
  const location = useLocation();
  const state = location.state as { from?: string } | null;
  return (
    <div>
      <span>Login Page</span>
      <span data-testid="from-path">{state?.from ?? ''}</span>
    </div>
  );
}

describe('Route guards and AppRoutes', () => {
  it('ProtectedRoute redirects unauthenticated visitor to /login and preserves original path', () => {
    render(
      <AuthProvider api={createFakeApi()} storage={createFakeStorage(null)}>
        <MemoryRouter initialEntries={['/bookings']}>
          <Routes>
            <Route path="/login" element={<LoginLocationProbe />} />
            <Route
              path="/bookings"
              element={
                <ProtectedRoute>
                  <div>Bookings Content</div>
                </ProtectedRoute>
              }
            />
          </Routes>
        </MemoryRouter>
      </AuthProvider>
    );

    expect(screen.getByText('Login Page')).toBeInTheDocument();
    expect(screen.getByTestId('from-path')).toHaveTextContent('/bookings');
  });

  it('ProtectedRoute renders children for an authenticated user', () => {
    render(
      <AuthProvider
        api={createFakeApi()}
        storage={createFakeStorage({ token: 'tok', user: regularUser })}
      >
        <MemoryRouter initialEntries={['/bookings']}>
          <Routes>
            <Route
              path="/bookings"
              element={
                <ProtectedRoute>
                  <div>Bookings Content</div>
                </ProtectedRoute>
              }
            />
          </Routes>
        </MemoryRouter>
      </AuthProvider>
    );

    expect(screen.getByText('Bookings Content')).toBeInTheDocument();
  });

  it('AdminRoute renders children for an admin user', () => {
    render(
      <AuthProvider
        api={createFakeApi()}
        storage={createFakeStorage({ token: 'tok', user: adminUser })}
      >
        <MemoryRouter initialEntries={['/admin']}>
          <Routes>
            <Route
              path="/admin"
              element={
                <AdminRoute>
                  <div>Admin Console</div>
                </AdminRoute>
              }
            />
          </Routes>
        </MemoryRouter>
      </AuthProvider>
    );

    expect(screen.getByText('Admin Console')).toBeInTheDocument();
  });

  it('AdminRoute renders ForbiddenState with link to /events for a signed-in non-admin', () => {
    render(
      <AuthProvider
        api={createFakeApi()}
        storage={createFakeStorage({ token: 'tok', user: regularUser })}
      >
        <MemoryRouter initialEntries={['/admin']}>
          <Routes>
            <Route
              path="/admin"
              element={
                <AdminRoute>
                  <div>Admin Console</div>
                </AdminRoute>
              }
            />
          </Routes>
        </MemoryRouter>
      </AuthProvider>
    );

    expect(screen.getByText("You don't have access to this page")).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /events/i })).toHaveAttribute(
      'href',
      '/events'
    );
  });

  it('AdminRoute redirects an unauthenticated visitor to /login', () => {
    render(
      <AuthProvider api={createFakeApi()} storage={createFakeStorage(null)}>
        <MemoryRouter initialEntries={['/admin']}>
          <Routes>
            <Route path="/login" element={<LoginLocationProbe />} />
            <Route
              path="/admin"
              element={
                <AdminRoute>
                  <div>Admin Console</div>
                </AdminRoute>
              }
            />
          </Routes>
        </MemoryRouter>
      </AuthProvider>
    );

    expect(screen.getByText('Login Page')).toBeInTheDocument();
  });

  it('GuestRoute redirects an authenticated user from /login to /events', () => {
    render(
      <AuthProvider
        api={createFakeApi()}
        storage={createFakeStorage({ token: 'tok', user: regularUser })}
      >
        <MemoryRouter initialEntries={['/login']}>
          <Routes>
            <Route
              path="/login"
              element={
                <GuestRoute>
                  <div>Login Form</div>
                </GuestRoute>
              }
            />
            <Route path="/events" element={<div>Events Page</div>} />
          </Routes>
        </MemoryRouter>
      </AuthProvider>
    );

    expect(screen.getByText('Events Page')).toBeInTheDocument();
  });

  it('GuestRoute renders children for an unauthenticated visitor', () => {
    render(
      <AuthProvider api={createFakeApi()} storage={createFakeStorage(null)}>
        <MemoryRouter initialEntries={['/login']}>
          <Routes>
            <Route
              path="/login"
              element={
                <GuestRoute>
                  <div>Login Form</div>
                </GuestRoute>
              }
            />
          </Routes>
        </MemoryRouter>
      </AuthProvider>
    );

    expect(screen.getByText('Login Form')).toBeInTheDocument();
  });

  it('renders the not-found page for an unknown path', () => {
    render(
      <AuthProvider
        api={createFakeApi()}
        storage={createFakeStorage({ token: 'tok', user: regularUser })}
      >
        <MemoryRouter initialEntries={['/does-not-exist']}>
          <AppRoutes />
        </MemoryRouter>
      </AuthProvider>
    );

    expect(screen.getByText(/not found/i)).toBeInTheDocument();
  });

  it('redirects "/" to /events and then to /login when signed out', () => {
    render(
      <AuthProvider api={createFakeApi()} storage={createFakeStorage(null)}>
        <MemoryRouter initialEntries={['/']}>
          <AppRoutes />
        </MemoryRouter>
      </AuthProvider>
    );

    expect(
      screen.getByRole('heading', { name: /welcome to encore/i })
    ).toBeInTheDocument();
  });
});
