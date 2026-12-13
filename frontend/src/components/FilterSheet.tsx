import { X } from 'lucide-react';
import { useId, useRef } from 'react';
import type { EventFilters, FilterErrors } from '../lib/eventFilters';
import {
  CategoryChips,
  FilterDateFields,
  FilterPriceFields,
} from './FilterFields';
import { ModalShell } from './ModalShell';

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
  const headingRef = useRef<HTMLHeadingElement>(null);

  function updateField<K extends keyof EventFilters>(
    key: K,
    value: EventFilters[K]
  ) {
    onChange({ ...filters, [key]: value });
  }

  return (
    <ModalShell
      labelledBy={headingId}
      initialFocusRef={headingRef}
      onClose={onClose}
      backdropClassName="fixed inset-0 z-50 flex items-end justify-center bg-ink/80 backdrop-blur-md"
      panelClassName="max-w-lg p-5"
      handleClassName="mb-3"
    >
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
    </ModalShell>
  );
}
