import { AlertCircle } from 'lucide-react';
import { useEffect, useId, useRef, useState, type FormEvent } from 'react';
import { ApiError, friendlyMessage } from '../api/client';
import type { EventDto } from '../api/types';
import { useAuth } from '../auth/AuthProvider';
import { useFocusTrap } from '../hooks/useFocusTrap';
import { useScrollLock } from '../hooks/useScrollLock';
import { CATEGORIES, categoryLabel } from '../lib/categories';
import {
  EMPTY_EVENT_FORM,
  eventToFormValues,
  toCreateInput,
  toUpdateInput,
  validateEventForm,
  type EventFormErrors,
  type EventFormField,
  type EventFormMode,
  type EventFormValues,
} from '../lib/eventForm';

export type EventFormDialogProps =
  | {
      mode: 'create';
      event?: undefined;
      onClose: () => void;
      onSaved: (event: EventDto) => void;
      onStale?: () => void;
    }
  | {
      mode: 'edit';
      event: EventDto;
      onClose: () => void;
      onSaved: (event: EventDto) => void;
      onStale?: () => void;
    };

const FIELD_ORDER: readonly EventFormField[] = [
  'code',
  'category',
  'name',
  'venue',
  'startsAt',
  'price',
  'seats',
];

function FieldError({ id, message }: { id: string; message?: string }) {
  if (!message) {
    return null;
  }
  return (
    <p id={id} className="mt-1.5 flex items-start gap-1.5 text-xs text-soldout">
      <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      <span>{message}</span>
    </p>
  );
}

export function EventFormDialog({
  mode,
  event,
  onClose,
  onSaved,
  onStale,
}: EventFormDialogProps) {
  const { api } = useAuth();
  const headingId = useId();
  const codeId = useId();
  const categoryId = useId();
  const nameId = useId();
  const venueId = useId();
  const startsAtId = useId();
  const priceId = useId();
  const seatsId = useId();
  const seatsNoteId = useId();

  const dialogRef = useRef<HTMLDivElement>(null);
  const codeRef = useRef<HTMLInputElement>(null);
  const categoryRef = useRef<HTMLSelectElement>(null);
  const nameRef = useRef<HTMLInputElement>(null);
  const venueRef = useRef<HTMLInputElement>(null);
  const startsAtRef = useRef<HTMLInputElement>(null);
  const priceRef = useRef<HTMLInputElement>(null);
  const seatsRef = useRef<HTMLInputElement>(null);
  const isMountedRef = useRef(true);

  const [values, setValues] = useState<EventFormValues>(() =>
    mode === 'edit' && event ? eventToFormValues(event) : EMPTY_EVENT_FORM
  );
  const [errors, setErrors] = useState<EventFormErrors>({});
  const [bannerError, setBannerError] = useState<string | null>(null);
  const [noChangesMessage, setNoChangesMessage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isTerminalStale, setIsTerminalStale] = useState(false);
  const pendingFocusRef = useRef<EventFormField | null>(null);

  useScrollLock(true);
  useFocusTrap(dialogRef, true, codeRef);

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
    };
  }, []);

  useEffect(() => {
    if (!isSubmitting && pendingFocusRef.current) {
      const target = pendingFocusRef.current;
      pendingFocusRef.current = null;
      focusField(target);
    }
  }, [isSubmitting]);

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

  function focusField(field: EventFormField) {
    const map: Record<EventFormField, HTMLElement | null> = {
      code: codeRef.current,
      category: categoryRef.current,
      name: nameRef.current,
      venue: venueRef.current,
      startsAt: startsAtRef.current,
      price: priceRef.current,
      seats: seatsRef.current,
    };
    map[field]?.focus();
  }

  function updateField(field: EventFormField, value: string) {
    setValues((prev) => ({ ...prev, [field]: value }));
    setNoChangesMessage(null);
    if (field === 'code' && errors.code) {
      setErrors((prev) => ({ ...prev, code: undefined }));
    }
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (isSubmitting || isTerminalStale) {
      return;
    }

    const validationErrors = validateEventForm(values, mode);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      setBannerError(null);
      setNoChangesMessage(null);
      const firstInvalid = FIELD_ORDER.find((field) => validationErrors[field]);
      if (firstInvalid) {
        focusField(firstInvalid);
      }
      return;
    }

    setErrors({});
    setBannerError(null);
    setNoChangesMessage(null);

    if (mode === 'edit' && event) {
      const { patch, hasChanges } = toUpdateInput(values, event);
      if (!hasChanges) {
        setNoChangesMessage('No changes to save');
        return;
      }

      setIsSubmitting(true);
      try {
        const saved = await api.updateEvent(event.id, patch);
        if (!isMountedRef.current) {
          return;
        }
        onSaved(saved);
      } catch (error) {
        handleApiError(error, mode);
      } finally {
        if (isMountedRef.current) {
          setIsSubmitting(false);
        }
      }
      return;
    }

    setIsSubmitting(true);
    try {
      const saved = await api.createEvent(toCreateInput(values));
      if (!isMountedRef.current) {
        return;
      }
      onSaved(saved);
    } catch (error) {
      handleApiError(error, mode);
    } finally {
      if (isMountedRef.current) {
        setIsSubmitting(false);
      }
    }
  }

  function handleApiError(error: unknown, activeMode: EventFormMode) {
    if (!isMountedRef.current) {
      return;
    }
    if (error instanceof ApiError) {
      if (error.code === 'DUPLICATE_EVENT_CODE') {
        const normalizedCode = values.code.trim().toUpperCase();
        setErrors({ code: `Event code ${normalizedCode} already exists` });
        pendingFocusRef.current = 'code';
        return;
      }
      if (activeMode === 'edit' && error.code === 'EVENT_NOT_FOUND') {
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
  }

  function inputClass(hasError?: boolean): string {
    return `mt-1 w-full rounded-xl border bg-input px-3.5 py-2.5 text-sm text-ivory transition-colors placeholder:text-mist/60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brass disabled:cursor-not-allowed disabled:opacity-50 ${
      hasError
        ? 'border-soldout/60'
        : 'border-white/15 hover:border-white/25'
    }`;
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
        className="glass-strong max-h-dvh w-full max-w-xl overflow-y-auto rounded-t-3xl p-6 text-ivory sm:rounded-2xl"
      >
        <div
          aria-hidden="true"
          className="mx-auto mb-4 h-1 w-10 rounded-full bg-white/25 sm:hidden"
        />

        <h2
          id={headingId}
          className="font-display text-xl font-semibold text-ivory"
        >
          {mode === 'create' ? 'Add Event' : 'Edit Event'}
        </h2>

        {bannerError && (
          <div
            role="alert"
            className="mt-4 flex items-center gap-2 rounded-xl border border-soldout/40 bg-danger/80 px-3.5 py-2.5 text-sm text-ivory"
          >
            <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{bannerError}</span>
          </div>
        )}

        {noChangesMessage && (
          <p
            role="status"
            className="mt-4 rounded-xl border border-white/15 bg-white/10 px-3.5 py-2 text-sm text-mist"
          >
            {noChangesMessage}
          </p>
        )}

        <form onSubmit={handleSubmit} noValidate className="mt-5 space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor={codeId}
                className="block text-xs font-medium text-mist"
              >
                Event code
              </label>
              <input
                ref={codeRef}
                id={codeId}
                type="text"
                disabled={isSubmitting || isTerminalStale}
                value={values.code}
                onChange={(e) => updateField('code', e.target.value)}
                aria-invalid={errors.code ? 'true' : undefined}
                aria-describedby={errors.code ? `${codeId}-error` : undefined}
                className={inputClass(Boolean(errors.code))}
              />
              <FieldError id={`${codeId}-error`} message={errors.code} />
            </div>

            <div>
              <label
                htmlFor={categoryId}
                className="block text-xs font-medium text-mist"
              >
                Category
              </label>
              <select
                ref={categoryRef}
                id={categoryId}
                disabled={isSubmitting || isTerminalStale}
                value={values.category}
                onChange={(e) => updateField('category', e.target.value)}
                aria-invalid={errors.category ? 'true' : undefined}
                aria-describedby={
                  errors.category ? `${categoryId}-error` : undefined
                }
                className={inputClass(Boolean(errors.category))}
              >
                <option value="">Select a category</option>
                {CATEGORIES.map((category) => (
                  <option key={category} value={category}>
                    {categoryLabel(category)}
                  </option>
                ))}
              </select>
              <FieldError
                id={`${categoryId}-error`}
                message={errors.category}
              />
            </div>
          </div>

          <div>
            <label
              htmlFor={nameId}
              className="block text-xs font-medium text-mist"
            >
              Name
            </label>
            <input
              ref={nameRef}
              id={nameId}
              type="text"
              disabled={isSubmitting || isTerminalStale}
              value={values.name}
              onChange={(e) => updateField('name', e.target.value)}
              aria-invalid={errors.name ? 'true' : undefined}
              aria-describedby={errors.name ? `${nameId}-error` : undefined}
              className={inputClass(Boolean(errors.name))}
            />
            <FieldError id={`${nameId}-error`} message={errors.name} />
          </div>

          <div>
            <label
              htmlFor={venueId}
              className="block text-xs font-medium text-mist"
            >
              Venue
            </label>
            <input
              ref={venueRef}
              id={venueId}
              type="text"
              disabled={isSubmitting || isTerminalStale}
              value={values.venue}
              onChange={(e) => updateField('venue', e.target.value)}
              aria-invalid={errors.venue ? 'true' : undefined}
              aria-describedby={errors.venue ? `${venueId}-error` : undefined}
              className={inputClass(Boolean(errors.venue))}
            />
            <FieldError id={`${venueId}-error`} message={errors.venue} />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label
                htmlFor={startsAtId}
                className="block text-xs font-medium text-mist"
              >
                Date and time
              </label>
              <input
                ref={startsAtRef}
                id={startsAtId}
                type="datetime-local"
                disabled={isSubmitting || isTerminalStale}
                value={values.startsAt}
                onChange={(e) => updateField('startsAt', e.target.value)}
                aria-invalid={errors.startsAt ? 'true' : undefined}
                aria-describedby={
                  errors.startsAt ? `${startsAtId}-error` : undefined
                }
                className={inputClass(Boolean(errors.startsAt))}
              />
              <FieldError
                id={`${startsAtId}-error`}
                message={errors.startsAt}
              />
            </div>

            <div>
              <label
                htmlFor={priceId}
                className="block text-xs font-medium text-mist"
              >
                Ticket price ($)
              </label>
              <input
                ref={priceRef}
                id={priceId}
                type="text"
                inputMode="decimal"
                disabled={isSubmitting || isTerminalStale}
                value={values.price}
                onChange={(e) => updateField('price', e.target.value)}
                aria-invalid={errors.price ? 'true' : undefined}
                aria-describedby={errors.price ? `${priceId}-error` : undefined}
                className={inputClass(Boolean(errors.price))}
              />
              <FieldError id={`${priceId}-error`} message={errors.price} />
            </div>

            <div>
              <label
                htmlFor={seatsId}
                className="block text-xs font-medium text-mist"
              >
                Seats available
              </label>
              <input
                ref={seatsRef}
                id={seatsId}
                type="text"
                inputMode="numeric"
                readOnly={mode === 'edit'}
                disabled={isSubmitting || isTerminalStale}
                value={values.seats}
                onChange={(e) => updateField('seats', e.target.value)}
                aria-invalid={errors.seats ? 'true' : undefined}
                aria-describedby={
                  mode === 'edit'
                    ? seatsNoteId
                    : errors.seats
                      ? `${seatsId}-error`
                      : undefined
                }
                className={
                  mode === 'edit'
                    ? 'mt-1 w-full cursor-default rounded-xl border border-white/10 bg-ink/40 px-3.5 py-2.5 text-sm text-mist focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brass'
                    : inputClass(Boolean(errors.seats))
                }
              />
              {mode === 'edit' ? (
                <p id={seatsNoteId} className="mt-1 text-xs text-mist">
                  Seats change through bookings, cancellations and Add seats.
                </p>
              ) : (
                <FieldError id={`${seatsId}-error`} message={errors.seats} />
              )}
            </div>
          </div>

          <div className="mt-6 grid grid-cols-2 gap-3 pt-2 sm:flex sm:flex-row sm:justify-end">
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
                  {isSubmitting ? 'Saving…' : 'Save Event'}
                </button>
              </>
            )}
          </div>
        </form>
      </div>
    </div>
  );
}
