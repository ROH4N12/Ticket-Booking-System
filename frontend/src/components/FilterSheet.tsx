import { X } from 'lucide-react';
import { useEffect, useId, useRef } from 'react';
import { useFocusTrap } from '../hooks/useFocusTrap';
import { useScrollLock } from '../hooks/useScrollLock';
import type { EventFilters, FilterErrors } from '../lib/eventFilters';
import {
  CategoryChips,
  FilterDateFields,
  FilterPriceFields,
} from './FilterFields';

export interface FilterSheetProps {
  filters: EventFilters;
  errors: FilterErrors;
  resultCount?: number;
  onChange: (next: EventFilters) => void;
  onReset: () => void;
  onClose: () => void;
}

function primaryButtonLabel(resultCount?: number): string {
  if (resultCount === undefined) {
    return 'Show results';
  }
  return `Show ${resultCount} ${resultCount === 1 ? 'event' : 'events'}`;
}

export function FilterSheet({
  filters,
  errors,
  resultCount,
  onChange,
  onReset,
  onClose,
}: FilterSheetProps) {
  const headingId = useId();
  const dialogRef = useRef<HTMLDivElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);

  useScrollLock(true);
  useFocusTrap(dialogRef, true, headingRef);

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        onClose();
      }
    }
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [onClose]);

  function updateField<K extends keyof EventFilters>(
    key: K,
    value: EventFilters[K]
  ) {
    onChange({ ...filters, [key]: value });
  }

  return (
    <div
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          onClose();
        }
      }}
      className="fixed inset-0 z-50 flex items-end justify-center bg-ink/80 backdrop-blur-md"
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={headingId}
        className="glass-strong safe-bottom max-h-dvh w-full max-w-lg overflow-y-auto rounded-t-3xl p-5 text-ivory"
      >
        <div
          aria-hidden="true"
          className="mx-auto mb-3 h-1 w-10 rounded-full bg-white/25"
        />

        <div className="flex items-center justify-between gap-3">
          <h2
            ref={headingRef}
            id={headingId}
            tabIndex={-1}
            className="font-display text-xl font-semibold text-ivory focus:outline-none"
          >
            Filters
          </h2>

          <button
            type="button"
            aria-label="Close filters"
            onClick={onClose}
            className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-full border border-white/15 bg-white/10 text-ivory transition-colors hover:bg-white/15 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brass"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="mt-4 space-y-4">
          <CategoryChips
            selected={filters.category}
            onSelect={(category) => updateField('category', category)}
            chipClassName="min-h-11 py-2"
          />

          <div className="grid grid-cols-2 gap-3">
            <FilterDateFields
              filters={filters}
              errors={errors}
              onUpdate={updateField}
              inputClassName="min-h-11"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <FilterPriceFields
              filters={filters}
              errors={errors}
              onUpdate={updateField}
              inputClassName="min-h-11"
            />
          </div>
        </div>

        <div className="mt-6 space-y-2.5">
          <button
            type="button"
            onClick={onReset}
            className="min-h-11 w-full rounded-full border border-white/20 bg-white/10 px-5 py-2.5 text-sm font-semibold text-ivory transition-colors hover:bg-white/15 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brass"
          >
            Reset filters
          </button>

          <button
            type="button"
            onClick={onClose}
            className="min-h-11 w-full rounded-full bg-brass px-5 py-2.5 text-sm font-semibold text-ink transition-opacity hover:opacity-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brass"
          >
            {primaryButtonLabel(resultCount)}
          </button>
        </div>
      </div>
    </div>
  );
}
