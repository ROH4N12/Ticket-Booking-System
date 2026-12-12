import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { describe, expect, it, test, vi } from 'vitest';
import { ApiError } from '../api/client';
import { AuthProvider } from '../auth/AuthProvider';
import { GuestRoute } from '../routes/GuestRoute';
import { ProtectedRoute } from '../routes/ProtectedRoute';
import {
  createFakeApi,
  createFakeStorage,
  regularUser,
} from '../test/authTestHelpers';
import { LoginPage } from './LoginPage';

function renderLoginPage(options?: {
  initialEntry?: string | { pathname: string; state?: { from?: string } };
  apiOverrides?: Record<string, unknown>;
  storedSession?: { token: string; user: typeof regularUser } | null;
  onCaptureUnauthorized?: (fn: () => void) => void;
}) {
  const storage = createFakeStorage(options?.storedSession ?? null);
  const fakeApi = createFakeApi(options?.apiOverrides);
  const initialEntries = [options?.initialEntry ?? '/login'];

  const view = render(
    <AuthProvider
      api={({ onUnauthorized }) => {
        options?.onCaptureUnauthorized?.(onUnauthorized);
        return fakeApi;
      }}
      storage={storage}
    >
      <MemoryRouter initialEntries={initialEntries}>
        <Routes>
          <Route
            path="/login"
            element={
              <GuestRoute>
                <LoginPage />
              </GuestRoute>
            }
          />
          <Route
            path="/events"
            element={
              <ProtectedRoute>
                <div>Events Page</div>
              </ProtectedRoute>
            }
          />
          <Route path="/bookings" element={<div>Bookings Page</div>} />
        </Routes>
      </MemoryRouter>
    </AuthProvider>
  );

  return { ...view, fakeApi, storage };
}

describe('LoginPage', () => {
  it('renders a level-one heading "Welcome to Encore"', () => {
    renderLoginPage();

    expect(
      screen.getByRole('heading', { level: 1, name: 'Welcome to Encore' })
    ).toBeInTheDocument();
  });

  it('shows Sign in view by default with Email, Password, and Sign in button', () => {
    renderLoginPage();

    expect(screen.getByLabelText('Email')).toBeInTheDocument();
    expect(screen.getByLabelText('Password')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Sign in' })).toBeInTheDocument();
  });

  it('renders a tablist with Sign in and Register tabs and aria-selected true on active tab', () => {
    renderLoginPage();

    const tablist = screen.getByRole('tablist');
    expect(tablist).toBeInTheDocument();
    const signInTab = screen.getByRole('tab', { name: 'Sign in' });
    const registerTab = screen.getByRole('tab', { name: 'Register' });
    expect(signInTab).toHaveAttribute('aria-selected', 'true');
    expect(registerTab).toHaveAttribute('aria-selected', 'false');
  });

  it('shows Name, Email, Password, helper text, and Register button when Register tab is selected', async () => {
    const user = userEvent.setup();
    renderLoginPage();

    await user.click(screen.getByRole('tab', { name: 'Register' }));

    expect(screen.getByRole('tab', { name: 'Register' })).toHaveAttribute(
      'aria-selected',
      'true'
    );
    expect(screen.getByLabelText('Name')).toBeInTheDocument();
    expect(screen.getByLabelText('Email')).toBeInTheDocument();
    expect(screen.getByLabelText('Password')).toBeInTheDocument();
    expect(screen.getByText('At least 8 characters')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Register' })).toBeInTheDocument();
  });

  it('toggles password visibility between password and text', async () => {
    const user = userEvent.setup();
    renderLoginPage();

    const passwordInput = screen.getByLabelText('Password');
    expect(passwordInput).toHaveAttribute('type', 'password');

    await user.click(screen.getByRole('button', { name: 'Show password' }));
    expect(passwordInput).toHaveAttribute('type', 'text');

    await user.click(screen.getByRole('button', { name: 'Hide password' }));
    expect(passwordInput).toHaveAttribute('type', 'password');
  });

  it('sets expected autocomplete attributes on inputs in Sign in and Register views', async () => {
    const user = userEvent.setup();
    renderLoginPage();

    expect(screen.getByLabelText('Email')).toHaveAttribute('autocomplete', 'email');
    expect(screen.getByLabelText('Password')).toHaveAttribute(
      'autocomplete',
      'current-password'
    );

    await user.click(screen.getByRole('tab', { name: 'Register' }));

    expect(screen.getByLabelText('Name')).toHaveAttribute('autocomplete', 'name');
    expect(screen.getByLabelText('Email')).toHaveAttribute('autocomplete', 'email');
    expect(screen.getByLabelText('Password')).toHaveAttribute(
      'autocomplete',
      'new-password'
    );
  });

  it('does not render Forgot password link or Keep me signed in checkbox', () => {
    renderLoginPage();

    expect(screen.queryByText(/forgot password/i)).not.toBeInTheDocument();
    expect(screen.queryByLabelText(/keep me signed in/i)).not.toBeInTheDocument();
  });

  it('shows "Session expired, please sign in again" when sessionExpired is true', () => {
    let triggerUnauthorized: (() => void) | undefined;
    renderLoginPage({
      initialEntry: '/events',
      storedSession: { token: 'old-tok', user: regularUser },
      onCaptureUnauthorized: (fn) => {
        triggerUnauthorized = fn;
      },
    });

    act(() => {
      triggerUnauthorized?.();
    });

    expect(
      screen.getByText('Session expired, please sign in again')
    ).toBeInTheDocument();
  });

  it('shows field validation errors when submitting an empty Sign in form', async () => {
    const user = userEvent.setup();
    const { fakeApi } = renderLoginPage();

    await user.click(screen.getByRole('button', { name: 'Sign in' }));

    expect(screen.getByText('Enter your email')).toBeInTheDocument();
    expect(screen.getByText('Enter your password')).toBeInTheDocument();
    expect(fakeApi.login).not.toHaveBeenCalled();
  });

  test.each(['abc', 'a@b', 'a b@c.com'])(
    'shows "Enter a valid email address" for malformed email %p',
    async (badEmail) => {
      const user = userEvent.setup();
      const { fakeApi } = renderLoginPage();

      await user.type(screen.getByLabelText('Email'), badEmail);
      await user.type(screen.getByLabelText('Password'), 'secret123');
      await user.click(screen.getByRole('button', { name: 'Sign in' }));

      expect(screen.getByText('Enter a valid email address')).toBeInTheDocument();
      expect(fakeApi.login).not.toHaveBeenCalled();
    }
  );

  it('focuses the first invalid field after a failed submit', async () => {
    const user = userEvent.setup();
    renderLoginPage();

    await user.type(screen.getByLabelText('Email'), 'ada@example.com');
    await user.click(screen.getByRole('button', { name: 'Sign in' }));

    expect(screen.getByLabelText('Password')).toHaveFocus();
  });

  it('sets aria-invalid and aria-describedby on invalid fields and omits them on valid fields', async () => {
    const user = userEvent.setup();
    renderLoginPage();

    await user.type(screen.getByLabelText('Email'), 'ada@example.com');
    await user.click(screen.getByRole('button', { name: 'Sign in' }));

    const emailInput = screen.getByLabelText('Email');
    const passwordInput = screen.getByLabelText('Password');

    expect(emailInput).not.toHaveAttribute('aria-invalid', 'true');
    expect(passwordInput).toHaveAttribute('aria-invalid', 'true');

    const describedById = passwordInput.getAttribute('aria-describedby');
    expect(describedById).toBeTruthy();
    expect(document.getElementById(describedById!)).toHaveTextContent(
      'Enter your password'
    );
  });

  it('shows "Enter your name" when registering with an empty name', async () => {
    const user = userEvent.setup();
    const { fakeApi } = renderLoginPage();

    await user.click(screen.getByRole('tab', { name: 'Register' }));
    await user.type(screen.getByLabelText('Email'), 'ada@example.com');
    await user.type(screen.getByLabelText('Password'), 'password123');
    await user.click(screen.getByRole('button', { name: 'Register' }));

    expect(screen.getByText('Enter your name')).toBeInTheDocument();
    expect(fakeApi.register).not.toHaveBeenCalled();
  });

  it('requires at least 8 characters for Register password and accepts 8 characters', async () => {
    const user = userEvent.setup();
    const { fakeApi } = renderLoginPage();

    await user.click(screen.getByRole('tab', { name: 'Register' }));
    await user.type(screen.getByLabelText('Name'), 'Ada');
    await user.type(screen.getByLabelText('Email'), 'ada@example.com');
    await user.type(screen.getByLabelText('Password'), '1234567');
    await user.click(screen.getByRole('button', { name: 'Register' }));

    expect(
      screen.getByText('Password must be at least 8 characters')
    ).toBeInTheDocument();
    expect(fakeApi.register).not.toHaveBeenCalled();

    await user.clear(screen.getByLabelText('Password'));
    await user.type(screen.getByLabelText('Password'), '12345678');
    await user.click(screen.getByRole('button', { name: 'Register' }));

    expect(fakeApi.register).toHaveBeenCalledTimes(1);
  });

  it('does not block a 3-character password on Sign in and calls the API', async () => {
    const user = userEvent.setup();
    const { fakeApi } = renderLoginPage();

    await user.type(screen.getByLabelText('Email'), 'ada@example.com');
    await user.type(screen.getByLabelText('Password'), 'abc');
    await user.click(screen.getByRole('button', { name: 'Sign in' }));

    expect(fakeApi.login).toHaveBeenCalledWith({
      email: 'ada@example.com',
      password: 'abc',
    });
  });

  it('calls login with trimmed email and exact password as typed', async () => {
    const user = userEvent.setup();
    const { fakeApi } = renderLoginPage();

    await user.type(screen.getByLabelText('Email'), '  ada@example.com  ');
    await user.type(screen.getByLabelText('Password'), '  Pass123! ');
    await user.click(screen.getByRole('button', { name: 'Sign in' }));

    expect(fakeApi.login).toHaveBeenCalledWith({
      email: 'ada@example.com',
      password: '  Pass123! ',
    });
  });

  it('navigates to /events on Sign in success when no original path was saved', async () => {
    const user = userEvent.setup();
    renderLoginPage();

    await user.type(screen.getByLabelText('Email'), 'ada@example.com');
    await user.type(screen.getByLabelText('Password'), 'password123');
    await user.click(screen.getByRole('button', { name: 'Sign in' }));

    expect(await screen.findByText('Events Page')).toBeInTheDocument();
  });

  it('navigates to the saved original path on Sign in success', async () => {
    const user = userEvent.setup();
    renderLoginPage({
      initialEntry: { pathname: '/login', state: { from: '/bookings' } },
    });

    await user.type(screen.getByLabelText('Email'), 'ada@example.com');
    await user.type(screen.getByLabelText('Password'), 'password123');
    await user.click(screen.getByRole('button', { name: 'Sign in' }));

    expect(await screen.findByText('Bookings Page')).toBeInTheDocument();
  });

  it('disables Sign in button with "Signing in…" while pending and prevents duplicate submits', async () => {
    const user = userEvent.setup();
    let resolveLogin!: (value: { token: string; user: typeof regularUser }) => void;
    const loginMock = vi.fn(
      () =>
        new Promise<{ token: string; user: typeof regularUser }>((resolve) => {
          resolveLogin = resolve;
        })
    );
    renderLoginPage({ apiOverrides: { login: loginMock } });

    await user.type(screen.getByLabelText('Email'), 'ada@example.com');
    await user.type(screen.getByLabelText('Password'), 'password123');

    const submitButton = screen.getByRole('button', { name: 'Sign in' });
    await user.click(submitButton);

    expect(submitButton).toBeDisabled();
    expect(submitButton).toHaveTextContent('Signing in…');

    await user.click(submitButton);
    expect(loginMock).toHaveBeenCalledTimes(1);

    await act(async () => {
      resolveLogin({ token: 'tok-1', user: regularUser });
    });
  });

  it('re-enables Sign in button after a failed login attempt', async () => {
    const user = userEvent.setup();
    renderLoginPage({
      apiOverrides: {
        login: vi
          .fn()
          .mockRejectedValue(
            new ApiError(401, 'INVALID_CREDENTIALS', 'Invalid credentials')
          ),
      },
    });

    await user.type(screen.getByLabelText('Email'), 'ada@example.com');
    await user.type(screen.getByLabelText('Password'), 'wrongpass');
    await user.click(screen.getByRole('button', { name: 'Sign in' }));

    const submitButton = await screen.findByRole('button', { name: 'Sign in' });
    expect(submitButton).toBeEnabled();
  });

  it('shows alert, clears password, and keeps email on INVALID_CREDENTIALS', async () => {
    const user = userEvent.setup();
    renderLoginPage({
      apiOverrides: {
        login: vi
          .fn()
          .mockRejectedValue(
            new ApiError(401, 'INVALID_CREDENTIALS', 'Invalid credentials')
          ),
      },
    });

    await user.type(screen.getByLabelText('Email'), 'ada@example.com');
    await user.type(screen.getByLabelText('Password'), 'wrongpass');
    await user.click(screen.getByRole('button', { name: 'Sign in' }));

    const alert = await screen.findByRole('alert');
    expect(alert).toHaveTextContent('Invalid email or password');
    expect(screen.getByLabelText('Email')).toHaveValue('ada@example.com');
    expect(screen.getByLabelText('Password')).toHaveValue('');
  });

  it('shows connection message on NETWORK_ERROR', async () => {
    const user = userEvent.setup();
    renderLoginPage({
      apiOverrides: {
        login: vi
          .fn()
          .mockRejectedValue(new ApiError(0, 'NETWORK_ERROR', 'Network error')),
      },
    });

    await user.type(screen.getByLabelText('Email'), 'ada@example.com');
    await user.type(screen.getByLabelText('Password'), 'password123');
    await user.click(screen.getByRole('button', { name: 'Sign in' }));

    expect(await screen.findByRole('alert')).toHaveTextContent(
      "Can't reach the server. Check your connection and try again."
    );
  });

  it('shows fallback message on an unknown error', async () => {
    const user = userEvent.setup();
    renderLoginPage({
      apiOverrides: {
        login: vi
          .fn()
          .mockRejectedValue(new ApiError(500, 'INTERNAL_SERVER_ERROR', 'Boom')),
      },
    });

    await user.type(screen.getByLabelText('Email'), 'ada@example.com');
    await user.type(screen.getByLabelText('Password'), 'password123');
    await user.click(screen.getByRole('button', { name: 'Sign in' }));

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Something went wrong. Try again.'
    );
  });

  it('stays on /login with no session-expired message when server returns an error', async () => {
    const user = userEvent.setup();
    const { storage } = renderLoginPage({
      apiOverrides: {
        login: vi
          .fn()
          .mockRejectedValue(
            new ApiError(401, 'INVALID_CREDENTIALS', 'Invalid credentials')
          ),
      },
    });

    await user.type(screen.getByLabelText('Email'), 'ada@example.com');
    await user.type(screen.getByLabelText('Password'), 'wrongpass');
    await user.click(screen.getByRole('button', { name: 'Sign in' }));

    await screen.findByRole('alert');
    expect(storage.saveSession).not.toHaveBeenCalled();
    expect(
      screen.queryByText('Session expired, please sign in again')
    ).not.toBeInTheDocument();
  });

  it('register calls register with trimmed name/email and password, then login in order', async () => {
    const user = userEvent.setup();
    const callOrder: string[] = [];
    const registerMock = vi.fn(async () => {
      callOrder.push('register');
      return regularUser;
    });
    const loginMock = vi.fn(async () => {
      callOrder.push('login');
      return { token: 'tok-1', user: regularUser };
    });

    renderLoginPage({
      apiOverrides: { register: registerMock, login: loginMock },
    });

    await user.click(screen.getByRole('tab', { name: 'Register' }));
    await user.type(screen.getByLabelText('Name'), '  Ada Lovelace  ');
    await user.type(screen.getByLabelText('Email'), '  ada@example.com  ');
    await user.type(screen.getByLabelText('Password'), 'password123');
    await user.click(screen.getByRole('button', { name: 'Register' }));

    await screen.findByText('Events Page');
    expect(registerMock).toHaveBeenCalledWith({
      name: 'Ada Lovelace',
      email: 'ada@example.com',
      password: 'password123',
    });
    expect(loginMock).toHaveBeenCalledWith({
      email: 'ada@example.com',
      password: 'password123',
    });
    expect(callOrder).toEqual(['register', 'login']);
  });

  it('navigates to saved original path after Register success', async () => {
    const user = userEvent.setup();
    renderLoginPage({
      initialEntry: { pathname: '/login', state: { from: '/bookings' } },
    });

    await user.click(screen.getByRole('tab', { name: 'Register' }));
    await user.type(screen.getByLabelText('Name'), 'Ada Lovelace');
    await user.type(screen.getByLabelText('Email'), 'ada@example.com');
    await user.type(screen.getByLabelText('Password'), 'password123');
    await user.click(screen.getByRole('button', { name: 'Register' }));

    expect(await screen.findByText('Bookings Page')).toBeInTheDocument();
  });

  it('shows inline error under email, sets aria-invalid, skips login, and keeps typed values on EMAIL_ALREADY_REGISTERED', async () => {
    const user = userEvent.setup();
    const loginMock = vi.fn();
    renderLoginPage({
      apiOverrides: {
        register: vi
          .fn()
          .mockRejectedValue(
            new ApiError(
              409,
              'EMAIL_ALREADY_REGISTERED',
              'Email is already registered'
            )
          ),
        login: loginMock,
      },
    });

    await user.click(screen.getByRole('tab', { name: 'Register' }));
    await user.type(screen.getByLabelText('Name'), 'Ada Lovelace');
    await user.type(screen.getByLabelText('Email'), 'ada@example.com');
    await user.type(screen.getByLabelText('Password'), 'password123');
    await user.click(screen.getByRole('button', { name: 'Register' }));

    expect(
      await screen.findByText('This email is already registered')
    ).toBeInTheDocument();
    expect(screen.getByLabelText('Email')).toHaveAttribute('aria-invalid', 'true');
    expect(loginMock).not.toHaveBeenCalled();
    expect(screen.getByLabelText('Name')).toHaveValue('Ada Lovelace');
    expect(screen.getByLabelText('Email')).toHaveValue('ada@example.com');
    expect(screen.getByLabelText('Password')).toHaveValue('password123');
  });

  it('shows server message in role alert banner on VALIDATION_ERROR', async () => {
    const user = userEvent.setup();
    renderLoginPage({
      apiOverrides: {
        register: vi
          .fn()
          .mockRejectedValue(
            new ApiError(400, 'VALIDATION_ERROR', 'Name contains invalid characters')
          ),
      },
    });

    await user.click(screen.getByRole('tab', { name: 'Register' }));
    await user.type(screen.getByLabelText('Name'), 'Ada');
    await user.type(screen.getByLabelText('Email'), 'ada@example.com');
    await user.type(screen.getByLabelText('Password'), 'password123');
    await user.click(screen.getByRole('button', { name: 'Register' }));

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Name contains invalid characters'
    );
  });

  it('disables Register button with "Creating account…" while pending', async () => {
    const user = userEvent.setup();
    let resolveRegister!: (user: typeof regularUser) => void;
    renderLoginPage({
      apiOverrides: {
        register: vi.fn(
          () =>
            new Promise<typeof regularUser>((resolve) => {
              resolveRegister = resolve;
            })
        ),
      },
    });

    await user.click(screen.getByRole('tab', { name: 'Register' }));
    await user.type(screen.getByLabelText('Name'), 'Ada');
    await user.type(screen.getByLabelText('Email'), 'ada@example.com');
    await user.type(screen.getByLabelText('Password'), 'password123');

    const submitButton = screen.getByRole('button', { name: 'Register' });
    await user.click(submitButton);

    expect(submitButton).toBeDisabled();
    expect(submitButton).toHaveTextContent('Creating account…');

    await act(async () => {
      resolveRegister(regularUser);
    });
  });

  it('switching tabs clears errors and alert banner while keeping typed email', async () => {
    const user = userEvent.setup();
    renderLoginPage({
      apiOverrides: {
        login: vi
          .fn()
          .mockRejectedValue(
            new ApiError(401, 'INVALID_CREDENTIALS', 'Invalid credentials')
          ),
      },
    });

    await user.type(screen.getByLabelText('Email'), 'ada@example.com');
    await user.type(screen.getByLabelText('Password'), 'wrongpass');
    await user.click(screen.getByRole('button', { name: 'Sign in' }));
    await screen.findByRole('alert');

    await user.click(screen.getByRole('tab', { name: 'Register' }));

    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    expect(screen.getByLabelText('Email')).toHaveValue('ada@example.com');
  });

  it('switching tabs resets password visibility to hidden', async () => {
    const user = userEvent.setup();
    renderLoginPage();

    await user.click(screen.getByRole('button', { name: 'Show password' }));
    expect(screen.getByLabelText('Password')).toHaveAttribute('type', 'text');

    await user.click(screen.getByRole('tab', { name: 'Register' }));

    expect(screen.getByLabelText('Password')).toHaveAttribute('type', 'password');
    expect(
      screen.getByRole('button', { name: 'Show password' })
    ).toBeInTheDocument();
  });

  it('redirects an authenticated visitor on /login to /events via GuestRoute', () => {
    renderLoginPage({
      storedSession: { token: 'existing-tok', user: regularUser },
    });

    expect(screen.getByText('Events Page')).toBeInTheDocument();
  });
});
