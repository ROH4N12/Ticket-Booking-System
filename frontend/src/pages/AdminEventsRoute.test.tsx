import { fireEvent, render, screen, within } from '@testing-library/react';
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
import { AdminEventsRoute } from './AdminEventsRoute';

const fixedNow = new Date('2026-12-10T12:00:00.000Z');

function makeEvent(overrides: Partial<EventDto> = {}): EventDto {
  return {
    id: 1,
    code: 'EVT101',
    name: 'Symphony Under Glass',
    venue: 'Walt Disney Concert Hall, Los Angeles',
    category: 'concert',
    startsAt: '2026-12-18T14:30:00.000Z',
    priceCents: 8500,
    seatsAvailable: 18,
    ...overrides,
  };
}

const soldOutEvent = makeEvent({
  id: 3,
  code: 'EVT103',
  name: 'Pacific Open Finals',
  venue: 'Memorial Stadium, San Diego',
  category: 'sports',
  startsAt: '2026-12-27T16:30:00.000Z',
  priceCents: 12000,
  seatsAvailable: 0,
});

const startedEvent = makeEvent({
  id: 5,
  code: 'EVT105',
  name: 'Midnight Jazz Quartet',
  venue: 'Blue Note Hall, New York',
  category: 'concert',
  startsAt: '2026-12-10T10:30:00.000Z',
  priceCents: 5500,
  seatsAvailable: 9,
});

function renderRoute(options?: { apiOverrides?: Record<string, unknown> }) {
  const storage = createFakeStorage({ token: 'tok-admin', user: adminUser });
  const fakeApi = createFakeApi(options?.apiOverrides);

  const view = render(
    <AuthProvider api={fakeApi} storage={storage}>
      <AdminEventsRoute now={fixedNow} />
    </AuthProvider>
  );

  return { ...view, fakeApi };
}

describe('AdminEventsRoute', () => {
  it('shows no dialog initially', async () => {
    renderRoute({
      apiOverrides: {
        listEvents: vi.fn().mockResolvedValue({ events: [makeEvent()] }),
      },
    });

    await screen.findByText('Symphony Under Glass');
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('opens the create dialog when clicking Add Event', async () => {
    const user = userEvent.setup();
    renderRoute({
      apiOverrides: {
        listEvents: vi.fn().mockResolvedValue({ events: [makeEvent()] }),
      },
    });

    await screen.findByText('Symphony Under Glass');
    await user.click(screen.getByRole('button', { name: 'Add Event' }));

    expect(
      screen.getByRole('heading', { level: 2, name: 'Add Event' })
    ).toBeInTheDocument();
  });

  it('opens the pre-filled edit dialog when clicking Edit on a row', async () => {
    const user = userEvent.setup();
    renderRoute({
      apiOverrides: {
        listEvents: vi.fn().mockResolvedValue({ events: [makeEvent()] }),
      },
    });

    await screen.findByText('Symphony Under Glass');
    await user.click(
      screen.getByRole('button', { name: 'Edit Symphony Under Glass' })
    );

    expect(
      screen.getByRole('heading', { level: 2, name: 'Edit Event' })
    ).toBeInTheDocument();
    expect(screen.getByLabelText('Event code')).toHaveValue('EVT101');
  });

  it('opens the add-seats dialog when clicking Add seats on a row', async () => {
    const user = userEvent.setup();
    renderRoute({
      apiOverrides: {
        listEvents: vi.fn().mockResolvedValue({ events: [soldOutEvent] }),
      },
    });

    await screen.findByText('Pacific Open Finals');
    await user.click(
      screen.getByRole('button', { name: 'Add seats to Pacific Open Finals' })
    );

    expect(
      screen.getByRole('heading', {
        level: 2,
        name: 'Add seats · Pacific Open Finals',
      })
    ).toBeInTheDocument();
  });

  it('reloads list, preserves server order, announces created code, and focuses heading on create', async () => {
    const user = userEvent.setup();
    const created = makeEvent({
      id: 20,
      code: 'EVT201',
      name: 'New Gala',
    });
    const listEvents = vi
      .fn()
      .mockResolvedValueOnce({ events: [makeEvent()] })
      .mockResolvedValueOnce({ events: [created, makeEvent()] });
    const createEvent = vi.fn().mockResolvedValue(created);

    renderRoute({ apiOverrides: { listEvents, createEvent } });

    await screen.findByText('Symphony Under Glass');
    await user.click(screen.getByRole('button', { name: 'Add Event' }));

    await user.type(screen.getByLabelText('Event code'), 'EVT201');
    await user.selectOptions(screen.getByLabelText('Category'), 'concert');
    await user.type(screen.getByLabelText('Name'), 'New Gala');
    await user.type(screen.getByLabelText('Venue'), 'Main Hall');
    fireEvent.change(screen.getByLabelText('Date and time'), {
      target: { value: '2026-12-20T19:00' },
    });
    await user.type(screen.getByLabelText('Ticket price ($)'), '50');
    await user.type(screen.getByLabelText('Seats available'), '100');
    await user.click(screen.getByRole('button', { name: 'Save Event' }));

    expect(listEvents).toHaveBeenCalledTimes(2);
    await screen.findByText('New Gala');
    const rows = screen.getAllByRole('row');
    expect(within(rows[1]).getByRole('rowheader')).toHaveTextContent(
      'New Gala'
    );
    expect(
      screen
        .getAllByRole('status')
        .some((el) => el.textContent?.includes('Event EVT201 created'))
    ).toBe(true);
    expect(
      screen.getByRole('heading', { level: 1, name: 'Event Management' })
    ).toHaveFocus();
  });

  it('reloads list and announces updated code after editing an event', async () => {
    const user = userEvent.setup();
    const updated = makeEvent({ name: 'Symphony Revised' });
    const listEvents = vi
      .fn()
      .mockResolvedValueOnce({ events: [makeEvent()] })
      .mockResolvedValueOnce({ events: [updated] });
    const updateEvent = vi.fn().mockResolvedValue(updated);

    renderRoute({ apiOverrides: { listEvents, updateEvent } });

    await screen.findByText('Symphony Under Glass');
    await user.click(
      screen.getByRole('button', { name: 'Edit Symphony Under Glass' })
    );

    const nameInput = screen.getByLabelText('Name');
    await user.clear(nameInput);
    await user.type(nameInput, 'Symphony Revised');
    await user.click(screen.getByRole('button', { name: 'Save Event' }));

    expect(listEvents).toHaveBeenCalledTimes(2);
    expect(await screen.findByText('Symphony Revised')).toBeInTheDocument();
    expect(
      screen
        .getAllByRole('status')
        .some((el) => el.textContent?.includes('Event EVT101 updated'))
    ).toBe(true);
  });

  it('reloads list, updates sold-out status to Available, and announces singular/plural added seats', async () => {
    const user = userEvent.setup();
    const after50 = { ...soldOutEvent, seatsAvailable: 50 };
    const after51 = { ...soldOutEvent, seatsAvailable: 51 };
    const listEvents = vi
      .fn()
      .mockResolvedValueOnce({ events: [soldOutEvent] })
      .mockResolvedValueOnce({ events: [after50] })
      .mockResolvedValueOnce({ events: [after51] });
    const addSeats = vi
      .fn()
      .mockResolvedValueOnce(after50)
      .mockResolvedValueOnce(after51);

    renderRoute({ apiOverrides: { listEvents, addSeats } });

    await screen.findByText('Sold out');
    await user.click(
      screen.getByRole('button', { name: 'Add seats to Pacific Open Finals' })
    );
    await user.type(screen.getByLabelText('Seats to add'), '50');
    await user.click(screen.getByRole('button', { name: 'Add seats' }));

    expect(await screen.findByText('Available')).toBeInTheDocument();
    expect(
      screen
        .getAllByRole('status')
        .some((el) => el.textContent?.includes('Added 50 seats to EVT103'))
    ).toBe(true);

    await user.click(
      screen.getByRole('button', { name: 'Add seats to Pacific Open Finals' })
    );
    await user.type(screen.getByLabelText('Seats to add'), '1');
    await user.click(screen.getByRole('button', { name: 'Add seats' }));

    expect(
      screen
        .getAllByRole('status')
        .some((el) => el.textContent?.includes('Added 1 seat to EVT103'))
    ).toBe(true);
  });

  it('returns focus to opener on Cancel, or to page heading if opener is gone after a reload', async () => {
    const user = userEvent.setup();
    const listEvents = vi
      .fn()
      .mockResolvedValueOnce({ events: [makeEvent()] })
      .mockResolvedValueOnce({ events: [] });
    const updateEvent = vi
      .fn()
      .mockRejectedValue(new ApiError(404, 'EVENT_NOT_FOUND', 'Not found'));

    renderRoute({ apiOverrides: { listEvents, updateEvent } });

    await screen.findByText('Symphony Under Glass');
    const addBtn = screen.getByRole('button', { name: 'Add Event' });
    await user.click(addBtn);
    await user.click(screen.getByRole('button', { name: 'Cancel' }));
    expect(addBtn).toHaveFocus();

    await user.click(
      screen.getByRole('button', { name: 'Edit Symphony Under Glass' })
    );
    const nameInput = screen.getByLabelText('Name');
    await user.clear(nameInput);
    await user.type(nameInput, 'Gone');
    await user.click(screen.getByRole('button', { name: 'Save Event' }));

    await screen.findByText('This event no longer exists.');
    await user.click(screen.getByRole('button', { name: 'Close' }));
    expect(
      screen.getByRole('heading', { level: 1, name: 'Event Management' })
    ).toHaveFocus();
  });

  it('reloads list on EVENT_NOT_FOUND or EVENT_STARTED and moves focus to page heading on Close', async () => {
    const user = userEvent.setup();
    const listEvents = vi
      .fn()
      .mockResolvedValueOnce({ events: [soldOutEvent] })
      .mockResolvedValueOnce({ events: [startedEvent] });
    const addSeats = vi
      .fn()
      .mockRejectedValue(new ApiError(409, 'EVENT_STARTED', 'Started'));

    renderRoute({ apiOverrides: { listEvents, addSeats } });

    await screen.findByText('Pacific Open Finals');
    await user.click(
      screen.getByRole('button', { name: 'Add seats to Pacific Open Finals' })
    );
    await user.type(screen.getByLabelText('Seats to add'), '10');
    await user.click(screen.getByRole('button', { name: 'Add seats' }));

    expect(listEvents).toHaveBeenCalledTimes(2);
    expect(await screen.findByText('Midnight Jazz Quartet')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Close' }));
    expect(
      screen.getByRole('heading', { level: 1, name: 'Event Management' })
    ).toHaveFocus();
  });

  it('preserves the filter text across reloads', async () => {
    const user = userEvent.setup();
    const updated = makeEvent({ name: 'Symphony Revised' });
    const listEvents = vi
      .fn()
      .mockResolvedValueOnce({ events: [makeEvent(), soldOutEvent] })
      .mockResolvedValueOnce({ events: [updated, soldOutEvent] });
    const updateEvent = vi.fn().mockResolvedValue(updated);

    renderRoute({ apiOverrides: { listEvents, updateEvent } });

    await screen.findByText('Symphony Under Glass');
    const filterInput = screen.getByLabelText('Filter by event or venue');
    await user.type(filterInput, 'Symphony');

    await user.click(
      screen.getByRole('button', { name: 'Edit Symphony Under Glass' })
    );
    const nameInput = screen.getByLabelText('Name');
    await user.clear(nameInput);
    await user.type(nameInput, 'Symphony Revised');
    await user.click(screen.getByRole('button', { name: 'Save Event' }));

    await screen.findByText('Symphony Revised');
    expect(filterInput).toHaveValue('Symphony');
    expect(screen.queryByText('Pacific Open Finals')).not.toBeInTheDocument();
  });

  it('keeps Add seats disabled on a started event and opens no dialog', async () => {
    const user = userEvent.setup();
    renderRoute({
      apiOverrides: {
        listEvents: vi.fn().mockResolvedValue({ events: [startedEvent] }),
      },
    });

    await screen.findByText('Midnight Jazz Quartet');
    const addSeatsBtn = screen.getByRole('button', {
      name: 'Add seats to Midnight Jazz Quartet',
    });
    expect(addSeatsBtn).toBeDisabled();
    await user.click(addSeatsBtn);
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });
});
