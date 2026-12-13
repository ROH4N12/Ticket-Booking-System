import { SearchX } from 'lucide-react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { ApiError, friendlyMessage } from '../api/client';
import type { EventDto } from '../api/types';
import { useAuth } from '../auth/AuthProvider';
import { EventCard } from '../components/EventCard';
import { EventCardSkeleton } from '../components/EventCardSkeleton';
import { EventFilterBar } from '../components/EventFilterBar';
import { useDebouncedValue } from '../hooks/useDebouncedValue';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { useNow } from '../hooks/useNow';
import {
  EMPTY_FILTERS,
  filtersFromSearchParams,
  filtersToSearchParams,
  hasActiveFilters,
  toApiSearchParams,
  validateFilters,
  type EventFilters,
} from '../lib/eventFilters';

export interface EventsPageProps {
  onBook?: (event: EventDto) => void;
  now?: Date;
  reloadToken?: number;
  onEventsLoaded?: (events: EventDto[]) => void;
}

function formatErrorMessage(error: unknown): string {
  if (error instanceof ApiError && error.code === 'NETWORK_ERROR') {
    return "Can't reach the server. Check your connection and try again.";
  }
  return friendlyMessage(error);
}

export function EventsPage({
  onBook,
  now: injectedNow,
  reloadToken = 0,
  onEventsLoaded,
}: EventsPageProps) {
  const { api } = useAuth();
  const now = useNow(injectedNow);
  useDocumentTitle('Upcoming events');
  const [searchParams, setSearchParams] = useSearchParams();

  const appliedFilters = useMemo(
    () => filtersFromSearchParams(searchParams),
    [searchParams]
  );

  const [draftFilters, setDraftFilters] = useState<EventFilters>(appliedFilters);
  const [events, setEvents] = useState<EventDto[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [hasLoadedOnce, setHasLoadedOnce] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [reloadTick, setReloadTick] = useState(0);

  const requestCounterRef = useRef(0);
  const isMountedRef = useRef(true);
  const onEventsLoadedRef = useRef(onEventsLoaded);
  onEventsLoadedRef.current = onEventsLoaded;

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
    };
  }, []);

  useEffect(() => {
    setDraftFilters(appliedFilters);
  }, [appliedFilters]);

  const errors = useMemo(() => validateFilters(draftFilters), [draftFilters]);
  const debouncedQ = useDebouncedValue(draftFilters.q, 300);

  const applyFiltersToUrl = useCallback(
    (next: EventFilters) => {
      const nextParams = filtersToSearchParams(next);
      if (nextParams.toString() !== searchParams.toString()) {
        setSearchParams(nextParams, { replace: true });
      }
    },
    [searchParams, setSearchParams]
  );

  useEffect(() => {
    if (debouncedQ !== draftFilters.q) {
      return;
    }
    if (debouncedQ.trim() === appliedFilters.q) {
      return;
    }
    const candidate = { ...draftFilters, q: debouncedQ };
    if (Object.keys(validateFilters(candidate)).length === 0) {
      applyFiltersToUrl(candidate);
    }
  }, [debouncedQ, appliedFilters.q, draftFilters, applyFiltersToUrl]);

  useEffect(() => {
    const requestId = ++requestCounterRef.current;
    const apiParams = toApiSearchParams(appliedFilters);

    setIsLoading(true);
    setErrorMessage(null);

    const request = apiParams
      ? api.searchEvents(apiParams)
      : api.listEvents();

    request
      .then((res) => {
        if (!isMountedRef.current || requestId !== requestCounterRef.current) {
          return;
        }
        setEvents(res.events);
        setHasLoadedOnce(true);
        setIsLoading(false);
        onEventsLoadedRef.current?.(res.events);
      })
      .catch((err) => {
        if (!isMountedRef.current || requestId !== requestCounterRef.current) {
          return;
        }
        setErrorMessage(formatErrorMessage(err));
        setHasLoadedOnce(true);
        setIsLoading(false);
      });
  }, [api, appliedFilters, reloadTick, reloadToken]);

  function handleFilterChange(next: EventFilters) {
    setDraftFilters(next);

    if (next.q !== draftFilters.q) {
      return;
    }

    if (Object.keys(validateFilters(next)).length === 0) {
      applyFiltersToUrl(next);
    }
  }

  function handleReset() {
    setDraftFilters(EMPTY_FILTERS);
    const nextParams = new URLSearchParams(searchParams);
    for (const key of ['q', 'category', 'from', 'to', 'min', 'max']) {
      nextParams.delete(key);
    }
    setSearchParams(nextParams, { replace: true });
  }

  const activeFilters = hasActiveFilters(appliedFilters);
  const resultSummary =
    events.length === 1 ? '1 event shown' : `${events.length} events shown`;

  return (
    <section className="space-y-6">
      <h1
        tabIndex={-1}
        className="font-display text-3xl font-semibold text-ivory focus:outline-none"
      >
        Upcoming events
      </h1>

      <EventFilterBar
        filters={draftFilters}
        errors={errors}
        resultSummary={resultSummary}
        resultCount={hasLoadedOnce ? events.length : undefined}
        onChange={handleFilterChange}
        onReset={handleReset}
      />

      {errorMessage ? (
        <div className="glass rounded-2xl p-8 text-center">
          <p className="text-sm text-ivory">{errorMessage}</p>
          <button
            type="button"
            onClick={() => setReloadTick((t) => t + 1)}
            className="mt-4 rounded-full bg-brass px-5 py-2 text-sm font-semibold text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brass"
          >
            Retry
          </button>
        </div>
      ) : isLoading && !hasLoadedOnce ? (
        <div aria-busy="true">
          <span className="sr-only">Loading events</span>
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
            <EventCardSkeleton />
            <EventCardSkeleton />
            <EventCardSkeleton />
          </div>
        </div>
      ) : events.length === 0 ? (
        <div className="glass rounded-2xl p-10 text-center">
          <span className="mx-auto flex h-11 w-11 items-center justify-center rounded-full border border-white/15 bg-white/10 text-mist">
            <SearchX className="h-5 w-5" aria-hidden="true" />
          </span>
          {activeFilters ? (
            <>
              <h2 className="mt-4 font-display text-lg font-semibold text-ivory">
                No events match your filters
              </h2>
              <p className="mt-1.5 text-sm text-mist">
                Try widening your date or price range, or reset your active filters.
              </p>
              <button
                type="button"
                onClick={handleReset}
                className="mt-5 rounded-full border border-white/20 bg-white/10 px-4 py-1.5 text-xs font-semibold text-ivory transition-colors hover:bg-white/15 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brass"
              >
                Reset filters
              </button>
            </>
          ) : (
            <>
              <h2 className="mt-4 font-display text-xl font-semibold text-ivory">
                No events yet
              </h2>
              <p className="mt-1.5 text-sm text-mist">
                Upcoming events will appear here once published.
              </p>
            </>
          )}
        </div>
      ) : (
        <div
          aria-busy={isLoading ? 'true' : undefined}
          className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3"
        >
          {events.map((event) => (
            <EventCard
              key={event.id}
              event={event}
              now={now}
              onBook={(selected) => onBook?.(selected)}
            />
          ))}
        </div>
      )}
    </section>
  );
}
