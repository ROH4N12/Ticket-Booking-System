import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { ApiError } from '../api/client';
import type { BookingDto } from '../api/types';
import { AuthProvider } from '../auth/AuthProvider';
import {
  createFakeApi,
  createFakeStorage,
  regularUser,
} from '../test/authTestHelpers';
import { CancelBookingDialog } from './CancelBookingDialog';

function makeBooking(overrides: Partial<BookingDto> = {}): BookingDto {
  return {
    id: 4821,
    eventId: 1,
    tickets: 2,
    totalPriceCents: 17000,
    status: 'CONFIRMED',
    bookedAt: '2026-12-09T08:45:00.000Z',
    cancelledAt: null,
    event: {
      id: 1,
      code: 'EVT-101',
      name: 'Symphony Under Glass',
      venue: 'Walt Disney Concert Hall, Los Angeles',
      category: 'concert',
      startsAt: '2026-12-18T14:30:00.000Z',
    },
    ...overrides,
  };
}

function renderDialog(options?: {
  booking?: BookingDto;
  onClose?: () => void;
  onCancelled?: (booking: BookingDto) => void;
  onStale?: () => void;
  apiOverrides?: Record<string, unknown>;
}) {
  const storage = createFakeStorage({ token: 'tok-1', user: regularUser });
  const fakeApi = createFakeApi(options?.apiOverrides);
  const onClose = options?.onClose ?? vi.fn();
  const onCancelled = options?.onCancelled ?? vi.fn();
  const onStale = options?.onStale ?? vi.fn();

  const view = render(
    <AuthProvider api={fakeApi} storage={storage}>
      <CancelBookingDialog
        booking={options?.booking ?? makeBooking()}
        onClose={onClose}
        onCancelled={onCancelled}
        onStale={onStale}
      />
    </AuthProvider>
  );

  return { ...view, fakeApi, onClose, onCancelled, onStale };
}

describe('CancelBookingDialog', () => {
  it('renders a modal dialog labelled by a level-2 heading with singular/plural ticket wording', () => {
    const { unmount } = renderDialog({ booking: makeBooking({ tickets: 2 }) });

    const dialog = screen.getByRole('dialog');
    expect(dialog).toHaveAttribute('aria-modal', 'true');
    const heading = screen.getByRole('heading', {
      level: 2,
      name: 'Cancel 2 tickets for Symphony Under Glass?',
    });
    expect(dialog).toHaveAttribute('aria-labelledby', heading.id);
    unmount();

    renderDialog({ booking: makeBooking({ tickets: 1 }) });
    expect(
      screen.getByRole('heading', {
        level: 2,
        name: 'Cancel 1 ticket for Symphony Under Glass?',
      })
    ).toBeInTheDocument();
  });

  it('shows consequence text and Keep booking / Yes, cancel booking buttons', () => {
    renderDialog();

    expect(
      screen.getByText('The tickets return to the event.')
    ).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: 'Keep booking' })
    ).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: 'Yes, cancel booking' })
    ).toBeInTheDocument();
  });

  it('moves focus to Keep booking on open', () => {
    renderDialog();
    expect(screen.getByRole('button', { name: 'Keep booking' })).toHaveFocus();
  });

  it('traps focus with Tab and Shift+Tab inside the dialog', async () => {
    const user = userEvent.setup();
    renderDialog();

    const keepBtn = screen.getByRole('button', { name: 'Keep booking' });
    const confirmBtn = screen.getByRole('button', {
      name: 'Yes, cancel booking',
    });

    confirmBtn.focus();
    await user.tab();
    expect(keepBtn).toHaveFocus();

    await user.tab({ shift: true });
    expect(confirmBtn).toHaveFocus();
  });

  it('closes on Escape, overlay click, and Keep booking, and locks body scroll until unmount', async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();
    document.body.style.overflow = 'auto';

    const { unmount } = renderDialog({ onClose });
    expect(document.body.style.overflow).toBe('hidden');

    const dialog = screen.getByRole('dialog');
    await user.click(dialog);
    expect(onClose).not.toHaveBeenCalled();

    await user.keyboard('{Escape}');
    await user.click(dialog.parentElement!);
    await user.click(screen.getByRole('button', { name: 'Keep booking' }));
    expect(onClose).toHaveBeenCalledTimes(3);

    unmount();
    expect(document.body.style.overflow).toBe('auto');
  });

  it('calls cancelBooking(booking.id) once when clicking Yes, cancel booking', async () => {
    const user = userEvent.setup();
    const cancelBooking = vi
      .fn()
      .mockResolvedValue(makeBooking({ status: 'CANCELLED' }));
    renderDialog({ apiOverrides: { cancelBooking } });

    await user.click(
      screen.getByRole('button', { name: 'Yes, cancel booking' })
    );

    expect(cancelBooking).toHaveBeenCalledTimes(1);
    expect(cancelBooking).toHaveBeenCalledWith(4821);
  });

  it('disables controls and ignores Escape/overlay clicks while pending', async () => {
    const user = userEvent.setup();
    let resolveCancel!: (b: BookingDto) => void;
    const cancelBooking = vi.fn(
      () =>
        new Promise<BookingDto>((resolve) => {
          resolveCancel = resolve;
        })
    );
    const onClose = vi.fn();
    renderDialog({ onClose, apiOverrides: { cancelBooking } });

    await user.click(
      screen.getByRole('button', { name: 'Yes, cancel booking' })
    );

    const pendingBtn = screen.getByRole('button', { name: 'Cancelling…' });
    expect(pendingBtn).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Keep booking' })).toBeDisabled();

    await user.keyboard('{Escape}');
    await user.click(screen.getByRole('dialog').parentElement!);
    await user.click(pendingBtn);

    expect(onClose).not.toHaveBeenCalled();
    expect(cancelBooking).toHaveBeenCalledTimes(1);

    await act(async () => {
      resolveCancel(makeBooking({ status: 'CANCELLED' }));
    });
  });

  it('calls onCancelled once with the response booking on success', async () => {
    const user = userEvent.setup();
    const cancelled = makeBooking({
      status: 'CANCELLED',
      cancelledAt: '2026-12-10T12:00:00.000Z',
    });
    const onCancelled = vi.fn();
    renderDialog({
      onCancelled,
      apiOverrides: { cancelBooking: vi.fn().mockResolvedValue(cancelled) },
    });

    await user.click(
      screen.getByRole('button', { name: 'Yes, cancel booking' })
    );

    expect(onCancelled).toHaveBeenCalledTimes(1);
    expect(onCancelled).toHaveBeenCalledWith(cancelled);
  });

  it('shows message, single Close button, and calls onStale (not onCancelled) on BOOKING_ALREADY_CANCELLED', async () => {
    const user = userEvent.setup();
    const onCancelled = vi.fn();
    const onStale = vi.fn();
    renderDialog({
      onCancelled,
      onStale,
      apiOverrides: {
        cancelBooking: vi
          .fn()
          .mockRejectedValue(
            new ApiError(409, 'BOOKING_ALREADY_CANCELLED', 'Already cancelled')
          ),
      },
    });

    await user.click(
      screen.getByRole('button', { name: 'Yes, cancel booking' })
    );

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'This booking was already cancelled.'
    );
    expect(screen.getByRole('button', { name: 'Close' })).toBeInTheDocument();
    expect(
      screen.queryByRole('button', { name: 'Keep booking' })
    ).not.toBeInTheDocument();
    expect(onStale).toHaveBeenCalledTimes(1);
    expect(onCancelled).not.toHaveBeenCalled();
  });

  it('shows message, single Close button, and calls onStale on EVENT_STARTED', async () => {
    const user = userEvent.setup();
    const onStale = vi.fn();
    renderDialog({
      onStale,
      apiOverrides: {
        cancelBooking: vi
          .fn()
          .mockRejectedValue(new ApiError(409, 'EVENT_STARTED', 'Started')),
      },
    });

    await user.click(
      screen.getByRole('button', { name: 'Yes, cancel booking' })
    );

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'This event has already started, so the booking can no longer be cancelled.'
    );
    expect(screen.getByRole('button', { name: 'Close' })).toBeInTheDocument();
    expect(onStale).toHaveBeenCalledTimes(1);
  });

  it('shows message, single Close button, and calls onStale on BOOKING_NOT_FOUND', async () => {
    const user = userEvent.setup();
    const onStale = vi.fn();
    renderDialog({
      onStale,
      apiOverrides: {
        cancelBooking: vi
          .fn()
          .mockRejectedValue(new ApiError(404, 'BOOKING_NOT_FOUND', 'Missing')),
      },
    });

    await user.click(
      screen.getByRole('button', { name: 'Yes, cancel booking' })
    );

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'This booking could not be found.'
    );
    expect(screen.getByRole('button', { name: 'Close' })).toBeInTheDocument();
    expect(onStale).toHaveBeenCalledTimes(1);
  });

  it('keeps both buttons for retry on NETWORK_ERROR and shows fallback for unknown error', async () => {
    const user = userEvent.setup();
    const cancelBooking = vi
      .fn()
      .mockRejectedValueOnce(new ApiError(0, 'NETWORK_ERROR', 'Network'))
      .mockRejectedValueOnce(new ApiError(500, 'INTERNAL_ERROR', 'Boom'));

    renderDialog({ apiOverrides: { cancelBooking } });

    await user.click(
      screen.getByRole('button', { name: 'Yes, cancel booking' })
    );
    expect(await screen.findByRole('alert')).toHaveTextContent(
      "Can't reach the server. Check your connection and try again."
    );
    expect(screen.getByRole('button', { name: 'Keep booking' })).toBeEnabled();
    expect(
      screen.getByRole('button', { name: 'Yes, cancel booking' })
    ).toBeEnabled();

    await user.click(
      screen.getByRole('button', { name: 'Yes, cancel booking' })
    );
    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Something went wrong. Try again.'
    );
  });

  it('ignores async resolution after unmount without act warnings', async () => {
    const user = userEvent.setup();
    const consoleErrorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    let resolveCancel!: (b: BookingDto) => void;
    const cancelBooking = vi.fn(
      () =>
        new Promise<BookingDto>((resolve) => {
          resolveCancel = resolve;
        })
    );

    const { unmount } = renderDialog({ apiOverrides: { cancelBooking } });
    await user.click(
      screen.getByRole('button', { name: 'Yes, cancel booking' })
    );
    unmount();

    await act(async () => {
      resolveCancel(makeBooking({ status: 'CANCELLED' }));
    });

    expect(consoleErrorSpy).not.toHaveBeenCalled();
    consoleErrorSpy.mockRestore();
  });
});
