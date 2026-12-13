import { AlertCircle } from 'lucide-react';
import { useEffect, useId, useRef, useState, type FormEvent } from 'react';
import { ApiError, friendlyMessage } from '../api/client';
import type { EventDto } from '../api/types';
import { useAuth } from '../auth/AuthProvider';
import { useFocusTrap } from '../hooks/useFocusTrap';
import { useScrollLock } from '../hooks/useScrollLock';
import { currentSeatsLabel, parseSeatsToAdd } from '../lib/seatsToAdd';

export interface AddSeatsDialogProps {
  event: EventDto;
  onClose: () => void;
  onAdded: (event: EventDto) => void;
  onStale?: () => void;
}

export function AddSeatsDialog({
  event,
  onClose,
  onAdded,
  onStale,
}: AddSeatsDialogProps) {
  const { api } = useAuth();
  const headingId = useId();
  const inputId = useId();
  const errorId = useId();

  const dialogRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const isMountedRef = useRef(true);

  const [rawSeats, setRawSeats] = useState('');
  const [fieldError, setFieldError] = useState<string | null>(null);
  const [bannerError, setBannerError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isTerminalStale, setIsTerminalStale] = useState(false);

  useScrollLock(true);
  useFocusTrap(dialogRef, true, inputRef);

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

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (isSubmitting || isTerminalStale) {
      return;
    }

    const parsed = parseSeatsToAdd(rawSeats, event.seatsAvailable);
    if (!parsed.ok) {
      setFieldError(parsed.message);
      setBannerError(null);
      inputRef.current?.focus();
      return;
    }

    setFieldError(null);
    setBannerError(null);
    setIsSubmitting(true);

    try {
      const updated = await api.addSeats(event.id, parsed.value);
      if (!isMountedRef.current) {
        return;
      }
      onAdded(updated);
    } catch (error) {
      if (!isMountedRef.current) {
        return;
      }
      if (error instanceof ApiError) {
        if (error.code === 'EVENT_STARTED') {
          setBannerError(
            'This event has already started, so seats can no longer be added.'
          );
          setIsTerminalStale(true);
          onStale?.();
          return;
        }
        if (error.code === 'EVENT_NOT_FOUND') {
          setBannerError('This event no longer exists.');
          setIsTerminalStale(true);
          onStale?.();
          return;
        }
        if (error.code === 'NETWORK_ERROR') {
          setBannerError(
            "Can't reach the server. Check your connection and try again."
          );
          return;
        }
        setBannerError(friendlyMessage(error));
        return;
      }
      setBannerError('Something went wrong. Try again.');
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
        className="glass-strong max-h-dvh w-full max-w-md overflow-y-auto rounded-t-3xl p-6 text-ivory sm:rounded-2xl"
      >
        <div
          aria-hidden="true"
          className="mx-auto mb-4 h-1 w-10 rounded-full bg-white/25 sm:hidden"
        />

        <h2
          id={headingId}
          className="font-display text-xl font-semibold text-ivory"
        >
          Add seats · {event.name}
        </h2>

        <p className="mt-1.5 text-sm text-mist">
          {currentSeatsLabel(event.seatsAvailable)}
        </p>

        {bannerError && (
          <div
            role="alert"
            className="mt-4 flex items-center gap-2 rounded-xl border border-soldout/40 bg-danger/80 px-3.5 py-2.5 text-sm text-ivory"
          >
            <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{bannerError}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} noValidate className="mt-5">
          <div>
            <label
              htmlFor={inputId}
              className="block text-xs font-medium text-mist"
            >
              Seats to add
            </label>
            <input
              ref={inputRef}
              id={inputId}
              type="text"
              inputMode="numeric"
              disabled={isSubmitting || isTerminalStale}
              value={rawSeats}
              onChange={(e) => setRawSeats(e.target.value)}
              aria-invalid={fieldError ? 'true' : undefined}
              aria-describedby={fieldError ? errorId : undefined}
              className={`mt-1 w-full rounded-xl border bg-input px-3.5 py-2.5 text-sm text-ivory transition-colors placeholder:text-mist/60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brass disabled:cursor-not-allowed disabled:opacity-50 ${
                fieldError
                  ? 'border-soldout/60'
                  : 'border-white/15 hover:border-white/25'
              }`}
            />
            {fieldError && (
              <p
                id={errorId}
                className="mt-1.5 flex items-start gap-1.5 text-xs text-soldout"
              >
                <AlertCircle
                  className="mt-0.5 h-3.5 w-3.5 shrink-0"
                  aria-hidden="true"
                />
                <span>{fieldError}</span>
              </p>
            )}
          </div>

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
                  type="button"
                  disabled={isSubmitting}
                  onClick={onClose}
                  className="rounded-full border border-white/20 bg-white/10 px-5 py-2 text-sm font-semibold text-ivory hover:bg-white/15 disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brass"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="rounded-full bg-brass px-5 py-2 text-sm font-semibold text-ink transition-opacity hover:opacity-95 disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brass"
                >
                  {isSubmitting ? 'Adding…' : 'Add seats'}
                </button>
              </>
            )}
          </div>
        </form>
      </div>
    </div>
  );
}
