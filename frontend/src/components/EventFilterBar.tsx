import { Search, SlidersHorizontal } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { useMediaQuery } from '../hooks/useMediaQuery';
import { categoryLabel } from '../lib/categories';
import {
  countActiveFilters,
  type EventFilters,
  type FilterErrors,
} from '../lib/eventFilters';
import {
  CategoryChips,
  FilterDateFields,
  FilterPriceFields,
} from './FilterFields';
import { FilterSheet } from './FilterSheet';

export interface EventFilterBarProps {
  filters: EventFilters;
  errors: FilterErrors;
  resultSummary: string;
  resultCount?: number;
  onChange: (next: EventFilters) => void;
  onReset: () => void;
}

const MOBILE_QUERY = '(max-width: 639px)';

export function EventFilterBar({
  filters,
  errors,
  resultSummary,
  resultCount,
  onChange,
  onReset,
}: EventFilterBarProps) {
  const isMobile = useMediaQuery(MOBILE_QUERY);
  const [isSheetOpen, setIsSheetOpen] = useState(false);

  const filtersBtnRef = useRef<HTMLButtonElement>(null);
  const wasSheetOpenRef = useRef(false);

  useEffect(() => {
    if (!isMobile && isSheetOpen) {
      setIsSheetOpen(false);
    }
  }, [isMobile, isSheetOpen]);

  useEffect(() => {
    if (isSheetOpen && isMobile) {
      wasSheetOpenRef.current = true;
      return;
    }
    if (!wasSheetOpenRef.current) {
      return;
    }
    wasSheetOpenRef.current = false;
    if (isMobile) {
      filtersBtnRef.current?.focus();
    }
  }, [isSheetOpen, isMobile]);

  function updateField<K extends keyof EventFilters>(
    key: K,
    value: EventFilters[K]
  ) {
    onChange({ ...filters, [key]: value });
  }

  const activeCount = countActiveFilters(filters);
  const categorySummary = filters.category
    ? categoryLabel(filters.category)
    : 'All';

  if (isMobile) {
    return (
      <section
        role="search"
        aria-label="Filter events"
        className="glass rounded-2xl p-4"
      >
        <div className="flex items-end gap-2">
          <div className="min-w-0 flex-1">
            <label
              htmlFor="filter-q"
              className="block text-xs font-medium text-mist"
            >
              Search event or venue
            </label>
            <div className="relative mt-1.5">
              <Search
                className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-mist"
                aria-hidden="true"
              />
              <input
                id="filter-q"
                type="text"
                value={filters.q}
                onChange={(e) => updateField('q', e.target.value)}
                placeholder="Search event or venue..."
                className="min-h-11 w-full rounded-xl border border-white/15 bg-input py-2 pr-3 pl-9 text-sm text-ivory transition-colors placeholder:text-mist/60 hover:border-white/25 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brass"
              />
            </div>
          </div>

          <button
            ref={filtersBtnRef}
            type="button"
            aria-haspopup="dialog"
            aria-label={
              activeCount > 0 ? `Filters, ${activeCount} active` : 'Filters'
            }
            onClick={() => setIsSheetOpen(true)}
            className="inline-flex min-h-11 shrink-0 items-center gap-1.5 rounded-xl border border-white/15 bg-white/10 px-3.5 py-2 text-xs font-semibold text-ivory transition-colors hover:bg-white/15 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brass"
          >
            <SlidersHorizontal className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Filters</span>
            {activeCount > 0 && (
              <span className="rounded-full bg-brass px-1.5 py-0.5 text-xs font-semibold text-ink">
                {activeCount}
              </span>
            )}
          </button>
        </div>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-2.5 text-xs">
          <span className="text-mist">Category: {categorySummary}</span>

          <div className="flex items-center gap-3">
            <p role="status" className="text-mist">
              {resultSummary}
            </p>
            {activeCount > 0 && (
              <button
                type="button"
                onClick={onReset}
                className="inline-flex min-h-11 items-center rounded-full px-2.5 py-1 font-semibold text-ivory transition-colors hover:text-brass focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brass sm:min-h-0"
              >
                Reset filters
              </button>
            )}
          </div>
        </div>

        {isSheetOpen && (
          <FilterSheet
            filters={filters}
            errors={errors}
            resultCount={resultCount}
            onChange={onChange}
            onReset={onReset}
            onClose={() => setIsSheetOpen(false)}
          />
        )}
      </section>
    );
  }

  return (
    <section
      role="search"
      aria-label="Filter events"
      className="glass rounded-2xl p-4 sm:p-5"
    >
      <div className="grid grid-cols-1 gap-3 md:grid-cols-6">
        <div className="md:col-span-2">
          <label
            htmlFor="filter-q"
            className="block text-xs font-medium text-mist"
          >
            Search event or venue
          </label>
          <div className="relative mt-1.5">
            <Search
              className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-mist"
              aria-hidden="true"
            />
            <input
              id="filter-q"
              type="text"
              value={filters.q}
              onChange={(e) => updateField('q', e.target.value)}
              placeholder="Symphony, Blue Note, Theatre..."
              className="w-full rounded-xl border border-white/15 bg-input py-2.5 pr-3 pl-9 text-sm text-ivory transition-colors placeholder:text-mist/60 hover:border-white/25 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brass"
            />
          </div>
        </div>

        <FilterDateFields
          filters={filters}
          errors={errors}
          onUpdate={updateField}
        />

        <FilterPriceFields
          filters={filters}
          errors={errors}
          onUpdate={updateField}
        />
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-3">
        <CategoryChips
          selected={filters.category}
          onSelect={(category) => updateField('category', category)}
        />

        <div className="flex items-center gap-4">
          <p role="status" className="text-xs text-mist">
            {resultSummary}
          </p>
          <button
            type="button"
            onClick={onReset}
            className="rounded-full px-2.5 py-1 text-xs font-semibold text-ivory transition-colors hover:text-brass focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brass"
          >
            Reset filters
          </button>
        </div>
      </div>
    </section>
  );
}
