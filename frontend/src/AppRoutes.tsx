import { useEffect, useRef } from 'react';
import { Link, Navigate, Route, Routes } from 'react-router-dom';
import { useAuth } from './auth/AuthProvider';
import { AppShell } from './components/AppShell';
import { GlowBackground } from './components/GlowBackground';
import { useToast } from './components/toast/ToastProvider';
import { useDocumentTitle } from './hooks/useDocumentTitle';
import { AdminEventsRoute } from './pages/AdminEventsRoute';
import { EventsRoute } from './pages/EventsRoute';
import { LoginPage } from './pages/LoginPage';
import { MyBookingsPage } from './pages/MyBookingsPage';
import { AdminRoute } from './routes/AdminRoute';
import { GuestRoute } from './routes/GuestRoute';
import { ProtectedRoute } from './routes/ProtectedRoute';

function NotFoundPage() {
  useDocumentTitle('Page not found');
  return (
    <main className="flex min-h-screen items-center justify-center p-6">
      <GlowBackground />
      <div className="glass rounded-2xl p-8 text-center">
        <h1 className="font-display text-2xl font-semibold text-ivory">Page not found</h1>
        <p className="mt-2 text-sm text-mist">The requested page does not exist.</p>
        <Link
          to="/events"
          className="mt-5 inline-flex rounded-full bg-brass px-5 py-2 text-sm font-semibold text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brass"
        >
          Go to Events
        </Link>
      </div>
    </main>
  );
}

export function AppRoutes() {
  const { user, token } = useAuth();
  const { clearToasts } = useToast();
  const prevAuthKeyRef = useRef<string | null | undefined>(undefined);

  useEffect(() => {
    const authKey = user && token ? `${user.id}:${token}` : null;
    if (
      prevAuthKeyRef.current !== undefined &&
      prevAuthKeyRef.current !== authKey
    ) {
      clearToasts();
    }
    prevAuthKeyRef.current = authKey;
  }, [user, token, clearToasts]);

  return (
    <Routes>
      <Route path="/" element={<Navigate to="/events" replace />} />
      <Route
        path="/login"
        element={
          <GuestRoute>
            <LoginPage />
          </GuestRoute>
        }
      />
      <Route
        element={
          <ProtectedRoute>
            <AppShell />
          </ProtectedRoute>
        }
      >
        <Route path="/events" element={<EventsRoute />} />
        <Route path="/bookings" element={<MyBookingsPage />} />
        <Route
          path="/admin"
          element={
            <AdminRoute>
              <AdminEventsRoute />
            </AdminRoute>
          }
        />
      </Route>
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}
