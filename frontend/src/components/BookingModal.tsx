import {
  AlertCircle,
  CheckCircle2,
  Clock,
  Minus,
  Plus,
  X,
  XCircle,
} from 'lucide-react';
import { useEffect, useId, useRef, useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { ApiError, friendlyMessage } from '../api/client';
import type { BookingDto, EventDto } from '../api/types';
import { useAuth } from '../auth/AuthProvider';
import { useFocusTrap } from '../hooks/useFocusTrap';
import { useScrollLock } from '../hooks/useScrollLock';
import { getCategoryArt } from '../lib/categoryArt';
import { formatDateTime } from '../lib/dates';
import { getEventStatus } from '../lib/eventStatus';
import { formatPriceCents, totalCents } from '../lib/money';
import {
  parseTicketInput,
  seatsLeftLabel,
  stepTickets,
} from '../lib/ticketCount';

export interface BookingModalProps {
  event: EventDto;
  now: Date;
  onClose: () => void;
  onBooked: (booking: BookingDto) => void;
  onStale: () => void;
}

function mapBookingError(error: unknown): string {
  if (error instanceof ApiError) {
    if (error.code === 'INSUFFICIENT_SEATS' || error.code === 'VALIDATION_ERROR') {
      return error.message;
    }
    if (error.code === 'NETWORK_ERROR') {
      return "Can't reach the server. Check your connection and try again.";
    }
    return friendlyMessage(error);
  }
  return 'Something went wrong. Try again.';
}

export function BookingModal({
  event,
  now,
  onClose,
  onBooked,
  onStale,
}: BookingModalProps) {
  const { api } = useAuth();
  const navigate = useNavigate();

  const headingId = useId();
  const ticketErrorId = useId();
  const dialogRef = useRef<HTMLDivElement>(null);
  const ticketInputRef = useRef<HTMLInputElement>(null);
  const successHeadingRef = useRef<HTMLHeadingElement>(null);
  const isMountedRef = useRef(true);

  const [ticketText, setTicketText] = useState('1');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);
  const [insufficientBlocked, setInsufficientBlocked] = useState(false);
  const [viewOverride, setViewOverride] = useState<'started' | 'unavailable' | null>(
    null
  );
  const [confirmedBooking, setConfirmedBooking] = useState<BookingDto | null>(null);

  useScrollLock(true);
  useFocusTrap(dialogRef, true, ticketInputRef);

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
    };
  }, []);

  useEffect(() => {
    if (confirmedBooking) {
      successHeadingRef.current?.focus();
    }
  }, [confirmedBooking]);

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

  const status = getEventStatus(event, now);
  const art = getCategoryArt(event.category);
  const CategoryIcon = art.Icon;
  const parsed = parseTicketInput(ticketText, event.seatsAvailable);
  const numericValue = parsed.ok ? parsed.value : Number(ticketText);
  const isStarted = viewOverride === 'started' || status === 'started';
  const isSoldOut = !isStarted && status === 'sold_out';
  const isUnavailable = viewOverride === 'unavailable';

  function handleTicketTextChange(nextValue: string) {
    setTicketText(nextValue);
    setServerError(null);
    setInsufficientBlocked(false);
  }

  function handleStep(delta: number) {
    const nextCount = stepTickets(ticketText, delta, event.seatsAvailable);
    handleTicketTextChange(String(nextCount));
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (isSubmitting || !parsed.ok || insufficientBlocked) {
      return;
    }

    setIsSubmitting(true);
    setServerError(null);

    try {
      const booking = await api.bookTickets(event.id, parsed.value);
      if (!isMountedRef.current) {
        return;
      }
      setConfirmedBooking(booking);
      onBooked(booking);
    } catch (error) {
      if (!isMountedRef.current) {
        return;
      }

      if (error instanceof ApiError) {
        if (error.code === 'INSUFFICIENT_SEATS') {
          setServerError(error.message);
          setInsufficientBlocked(true);
          onStale();
          return;
        }
        if (error.code === 'EVENT_STARTED') {
          setViewOverride('started');
          onStale();
          return;
        }
        if (error.code === 'EVENT_NOT_FOUND') {
          setViewOverride('unavailable');
          onStale();
          return;
        }
      }

      setServerError(mapBookingError(error));
    } finally {
      if (isMountedRef.current) {
        setIsSubmitting(false);
      }
    }
  }

  function renderHeader(showCloseIcon: boolean) {
    return (
      <div className="flex items-start justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span
              className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold ${art.badgeClass}`}
            >
              {art.label}
            </span>
            <span className="text-xs font-medium text-mist">{event.code}</span>
          </div>
          <h2
            id={headingId}
            className="mt-2 font-display text-xl font-semibold text-ivory"
          >
            {event.name}
          </h2>
          <p className="mt-1 text-xs text-mist">
            {event.venue} · {formatDateTime(event.startsAt)}
          </p>
        </div>

        {showCloseIcon && (
          <button
            type="button"
            aria-label="Close"
            disabled={isSubmitting}
            onClick={onClose}
            className="rounded-full border border-white/15 bg-white/10 p-1.5 text-mist transition-colors hover:text-ivory disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brass"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        )}
      </div>
    );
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
        aria-labelledby={confirmedBooking ? undefined : headingId}
        className="glass-strong w-full max-w-md rounded-t-3xl p-5 text-ivory sm:rounded-2xl sm:p-6"
      >
        <div
          aria-hidden="true"
          className="mx-auto mb-4 h-1 w-10 rounded-full bg-white/25 sm:hidden"
        />
        {confirmedBooking ? (
          <div className="space-y-5 text-center">
            <span className="mx-auto flex h-11 w-11 items-center justify-center rounded-full border border-available/30 bg-available/15 text-available">
              <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
            </span>

            <div>
              <h2
                ref={successHeadingRef}
                tabIndex={-1}
                className="font-display text-xl font-semibold text-ivory focus:outline-none"
              >
                Booking confirmed
              </h2>
              <p role="status" className="mt-1.5 text-sm text-mist">
                {event.name} · {confirmedBooking.tickets}{' '}
                {confirmedBooking.tickets === 1 ? 'ticket' : 'tickets'} · Total{' '}
                {formatPriceCents(confirmedBooking.totalPriceCents)}
              </p>
            </div>

            <div className="flex items-center justify-between rounded-xl border border-white/15 bg-input px-4 py-3 text-sm">
              <span className="text-mist">Booking reference</span>
              <span className="font-semibold text-brass">
                Booking #{confirmedBooking.id}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={onClose}
                className="rounded-full border border-white/20 bg-white/10 px-4 py-2.5 text-sm font-semibold text-ivory hover:bg-white/15 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brass"
              >
                Back to Events
              </button>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  navigate('/bookings');
                }}
                className="rounded-full bg-brass px-4 py-2.5 text-sm font-semibold text-ink hover:opacity-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brass"
              >
                My Bookings
              </button>
            </div>
          </div>
        ) : isUnavailable || isStarted || isSoldOut ? (
          <div className="space-y-5">
            {renderHeader(false)}

            <div className="flex items-center gap-2.5 rounded-xl border border-white/15 bg-input px-4 py-3 text-sm text-ivory">
              {isStarted ? (
                <>
                  <Clock className="h-4 w-4 shrink-0 text-mist" aria-hidden="true" />
                  <span>This event has already started</span>
                </>
              ) : isSoldOut ? (
                <>
                  <XCircle
                    className="h-4 w-4 shrink-0 text-soldout"
                    aria-hidden="true"
                  />
                  <span>Sold out</span>
                </>
              ) : (
                <>
                  <AlertCircle
                    className="h-4 w-4 shrink-0 text-soldout"
                    aria-hidden="true"
                  />
                  <span>This event is no longer available.</span>
                </>
              )}
            </div>

            <div className="flex justify-end">
              <button
                type="button"
                onClick={onClose}
                className="rounded-full border border-white/20 bg-white/10 px-5 py-2 text-sm font-semibold text-ivory hover:bg-white/15 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brass"
              >
                Close
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} noValidate className="space-y-4">
            {renderHeader(true)}

            <div className="flex items-center justify-between gap-3 rounded-xl border border-white/15 bg-input/70 p-3.5">
              <div className="flex items-center gap-3">
                <div
                  aria-hidden="true"
                  className={`flex h-12 w-16 shrink-0 items-center justify-center rounded-lg border border-white/10 ${art.gradientClass}`}
                >
                  <CategoryIcon
                    className="h-5 w-5 text-ivory/85"
                    aria-hidden="true"
                  />
                </div>
                <span className="inline-flex items-center gap-1 rounded-full border border-available/30 bg-available/15 px-2.5 py-0.5 text-xs font-semibold text-available">
                  <CheckCircle2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>{seatsLeftLabel(event.seatsAvailable)}</span>
                </span>
              </div>

              <div className="text-right">
                <p className="text-lg font-semibold text-ivory">
                  {formatPriceCents(event.priceCents)}
                </p>
                <p className="text-xs text-mist">per ticket</p>
              </div>
            </div>

            <div className="rounded-xl border border-white/15 bg-input/70 p-3.5">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <label
                    htmlFor="booking-tickets"
                    className="block text-sm font-medium text-ivory"
                  >
                    Number of tickets
                  </label>
                  <p className="text-xs text-mist">
                    {seatsLeftLabel(event.seatsAvailable)}
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    aria-label="Decrease tickets"
                    disabled={isSubmitting || (parsed.ok && numericValue <= 1)}
                    onClick={() => handleStep(-1)}
                    className="flex h-9 w-9 items-center justify-center rounded-full border border-white/20 bg-white/10 text-ivory transition-colors hover:bg-white/15 disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brass"
                  >
                    <Minus className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>

                  <input
                    ref={ticketInputRef}
                    id="booking-tickets"
                    type="text"
                    inputMode="numeric"
                    disabled={isSubmitting}
                    value={ticketText}
                    onChange={(e) => handleTicketTextChange(e.target.value)}
                    aria-invalid={!parsed.ok ? true : undefined}
                    aria-describedby={!parsed.ok ? ticketErrorId : undefined}
                    className={`w-14 rounded-xl border bg-input py-1.5 text-center text-sm font-semibold text-ivory transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brass ${
                      !parsed.ok
                        ? 'border-soldout/60'
                        : 'border-white/20 hover:border-white/30'
                    }`}
                  />

                  <button
                    type="button"
                    aria-label="Increase tickets"
                    disabled={
                      isSubmitting ||
                      (parsed.ok && numericValue >= event.seatsAvailable)
                    }
                    onClick={() => handleStep(1)}
                    className="flex h-9 w-9 items-center justify-center rounded-full border border-white/20 bg-white/10 text-ivory transition-colors hover:bg-white/15 disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brass"
                  >
                    <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              </div>

              {!parsed.ok && (
                <p
                  id={ticketErrorId}
                  className="mt-2 flex items-center gap-1.5 text-xs text-soldout"
                >
                  <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>{parsed.message}</span>
                </p>
              )}

              {serverError && (
                <p
                  role="alert"
                  className="mt-2 flex items-center gap-1.5 text-xs text-soldout"
                >
                  <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>{serverError}</span>
                </p>
              )}
            </div>

            <div className="space-y-1.5 border-t border-white/10 pt-3 text-sm">
              <div className="flex items-center justify-between text-mist">
                <span>
                  {parsed.ok ? parsed.value : 0} ×{' '}
                  {formatPriceCents(event.priceCents)}
                </span>
                <span>
                  {parsed.ok
                    ? formatPriceCents(totalCents(event.priceCents, parsed.value))
                    : '—'}
                </span>
              </div>
              <div className="flex items-center justify-between text-base font-semibold">
                <span className="text-ivory">Total</span>
                <span className="text-lg font-semibold text-brass">
                  {parsed.ok
                    ? formatPriceCents(totalCents(event.priceCents, parsed.value))
                    : '—'}
                </span>
              </div>
            </div>

            <div className="flex flex-col-reverse gap-2 pt-1 sm:flex-row sm:justify-end">
              <button
                type="button"
                disabled={isSubmitting}
                onClick={onClose}
                className="rounded-full border border-white/20 bg-white/10 px-5 py-2.5 text-sm font-semibold text-ivory hover:bg-white/15 disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brass"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSubmitting || !parsed.ok || insufficientBlocked}
                className={`rounded-full px-5 py-2.5 text-sm font-semibold transition-opacity focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brass ${
                  isSubmitting || !parsed.ok || insufficientBlocked
                    ? 'cursor-not-allowed border border-white/15 bg-white/10 text-mist opacity-75'
                    : 'bg-brass text-ink hover:opacity-95'
                }`}
              >
                {isSubmitting ? 'Booking…' : 'Confirm Booking'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
