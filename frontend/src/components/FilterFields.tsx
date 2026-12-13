import { AlertCircle } from 'lucide-react';
import { CATEGORIES, categoryLabel } from '../lib/categories';
import type { EventFilters, FilterErrors } from '../lib/eventFilters';

type UpdateFieldFn = <K extends keyof EventFilters>(
  key: K,
  value: EventFilters[K]
) => void;

function FieldError({ id, message }: { id: string; message?: string }) {
  if (!message) {
    return null;
  }
  return (
    <p id={id} className="mt-1 flex items-center gap-1 text-xs text-soldout">
      <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      <span>{message}</span>
    </p>
  );
}

export function FilterDateFields({
  filters,
  errors,
  onUpdate,
  inputClassName = '',
}: {
  filters: EventFilters;
  errors: FilterErrors;
  onUpdate: UpdateFieldFn;
  inputClassName?: string;
}) {
  return (
    <>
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
          onChange={(e) => onUpdate('from', e.target.value)}
          aria-invalid={errors.from ? true : undefined}
          aria-describedby={errors.from ? 'filter-from-error' : undefined}
          className={`mt-1.5 w-full rounded-xl border bg-input px-3 py-2.5 text-sm text-ivory transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brass ${inputClassName} ${
            errors.from
              ? 'border-soldout/60'
              : 'border-white/15 hover:border-white/25'
          }`}
        />
        <FieldError id="filter-from-error" message={errors.from} />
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
          onChange={(e) => onUpdate('to', e.target.value)}
          aria-invalid={errors.to ? true : undefined}
          aria-describedby={errors.to ? 'filter-to-error' : undefined}
          className={`mt-1.5 w-full rounded-xl border bg-input px-3 py-2.5 text-sm text-ivory transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brass ${inputClassName} ${
            errors.to
              ? 'border-soldout/60'
              : 'border-white/15 hover:border-white/25'
          }`}
        />
        <FieldError id="filter-to-error" message={errors.to} />
      </div>
    </>
  );
}

export function FilterPriceFields({
  filters,
  errors,
  onUpdate,
  inputClassName = '',
}: {
  filters: EventFilters;
  errors: FilterErrors;
  onUpdate: UpdateFieldFn;
  inputClassName?: string;
}) {
  return (
    <>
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
          onChange={(e) => onUpdate('min', e.target.value)}
          aria-invalid={errors.min ? true : undefined}
          aria-describedby={errors.min ? 'filter-min-error' : undefined}
          placeholder="0"
          className={`mt-1.5 w-full rounded-xl border bg-input px-3 py-2.5 text-sm text-ivory transition-colors placeholder:text-mist/60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brass ${inputClassName} ${
            errors.min
              ? 'border-soldout/60'
              : 'border-white/15 hover:border-white/25'
          }`}
        />
        <FieldError id="filter-min-error" message={errors.min} />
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
          onChange={(e) => onUpdate('max', e.target.value)}
          aria-invalid={errors.max ? true : undefined}
          aria-describedby={errors.max ? 'filter-max-error' : undefined}
          placeholder="300"
          className={`mt-1.5 w-full rounded-xl border bg-input px-3 py-2.5 text-sm text-ivory transition-colors placeholder:text-mist/60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brass ${inputClassName} ${
            errors.max
              ? 'border-soldout/60'
              : 'border-white/15 hover:border-white/25'
          }`}
        />
        <FieldError id="filter-max-error" message={errors.max} />
      </div>
    </>
  );
}

export function CategoryChips({
  selected,
  onSelect,
  chipClassName = 'py-1',
}: {
  selected: EventFilters['category'];
  onSelect: (category: EventFilters['category']) => void;
  chipClassName?: string;
}) {
  return (
    <div
      role="group"
      aria-label="Category"
      className="flex flex-wrap items-center gap-2"
    >
      <button
        type="button"
        aria-pressed={selected === ''}
        onClick={() => onSelect('')}
        className={`rounded-full border px-3.5 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brass ${chipClassName} ${
          selected === ''
            ? 'border-brass/40 bg-brass/15 text-ivory'
            : 'border-white/15 text-mist hover:border-white/25 hover:text-ivory'
        }`}
      >
        All
      </button>

      {CATEGORIES.map((category) => {
        const active = selected === category;
        return (
          <button
            key={category}
            type="button"
            aria-pressed={active}
            onClick={() => onSelect(category)}
            className={`rounded-full border px-3.5 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brass ${chipClassName} ${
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
  );
}
