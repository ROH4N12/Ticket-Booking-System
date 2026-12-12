import { Link, Navigate, Route, Routes } from 'react-router-dom';
import { AppShell } from './components/AppShell';
import { GlowBackground } from './components/GlowBackground';
import { AdminRoute } from './routes/AdminRoute';
import { GuestRoute } from './routes/GuestRoute';
import { ProtectedRoute } from './routes/ProtectedRoute';

function LoginPlaceholder() {
  return (
    <main className="flex min-h-screen items-center justify-center p-6">
      <GlowBackground />
      <div className="glass rounded-2xl p-8 text-center">
        <h1 className="font-display text-2xl font-semibold text-ivory">Sign in</h1>
        <p className="mt-2 text-sm text-mist">Authentication form will be built here.</p>
      </div>
    </main>
  );
}

function PagePlaceholder({ title, description }: { title: string; description: string }) {
  return (
    <section className="glass rounded-2xl p-8">
      <h1 className="font-display text-2xl font-semibold text-ivory">{title}</h1>
      <p className="mt-2 text-sm text-mist">{description}</p>
    </section>
  );
}

function NotFoundPage() {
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
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/events" replace />} />
      <Route
        path="/login"
        element={
          <GuestRoute>
            <LoginPlaceholder />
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
        <Route
          path="/events"
          element={
            <PagePlaceholder
              title="Events"
              description="Upcoming events dashboard and search will be built here."
            />
          }
        />
        <Route
          path="/bookings"
          element={
            <PagePlaceholder
              title="My Bookings"
              description="Your booked tickets and cancellations will be built here."
            />
          }
        />
        <Route
          path="/admin"
          element={
            <AdminRoute>
              <PagePlaceholder
                title="Admin"
                description="Event creation, updates, deletion, and seat management will be built here."
              />
            </AdminRoute>
          }
        />
      </Route>
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}
