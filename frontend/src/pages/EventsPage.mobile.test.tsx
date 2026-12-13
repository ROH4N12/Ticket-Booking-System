import { act, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, useLocation } from 'react-router-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { EventDto } from '../api/types';
import { AuthProvider } from '../auth/AuthProvider';
import {
  createFakeApi,
  createFakeStorage,
  regularUser,
} from '../test/authTestHelpers';
import {
  mockMatchMedia,
  type MockMatchMediaController,
} from '../test/mockMatchMedia';
import { EventsPage } from './EventsPage';

const fixedNow = new Date('2026-12-10T12:00:00.000Z');

function makeEvent(id: number, category: EventDto['category'] = 'concert'): EventDto {
  return {
    id,
    code: `EVT10${id}`,
    name: `Event ${id}`,
    venue: `Venue ${id}`,
    category,
    startsAt: '2026-12-18T14:30:00.000Z',
    priceCents: 8500,
    seatsAvailable: 10,
  };
}

const sixEvents = [
  makeEvent(1, 'concert'),
  makeEvent(2, 'concert'),
  makeEvent(3, 'conference'),
  makeEvent(4, 'sports'),
  makeEvent(5, 'theatre'),
  makeEvent(6, 'sports'),
];

function LocationSearchProbe() {
  const location = useLocation();
  return <div data-testid="location-search">{location.search}</div>;
}

function renderMobileEventsPage(options?: {
  apiOverrides?: Record<string, unknown>;
  initialEntry?: string;
}) {
  const storage = createFakeStorage({ token: 'tok-1', user: regularUser });
  const fakeApi = createFakeApi(options?.apiOverrides);

  const view = render(
    <AuthProvider api={fakeApi} storage={storage}>
      <MemoryRouter initialEntries={[options?.initialEntry ?? '/events']}>
        <EventsPage now={fixedNow} />
        <LocationSearchProbe />
      </MemoryRouter>
    </AuthProvider>
  );

  return { ...view, fakeApi };
}

describe('EventsPage mobile layout', () => {
  let mm: MockMatchMediaController | null = null;

  afterEach(() => {
    mm?.restore();
    mm = null;
  });

  it('calls listEvents once on load and opens the Filters sheet from the page', async () => {
    mm = mockMatchMedia(true);
    const user = userEvent.setup();
    const listEvents = vi.fn().mockResolvedValue({ events: sixEvents });

    renderMobileEventsPage({ apiOverrides: { listEvents } });

    await screen.findByText('Event 1');
    expect(listEvents).toHaveBeenCalledTimes(1);

    await user.click(screen.getByRole('button', { name: 'Filters' }));
    expect(screen.getByRole('dialog')).toBeInTheDocument();
  });

  it('updates sheet button from "Show 6 events" to "Show 2 events" after selecting Concert', async () => {
    mm = mockMatchMedia(true);
    const user = userEvent.setup();
    const listEvents = vi.fn().mockResolvedValue({ events: sixEvents });
    const searchEvents = vi
      .fn()
      .mockResolvedValue({ events: [sixEvents[0], sixEvents[1]] });

    renderMobileEventsPage({ apiOverrides: { listEvents, searchEvents } });

    await screen.findByText('Event 1');
    await user.click(screen.getByRole('button', { name: 'Filters' }));

    const dialog = screen.getByRole('dialog');
    expect(
      within(dialog).getByRole('button', { name: 'Show 6 events' })
    ).toBeInTheDocument();

    await user.click(within(dialog).getByRole('button', { name: 'Concert' }));

    expect(searchEvents).toHaveBeenCalledWith({ category: 'concert' });
    expect(
      await within(dialog).findByRole('button', { name: 'Show 2 events' })
    ).toBeInTheDocument();
  });

  it('keeps applied filters and URL query string when closing the sheet', async () => {
    mm = mockMatchMedia(true);
    const user = userEvent.setup();
    const listEvents = vi.fn().mockResolvedValue({ events: sixEvents });
    const searchEvents = vi
      .fn()
      .mockResolvedValue({ events: [sixEvents[0], sixEvents[1]] });

    renderMobileEventsPage({ apiOverrides: { listEvents, searchEvents } });

    await screen.findByText('Event 1');
    await user.click(screen.getByRole('button', { name: 'Filters' }));
    const dialog = screen.getByRole('dialog');
    await user.click(within(dialog).getByRole('button', { name: 'Concert' }));
    await within(dialog).findByRole('button', { name: 'Show 2 events' });

    await user.click(
      within(dialog).getByRole('button', { name: 'Show 2 events' })
    );

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(screen.getByTestId('location-search')).toHaveTextContent(
      '?category=concert'
    );
    expect(screen.getByText('Category: Concert')).toBeInTheDocument();
  });

  it('clears filters, clears URL, and calls listEvents when Reset filters is clicked in the sheet', async () => {
    mm = mockMatchMedia(true);
    const user = userEvent.setup();
    const searchEvents = vi.fn().mockResolvedValue({ events: [sixEvents[0]] });
    const listEvents = vi.fn().mockResolvedValue({ events: sixEvents });

    renderMobileEventsPage({
      initialEntry: '/events?category=concert',
      apiOverrides: { searchEvents, listEvents },
    });

    await screen.findByText('Event 1');
    await user.click(screen.getByRole('button', { name: 'Filters, 1 active' }));
    const dialog = screen.getByRole('dialog');
    await user.click(
      within(dialog).getByRole('button', { name: 'Reset filters' })
    );

    expect(listEvents).toHaveBeenCalledTimes(1);
    expect(screen.getByTestId('location-search')).toHaveTextContent('');
  });

  it('shows "Show results" while the first load is still pending', async () => {
    mm = mockMatchMedia(true);
    const user = userEvent.setup();
    let resolveLoad!: (val: { events: EventDto[] }) => void;
    const listEvents = vi.fn(
      () =>
        new Promise<{ events: EventDto[] }>((resolve) => {
          resolveLoad = resolve;
        })
    );

    renderMobileEventsPage({ apiOverrides: { listEvents } });

    await user.click(screen.getByRole('button', { name: 'Filters' }));
    expect(
      screen.getByRole('button', { name: 'Show results' })
    ).toBeInTheDocument();

    await act(async () => {
      resolveLoad({ events: sixEvents });
    });
  });
});
