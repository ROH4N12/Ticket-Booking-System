import { useCallback, useEffect, useRef, useState } from 'react';
import type { EventDto } from '../api/types';
import { BookingModal } from '../components/BookingModal';
import { useNow } from '../hooks/useNow';
import { EventsPage } from './EventsPage';

export interface EventsRouteProps {
  now?: Date;
}

export function EventsRoute({ now: injectedNow }: EventsRouteProps) {
  const effectiveNow = useNow(injectedNow);
  const [selectedSnapshot, setSelectedSnapshot] = useState<EventDto | null>(null);
  const [latestEvents, setLatestEvents] = useState<EventDto[]>([]);
  const [reloadToken, setReloadToken] = useState(0);

  const openerRef = useRef<HTMLElement | null>(null);
  const wasOpenRef = useRef(false);

  const activeEvent = selectedSnapshot
    ? latestEvents.find((e) => e.id === selectedSnapshot.id) ?? selectedSnapshot
    : null;

  useEffect(() => {
    if (selectedSnapshot) {
      wasOpenRef.current = true;
      return;
    }
    if (!wasOpenRef.current) {
      return;
    }
    wasOpenRef.current = false;

    const opener = openerRef.current;
    if (
      opener &&
      opener.isConnected &&
      !opener.hasAttribute('disabled')
    ) {
      opener.focus();
      return;
    }

    const heading = document.querySelector<HTMLElement>('h1');
    heading?.focus();
  }, [selectedSnapshot, latestEvents]);

  const handleBook = useCallback((event: EventDto) => {
    openerRef.current = document.activeElement as HTMLElement | null;
    setSelectedSnapshot(event);
  }, []);

  const handleClose = useCallback(() => {
    setSelectedSnapshot(null);
  }, []);

  const triggerReload = useCallback(() => {
    setReloadToken((t) => t + 1);
  }, []);

  return (
    <>
      <EventsPage
        now={effectiveNow}
        reloadToken={reloadToken}
        onEventsLoaded={setLatestEvents}
        onBook={handleBook}
      />

      {activeEvent && (
        <BookingModal
          event={activeEvent}
          now={effectiveNow}
          onClose={handleClose}
          onBooked={triggerReload}
          onStale={triggerReload}
        />
      )}
    </>
  );
}
