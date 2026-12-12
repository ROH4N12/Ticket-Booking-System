import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes, useLocation } from 'react-router-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { ApiError } from '../api/client';
import type { EventDto } from '../api/types';
import { AuthProvider } from '../auth/AuthProvider';
import {
  createFakeApi,
  createFakeStorage,
  regularUser,
} from '../test/authTestHelpers';
import { EventsPage } from './EventsPage';

const fixedNow = new Date('2026-12-01T12:00:00.000Z');

function makeEvent(overrides: Partial<EventDto> = {}): EventDto {
  return {
    id: 1,
    code: 'EVT-101',
    name: 'Symphony Under Glass',
    venue: 'Walt Disney Concert Hall',
    category: 'concert',
    startsAt: '2026-12-18T14:30:00.000Z',
    priceCents: 8500,
    seatsAvailable: 18,
    ...overrides,
  };
}

function LocationSearchProbe() {
  const location = useLocation();
  return <span data-testid="location-search">{location.search}</span>;
}

function renderEventsPage(options?: {
  initialEntry?: string;
  apiOverrides?: Record<string, unknown>;
  onBook?: (event: EventDto) => void;
  now?: Date;
}) {
  const storage = createFakeStorage({ token: 'tok-1', user: regularUser });
  const fakeApi = createFakeApi(options?.apiOverrides);

  const view = render(
    <AuthProvider api={fakeApi} storage={storage}>
      <MemoryRouter initialEntries={[options?.initialEntry ?? '/events']}>
        <Routes>
          <Route
            path="/events"
            element={
              <>
                <EventsPage
                  onBook={options?.onBook}
                  now={
                    options && 'now' in options ? options.now : fixedNow
                  }
                />
                <LocationSearchProbe />
              </>
            }
          />
        </Routes>
      </MemoryRouter>
    </AuthProvider>
  );

  return { ...view, fakeApi };
}

describe('EventsPage', () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it('calls listEvents once and searchEvents never on initial load without URL filters', async () => {
    const { fakeApi } = renderEventsPage({
      apiOverrides: {
        listEvents: vi.fn().mockResolvedValue({ events: [makeEvent()] }),
      },
    });

    await screen.findByText('Symphony Under Glass');
    expect(fakeApi.listEvents).toHaveBeenCalledTimes(1);
    expect(fakeApi.searchEvents).not.toHaveBeenCalled();
  });

  it('shows three skeletons inside aria-busy true with "Loading events" text while loading', () => {
    const pending = new Promise<{ events: EventDto[] }>(() => {});
    const { container } = renderEventsPage({
      apiOverrides: { listEvents: vi.fn().mockReturnValue(pending) },
    });

    const busy = container.querySelector('[aria-busy="true"]');
    expect(busy).toBeInTheDocument();
    expect(screen.getByText('Loading events')).toBeInTheDocument();
    expect(busy?.querySelectorAll('[aria-hidden="true"]').length).toBeGreaterThanOrEqual(
      3
    );
  });

  it('renders one article per event in server order after loading', async () => {
    const first = makeEvent({ id: 1, code: 'EVT-1', name: 'First Event' });
    const second = makeEvent({ id: 2, code: 'EVT-2', name: 'Second Event' });

    renderEventsPage({
      apiOverrides: {
        listEvents: vi.fn().mockResolvedValue({ events: [first, second] }),
      },
    });

    const headings = await screen.findAllByRole('heading', { level: 2 });
    expect(headings.map((h) => h.textContent)).toEqual([
      'First Event',
      'Second Event',
    ]);
  });

  it('renders "6 events shown" and "1 event shown" for singular count', async () => {
    const sixEvents = Array.from({ length: 6 }, (_v, idx) =>
      makeEvent({ id: idx + 1, code: `EVT-${idx + 1}`, name: `Event ${idx + 1}` })
    );
    const { unmount } = renderEventsPage({
      apiOverrides: {
        listEvents: vi.fn().mockResolvedValue({ events: sixEvents }),
      },
    });

    expect(await screen.findByRole('status')).toHaveTextContent('6 events shown');
    unmount();

    renderEventsPage({
      apiOverrides: {
        listEvents: vi.fn().mockResolvedValue({ events: [makeEvent()] }),
      },
    });
    expect(await screen.findByRole('status')).toHaveTextContent('1 event shown');
  });

  it('renders a level-one heading "Upcoming events"', async () => {
    renderEventsPage();

    expect(
      await screen.findByRole('heading', { level: 1, name: 'Upcoming events' })
    ).toBeInTheDocument();
  });

  it('shows started and sold-out events with disabled buttons', async () => {
    const started = makeEvent({
      id: 1,
      code: 'EVT-1',
      name: 'Started Event',
      startsAt: '2026-11-30T10:00:00.000Z',
    });
    const soldOut = makeEvent({
      id: 2,
      code: 'EVT-2',
      name: 'Sold Out Event',
      seatsAvailable: 0,
    });

    renderEventsPage({
      apiOverrides: {
        listEvents: vi.fn().mockResolvedValue({ events: [started, soldOut] }),
      },
    });

    await screen.findByText('Started Event');
    expect(screen.getByRole('button', { name: /started/i })).toBeDisabled();
    expect(screen.getByRole('button', { name: /sold out/i })).toBeDisabled();
  });

  it('debounces search input by 300ms and sends one searchEvents call for rapid typing', async () => {
    vi.useFakeTimers();
    const searchEvents = vi.fn().mockResolvedValue({ events: [] });
    const listEvents = vi.fn().mockResolvedValue({ events: [] });

    renderEventsPage({
      apiOverrides: { listEvents, searchEvents },
    });

    await act(async () => {
      await Promise.resolve();
    });

    const input = screen.getByLabelText('Search event or venue');
    fireEvent.change(input, { target: { value: 'j' } });
    fireEvent.change(input, { target: { value: 'ja' } });
    fireEvent.change(input, { target: { value: 'jaz' } });
    fireEvent.change(input, { target: { value: 'jazz' } });

    expect(searchEvents).not.toHaveBeenCalled();

    await act(async () => {
      vi.advanceTimersByTime(299);
    });
    expect(searchEvents).not.toHaveBeenCalled();

    await act(async () => {
      vi.advanceTimersByTime(1);
    });

    expect(searchEvents).toHaveBeenCalledTimes(1);
    expect(searchEvents).toHaveBeenCalledWith({ q: 'jazz' });
  });

  it('clicking Concert chip calls searchEvents immediately with { category: "concert" }', async () => {
    const user = userEvent.setup();
    const searchEvents = vi.fn().mockResolvedValue({ events: [] });

    renderEventsPage({ apiOverrides: { searchEvents } });
    await screen.findByRole('heading', { level: 1, name: 'Upcoming events' });

    await user.click(screen.getByRole('button', { name: 'Concert' }));

    await waitFor(() => {
      expect(searchEvents).toHaveBeenCalledWith({ category: 'concert' });
    });
  });

  it('choosing from 2026-12-18 and to 2027-01-31 calls searchEvents with UTC ISO day boundaries', async () => {
    const user = userEvent.setup();
    const searchEvents = vi.fn().mockResolvedValue({ events: [] });

    renderEventsPage({ apiOverrides: { searchEvents } });
    await screen.findByRole('heading', { level: 1, name: 'Upcoming events' });

    await user.type(screen.getByLabelText('From date'), '2026-12-18');
    await user.type(screen.getByLabelText('To date'), '2027-01-31');

    await waitFor(() => {
      expect(searchEvents).toHaveBeenLastCalledWith({
        from: '2026-12-17T18:30:00.000Z',
        to: '2027-01-31T18:29:59.999Z',
      });
    });
  });

  it('min "10" and max "100" call searchEvents with minPrice 1000 and maxPrice 10000', async () => {
    const user = userEvent.setup();
    const searchEvents = vi.fn().mockResolvedValue({ events: [] });

    renderEventsPage({ apiOverrides: { searchEvents } });
    await screen.findByRole('heading', { level: 1, name: 'Upcoming events' });

    await user.type(screen.getByLabelText('Min price ($)'), '10');
    await user.type(screen.getByLabelText('Max price ($)'), '100');

    await waitFor(() => {
      expect(searchEvents).toHaveBeenLastCalledWith({
        minPrice: 1000,
        maxPrice: 10000,
      });
    });
  });

  it('updates URL query string when filters change and removes cleared parameters', async () => {
    const user = userEvent.setup();
    renderEventsPage();
    await screen.findByRole('heading', { level: 1, name: 'Upcoming events' });

    await user.click(screen.getByRole('button', { name: 'Concert' }));
    await waitFor(() => {
      expect(screen.getByTestId('location-search')).toHaveTextContent(
        '?category=concert'
      );
    });

    await user.click(screen.getByRole('button', { name: 'All' }));
    await waitFor(() => {
      expect(screen.getByTestId('location-search')).toHaveTextContent('');
    });
  });

  it('opening /events?category=sports calls searchEvents once with { category: "sports" } and marks Sports pressed', async () => {
    const searchEvents = vi.fn().mockResolvedValue({ events: [] });
    const listEvents = vi.fn().mockResolvedValue({ events: [] });

    renderEventsPage({
      initialEntry: '/events?category=sports',
      apiOverrides: { listEvents, searchEvents },
    });

    await waitFor(() => {
      expect(searchEvents).toHaveBeenCalledTimes(1);
    });
    expect(searchEvents).toHaveBeenCalledWith({ category: 'sports' });
    expect(listEvents).not.toHaveBeenCalled();
    expect(screen.getByRole('button', { name: 'Sports' })).toHaveAttribute(
      'aria-pressed',
      'true'
    );
  });

  it('ignores invalid URL parameter values such as min=abc', async () => {
    const listEvents = vi.fn().mockResolvedValue({ events: [] });
    const searchEvents = vi.fn().mockResolvedValue({ events: [makeEvent()] });

    renderEventsPage({
      initialEntry: '/events?min=abc',
      apiOverrides: { listEvents, searchEvents },
    });

    await waitFor(() => {
      expect(listEvents).toHaveBeenCalledTimes(1);
    });
    expect(searchEvents).not.toHaveBeenCalled();
    expect(screen.getByLabelText('Min price ($)')).toHaveValue('');
  });

  it('Reset filters clears every field and the URL and calls listEvents', async () => {
    const user = userEvent.setup();
    const listEvents = vi.fn().mockResolvedValue({ events: [] });
    const searchEvents = vi.fn().mockResolvedValue({ events: [makeEvent()] });

    renderEventsPage({
      initialEntry: '/events?category=concert&min=10',
      apiOverrides: { listEvents, searchEvents },
    });

    await waitFor(() => {
      expect(searchEvents).toHaveBeenCalledTimes(1);
    });

    await user.click(screen.getByRole('button', { name: 'Reset filters' }));

    await waitFor(() => {
      expect(listEvents).toHaveBeenCalledTimes(1);
    });
    expect(screen.getByTestId('location-search')).toHaveTextContent('');
    expect(screen.getByLabelText('Min price ($)')).toHaveValue('');
    expect(screen.getByRole('button', { name: 'All' })).toHaveAttribute(
      'aria-pressed',
      'true'
    );
  });

  it('shows "Enter a valid amount" for min "abc" without calling API, then calls API once corrected', async () => {
    const user = userEvent.setup();
    const searchEvents = vi.fn().mockResolvedValue({ events: [] });

    renderEventsPage({ apiOverrides: { searchEvents } });
    await screen.findByRole('heading', { level: 1, name: 'Upcoming events' });

    const minInput = screen.getByLabelText('Min price ($)');
    await user.type(minInput, 'abc');

    expect(await screen.findByText('Enter a valid amount')).toBeInTheDocument();
    expect(searchEvents).not.toHaveBeenCalled();

    await user.clear(minInput);
    await user.type(minInput, '25');

    await waitFor(() => {
      expect(searchEvents).toHaveBeenCalledWith({ minPrice: 2500 });
    });
  });

  it('shows "Maximum price must be at least the minimum" without calling API when min > max', async () => {
    const user = userEvent.setup();
    const searchEvents = vi.fn().mockResolvedValue({ events: [] });

    renderEventsPage({ apiOverrides: { searchEvents } });
    await screen.findByRole('heading', { level: 1, name: 'Upcoming events' });

    await user.type(screen.getByLabelText('Min price ($)'), '100');
    await waitFor(() => {
      expect(searchEvents).toHaveBeenCalledWith({ minPrice: 10000 });
    });

    searchEvents.mockClear();
    await user.type(screen.getByLabelText('Max price ($)'), '50');

    expect(
      await screen.findByText('Maximum price must be at least the minimum')
    ).toBeInTheDocument();
    expect(searchEvents).not.toHaveBeenCalled();
  });

  it('keeps previous cards visible with aria-busy true while a subsequent search is pending', async () => {
    const user = userEvent.setup();
    let resolveSearch!: (val: { events: EventDto[] }) => void;
    const searchEvents = vi.fn(
      () =>
        new Promise<{ events: EventDto[] }>((resolve) => {
          resolveSearch = resolve;
        })
    );

    const { container } = renderEventsPage({
      apiOverrides: {
        listEvents: vi.fn().mockResolvedValue({ events: [makeEvent()] }),
        searchEvents,
      },
    });

    await screen.findByText('Symphony Under Glass');
    await user.click(screen.getByRole('button', { name: 'Concert' }));

    expect(screen.getByText('Symphony Under Glass')).toBeInTheDocument();
    expect(container.querySelector('[aria-busy="true"]')).toBeInTheDocument();

    await act(async () => {
      resolveSearch({ events: [makeEvent({ id: 2, name: 'Newer Concert' })] });
    });
    expect(await screen.findByText('Newer Concert')).toBeInTheDocument();
  });

  it('ignores stale responses when an older request resolves after a newer one', async () => {
    const user = userEvent.setup();
    let resolveFirst!: (val: { events: EventDto[] }) => void;
    let resolveSecond!: (val: { events: EventDto[] }) => void;

    const searchEvents = vi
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

    renderEventsPage({ apiOverrides: { searchEvents } });
    await screen.findByRole('heading', { level: 1, name: 'Upcoming events' });

    await user.click(screen.getByRole('button', { name: 'Concert' }));
    await user.click(screen.getByRole('button', { name: 'Sports' }));

    await act(async () => {
      resolveSecond({ events: [makeEvent({ id: 2, name: 'Newer Sports' })] });
    });
    expect(await screen.findByText('Newer Sports')).toBeInTheDocument();

    await act(async () => {
      resolveFirst({ events: [makeEvent({ id: 1, name: 'Stale Concert' })] });
    });

    expect(screen.getByText('Newer Sports')).toBeInTheDocument();
    expect(screen.queryByText('Stale Concert')).not.toBeInTheDocument();
  });

  it('shows filtered empty state with Reset filters button when active filters return no events', async () => {
    const user = userEvent.setup();
    const listEvents = vi.fn().mockResolvedValue({ events: [makeEvent()] });
    const searchEvents = vi.fn().mockResolvedValue({ events: [] });

    renderEventsPage({
      initialEntry: '/events?category=theatre',
      apiOverrides: { listEvents, searchEvents },
    });

    expect(
      await screen.findByText('No events match your filters')
    ).toBeInTheDocument();
    expect(
      screen.getByText(
        'Try widening your date or price range, or reset your active filters.'
      )
    ).toBeInTheDocument();

    const resetButtons = screen.getAllByRole('button', { name: 'Reset filters' });
    await user.click(resetButtons[resetButtons.length - 1]);

    expect(await screen.findByText('Symphony Under Glass')).toBeInTheDocument();
  });

  it('shows "No events yet" when there are no events and no active filters', async () => {
    renderEventsPage({
      apiOverrides: { listEvents: vi.fn().mockResolvedValue({ events: [] }) },
    });

    expect(await screen.findByText('No events yet')).toBeInTheDocument();
  });

  it('shows connection error and Retry button on NETWORK_ERROR, and recovers on Retry', async () => {
    const user = userEvent.setup();
    const listEvents = vi
      .fn()
      .mockRejectedValueOnce(new ApiError(0, 'NETWORK_ERROR', 'Network error'))
      .mockResolvedValueOnce({ events: [makeEvent()] });

    renderEventsPage({ apiOverrides: { listEvents } });

    expect(
      await screen.findByText(
        "Can't reach the server. Check your connection and try again."
      )
    ).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Retry' }));
    expect(await screen.findByText('Symphony Under Glass')).toBeInTheDocument();
  });

  it('shows friendlyMessage and Retry button for other ApiErrors', async () => {
    renderEventsPage({
      apiOverrides: {
        listEvents: vi
          .fn()
          .mockRejectedValue(new ApiError(500, 'INTERNAL_ERROR', 'Server down')),
      },
    });

    expect(
      await screen.findByText('Something went wrong. Try again.')
    ).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Retry' })).toBeInTheDocument();
  });

  it('calls onBook with the event when clicking Book Tickets on a card', async () => {
    const user = userEvent.setup();
    const onBook = vi.fn();
    const event = makeEvent();

    renderEventsPage({
      onBook,
      apiOverrides: { listEvents: vi.fn().mockResolvedValue({ events: [event] }) },
    });

    await user.click(
      await screen.findByRole('button', {
        name: 'Book Tickets for Symphony Under Glass',
      })
    );

    expect(onBook).toHaveBeenCalledTimes(1);
    expect(onBook).toHaveBeenCalledWith(event);
  });

  it('updates event card from available to Started as time advances', async () => {
    vi.useFakeTimers();
    const now = new Date('2026-12-01T12:00:00.000Z');
    vi.setSystemTime(now);

    const startsInOneMin = new Date(now.getTime() + 60_000).toISOString();
    renderEventsPage({
      apiOverrides: {
        listEvents: vi.fn().mockResolvedValue({
          events: [makeEvent({ startsAt: startsInOneMin })],
        }),
      },
      now: undefined,
    });

    await act(async () => {
      await Promise.resolve();
    });

    expect(
      screen.getByRole('button', {
        name: 'Book Tickets for Symphony Under Glass',
      })
    ).toBeEnabled();

    await act(async () => {
      vi.advanceTimersByTime(120_000);
    });

    expect(screen.getByRole('button', { name: /started/i })).toBeDisabled();
  });

  it('keeps controls reachable via Tab in sensible order', async () => {
    const user = userEvent.setup();
    renderEventsPage({
      apiOverrides: { listEvents: vi.fn().mockResolvedValue({ events: [makeEvent()] }) },
    });

    await screen.findByText('Symphony Under Glass');

    const searchInput = screen.getByLabelText('Search event or venue');
    searchInput.focus();
    expect(searchInput).toHaveFocus();

    await user.tab();
    expect(screen.getByLabelText('From date')).toHaveFocus();

    await user.tab();
    expect(screen.getByLabelText('To date')).toHaveFocus();

    await user.tab();
    expect(screen.getByLabelText('Min price ($)')).toHaveFocus();

    await user.tab();
    expect(screen.getByLabelText('Max price ($)')).toHaveFocus();

    await user.tab();
    expect(screen.getByRole('button', { name: 'All' })).toHaveFocus();
  });
});
