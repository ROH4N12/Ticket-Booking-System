import { act, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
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

describe('EventsPage reloadToken and onEventsLoaded', () => {
  it('reloads with current filters when reloadToken changes', async () => {
    const storage = createFakeStorage({ token: 'tok-1', user: regularUser });
    const searchEvents = vi.fn().mockResolvedValue({ events: [makeEvent()] });
    const listEvents = vi.fn().mockResolvedValue({ events: [makeEvent()] });
    const fakeApi = createFakeApi({ listEvents, searchEvents });

    const { rerender } = render(
      <AuthProvider api={fakeApi} storage={storage}>
        <MemoryRouter initialEntries={['/events?category=concert']}>
          <Routes>
            <Route
              path="/events"
              element={<EventsPage now={fixedNow} reloadToken={0} />}
            />
          </Routes>
        </MemoryRouter>
      </AuthProvider>
    );

    await waitFor(() => expect(searchEvents).toHaveBeenCalledTimes(1));

    rerender(
      <AuthProvider api={fakeApi} storage={storage}>
        <MemoryRouter initialEntries={['/events?category=concert']}>
          <Routes>
            <Route
              path="/events"
              element={<EventsPage now={fixedNow} reloadToken={1} />}
            />
          </Routes>
        </MemoryRouter>
      </AuthProvider>
    );

    await waitFor(() => expect(searchEvents).toHaveBeenCalledTimes(2));
    expect(searchEvents).toHaveBeenLastCalledWith({ category: 'concert' });
    expect(listEvents).not.toHaveBeenCalled();
  });

  it('keeps old cards visible with aria-busy true while reload is pending', async () => {
    const storage = createFakeStorage({ token: 'tok-1', user: regularUser });
    let resolveSecond!: (val: { events: EventDto[] }) => void;
    const listEvents = vi
      .fn()
      .mockResolvedValueOnce({ events: [makeEvent()] })
      .mockImplementationOnce(
        () =>
          new Promise<{ events: EventDto[] }>((resolve) => {
            resolveSecond = resolve;
          })
      );
    const fakeApi = createFakeApi({ listEvents });

    const { container, rerender } = render(
      <AuthProvider api={fakeApi} storage={storage}>
        <MemoryRouter initialEntries={['/events']}>
          <Routes>
            <Route
              path="/events"
              element={<EventsPage now={fixedNow} reloadToken={0} />}
            />
          </Routes>
        </MemoryRouter>
      </AuthProvider>
    );

    await screen.findByText('Symphony Under Glass');

    rerender(
      <AuthProvider api={fakeApi} storage={storage}>
        <MemoryRouter initialEntries={['/events']}>
          <Routes>
            <Route
              path="/events"
              element={<EventsPage now={fixedNow} reloadToken={1} />}
            />
          </Routes>
        </MemoryRouter>
      </AuthProvider>
    );

    expect(screen.getByText('Symphony Under Glass')).toBeInTheDocument();
    expect(container.querySelector('[aria-busy="true"]')).toBeInTheDocument();

    await act(async () => {
      resolveSecond({ events: [makeEvent({ seatsAvailable: 12 })] });
    });
    expect(await screen.findByText('12 seats available')).toBeInTheDocument();
  });

  it('does not reload when reloadToken is unchanged', async () => {
    const storage = createFakeStorage({ token: 'tok-1', user: regularUser });
    const listEvents = vi.fn().mockResolvedValue({ events: [makeEvent()] });
    const fakeApi = createFakeApi({ listEvents });

    const { rerender } = render(
      <AuthProvider api={fakeApi} storage={storage}>
        <MemoryRouter initialEntries={['/events']}>
          <Routes>
            <Route
              path="/events"
              element={<EventsPage now={fixedNow} reloadToken={0} />}
            />
          </Routes>
        </MemoryRouter>
      </AuthProvider>
    );

    await screen.findByText('Symphony Under Glass');

    rerender(
      <AuthProvider api={fakeApi} storage={storage}>
        <MemoryRouter initialEntries={['/events']}>
          <Routes>
            <Route
              path="/events"
              element={<EventsPage now={fixedNow} reloadToken={0} />}
            />
          </Routes>
        </MemoryRouter>
      </AuthProvider>
    );

    expect(listEvents).toHaveBeenCalledTimes(1);
  });

  it('calls onEventsLoaded after each successful load and not after an error', async () => {
    const storage = createFakeStorage({ token: 'tok-1', user: regularUser });
    const initialEvents = [makeEvent({ seatsAvailable: 18 })];
    const reloadedEvents = [makeEvent({ seatsAvailable: 15 })];
    const onEventsLoaded = vi.fn();

    const listEvents = vi
      .fn()
      .mockResolvedValueOnce({ events: initialEvents })
      .mockRejectedValueOnce(new ApiError(0, 'NETWORK_ERROR', 'Network'))
      .mockResolvedValueOnce({ events: reloadedEvents });

    const fakeApi = createFakeApi({ listEvents });

    const { rerender } = render(
      <AuthProvider api={fakeApi} storage={storage}>
        <MemoryRouter initialEntries={['/events']}>
          <Routes>
            <Route
              path="/events"
              element={
                <EventsPage
                  now={fixedNow}
                  reloadToken={0}
                  onEventsLoaded={onEventsLoaded}
                />
              }
            />
          </Routes>
        </MemoryRouter>
      </AuthProvider>
    );

    await waitFor(() => expect(onEventsLoaded).toHaveBeenCalledTimes(1));
    expect(onEventsLoaded).toHaveBeenLastCalledWith(initialEvents);

    rerender(
      <AuthProvider api={fakeApi} storage={storage}>
        <MemoryRouter initialEntries={['/events']}>
          <Routes>
            <Route
              path="/events"
              element={
                <EventsPage
                  now={fixedNow}
                  reloadToken={1}
                  onEventsLoaded={onEventsLoaded}
                />
              }
            />
          </Routes>
        </MemoryRouter>
      </AuthProvider>
    );

    await screen.findByRole('button', { name: 'Retry' });
    expect(onEventsLoaded).toHaveBeenCalledTimes(1);

    rerender(
      <AuthProvider api={fakeApi} storage={storage}>
        <MemoryRouter initialEntries={['/events']}>
          <Routes>
            <Route
              path="/events"
              element={
                <EventsPage
                  now={fixedNow}
                  reloadToken={2}
                  onEventsLoaded={onEventsLoaded}
                />
              }
            />
          </Routes>
        </MemoryRouter>
      </AuthProvider>
    );

    await waitFor(() => expect(onEventsLoaded).toHaveBeenCalledTimes(2));
    expect(onEventsLoaded).toHaveBeenLastCalledWith(reloadedEvents);
  });
});
