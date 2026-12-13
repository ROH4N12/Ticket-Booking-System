import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { ApiError } from '../api/client';
import type { EventDto } from '../api/types';
import { AuthProvider } from '../auth/AuthProvider';
import {
  adminUser,
  createFakeApi,
  createFakeStorage,
} from '../test/authTestHelpers';
import { DeleteEventDialog } from './DeleteEventDialog';

function makeEvent(overrides: Partial<EventDto> = {}): EventDto {
  return {
    id: 3,
    code: 'EVT103',
    name: 'Pacific Open Finals',
    venue: 'Memorial Stadium, San Diego',
    category: 'sports',
    startsAt: '2026-12-27T16:30:00.000Z',
    priceCents: 12000,
    seatsAvailable: 0,
    ...overrides,
  };
}

function renderDialog(options?: {
  event?: EventDto;
  onClose?: () => void;
  onDeleted?: (event: EventDto) => void;
  onStale?: () => void;
  apiOverrides?: Record<string, unknown>;
}) {
  const storage = createFakeStorage({ token: 'tok-admin', user: adminUser });
  const fakeApi = createFakeApi(options?.apiOverrides);
  const onClose = options?.onClose ?? vi.fn();
  const onDeleted = options?.onDeleted ?? vi.fn();
  const onStale = options?.onStale ?? vi.fn();

  const view = render(
    <AuthProvider api={fakeApi} storage={storage}>
      <DeleteEventDialog
        event={options?.event ?? makeEvent()}
        onClose={onClose}
        onDeleted={onDeleted}
        onStale={onStale}
      />
    </AuthProvider>
  );

  return { ...view, fakeApi, onClose, onDeleted, onStale };
}

describe('DeleteEventDialog', () => {
  it('renders a modal dialog labelled by a level-2 heading built from name and code', () => {
    renderDialog();

    const dialog = screen.getByRole('dialog');
    expect(dialog).toHaveAttribute('aria-modal', 'true');
    const heading = screen.getByRole('heading', {
      level: 2,
      name: 'Delete Pacific Open Finals (EVT103)?',
    });
    expect(dialog).toHaveAttribute('aria-labelledby', heading.id);
  });

  it('shows consequence text and Cancel / Delete event buttons', () => {
    renderDialog();

    expect(
      screen.getByText(
        'The event is removed from all listings. Existing bookings keep their event details.'
      )
    ).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Cancel' })).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: 'Delete event' })
    ).toBeInTheDocument();
  });

  it('moves focus to Cancel on open', () => {
    renderDialog();
    expect(screen.getByRole('button', { name: 'Cancel' })).toHaveFocus();
  });

  it('traps focus with Tab and Shift+Tab between Cancel and Delete event', async () => {
    const user = userEvent.setup();
    renderDialog();

    const cancelBtn = screen.getByRole('button', { name: 'Cancel' });
    const deleteBtn = screen.getByRole('button', { name: 'Delete event' });

    expect(cancelBtn).toHaveFocus();
    await user.tab();
    expect(deleteBtn).toHaveFocus();
    await user.tab();
    expect(cancelBtn).toHaveFocus();
    await user.tab({ shift: true });
    expect(deleteBtn).toHaveFocus();
  });

  it('closes on Escape, overlay click, and Cancel, ignores inner clicks, and locks body scroll', async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();
    const { unmount } = renderDialog({ onClose });

    expect(document.body.style.overflow).toBe('hidden');

    await user.click(
      screen.getByText(
        'The event is removed from all listings. Existing bookings keep their event details.'
      )
    );
    expect(onClose).not.toHaveBeenCalled();

    await user.keyboard('{Escape}');
    expect(onClose).toHaveBeenCalledTimes(1);

    const dialog = screen.getByRole('dialog');
    await user.click(dialog.parentElement!);
    expect(onClose).toHaveBeenCalledTimes(2);

    await user.click(screen.getByRole('button', { name: 'Cancel' }));
    expect(onClose).toHaveBeenCalledTimes(3);

    unmount();
    expect(document.body.style.overflow).toBe('');
  });

  it('calls deleteEvent(event.id) once when Delete event is clicked', async () => {
    const user = userEvent.setup();
    const deleteEvent = vi.fn().mockResolvedValue(undefined);
    renderDialog({ apiOverrides: { deleteEvent } });

    await user.click(screen.getByRole('button', { name: 'Delete event' }));

    expect(deleteEvent).toHaveBeenCalledTimes(1);
    expect(deleteEvent).toHaveBeenCalledWith(3);
  });

  it('disables buttons, shows Deleting…, blocks close/duplicate clicks while pending', async () => {
    const user = userEvent.setup();
    let resolveDelete!: () => void;
    const deleteEvent = vi.fn(
      () =>
        new Promise<void>((resolve) => {
          resolveDelete = resolve;
        })
    );
    const onClose = vi.fn();
    renderDialog({ onClose, apiOverrides: { deleteEvent } });

    const deleteBtn = screen.getByRole('button', { name: 'Delete event' });
    await user.click(deleteBtn);

    expect(screen.getByRole('button', { name: 'Deleting…' })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Cancel' })).toBeDisabled();

    await user.keyboard('{Escape}');
    await user.click(screen.getByRole('dialog').parentElement!);
    expect(onClose).not.toHaveBeenCalled();

    await user.click(screen.getByRole('button', { name: 'Deleting…' }));
    expect(deleteEvent).toHaveBeenCalledTimes(1);

    await act(async () => {
      resolveDelete();
    });
  });

  it('calls onDeleted once with the event on success and does not call onStale', async () => {
    const user = userEvent.setup();
    const event = makeEvent();
    const onDeleted = vi.fn();
    const onStale = vi.fn();
    const deleteEvent = vi.fn().mockResolvedValue(undefined);

    renderDialog({
      event,
      onDeleted,
      onStale,
      apiOverrides: { deleteEvent },
    });

    await user.click(screen.getByRole('button', { name: 'Delete event' }));

    expect(onDeleted).toHaveBeenCalledTimes(1);
    expect(onDeleted).toHaveBeenCalledWith(event);
    expect(onStale).not.toHaveBeenCalled();
  });

  it('shows stale message in alert with Close button and calls onStale on EVENT_NOT_FOUND', async () => {
    const user = userEvent.setup();
    const onDeleted = vi.fn();
    const onStale = vi.fn();
    const deleteEvent = vi
      .fn()
      .mockRejectedValue(new ApiError(404, 'EVENT_NOT_FOUND', 'Not found'));

    renderDialog({
      onDeleted,
      onStale,
      apiOverrides: { deleteEvent },
    });

    await user.click(screen.getByRole('button', { name: 'Delete event' }));

    expect(screen.getByRole('alert')).toHaveTextContent(
      'This event no longer exists.'
    );
    expect(screen.getByRole('button', { name: 'Close' })).toBeInTheDocument();
    expect(
      screen.queryByRole('button', { name: 'Cancel' })
    ).not.toBeInTheDocument();
    expect(onStale).toHaveBeenCalledTimes(1);
    expect(onDeleted).not.toHaveBeenCalled();
  });

  it('shows friendlyMessage in alert with Close button on FORBIDDEN without calling onDeleted or onStale', async () => {
    const user = userEvent.setup();
    const onDeleted = vi.fn();
    const onStale = vi.fn();
    const deleteEvent = vi
      .fn()
      .mockRejectedValue(new ApiError(403, 'FORBIDDEN', 'Admin only'));

    renderDialog({
      onDeleted,
      onStale,
      apiOverrides: { deleteEvent },
    });

    await user.click(screen.getByRole('button', { name: 'Delete event' }));

    expect(screen.getByRole('alert')).toHaveTextContent(
      'You do not have permission to perform this action.'
    );
    expect(screen.getByRole('button', { name: 'Close' })).toBeInTheDocument();
    expect(onDeleted).not.toHaveBeenCalled();
    expect(onStale).not.toHaveBeenCalled();
  });

  it('keeps both buttons on NETWORK_ERROR to allow retry and shows fallback for unknown errors', async () => {
    const user = userEvent.setup();
    const onDeleted = vi.fn();
    const event = makeEvent();
    const deleteEvent = vi
      .fn()
      .mockRejectedValueOnce(new ApiError(0, 'NETWORK_ERROR', 'Offline'))
      .mockRejectedValueOnce(new Error('boom'))
      .mockResolvedValueOnce(undefined);

    renderDialog({
      event,
      onDeleted,
      apiOverrides: { deleteEvent },
    });

    await user.click(screen.getByRole('button', { name: 'Delete event' }));
    expect(screen.getByRole('alert')).toHaveTextContent(
      "Can't reach the server. Check your connection and try again."
    );
    expect(screen.getByRole('button', { name: 'Cancel' })).toBeEnabled();
    expect(screen.getByRole('button', { name: 'Delete event' })).toBeEnabled();

    await user.click(screen.getByRole('button', { name: 'Delete event' }));
    expect(screen.getByRole('alert')).toHaveTextContent(
      'Something went wrong. Try again.'
    );

    await user.click(screen.getByRole('button', { name: 'Delete event' }));
    expect(onDeleted).toHaveBeenCalledTimes(1);
    expect(onDeleted).toHaveBeenCalledWith(event);
  });

  it('does not update state after unmount', async () => {
    const user = userEvent.setup();
    let resolveDelete!: () => void;
    const deleteEvent = vi.fn(
      () =>
        new Promise<void>((resolve) => {
          resolveDelete = resolve;
        })
    );
    const consoleErrorSpy = vi
      .spyOn(console, 'error')
      .mockImplementation(() => {});

    const { unmount } = renderDialog({ apiOverrides: { deleteEvent } });
    await user.click(screen.getByRole('button', { name: 'Delete event' }));
    unmount();

    await act(async () => {
      resolveDelete();
    });

    expect(consoleErrorSpy).not.toHaveBeenCalled();
    consoleErrorSpy.mockRestore();
  });
});
