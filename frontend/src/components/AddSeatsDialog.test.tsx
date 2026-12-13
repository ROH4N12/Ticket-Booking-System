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
import { AddSeatsDialog } from './AddSeatsDialog';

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
  onAdded?: (event: EventDto) => void;
  onStale?: () => void;
  apiOverrides?: Record<string, unknown>;
}) {
  const storage = createFakeStorage({ token: 'tok-admin', user: adminUser });
  const fakeApi = createFakeApi(options?.apiOverrides);
  const onClose = options?.onClose ?? vi.fn();
  const onAdded = options?.onAdded ?? vi.fn();
  const onStale = options?.onStale ?? vi.fn();

  const view = render(
    <AuthProvider api={fakeApi} storage={storage}>
      <AddSeatsDialog
        event={options?.event ?? makeEvent()}
        onClose={onClose}
        onAdded={onAdded}
        onStale={onStale}
      />
    </AuthProvider>
  );

  return { ...view, fakeApi, onClose, onAdded, onStale };
}

describe('AddSeatsDialog', () => {
  it('renders a modal dialog labelled by "Add seats · Pacific Open Finals"', () => {
    renderDialog();

    const dialog = screen.getByRole('dialog');
    expect(dialog).toHaveAttribute('aria-modal', 'true');
    const heading = screen.getByRole('heading', {
      level: 2,
      name: 'Add seats · Pacific Open Finals',
    });
    expect(dialog).toHaveAttribute('aria-labelledby', heading.id);
  });

  it('shows current seats label, Seats to add input, and Cancel / Add seats buttons', () => {
    renderDialog();

    expect(
      screen.getByText('Currently 0 seats available.')
    ).toBeInTheDocument();
    expect(screen.getByLabelText('Seats to add')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Cancel' })).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: 'Add seats' })
    ).toBeInTheDocument();
  });

  it('focuses Seats to add on open, traps Tab/Shift+Tab, locks scroll, and closes on Escape/overlay/Cancel', async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();
    const { unmount } = renderDialog({ onClose });

    const input = screen.getByLabelText('Seats to add');
    const addBtn = screen.getByRole('button', { name: 'Add seats' });

    expect(input).toHaveFocus();
    expect(document.body.style.overflow).toBe('hidden');

    await user.tab({ shift: true });
    expect(addBtn).toHaveFocus();
    await user.tab();
    expect(input).toHaveFocus();

    await user.click(screen.getByText('Currently 0 seats available.'));
    expect(onClose).not.toHaveBeenCalled();

    await user.keyboard('{Escape}');
    expect(onClose).toHaveBeenCalledTimes(1);

    await user.click(screen.getByRole('dialog').parentElement!);
    expect(onClose).toHaveBeenCalledTimes(2);

    await user.click(screen.getByRole('button', { name: 'Cancel' }));
    expect(onClose).toHaveBeenCalledTimes(3);

    unmount();
    expect(document.body.style.overflow).toBe('');
  });

  it('shows inline validation error linked with aria-describedby and does not call API for invalid input', async () => {
    const user = userEvent.setup();
    const addSeats = vi.fn();
    renderDialog({ apiOverrides: { addSeats } });

    await user.type(screen.getByLabelText('Seats to add'), '0');
    await user.click(screen.getByRole('button', { name: 'Add seats' }));

    const input = screen.getByLabelText('Seats to add');
    expect(input).toHaveAttribute('aria-invalid', 'true');
    expect(input).toHaveAccessibleDescription(
      'Enter a whole number of at least 1'
    );
    expect(addSeats).not.toHaveBeenCalled();
  });

  it('calls addSeats(event.id, 50) once on submit and supports Enter key submission', async () => {
    const user = userEvent.setup();
    const addSeats = vi.fn().mockResolvedValue(makeEvent({ seatsAvailable: 50 }));
    renderDialog({ apiOverrides: { addSeats } });

    const input = screen.getByLabelText('Seats to add');
    await user.type(input, '50');
    await user.keyboard('{Enter}');

    expect(addSeats).toHaveBeenCalledTimes(1);
    expect(addSeats).toHaveBeenCalledWith(3, 50);
  });

  it('disables input, Cancel, and Adding… while pending and blocks Escape, overlay click, and extra clicks', async () => {
    const user = userEvent.setup();
    let resolveAdd!: (val: EventDto) => void;
    const addSeats = vi.fn(
      () =>
        new Promise<EventDto>((resolve) => {
          resolveAdd = resolve;
        })
    );
    const onClose = vi.fn();
    renderDialog({ onClose, apiOverrides: { addSeats } });

    await user.type(screen.getByLabelText('Seats to add'), '50');
    await user.click(screen.getByRole('button', { name: 'Add seats' }));

    const addingBtn = screen.getByRole('button', { name: 'Adding…' });
    expect(addingBtn).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Cancel' })).toBeDisabled();
    expect(screen.getByLabelText('Seats to add')).toBeDisabled();

    await user.keyboard('{Escape}');
    await user.click(screen.getByRole('dialog').parentElement!);
    expect(onClose).not.toHaveBeenCalled();

    await user.click(addingBtn);
    expect(addSeats).toHaveBeenCalledTimes(1);

    await act(async () => {
      resolveAdd(makeEvent({ seatsAvailable: 50 }));
    });
  });

  it('calls onAdded once with the updated event on success', async () => {
    const user = userEvent.setup();
    const updated = makeEvent({ seatsAvailable: 50 });
    const addSeats = vi.fn().mockResolvedValue(updated);
    const onAdded = vi.fn();

    renderDialog({ onAdded, apiOverrides: { addSeats } });

    await user.type(screen.getByLabelText('Seats to add'), '50');
    await user.click(screen.getByRole('button', { name: 'Add seats' }));

    expect(onAdded).toHaveBeenCalledTimes(1);
    expect(onAdded).toHaveBeenCalledWith(updated);
  });

  it('shows started message with single Close button and calls onStale on EVENT_STARTED', async () => {
    const user = userEvent.setup();
    const onStale = vi.fn();
    const addSeats = vi
      .fn()
      .mockRejectedValue(new ApiError(409, 'EVENT_STARTED', 'Started'));

    renderDialog({ onStale, apiOverrides: { addSeats } });

    await user.type(screen.getByLabelText('Seats to add'), '10');
    await user.click(screen.getByRole('button', { name: 'Add seats' }));

    expect(screen.getByRole('alert')).toHaveTextContent(
      'This event has already started, so seats can no longer be added.'
    );
    expect(screen.getByRole('button', { name: 'Close' })).toBeInTheDocument();
    expect(onStale).toHaveBeenCalledTimes(1);
  });

  it('shows stale message with single Close button and calls onStale on EVENT_NOT_FOUND', async () => {
    const user = userEvent.setup();
    const onStale = vi.fn();
    const addSeats = vi
      .fn()
      .mockRejectedValue(new ApiError(404, 'EVENT_NOT_FOUND', 'Not found'));

    renderDialog({ onStale, apiOverrides: { addSeats } });

    await user.type(screen.getByLabelText('Seats to add'), '10');
    await user.click(screen.getByRole('button', { name: 'Add seats' }));

    expect(screen.getByRole('alert')).toHaveTextContent(
      'This event no longer exists.'
    );
    expect(screen.getByRole('button', { name: 'Close' })).toBeInTheDocument();
    expect(onStale).toHaveBeenCalledTimes(1);
  });

  it('shows VALIDATION_ERROR server message and FORBIDDEN friendlyMessage in role alert', async () => {
    const user = userEvent.setup();
    const addSeats = vi
      .fn()
      .mockRejectedValueOnce(
        new ApiError(400, 'VALIDATION_ERROR', 'seats limit exceeded')
      )
      .mockRejectedValueOnce(new ApiError(403, 'FORBIDDEN', 'Admin only'));

    renderDialog({ apiOverrides: { addSeats } });

    await user.type(screen.getByLabelText('Seats to add'), '10');
    await user.click(screen.getByRole('button', { name: 'Add seats' }));
    expect(screen.getByRole('alert')).toHaveTextContent('seats limit exceeded');
    expect(screen.getByRole('dialog')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Add seats' }));
    expect(screen.getByRole('alert')).toHaveTextContent(
      'You do not have permission to perform this action.'
    );
  });

  it('allows retry on NETWORK_ERROR and shows fallback message on unknown error', async () => {
    const user = userEvent.setup();
    const updated = makeEvent({ seatsAvailable: 10 });
    const onAdded = vi.fn();
    const addSeats = vi
      .fn()
      .mockRejectedValueOnce(new ApiError(0, 'NETWORK_ERROR', 'Offline'))
      .mockRejectedValueOnce(new Error('boom'))
      .mockResolvedValueOnce(updated);

    renderDialog({ onAdded, apiOverrides: { addSeats } });

    await user.type(screen.getByLabelText('Seats to add'), '10');
    await user.click(screen.getByRole('button', { name: 'Add seats' }));
    expect(screen.getByRole('alert')).toHaveTextContent(
      "Can't reach the server. Check your connection and try again."
    );

    await user.click(screen.getByRole('button', { name: 'Add seats' }));
    expect(screen.getByRole('alert')).toHaveTextContent(
      'Something went wrong. Try again.'
    );

    await user.click(screen.getByRole('button', { name: 'Add seats' }));
    expect(onAdded).toHaveBeenCalledWith(updated);
  });

  it('does not update state after unmount', async () => {
    const user = userEvent.setup();
    let resolveAdd!: (val: EventDto) => void;
    const addSeats = vi.fn(
      () =>
        new Promise<EventDto>((resolve) => {
          resolveAdd = resolve;
        })
    );
    const consoleErrorSpy = vi
      .spyOn(console, 'error')
      .mockImplementation(() => {});

    const { unmount } = renderDialog({ apiOverrides: { addSeats } });
    await user.type(screen.getByLabelText('Seats to add'), '10');
    await user.click(screen.getByRole('button', { name: 'Add seats' }));
    unmount();

    await act(async () => {
      resolveAdd(makeEvent({ seatsAvailable: 10 }));
    });

    expect(consoleErrorSpy).not.toHaveBeenCalled();
    consoleErrorSpy.mockRestore();
  });
});
