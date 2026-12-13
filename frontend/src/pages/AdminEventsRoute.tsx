import { useCallback, useEffect, useRef, useState } from 'react';
import type { EventDto } from '../api/types';
import { AddSeatsDialog } from '../components/AddSeatsDialog';
import { EventFormDialog } from '../components/EventFormDialog';
import { useToast } from '../components/toast/ToastProvider';
import { AdminEventsPage } from './AdminEventsPage';

export interface AdminEventsRouteProps {
  now?: Date;
}

type OpenDialogState =
  | { kind: 'create' }
  | { kind: 'edit'; event: EventDto }
  | { kind: 'addSeats'; event: EventDto }
  | null;

export function AdminEventsRoute({ now }: AdminEventsRouteProps) {
  const { showToast } = useToast();
  const [events, setEvents] = useState<EventDto[]>([]);
  const [dialogState, setDialogState] = useState<OpenDialogState>(null);
  const [reloadToken, setReloadToken] = useState(0);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  const openerRef = useRef<HTMLElement | null>(null);
  const closeFocusTargetRef = useRef<'opener' | 'page'>('opener');
  const wasDialogOpenRef = useRef(false);

  useEffect(() => {
    if (dialogState) {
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

    document.querySelector<HTMLElement>('h1')?.focus();
  }, [dialogState, events]);

  const handleEventsLoaded = useCallback((loaded: EventDto[]) => {
    setEvents(loaded);
  }, []);

  function openCreate() {
    openerRef.current = document.activeElement as HTMLElement | null;
    closeFocusTargetRef.current = 'opener';
    setDialogState({ kind: 'create' });
  }

  function openEdit(event: EventDto) {
    openerRef.current = document.activeElement as HTMLElement | null;
    closeFocusTargetRef.current = 'opener';
    setDialogState({ kind: 'edit', event });
  }

  function openAddSeats(event: EventDto) {
    openerRef.current = document.activeElement as HTMLElement | null;
    closeFocusTargetRef.current = 'opener';
    setDialogState({ kind: 'addSeats', event });
  }

  function handleClose() {
    setDialogState(null);
  }

  function handleCreated(created: EventDto) {
    const message = `Event ${created.code} created`;
    setStatusMessage(message);
    showToast(message);
    closeFocusTargetRef.current = 'page';
    setReloadToken((n) => n + 1);
    setDialogState(null);
  }

  function handleUpdated(updated: EventDto) {
    const message = `Event ${updated.code} updated`;
    setStatusMessage(message);
    showToast(message);
    closeFocusTargetRef.current = 'page';
    setReloadToken((n) => n + 1);
    setDialogState(null);
  }

  function handleAddedSeats(previousSeats: number, updated: EventDto) {
    const added = updated.seatsAvailable - previousSeats;
    const noun = added === 1 ? 'seat' : 'seats';
    const message = `Added ${added} ${noun} to ${updated.code}`;
    setStatusMessage(message);
    showToast(message);
    closeFocusTargetRef.current = 'page';
    setReloadToken((n) => n + 1);
    setDialogState(null);
  }

  function handleStale() {
    closeFocusTargetRef.current = 'page';
    setReloadToken((n) => n + 1);
  }

  return (
    <>
      {statusMessage && (
        <p role="status" className="sr-only">
          {statusMessage}
        </p>
      )}

      <AdminEventsPage
        onAddEvent={openCreate}
        onEdit={openEdit}
        onAddSeats={openAddSeats}
        reloadToken={reloadToken}
        onEventsLoaded={handleEventsLoaded}
        now={now}
      />

      {dialogState?.kind === 'create' && (
        <EventFormDialog
          mode="create"
          onClose={handleClose}
          onSaved={handleCreated}
        />
      )}

      {dialogState?.kind === 'edit' && (
        <EventFormDialog
          mode="edit"
          event={dialogState.event}
          onClose={handleClose}
          onSaved={handleUpdated}
          onStale={handleStale}
        />
      )}

      {dialogState?.kind === 'addSeats' && (
        <AddSeatsDialog
          event={dialogState.event}
          onClose={handleClose}
          onAdded={(updated) =>
            handleAddedSeats(dialogState.event.seatsAvailable, updated)
          }
          onStale={handleStale}
        />
      )}
    </>
  );
}
