import { AlertCircle, Search } from 'lucide-react';
import { CATEGORIES, categoryLabel } from '../lib/categories';
import type { EventFilters, FilterErrors } from '../lib/eventFilters';

export interface EventFilterBarProps {
  filters: EventFilters;
  errors: FilterErrors;
  resultSummary: string;
  onChange: (next: EventFilters) => void;
  onReset: () => void;
}

export function EventFilterBar({
  filters,
  errors,
  resultSummary,
  onChange,
  onReset,
}: EventFilterBarProps) {
  function updateField<K extends keyof EventFilters>(
    key: K,
    value: EventFilters[K]
  ) {
    onChange({ ...filters, [key]: value });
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
              className="w-full rounded-xl border border-white/15 bg-input py-2 pr-3 pl-9 text-sm text-ivory transition-colors placeholder:text-mist/60 hover:border-white/25 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brass"
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="filter-from"
            className="block text-xs font-medium text-mist"
          >
            From date
          </label>
          <input
            id="filter-from"
            type="date"
            value={filters.from}
            onChange={(e) => updateField('from', e.target.value)}
            aria-invalid={errors.from ? true : undefined}
            aria-describedby={errors.from ? 'filter-from-error' : undefined}
            className={`mt-1.5 w-full rounded-xl border bg-input px-3 py-2 text-sm text-ivory transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brass ${
              errors.from ? 'border-soldout/60' : 'border-white/15 hover:border-white/25'
            }`}
          />
          {errors.from && (
            <p
              id="filter-from-error"
              className="mt-1 flex items-center gap-1 text-xs text-soldout"
            >
              <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>{errors.from}</span>
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="filter-to"
            className="block text-xs font-medium text-mist"
          >
            To date
          </label>
          <input
            id="filter-to"
            type="date"
            value={filters.to}
            onChange={(e) => updateField('to', e.target.value)}
            aria-invalid={errors.to ? true : undefined}
            aria-describedby={errors.to ? 'filter-to-error' : undefined}
            className={`mt-1.5 w-full rounded-xl border bg-input px-3 py-2 text-sm text-ivory transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brass ${
              errors.to ? 'border-soldout/60' : 'border-white/15 hover:border-white/25'
            }`}
          />
          {errors.to && (
            <p
              id="filter-to-error"
              className="mt-1 flex items-center gap-1 text-xs text-soldout"
            >
              <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>{errors.to}</span>
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="filter-min"
            className="block text-xs font-medium text-mist"
          >
            Min price ($)
          </label>
          <input
            id="filter-min"
            type="text"
            inputMode="decimal"
            value={filters.min}
            onChange={(e) => updateField('min', e.target.value)}
            aria-invalid={errors.min ? true : undefined}
            aria-describedby={errors.min ? 'filter-min-error' : undefined}
            placeholder="0"
            className={`mt-1.5 w-full rounded-xl border bg-input px-3 py-2 text-sm text-ivory transition-colors placeholder:text-mist/60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brass ${
              errors.min ? 'border-soldout/60' : 'border-white/15 hover:border-white/25'
            }`}
          />
          {errors.min && (
            <p
              id="filter-min-error"
              className="mt-1 flex items-center gap-1 text-xs text-soldout"
            >
              <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>{errors.min}</span>
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="filter-max"
            className="block text-xs font-medium text-mist"
          >
            Max price ($)
          </label>
          <input
            id="filter-max"
            type="text"
            inputMode="decimal"
            value={filters.max}
            onChange={(e) => updateField('max', e.target.value)}
            aria-invalid={errors.max ? true : undefined}
            aria-describedby={errors.max ? 'filter-max-error' : undefined}
            placeholder="300"
            className={`mt-1.5 w-full rounded-xl border bg-input px-3 py-2 text-sm text-ivory transition-colors placeholder:text-mist/60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brass ${
              errors.max ? 'border-soldout/60' : 'border-white/15 hover:border-white/25'
            }`}
          />
          {errors.max && (
            <p
              id="filter-max-error"
              className="mt-1 flex items-center gap-1 text-xs text-soldout"
            >
              <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>{errors.max}</span>
            </p>
          )}
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-3">
        <div
          role="group"
          aria-label="Category"
          className="flex flex-wrap items-center gap-2"
        >
          <button
            type="button"
            aria-pressed={filters.category === ''}
            onClick={() => updateField('category', '')}
            className={`rounded-full border px-3.5 py-1 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brass ${
              filters.category === ''
                ? 'border-brass/40 bg-brass/15 text-ivory'
                : 'border-white/15 text-mist hover:border-white/25 hover:text-ivory'
            }`}
          >
            All
          </button>

          {CATEGORIES.map((category) => {
            const active = filters.category === category;
            return (
              <button
                key={category}
                type="button"
                aria-pressed={active}
                onClick={() => updateField('category', category)}
                className={`rounded-full border px-3.5 py-1 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brass ${
                  active
                    ? 'border-brass/40 bg-brass/15 text-ivory'
                    : 'border-white/15 text-mist hover:border-white/25 hover:text-ivory'
                }`}
              >
                {categoryLabel(category)}
              </button>
            );
          })}
        </div>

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
