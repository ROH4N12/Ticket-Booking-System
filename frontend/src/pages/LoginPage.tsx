import {
  AlertCircle,
  Eye,
  EyeOff,
  Lock,
  Mail,
  Ticket,
  User as UserIcon,
} from 'lucide-react';
import { useRef, useState, type FormEvent } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { ApiError, friendlyMessage } from '../api/client';
import { useAuth } from '../auth/AuthProvider';
import { GlowBackground } from '../components/GlowBackground';
import { useDocumentTitle } from '../hooks/useDocumentTitle';

type AuthMode = 'login' | 'register';

interface FieldErrors {
  name?: string;
  email?: string;
  password?: string;
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function mapAuthError(error: unknown): { fieldEmail?: string; alert?: string } {
  if (error instanceof ApiError) {
    if (error.code === 'EMAIL_ALREADY_REGISTERED') {
      return { fieldEmail: 'This email is already registered' };
    }
    if (error.code === 'NETWORK_ERROR') {
      return { alert: "Can't reach the server. Check your connection and try again." };
    }
    return { alert: friendlyMessage(error) };
  }
  return { alert: 'Something went wrong. Try again.' };
}

export function LoginPage() {
  const { login, register, sessionExpired } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const redirectTo = (location.state as { from?: string } | null)?.from || '/events';

  const [mode, setMode] = useState<AuthMode>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [alertMessage, setAlertMessage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useDocumentTitle(mode === 'register' ? 'Register' : 'Sign in');

  const nameRef = useRef<HTMLInputElement>(null);
  const emailRef = useRef<HTMLInputElement>(null);
  const passwordRef = useRef<HTMLInputElement>(null);

  function switchMode(nextMode: AuthMode) {
    if (nextMode === mode) {
      return;
    }
    setMode(nextMode);
    setErrors({});
    setAlertMessage(null);
    setShowPassword(false);
  }

  function validate(): FieldErrors {
    const nextErrors: FieldErrors = {};
    const trimmedEmail = email.trim();

    if (mode === 'register' && name.trim().length === 0) {
      nextErrors.name = 'Enter your name';
    }

    if (trimmedEmail.length === 0) {
      nextErrors.email = 'Enter your email';
    } else if (!EMAIL_PATTERN.test(trimmedEmail)) {
      nextErrors.email = 'Enter a valid email address';
    }

    if (mode === 'login') {
      if (password.length === 0) {
        nextErrors.password = 'Enter your password';
      }
    } else if (password.length < 8) {
      nextErrors.password = 'Password must be at least 8 characters';
    }

    return nextErrors;
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isSubmitting) {
      return;
    }

    const validationErrors = validate();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      setAlertMessage(null);

      if (validationErrors.name) {
        nameRef.current?.focus();
      } else if (validationErrors.email) {
        emailRef.current?.focus();
      } else if (validationErrors.password) {
        passwordRef.current?.focus();
      }
      return;
    }

    setErrors({});
    setAlertMessage(null);
    setIsSubmitting(true);

    try {
      if (mode === 'login') {
        await login(email.trim(), password);
      } else {
        await register(name.trim(), email.trim(), password);
      }
      navigate(redirectTo, { replace: true });
    } catch (error) {
      const mapped = mapAuthError(error);
      if (mapped.fieldEmail) {
        setErrors({ email: mapped.fieldEmail });
      }
      if (mapped.alert) {
        setAlertMessage(mapped.alert);
      }
      if (error instanceof ApiError && error.code === 'INVALID_CREDENTIALS') {
        setPassword('');
      }
    } finally {
      setIsSubmitting(false);
    }
  }

  const submitLabel =
    mode === 'login'
      ? isSubmitting
        ? 'Signing in…'
        : 'Sign in'
      : isSubmitting
        ? 'Creating account…'
        : 'Register';

  return (
    <main className="flex min-h-screen items-center justify-center px-4 py-10 text-ivory">
      <GlowBackground />

      <section className="glass-strong w-full max-w-sm rounded-2xl p-7 sm:p-8">
        <div className="flex flex-col items-center text-center">
          <span className="flex h-10 w-10 items-center justify-center rounded-full border border-brass/30 bg-brass/15 text-brass">
            <Ticket className="h-5 w-5" aria-hidden="true" />
          </span>
          <h1 className="mt-4 font-display text-2xl font-semibold text-ivory">
            Welcome to Encore
          </h1>
          <p className="mt-1.5 text-sm text-mist">
            Sign in or create an account to book live events.
          </p>
        </div>

        {sessionExpired && (
          <div
            role="status"
            className="mt-5 rounded-xl border border-ember/50 bg-ember/20 px-4 py-2.5 text-sm text-ivory"
          >
            Session expired, please sign in again
          </div>
        )}

        <div
          role="tablist"
          aria-label="Authentication mode"
          className="mt-6 grid grid-cols-2 rounded-full border border-white/15 bg-input p-1"
        >
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'login'}
            onClick={() => switchMode('login')}
            className={`rounded-full border px-4 py-1.5 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brass ${
              mode === 'login'
                ? 'border-white/15 bg-white/15 text-ivory shadow-sm'
                : 'border-transparent text-mist hover:text-ivory'
            }`}
          >
            Sign in
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'register'}
            onClick={() => switchMode('register')}
            className={`rounded-full border px-4 py-1.5 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brass ${
              mode === 'register'
                ? 'border-white/15 bg-white/15 text-ivory shadow-sm'
                : 'border-transparent text-mist hover:text-ivory'
            }`}
          >
            Register
          </button>
        </div>

        {alertMessage && (
          <div
            role="alert"
            className="mt-5 flex items-center gap-2 rounded-xl border border-soldout/40 bg-danger/85 px-3.5 py-2.5 text-sm text-ivory"
          >
            <AlertCircle className="h-4 w-4 shrink-0 text-ivory" aria-hidden="true" />
            <span>{alertMessage}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} noValidate className="mt-5 space-y-4">
          {mode === 'register' && (
            <div>
              <label
                htmlFor="auth-name"
                className="block text-xs font-medium text-ivory"
              >
                Name
              </label>
              <div className="relative mt-1.5">
                <UserIcon
                  className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-mist"
                  aria-hidden="true"
                />
                <input
                  ref={nameRef}
                  id="auth-name"
                  type="text"
                  autoComplete="name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  aria-invalid={errors.name ? true : undefined}
                  aria-describedby={errors.name ? 'auth-name-error' : undefined}
                  placeholder="Elena R."
                  className={`w-full rounded-xl border bg-input py-2.5 pr-4 pl-10 text-sm text-ivory transition-colors placeholder:text-mist/60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brass ${
                    errors.name
                      ? 'border-soldout/60'
                      : 'border-white/15 hover:border-white/25'
                  }`}
                />
              </div>
              {errors.name && (
                <p
                  id="auth-name-error"
                  className="mt-1.5 flex items-center gap-1.5 text-xs text-soldout"
                >
                  <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>{errors.name}</span>
                </p>
              )}
            </div>
          )}

          <div>
            <label
              htmlFor="auth-email"
              className="block text-xs font-medium text-ivory"
            >
              Email
            </label>
            <div className="relative mt-1.5">
              <Mail
                className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-mist"
                aria-hidden="true"
              />
              <input
                ref={emailRef}
                id="auth-email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                aria-invalid={errors.email ? true : undefined}
                aria-describedby={errors.email ? 'auth-email-error' : undefined}
                placeholder="elena@encore.events"
                className={`w-full rounded-xl border bg-input py-2.5 pr-4 pl-10 text-sm text-ivory transition-colors placeholder:text-mist/60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brass ${
                  errors.email
                    ? 'border-soldout/60'
                    : 'border-white/15 hover:border-white/25'
                }`}
              />
            </div>
            {errors.email && (
              <p
                id="auth-email-error"
                className="mt-1.5 flex items-center gap-1.5 text-xs text-soldout"
              >
                <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>{errors.email}</span>
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="auth-password"
              className="block text-xs font-medium text-ivory"
            >
              Password
            </label>
            <div className="relative mt-1.5">
              <Lock
                className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-mist"
                aria-hidden="true"
              />
              <input
                ref={passwordRef}
                id="auth-password"
                type={showPassword ? 'text' : 'password'}
                autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                aria-invalid={errors.password ? true : undefined}
                aria-describedby={errors.password ? 'auth-password-error' : undefined}
                placeholder="Enter your password"
                className={`w-full rounded-xl border bg-input py-2.5 pr-11 pl-10 text-sm text-ivory transition-colors placeholder:text-mist/60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brass ${
                  errors.password
                    ? 'border-soldout/60'
                    : 'border-white/15 hover:border-white/25'
                }`}
              />
              <button
                type="button"
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                onClick={() => setShowPassword((prev) => !prev)}
                className="absolute top-1/2 right-1 inline-flex min-h-11 min-w-11 -translate-y-1/2 items-center justify-center rounded-full p-1.5 text-mist hover:text-ivory focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brass sm:right-2.5 sm:min-h-0 sm:min-w-0"
              >
                {showPassword ? (
                  <EyeOff className="h-4 w-4" aria-hidden="true" />
                ) : (
                  <Eye className="h-4 w-4" aria-hidden="true" />
                )}
              </button>
            </div>
            {mode === 'register' && (
              <p className="mt-1.5 text-xs text-mist">At least 8 characters</p>
            )}
            {errors.password && (
              <p
                id="auth-password-error"
                className="mt-1.5 flex items-center gap-1.5 text-xs text-soldout"
              >
                <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>{errors.password}</span>
              </p>
            )}
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="mt-2 w-full rounded-full bg-brass px-5 py-2.5 text-sm font-semibold text-ink transition-opacity hover:opacity-95 disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brass"
          >
            {submitLabel}
          </button>
        </form>
      </section>
    </main>
  );
}
