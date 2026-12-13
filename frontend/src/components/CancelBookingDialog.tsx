import { AlertCircle } from 'lucide-react';
import { useEffect, useId, useRef, useState } from 'react';
import { ApiError, friendlyMessage } from '../api/client';
import type { BookingDto } from '../api/types';
import { useAuth } from '../auth/AuthProvider';
import { useFocusTrap } from '../hooks/useFocusTrap';
import { useScrollLock } from '../hooks/useScrollLock';
import { ticketsLabel } from '../lib/bookingState';

export interface CancelBookingDialogProps {
  booking: BookingDto;
  onClose: () => void;
  onCancelled: (booking: BookingDto) => void;
  onStale?: () => void;
}

function mapCancelError(error: unknown): { message: string; stale: boolean } {
  if (error instanceof ApiError) {
    if (error.code === 'BOOKING_ALREADY_CANCELLED') {
      return { message: 'This booking was already cancelled.', stale: true };
    }
    if (error.code === 'EVENT_STARTED') {
      return {
        message:
          'This event has already started, so the booking can no longer be cancelled.',
        stale: true,
      };
    }
    if (error.code === 'BOOKING_NOT_FOUND') {
      return { message: 'This booking could not be found.', stale: true };
    }
    if (error.code === 'NETWORK_ERROR') {
      return {
        message: "Can't reach the server. Check your connection and try again.",
        stale: false,
      };
    }
    return { message: friendlyMessage(error), stale: false };
  }
  return { message: 'Something went wrong. Try again.', stale: false };
}

export function CancelBookingDialog({
  booking,
  onClose,
  onCancelled,
  onStale,
}: CancelBookingDialogProps) {
  const { api } = useAuth();
  const headingId = useId();
  const dialogRef = useRef<HTMLDivElement>(null);
  const keepBtnRef = useRef<HTMLButtonElement>(null);
  const isMountedRef = useRef(true);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isTerminalStale, setIsTerminalStale] = useState(false);

  useScrollLock(true);
  useFocusTrap(dialogRef, true, keepBtnRef);

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
    };
  }, []);

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape' && !isSubmitting) {
        onClose();
      }
    }
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [isSubmitting, onClose]);

  async function handleConfirm() {
    if (isSubmitting) {
      return;
    }

    setIsSubmitting(true);
    setErrorMessage(null);

    try {
      const updated = await api.cancelBooking(booking.id);
      if (!isMountedRef.current) {
        return;
      }
      onCancelled(updated);
    } catch (error) {
      if (!isMountedRef.current) {
        return;
      }
      const mapped = mapCancelError(error);
      setErrorMessage(mapped.message);
      if (mapped.stale) {
        setIsTerminalStale(true);
        onStale?.();
      }
    } finally {
      if (isMountedRef.current) {
        setIsSubmitting(false);
      }
    }
  }

  return (
    <div
      onClick={(e) => {
        if (e.target === e.currentTarget && !isSubmitting) {
          onClose();
        }
      }}
      className="fixed inset-0 z-50 flex items-end justify-center bg-ink/80 backdrop-blur-md sm:items-center sm:p-4"
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={headingId}
        className="glass-strong w-full max-w-md rounded-t-3xl p-6 text-ivory sm:rounded-2xl"
      >
        <div
          aria-hidden="true"
          className="mx-auto mb-4 h-1 w-10 rounded-full bg-white/25 sm:hidden"
        />

        <h2
          id={headingId}
          className="font-display text-lg font-semibold text-ivory"
        >
          Cancel {ticketsLabel(booking.tickets)} for {booking.event.name}?
        </h2>

        <p className="mt-1.5 text-sm text-mist">
          The tickets return to the event.
        </p>

        {errorMessage && (
          <div
            role="alert"
            className="mt-4 flex items-center gap-2 rounded-xl border border-soldout/40 bg-danger/80 px-3.5 py-2.5 text-sm text-ivory"
          >
            <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{errorMessage}</span>
          </div>
        )}

        <div className="mt-6 grid grid-cols-2 gap-3 sm:flex sm:flex-row sm:justify-end">
          {isTerminalStale ? (
            <button
              type="button"
              onClick={onClose}
              className="col-span-2 rounded-full border border-white/20 bg-white/10 px-5 py-2 text-sm font-semibold text-ivory hover:bg-white/15 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brass sm:col-span-1"
            >
              Close
            </button>
          ) : (
            <>
              <button
                ref={keepBtnRef}
                type="button"
                disabled={isSubmitting}
                onClick={onClose}
                className="rounded-full border border-white/20 bg-white/10 px-5 py-2 text-sm font-semibold text-ivory hover:bg-white/15 disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brass"
              >
                Keep booking
              </button>
              <button
                type="button"
                disabled={isSubmitting}
                onClick={handleConfirm}
                className="rounded-full border border-soldout/35 bg-soldout/25 px-5 py-2 text-sm font-semibold text-ivory transition-colors hover:bg-danger disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brass"
              >
                {isSubmitting ? 'Cancelling…' : 'Yes, cancel booking'}
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
