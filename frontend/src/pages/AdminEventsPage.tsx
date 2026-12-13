import { CalendarX2, Plus, Search } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { ApiError, friendlyMessage } from '../api/client';
import type { EventDto } from '../api/types';
import { useAuth } from '../auth/AuthProvider';
import { AdminEventsTable } from '../components/AdminEventsTable';
import { AdminEventsTableSkeleton } from '../components/AdminEventsTableSkeleton';
import { DeleteEventDialog } from '../components/DeleteEventDialog';
import { useToast } from '../components/toast/ToastProvider';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { useNow } from '../hooks/useNow';
import { eventsCountLabel, filterEvents } from '../lib/adminEventFilter';

export interface AdminEventsPageProps {
  onAddEvent?: () => void;
  onEdit?: (event: EventDto) => void;
  onAddSeats?: (event: EventDto) => void;
  reloadToken?: number;
  onEventsLoaded?: (events: EventDto[]) => void;
  now?: Date;
}

function formatError(error: unknown): string {
  if (error instanceof ApiError && error.code === 'NETWORK_ERROR') {
    return "Can't reach the server. Check your connection and try again.";
  }
  return friendlyMessage(error);
}

export function AdminEventsPage({
  onAddEvent,
  onEdit,
  onAddSeats,
  reloadToken,
  onEventsLoaded,
  now: injectedNow,
}: AdminEventsPageProps) {
  const { api } = useAuth();
  const { showToast } = useToast();
  const now = useNow(injectedNow);
  useDocumentTitle('Event Management');

  const [events, setEvents] = useState<EventDto[]>([]);
  const [hasLoadedOnce, setHasLoadedOnce] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [filterText, setFilterText] = useState('');
  const [selectedForDelete, setSelectedForDelete] = useState<EventDto | null>(
    null
  );
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  const requestCounterRef = useRef(0);
  const isMountedRef = useRef(true);
  const onEventsLoadedRef = useRef(onEventsLoaded);
  onEventsLoadedRef.current = onEventsLoaded;

  const openerRef = useRef<HTMLElement | null>(null);
  const pageHeadingRef = useRef<HTMLHeadingElement>(null);
  const filterInputRef = useRef<HTMLInputElement>(null);
  const closeFocusTargetRef = useRef<'opener' | 'page'>('opener');
  const wasDialogOpenRef = useRef(false);

  const loadEvents = useCallback(() => {
    const requestId = ++requestCounterRef.current;
    setIsLoading(true);
    setErrorMessage(null);

    api
      .listEvents()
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
        setErrorMessage(formatError(err));
        setIsLoading(false);
      });
  }, [api]);

  useEffect(() => {
    isMountedRef.current = true;
    loadEvents();
    return () => {
      isMountedRef.current = false;
    };
  }, [loadEvents, reloadToken]);

  useEffect(() => {
    if (selectedForDelete) {
      wasDialogOpenRef.current = true;
      return;
    }
    if (!wasDialogOpenRef.current) {
      return;
    }
    wasDialogOpenRef.current = false;

    if (
      closeFocusTargetRef.current === 'opener' &&
      openerRef.current &&
      openerRef.current.isConnected &&
      !openerRef.current.hasAttribute('disabled')
    ) {
      openerRef.current.focus();
      return;
    }

    pageHeadingRef.current?.focus();
  }, [selectedForDelete, events]);

  function handleOpenDelete(event: EventDto) {
    openerRef.current = document.activeElement as HTMLElement | null;
    closeFocusTargetRef.current = 'opener';
    setSelectedForDelete(event);
  }

  function handleCloseDialog() {
    setSelectedForDelete(null);
  }

  function handleDeleted(deletedEvent: EventDto) {
    setEvents((prev) => prev.filter((item) => item.id !== deletedEvent.id));
    const message = `Event ${deletedEvent.code} deleted`;
    setStatusMessage(message);
    showToast(message);
    closeFocusTargetRef.current = 'page';
    setSelectedForDelete(null);
  }

  function handleStale() {
    closeFocusTargetRef.current = 'page';
    loadEvents();
  }

  function handleClearFilter() {
    setFilterText('');
    filterInputRef.current?.focus();
  }

  const isFiltering = filterText.trim().length > 0;
  const filteredEvents = filterEvents(events, filterText);

  return (
    <section className="space-y-6">
      <header className="glass flex flex-col justify-between gap-4 rounded-2xl p-6 sm:flex-row sm:items-center">
        <div>
          <h1
            ref={pageHeadingRef}
            tabIndex={-1}
            className="font-display text-3xl font-semibold text-ivory focus:outline-none"
          >
            Event Management
          </h1>
          <p className="mt-1 text-sm text-mist">
            Add events, edit details, add available seats, or delete listings.
          </p>
        </div>

        <button
          type="button"
          onClick={() => onAddEvent?.()}
          className="inline-flex min-h-11 w-full items-center justify-center gap-1.5 rounded-full bg-brass px-5 py-2.5 text-sm font-semibold text-ink transition-opacity hover:opacity-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brass sm:min-h-0 sm:w-auto"
        >
          <Plus className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>Add Event</span>
        </button>
      </header>

      {statusMessage && (
        <div
          role="status"
          className="glass rounded-xl border-available/30 px-4 py-3 text-sm text-ivory"
        >
          {statusMessage}
        </div>
      )}

      {errorMessage ? (
        <div className="glass rounded-2xl p-8 text-center">
          <p className="text-sm text-ivory">{errorMessage}</p>
          <button
            type="button"
            onClick={loadEvents}
            className="mt-4 rounded-full bg-brass px-5 py-2 text-sm font-semibold text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brass"
          >
            Retry
          </button>
        </div>
      ) : isLoading && !hasLoadedOnce ? (
        <div
          aria-busy="true"
          className="glass overflow-hidden rounded-2xl"
        >
          <span className="sr-only">Loading events</span>
          <AdminEventsTableSkeleton />
        </div>
      ) : events.length === 0 ? (
        <div className="glass rounded-2xl p-10 text-center">
          <span className="mx-auto flex h-11 w-11 items-center justify-center rounded-full border border-white/15 bg-white/10 text-mist">
            <CalendarX2 className="h-5 w-5" aria-hidden="true" />
          </span>
          <h2 className="mt-4 font-display text-xl font-semibold text-ivory">
            No events yet
          </h2>
          <p className="mt-1.5 text-sm text-mist">
            Use Add Event to create the first one.
          </p>
        </div>
      ) : (
        <div
          aria-busy={isLoading ? 'true' : undefined}
          className="glass overflow-hidden rounded-2xl"
        >
          <div className="flex flex-col justify-between gap-3 border-b border-white/10 px-4 py-3.5 sm:flex-row sm:items-center">
            <div className="relative w-full sm:max-w-xs">
              <Search
                className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-mist"
                aria-hidden="true"
              />
              <input
                ref={filterInputRef}
                type="search"
                aria-label="Filter by event or venue"
                placeholder="Filter by event or venue..."
                value={filterText}
                onChange={(e) => setFilterText(e.target.value)}
                className="min-h-11 w-full rounded-full border border-white/15 bg-input py-2.5 pr-4 pl-10 text-sm text-ivory transition-colors placeholder:text-mist/70 hover:border-white/25 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brass sm:min-h-0"
              />
            </div>

            <p role="status" className="text-xs font-medium text-mist">
              {eventsCountLabel(events.length, filteredEvents.length, isFiltering)}
            </p>
          </div>

          {filteredEvents.length === 0 ? (
            <div className="p-10 text-center">
              <p className="text-sm font-medium text-ivory">
                No events match your filter
              </p>
              <button
                type="button"
                onClick={handleClearFilter}
                className="mt-4 rounded-full border border-white/20 bg-white/10 px-5 py-2 text-sm font-semibold text-ivory hover:bg-white/15 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brass"
              >
                Clear filter
              </button>
            </div>
          ) : (
            <AdminEventsTable
              events={filteredEvents}
              now={now}
              onEdit={(event) => onEdit?.(event)}
              onAddSeats={(event) => onAddSeats?.(event)}
              onDelete={handleOpenDelete}
            />
          )}
        </div>
      )}

      {selectedForDelete && (
        <DeleteEventDialog
          event={selectedForDelete}
          onClose={handleCloseDialog}
          onDeleted={handleDeleted}
          onStale={handleStale}
        />
      )}
    </section>
  );
}
