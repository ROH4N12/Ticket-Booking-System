import { act, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { ApiError } from '../api/client';
import type { EventDto } from '../api/types';
import { AuthProvider } from '../auth/AuthProvider';
import {
  adminUser,
  createFakeApi,
  createFakeStorage,
} from '../test/authTestHelpers';
import { AdminEventsPage } from './AdminEventsPage';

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

const sixEvents: EventDto[] = [
  makeEvent({
    id: 1,
    code: 'EVT101',
    name: 'Symphony Under Glass',
    venue: 'Walt Disney Concert Hall, Los Angeles',
    category: 'concert',
    startsAt: '2026-12-18T14:30:00.000Z',
    priceCents: 8500,
    seatsAvailable: 18,
  }),
  makeEvent({
    id: 2,
    code: 'EVT102',
    name: 'Design Systems Summit',
    venue: 'Yerba Buena Center, San Francisco',
    category: 'conference',
    startsAt: '2026-12-22T09:00:00.000Z',
    priceCents: 14500,
    seatsAvailable: 24,
  }),
  makeEvent({
    id: 3,
    code: 'EVT103',
    name: 'Pacific Open Finals',
    venue: 'Memorial Stadium, San Diego',
    category: 'sports',
    startsAt: '2026-12-27T16:30:00.000Z',
    priceCents: 12000,
    seatsAvailable: 0,
  }),
  makeEvent({
    id: 4,
    code: 'EVT104',
    name: 'Royal Theatre: Hamlet',
    venue: 'Curran Theatre, San Francisco',
    category: 'theatre',
    startsAt: '2027-01-06T19:30:00.000Z',
    priceCents: 9500,
    seatsAvailable: 4,
  }),
  makeEvent({
    id: 5,
    code: 'EVT105',
    name: 'Midnight Jazz Quartet',
    venue: 'Blue Note Hall, New York',
    category: 'concert',
    startsAt: '2026-12-10T10:30:00.000Z',
    priceCents: 5500,
    seatsAvailable: 9,
  }),
  makeEvent({
    id: 6,
    code: 'EVT106',
    name: 'AI Architecture Forum',
    venue: 'Glasshouse Atrium, Seattle',
    category: 'conference',
    startsAt: '2027-01-14T10:00:00.000Z',
    priceCents: 19000,
    seatsAvailable: 42,
  }),
];

function renderPage(options?: {
  apiOverrides?: Record<string, unknown>;
  onAddEvent?: () => void;
  onEdit?: (event: EventDto) => void;
  onAddSeats?: (event: EventDto) => void;
  reloadToken?: number;
  onEventsLoaded?: (events: EventDto[]) => void;
  now?: Date;
}) {
  const storage = createFakeStorage({ token: 'tok-admin', user: adminUser });
  const fakeApi = createFakeApi(options?.apiOverrides);

  const view = render(
    <AuthProvider api={fakeApi} storage={storage}>
      <AdminEventsPage
        onAddEvent={options?.onAddEvent}
        onEdit={options?.onEdit}
        onAddSeats={options?.onAddSeats}
        reloadToken={options?.reloadToken}
        onEventsLoaded={options?.onEventsLoaded}
        now={options && 'now' in options ? options.now : fixedNow}
      />
    </AuthProvider>
  );

  return { ...view, fakeApi };
}

describe('AdminEventsPage', () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it('renders heading, subtitle, and Add Event button that calls onAddEvent once', async () => {
    const user = userEvent.setup();
    const onAddEvent = vi.fn();

    renderPage({ onAddEvent });

    expect(
      await screen.findByRole('heading', { level: 1, name: 'Event Management' })
    ).toBeInTheDocument();
    expect(
      screen.getByText(
        'Add events, edit details, add available seats, or delete listings.'
      )
    ).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Add Event' }));
    expect(onAddEvent).toHaveBeenCalledTimes(1);
  });

  it('calls listEvents once on load and never calls searchEvents', async () => {
    const { fakeApi } = renderPage({
      apiOverrides: {
        listEvents: vi.fn().mockResolvedValue({ events: sixEvents }),
      },
    });

    await screen.findByText('Symphony Under Glass');
    expect(fakeApi.listEvents).toHaveBeenCalledTimes(1);
    expect(fakeApi.searchEvents).not.toHaveBeenCalled();
  });

  it('shows skeleton rows inside aria-busy true with "Loading events" while loading', () => {
    const pending = new Promise<{ events: EventDto[] }>(() => {});
    const { container } = renderPage({
      apiOverrides: {
        listEvents: vi.fn(() => pending),
      },
    });

    const busy = container.querySelector('[aria-busy="true"]');
    expect(busy).toBeInTheDocument();
    expect(screen.getByText('Loading events')).toBeInTheDocument();
    expect(
      container.querySelectorAll('[data-skeleton-row]').length
    ).toBeGreaterThanOrEqual(3);
  });

  it('shows one row per event in server order and announces the event count in role status', async () => {
    const { unmount } = renderPage({
      apiOverrides: {
        listEvents: vi.fn().mockResolvedValue({ events: sixEvents }),
      },
    });

    await screen.findByText('Symphony Under Glass');
    expect(screen.getAllByRole('row').slice(1)).toHaveLength(6);
    expect(screen.getByRole('status')).toHaveTextContent('6 events');
    unmount();

    renderPage({
      apiOverrides: {
        listEvents: vi.fn().mockResolvedValue({ events: [sixEvents[0]] }),
      },
    });
    await screen.findByText('Symphony Under Glass');
    expect(screen.getByRole('status')).toHaveTextContent('1 event');
  });

  it('lists started and sold-out events in the table', async () => {
    renderPage({
      apiOverrides: {
        listEvents: vi.fn().mockResolvedValue({ events: sixEvents }),
      },
    });

    await screen.findByText('Pacific Open Finals');
    expect(screen.getByText('Sold out')).toBeInTheDocument();
    expect(screen.getByText('Midnight Jazz Quartet')).toBeInTheDocument();
    expect(screen.getByText('Started')).toBeInTheDocument();
  });

  it('filters rows immediately without API calls and updates count to "2 of 6 events"', async () => {
    const user = userEvent.setup();
    const { fakeApi } = renderPage({
      apiOverrides: {
        listEvents: vi.fn().mockResolvedValue({ events: sixEvents }),
      },
    });

    await screen.findByText('Symphony Under Glass');
    const filterInput = screen.getByLabelText('Filter by event or venue');
    await user.type(filterInput, 'San Francisco');

    expect(screen.getAllByRole('row').slice(1)).toHaveLength(2);
    expect(screen.getByRole('status')).toHaveTextContent('2 of 6 events');
    expect(fakeApi.listEvents).toHaveBeenCalledTimes(1);
    expect(fakeApi.searchEvents).not.toHaveBeenCalled();
  });

  it('restores all rows and "6 events" when filter is cleared', async () => {
    const user = userEvent.setup();
    renderPage({
      apiOverrides: {
        listEvents: vi.fn().mockResolvedValue({ events: sixEvents }),
      },
    });

    await screen.findByText('Symphony Under Glass');
    const filterInput = screen.getByLabelText('Filter by event or venue');
    await user.type(filterInput, 'San Francisco');
    expect(screen.getAllByRole('row').slice(1)).toHaveLength(2);

    await user.clear(filterInput);
    expect(screen.getAllByRole('row').slice(1)).toHaveLength(6);
    expect(screen.getByRole('status')).toHaveTextContent('6 events');
  });

  it('shows empty filter state with Clear filter button that resets and focuses filter input', async () => {
    const user = userEvent.setup();
    renderPage({
      apiOverrides: {
        listEvents: vi.fn().mockResolvedValue({ events: sixEvents }),
      },
    });

    await screen.findByText('Symphony Under Glass');
    const filterInput = screen.getByLabelText('Filter by event or venue');
    await user.type(filterInput, 'nonexistent-xyz');

    expect(
      screen.getByText('No events match your filter')
    ).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Clear filter' }));

    expect(filterInput).toHaveValue('');
    expect(filterInput).toHaveFocus();
    expect(screen.getAllByRole('row').slice(1)).toHaveLength(6);
  });

  it('shows empty state and hides the filter field when there are no events', async () => {
    renderPage({
      apiOverrides: {
        listEvents: vi.fn().mockResolvedValue({ events: [] }),
      },
    });

    expect(await screen.findByText('No events yet')).toBeInTheDocument();
    expect(
      screen.getByText('Use Add Event to create the first one.')
    ).toBeInTheDocument();
    expect(
      screen.queryByLabelText('Filter by event or venue')
    ).not.toBeInTheDocument();
  });

  it('shows NETWORK_ERROR and ApiError with Retry button that reloads rows', async () => {
    const user = userEvent.setup();
    const listEvents = vi
      .fn()
      .mockRejectedValueOnce(new ApiError(0, 'NETWORK_ERROR', 'Offline'))
      .mockRejectedValueOnce(
        new ApiError(500, 'INTERNAL_ERROR', 'Database unavailable')
      )
      .mockResolvedValueOnce({ events: [sixEvents[0]] });

    renderPage({ apiOverrides: { listEvents } });

    expect(
      await screen.findByText(
        "Can't reach the server. Check your connection and try again."
      )
    ).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Retry' }));
    expect(
      await screen.findByText('Something went wrong. Try again.')
    ).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Retry' }));
    expect(await screen.findByText('Symphony Under Glass')).toBeInTheDocument();
    expect(listEvents).toHaveBeenCalledTimes(3);
  });

  it('ignores stale listEvents responses when a newer request finishes first', async () => {
    let resolveFirst!: (val: { events: EventDto[] }) => void;
    let resolveSecond!: (val: { events: EventDto[] }) => void;
    const listEvents = vi
      .fn()
      .mockImplementationOnce(
        () =>
          new Promise<{ events: EventDto[] }>((resolve) => {
            resolveFirst = resolve;
          })
      )
      .mockImplementationOnce(
        () =>
          new Promise<{ events: EventDto[] }>((resolve) => {
            resolveSecond = resolve;
          })
      );

    const onEventsLoaded = vi.fn();
    const storage = createFakeStorage({ token: 'tok-admin', user: adminUser });
    const fakeApi = createFakeApi({ listEvents });

    const { rerender } = render(
      <AuthProvider api={fakeApi} storage={storage}>
        <AdminEventsPage
          reloadToken={0}
          onEventsLoaded={onEventsLoaded}
          now={fixedNow}
        />
      </AuthProvider>
    );

    rerender(
      <AuthProvider api={fakeApi} storage={storage}>
        <AdminEventsPage
          reloadToken={1}
          onEventsLoaded={onEventsLoaded}
          now={fixedNow}
        />
      </AuthProvider>
    );

    await act(async () => {
      resolveSecond({ events: [sixEvents[1]] });
    });
    expect(screen.getByText('Design Systems Summit')).toBeInTheDocument();

    await act(async () => {
      resolveFirst({ events: [sixEvents[0]] });
    });
    expect(screen.getByText('Design Systems Summit')).toBeInTheDocument();
    expect(screen.queryByText('Symphony Under Glass')).not.toBeInTheDocument();
    expect(onEventsLoaded).toHaveBeenCalledTimes(1);
    expect(onEventsLoaded).toHaveBeenCalledWith([sixEvents[1]]);
  });

  it('reloads on reloadToken change keeping old rows visible with aria-busy true, ignores unchanged token, and calls onEventsLoaded only on success', async () => {
    let resolveReload!: (val: { events: EventDto[] }) => void;
    const listEvents = vi
      .fn()
      .mockResolvedValueOnce({ events: [sixEvents[0]] })
      .mockImplementationOnce(
        () =>
          new Promise<{ events: EventDto[] }>((resolve) => {
            resolveReload = resolve;
          })
      )
      .mockRejectedValueOnce(new ApiError(500, 'INTERNAL_ERROR', 'Boom'));

    const onEventsLoaded = vi.fn();
    const storage = createFakeStorage({ token: 'tok-admin', user: adminUser });
    const fakeApi = createFakeApi({ listEvents });

    const { rerender, container } = render(
      <AuthProvider api={fakeApi} storage={storage}>
        <AdminEventsPage
          reloadToken={1}
          onEventsLoaded={onEventsLoaded}
          now={fixedNow}
        />
      </AuthProvider>
    );

    await screen.findByText('Symphony Under Glass');
    expect(onEventsLoaded).toHaveBeenCalledTimes(1);

    rerender(
      <AuthProvider api={fakeApi} storage={storage}>
        <AdminEventsPage
          reloadToken={1}
          onEventsLoaded={onEventsLoaded}
          now={fixedNow}
        />
      </AuthProvider>
    );
    expect(listEvents).toHaveBeenCalledTimes(1);

    rerender(
      <AuthProvider api={fakeApi} storage={storage}>
        <AdminEventsPage
          reloadToken={2}
          onEventsLoaded={onEventsLoaded}
          now={fixedNow}
        />
      </AuthProvider>
    );

    expect(screen.getByText('Symphony Under Glass')).toBeInTheDocument();
    expect(container.querySelector('[aria-busy="true"]')).toBeInTheDocument();

    await act(async () => {
      resolveReload({ events: [sixEvents[1]] });
    });
    expect(screen.getByText('Design Systems Summit')).toBeInTheDocument();
    expect(onEventsLoaded).toHaveBeenCalledTimes(2);

    rerender(
      <AuthProvider api={fakeApi} storage={storage}>
        <AdminEventsPage
          reloadToken={3}
          onEventsLoaded={onEventsLoaded}
          now={fixedNow}
        />
      </AuthProvider>
    );
    await screen.findByText('Something went wrong. Try again.');
    expect(onEventsLoaded).toHaveBeenCalledTimes(2);
  });

  it('forwards Edit and Add seats clicks with the event', async () => {
    const user = userEvent.setup();
    const onEdit = vi.fn();
    const onAddSeats = vi.fn();
    const event = sixEvents[0];

    renderPage({
      onEdit,
      onAddSeats,
      apiOverrides: {
        listEvents: vi.fn().mockResolvedValue({ events: [event] }),
      },
    });

    await screen.findByText('Symphony Under Glass');
    await user.click(
      screen.getByRole('button', { name: 'Edit Symphony Under Glass' })
    );
    await user.click(
      screen.getByRole('button', { name: 'Add seats to Symphony Under Glass' })
    );

    expect(onEdit).toHaveBeenCalledWith(event);
    expect(onAddSeats).toHaveBeenCalledWith(event);
  });

  it('opens DeleteEventDialog on Delete click without calling deleteEvent yet', async () => {
    const user = userEvent.setup();
    const { fakeApi } = renderPage({
      apiOverrides: {
        listEvents: vi.fn().mockResolvedValue({ events: [sixEvents[2]] }),
      },
    });

    await screen.findByText('Pacific Open Finals');
    await user.click(
      screen.getByRole('button', { name: 'Delete Pacific Open Finals' })
    );

    expect(
      screen.getByRole('heading', {
        level: 2,
        name: 'Delete Pacific Open Finals (EVT103)?',
      })
    ).toBeInTheDocument();
    expect(fakeApi.deleteEvent).not.toHaveBeenCalled();
  });

  it('closes dialog on Cancel without deleting and returns focus to that row Delete button', async () => {
    const user = userEvent.setup();
    const { fakeApi } = renderPage({
      apiOverrides: {
        listEvents: vi.fn().mockResolvedValue({ events: [sixEvents[2]] }),
      },
    });

    await screen.findByText('Pacific Open Finals');
    const deleteBtn = screen.getByRole('button', {
      name: 'Delete Pacific Open Finals',
    });
    await user.click(deleteBtn);
    await user.click(screen.getByRole('button', { name: 'Cancel' }));

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(fakeApi.deleteEvent).not.toHaveBeenCalled();
    expect(deleteBtn).toHaveFocus();
  });

  it('removes the row, updates count to "5 events", keeps other rows, and does not reload listEvents after delete', async () => {
    const user = userEvent.setup();
    const deleteEvent = vi.fn().mockResolvedValue(undefined);
    const listEvents = vi.fn().mockResolvedValue({ events: sixEvents });

    renderPage({
      apiOverrides: { listEvents, deleteEvent },
    });

    await screen.findByText('Pacific Open Finals');
    await user.click(
      screen.getByRole('button', { name: 'Delete Pacific Open Finals' })
    );
    await user.click(screen.getByRole('button', { name: 'Delete event' }));

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(screen.queryByText('Pacific Open Finals')).not.toBeInTheDocument();
    expect(screen.getByText('Symphony Under Glass')).toBeInTheDocument();
    expect(screen.getAllByRole('row').slice(1)).toHaveLength(5);
    expect(listEvents).toHaveBeenCalledTimes(1);
    expect(
      screen
        .getAllByRole('status')
        .some((el) => el.textContent?.includes('5 events'))
    ).toBe(true);
  });

  it('updates filtered count to "1 of 5 events" and keeps filter text after deleting a matching row', async () => {
    const user = userEvent.setup();
    const deleteEvent = vi.fn().mockResolvedValue(undefined);
    const listEvents = vi.fn().mockResolvedValue({ events: sixEvents });

    renderPage({
      apiOverrides: { listEvents, deleteEvent },
    });

    await screen.findByText('Design Systems Summit');
    const filterInput = screen.getByLabelText('Filter by event or venue');
    await user.type(filterInput, 'San Francisco');
    expect(screen.getByRole('status')).toHaveTextContent('2 of 6 events');

    await user.click(
      screen.getByRole('button', { name: 'Delete Design Systems Summit' })
    );
    await user.click(screen.getByRole('button', { name: 'Delete event' }));

    expect(filterInput).toHaveValue('San Francisco');
    expect(screen.getAllByRole('row').slice(1)).toHaveLength(1);
    expect(
      screen
        .getAllByRole('status')
        .some((el) => el.textContent?.includes('1 of 5 events'))
    ).toBe(true);
  });

  it('announces "Event EVT103 deleted" in role status and moves focus to page heading after delete', async () => {
    const user = userEvent.setup();
    const deleteEvent = vi.fn().mockResolvedValue(undefined);
    const listEvents = vi.fn().mockResolvedValue({ events: sixEvents });

    renderPage({
      apiOverrides: { listEvents, deleteEvent },
    });

    await screen.findByText('Pacific Open Finals');
    await user.click(
      screen.getByRole('button', { name: 'Delete Pacific Open Finals' })
    );
    await user.click(screen.getByRole('button', { name: 'Delete event' }));

    const statuses = screen.getAllByRole('status');
    expect(
      statuses.some((el) => el.textContent?.includes('Event EVT103 deleted'))
    ).toBe(true);
    expect(
      screen.getByRole('heading', { level: 1, name: 'Event Management' })
    ).toHaveFocus();
  });

  it('reloads list on EVENT_NOT_FOUND and moves focus to page heading when dialog is closed', async () => {
    const user = userEvent.setup();
    const deleteEvent = vi
      .fn()
      .mockRejectedValue(new ApiError(404, 'EVENT_NOT_FOUND', 'Not found'));
    const listEvents = vi
      .fn()
      .mockResolvedValueOnce({ events: [sixEvents[2], sixEvents[0]] })
      .mockResolvedValueOnce({ events: [sixEvents[0]] });

    renderPage({
      apiOverrides: { listEvents, deleteEvent },
    });

    await screen.findByText('Pacific Open Finals');
    await user.click(
      screen.getByRole('button', { name: 'Delete Pacific Open Finals' })
    );
    await user.click(screen.getByRole('button', { name: 'Delete event' }));

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'This event no longer exists.'
    );
    expect(listEvents).toHaveBeenCalledTimes(2);
    expect(screen.queryByText('Pacific Open Finals')).not.toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Close' }));
    expect(
      screen.getByRole('heading', { level: 1, name: 'Event Management' })
    ).toHaveFocus();
  });

  it('transitions an event from Available to Started and disables Add seats as time advances', async () => {
    vi.useFakeTimers();
    const startMs = new Date('2026-12-10T12:00:00.000Z').getTime();
    vi.setSystemTime(startMs);

    const soonEvent = makeEvent({
      id: 99,
      code: 'EVT099',
      name: 'Starting Soon Show',
      startsAt: new Date(startMs + 60_000).toISOString(),
      seatsAvailable: 15,
    });

    const storage = createFakeStorage({ token: 'tok-admin', user: adminUser });
    const fakeApi = createFakeApi({
      listEvents: vi.fn().mockResolvedValue({ events: [soonEvent] }),
    });

    render(
      <AuthProvider api={fakeApi} storage={storage}>
        <AdminEventsPage />
      </AuthProvider>
    );

    await act(async () => {
      await Promise.resolve();
    });

    expect(screen.getByText('Available')).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: 'Add seats to Starting Soon Show' })
    ).toBeEnabled();

    await act(async () => {
      vi.advanceTimersByTime(120_000);
    });

    expect(screen.getByText('Started')).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: 'Add seats to Starting Soon Show' })
    ).toBeDisabled();
  });

  it('preserves server order without re-sorting events', async () => {
    const unsorted = [sixEvents[5], sixEvents[0], sixEvents[2]];
    renderPage({
      apiOverrides: {
        listEvents: vi.fn().mockResolvedValue({ events: unsorted }),
      },
    });

    await screen.findByText('AI Architecture Forum');
    const rowNames = screen
      .getAllByRole('row')
      .slice(1)
      .map((row) => within(row).getByRole('rowheader').textContent);

    expect(rowNames).toEqual([
      'AI Architecture Forum',
      'Symphony Under Glass',
      'Pacific Open Finals',
    ]);
  });

  it('moves Tab focus through Add Event, filter, table region, and row buttons in order', async () => {
    const user = userEvent.setup();
    renderPage({
      apiOverrides: {
        listEvents: vi.fn().mockResolvedValue({ events: [sixEvents[0]] }),
      },
    });

    await screen.findByText('Symphony Under Glass');

    await user.tab();
    expect(screen.getByRole('button', { name: 'Add Event' })).toHaveFocus();

    await user.tab();
    expect(
      screen.getByLabelText('Filter by event or venue')
    ).toHaveFocus();

    await user.tab();
    expect(
      screen.getByRole('region', { name: 'Events table' })
    ).toHaveFocus();

    await user.tab();
    expect(
      screen.getByRole('button', { name: 'Add seats to Symphony Under Glass' })
    ).toHaveFocus();

    await user.tab();
    expect(
      screen.getByRole('button', { name: 'Edit Symphony Under Glass' })
    ).toHaveFocus();

    await user.tab();
    expect(
      screen.getByRole('button', { name: 'Delete Symphony Under Glass' })
    ).toHaveFocus();
  });
});
