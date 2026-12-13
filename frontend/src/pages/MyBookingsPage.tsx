import { Ticket } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ApiError, friendlyMessage } from '../api/client';
import type { BookingDto } from '../api/types';
import { useAuth } from '../auth/AuthProvider';
import { BookingCard } from '../components/BookingCard';
import { BookingCardSkeleton } from '../components/BookingCardSkeleton';
import { CancelBookingDialog } from '../components/CancelBookingDialog';
import { useToast } from '../components/toast/ToastProvider';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { useNow } from '../hooks/useNow';

export interface MyBookingsPageProps {
  now?: Date;
}

function formatError(error: unknown): string {
  if (error instanceof ApiError && error.code === 'NETWORK_ERROR') {
    return "Can't reach the server. Check your connection and try again.";
  }
  return friendlyMessage(error);
}

export function MyBookingsPage({ now: injectedNow }: MyBookingsPageProps) {
  const { api } = useAuth();
  const { showToast } = useToast();
  const now = useNow(injectedNow);
  useDocumentTitle('My Bookings');

  const [bookings, setBookings] = useState<BookingDto[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [selectedBooking, setSelectedBooking] = useState<BookingDto | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  const requestCounterRef = useRef(0);
  const isMountedRef = useRef(true);
  const openerRef = useRef<HTMLElement | null>(null);
  const pageHeadingRef = useRef<HTMLHeadingElement>(null);
  const closeFocusTargetRef = useRef<'opener' | 'page' | number>('opener');
  const wasDialogOpenRef = useRef(false);

  const loadBookings = useCallback(() => {
    const requestId = ++requestCounterRef.current;
    setIsLoading(true);
    setErrorMessage(null);

    api
      .myBookings()
      .then((res) => {
        if (!isMountedRef.current || requestId !== requestCounterRef.current) {
          return;
        }
        setBookings(res.bookings);
        setIsLoading(false);
      })
      .catch((err) => {
        if (!isMountedRef.current || requestId !== requestCounterRef.current) {
          return;
        }
        setErrorMessage(formatError(err));
        setIsLoading(false);
      });
  }, [api]);

  useEffect(() => {
    isMountedRef.current = true;
    loadBookings();
    return () => {
      isMountedRef.current = false;
    };
  }, [loadBookings]);

  useEffect(() => {
    if (selectedBooking) {
      wasDialogOpenRef.current = true;
      return;
    }
    if (!wasDialogOpenRef.current) {
      return;
    }
    wasDialogOpenRef.current = false;

    const target = closeFocusTargetRef.current;
    if (typeof target === 'number') {
      const rowHeading = document.querySelector<HTMLElement>(
        `[data-booking-heading="${target}"]`
      );
      if (rowHeading) {
        rowHeading.focus();
        return;
      }
      pageHeadingRef.current?.focus();
      return;
    }

    if (
      target === 'opener' &&
      openerRef.current &&
      openerRef.current.isConnected &&
      !openerRef.current.hasAttribute('disabled')
    ) {
      openerRef.current.focus();
      return;
    }

    pageHeadingRef.current?.focus();
  }, [selectedBooking, bookings]);

  function handleOpenCancel(booking: BookingDto) {
    openerRef.current = document.activeElement as HTMLElement | null;
    closeFocusTargetRef.current = 'opener';
    setSelectedBooking(booking);
  }

  function handleCloseDialog() {
    setSelectedBooking(null);
  }

  function handleCancelled(updatedBooking: BookingDto) {
    setBookings((prev) =>
      prev.map((b) => (b.id === updatedBooking.id ? updatedBooking : b))
    );
    const message = `Booking #${updatedBooking.id} cancelled`;
    setStatusMessage(message);
    showToast(message);
    closeFocusTargetRef.current = updatedBooking.id;
    setSelectedBooking(null);
  }

  function handleStale() {
    closeFocusTargetRef.current = 'page';
    loadBookings();
  }

  return (
    <section className="space-y-6">
      <header className="glass flex flex-col justify-between gap-4 rounded-2xl p-6 sm:flex-row sm:items-center">
        <div>
          <h1
            ref={pageHeadingRef}
            tabIndex={-1}
            className="font-display text-3xl font-semibold text-ivory focus:outline-none"
          >
            My Bookings
          </h1>
          <p className="mt-1 text-sm text-mist">
            View your confirmed and cancelled bookings or cancel an upcoming
            reservation.
          </p>
        </div>

        <Link
          to="/events"
          className="inline-flex min-h-11 items-center justify-center rounded-full bg-brass px-5 py-2.5 text-sm font-semibold text-ink transition-opacity hover:opacity-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brass sm:min-h-0"
        >
          Browse Events
        </Link>
      </header>

      {statusMessage && (
        <div
          role="status"
          className="glass rounded-xl border-available/30 px-4 py-3 text-sm text-ivory"
        >
          {statusMessage}
        </div>
      )}

      {errorMessage ? (
        <div className="glass rounded-2xl p-8 text-center">
          <p className="text-sm text-ivory">{errorMessage}</p>
          <button
            type="button"
            onClick={loadBookings}
            className="mt-4 rounded-full bg-brass px-5 py-2 text-sm font-semibold text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brass"
          >
            Retry
          </button>
        </div>
      ) : isLoading ? (
        <div aria-busy="true" className="space-y-4">
          <span className="sr-only">Loading bookings</span>
          <BookingCardSkeleton />
          <BookingCardSkeleton />
          <BookingCardSkeleton />
        </div>
      ) : bookings.length === 0 ? (
        <div className="glass rounded-2xl p-10 text-center">
          <span className="mx-auto flex h-11 w-11 items-center justify-center rounded-full border border-white/15 bg-white/10 text-mist">
            <Ticket className="h-5 w-5" aria-hidden="true" />
          </span>
          <h2 className="mt-4 font-display text-xl font-semibold text-ivory">
            No bookings yet
          </h2>
          <p className="mt-1.5 text-sm text-mist">
            Your confirmed and cancelled bookings will appear here.
          </p>
          <Link
            to="/events"
            className="mt-5 inline-flex min-h-11 w-full items-center justify-center rounded-full bg-brass px-6 py-2.5 text-sm font-semibold text-ink transition-opacity hover:opacity-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brass sm:min-h-0 sm:w-auto"
          >
            Browse events
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {bookings.map((booking) => (
            <BookingCard
              key={booking.id}
              booking={booking}
              now={now}
              onCancel={handleOpenCancel}
            />
          ))}
        </div>
      )}

      {selectedBooking && (
        <CancelBookingDialog
          booking={selectedBooking}
          onClose={handleCloseDialog}
          onCancelled={handleCancelled}
          onStale={handleStale}
        />
      )}
    </section>
  );
}
