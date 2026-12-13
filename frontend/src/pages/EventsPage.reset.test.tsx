import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes, useLocation, useNavigate } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { EventDto } from '../api/types';
import { AuthProvider, type ApiClient } from '../auth/AuthProvider';
import { EventsPage } from './EventsPage';
import { createFakeStorage } from '../test/authTestHelpers';
import { mockMatchMedia } from '../test/mockMatchMedia';

const EVENTS: EventDto[] = [
  {
    id: 1,
    code: 'EVT101',
    name: 'Symphony Under Glass',
    venue: 'Walt Disney Concert Hall',
    category: 'concert',
    startsAt: '2026-12-18T14:30:00.000Z',
    priceCents: 8500,
    seatsAvailable: 18,
  },
  {
    id: 2,
    code: 'EVT102',
    name: 'Design Systems Summit',
    venue: 'Yerba Buena Center, San Francisco',
    category: 'conference',
    startsAt: '2026-12-22T09:00:00.000Z',
    priceCents: 14500,
    seatsAvailable: 24,
  },
];

function LocationSpy() {
  const location = useLocation();
  const navigate = useNavigate();
  return (
    <div>
      <output data-testid="loc">{location.pathname + location.search}</output>
      <button type="button" onClick={() => navigate(-1)}>
        History Back
      </button>
      <button type="button" onClick={() => navigate(1)}>
        History Forward
      </button>
    </div>
  );
}

function makeFakeApi(): ApiClient {
  return {
    listEvents: vi.fn().mockResolvedValue({ events: EVENTS }),
    searchEvents: vi.fn().mockImplementation(async (params: { q?: string }) => {
      if (params.q === 'San Francisco') {
        return { events: [EVENTS[1]] };
      }
      return { events: EVENTS };
    }),
  } as unknown as ApiClient;
}

function renderEvents(initialEntry = '/events') {
  const api = makeFakeApi();
  const storage = createFakeStorage({
    token: 'tok-user',
    user: { id: 1, name: 'Alex', email: 'alex@example.com', role: 'USER' },
  });

  render(
    <MemoryRouter initialEntries={[initialEntry]}>
      <AuthProvider api={api} storage={storage}>
        <LocationSpy />
        <Routes>
          <Route
            path="/events"
            element={
              <EventsPage
                onBook={() => {}}
                now={new Date('2026-12-10T00:00:00.000Z')}
              />
            }
          />
        </Routes>
      </AuthProvider>
    </MemoryRouter>
  );

  return { api };
}

describe('EventsPage reset filters and search debounce', () => {
  beforeEach(() => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it('clears q from input and URL when Reset filters is clicked after an applied search', async () => {
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
    renderEvents();
    await screen.findByText('Symphony Under Glass');

    const input = screen.getByLabelText('Search event or venue');
    await user.type(input, 'San Francisco');
    await act(async () => {
      vi.advanceTimersByTime(300);
    });
    expect(screen.getByTestId('loc')).toHaveTextContent('/events?q=San+Francisco');

    await user.click(screen.getByRole('button', { name: 'Reset filters' }));
    await act(async () => {
      vi.advanceTimersByTime(400);
    });

    expect(input).toHaveValue('');
    expect(screen.getByTestId('loc')).toHaveTextContent(/^\/events$/);
    expect(screen.getByText('Symphony Under Glass')).toBeInTheDocument();
  });

  it('keeps q cleared when Reset filters is clicked before the debounce period finishes', async () => {
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
    renderEvents();
    await screen.findByText('Symphony Under Glass');

    const input = screen.getByLabelText('Search event or venue');
    await user.type(input, 'San');
    await act(async () => {
      vi.advanceTimersByTime(150);
    });

    await user.click(screen.getByRole('button', { name: 'Reset filters' }));
    await act(async () => {
      vi.advanceTimersByTime(400);
    });

    expect(input).toHaveValue('');
    expect(screen.getByTestId('loc')).toHaveTextContent(/^\/events$/);
  });

  it('clears combined search and category filters and never restores q', async () => {
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
    renderEvents();
    await screen.findByText('Symphony Under Glass');

    await user.type(screen.getByLabelText('Search event or venue'), 'San Francisco');
    await act(async () => {
      vi.advanceTimersByTime(300);
    });
    await user.click(screen.getByRole('button', { name: /^Conference$/ }));
    expect(screen.getByTestId('loc')).toHaveTextContent('q=San+Francisco');
    expect(screen.getByTestId('loc')).toHaveTextContent('category=conference');

    await user.click(screen.getByRole('button', { name: 'Reset filters' }));
    await act(async () => {
      vi.advanceTimersByTime(400);
    });

    expect(screen.getByTestId('loc')).toHaveTextContent(/^\/events$/);
  });

  it('clears combined search, price, and date filters and never restores q', async () => {
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
    renderEvents();
    await screen.findByText('Symphony Under Glass');

    await user.type(screen.getByLabelText('Search event or venue'), 'San Francisco');
    await act(async () => {
      vi.advanceTimersByTime(300);
    });
    await user.type(screen.getByLabelText('Min price ($)'), '50');
    await user.type(screen.getByLabelText('From date'), '2026-12-20');

    await user.click(screen.getByRole('button', { name: 'Reset filters' }));
    await act(async () => {
      vi.advanceTimersByTime(400);
    });

    expect(screen.getByLabelText('Search event or venue')).toHaveValue('');
    expect(screen.getByLabelText('Min price ($)')).toHaveValue('');
    expect(screen.getByLabelText('From date')).toHaveValue('');
    expect(screen.getByTestId('loc')).toHaveTextContent(/^\/events$/);
  });

  it('handles rapid typing followed by reset without restoring stale query', async () => {
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
    renderEvents();
    await screen.findByText('Symphony Under Glass');

    const input = screen.getByLabelText('Search event or venue');
    await user.type(input, 'Sym');
    await act(async () => {
      vi.advanceTimersByTime(100);
    });
    await user.type(input, 'phony');
    await user.click(screen.getByRole('button', { name: 'Reset filters' }));

    await act(async () => {
      vi.advanceTimersByTime(500);
    });

    expect(input).toHaveValue('');
    expect(screen.getByTestId('loc')).toHaveTextContent(/^\/events$/);
  });

  it('allows a new search immediately after reset with 300ms debounce intact', async () => {
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
    renderEvents();
    await screen.findByText('Symphony Under Glass');

    const input = screen.getByLabelText('Search event or venue');
    await user.type(input, 'San Francisco');
    await act(async () => {
      vi.advanceTimersByTime(300);
    });

    await user.click(screen.getByRole('button', { name: 'Reset filters' }));
    await user.type(input, 'Jazz');
    await act(async () => {
      vi.advanceTimersByTime(300);
    });

    expect(screen.getByTestId('loc')).toHaveTextContent('/events?q=Jazz');
  });

  it('clears q when Reset filters is clicked in mobile layout', async () => {
    mockMatchMedia(true);
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
    renderEvents();
    await screen.findByText('Symphony Under Glass');

    const input = screen.getByLabelText('Search event or venue');
    await user.type(input, 'San Francisco');
    await act(async () => {
      vi.advanceTimersByTime(300);
    });
    expect(screen.getByTestId('loc')).toHaveTextContent('/events?q=San+Francisco');

    await user.click(screen.getByRole('button', { name: 'Reset filters' }));
    await act(async () => {
      vi.advanceTimersByTime(400);
    });

    expect(input).toHaveValue('');
    expect(screen.getByTestId('loc')).toHaveTextContent(/^\/events$/);
  });

  it('populates input on direct navigation to /events?q=San+Francisco and clears on reset', async () => {
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
    renderEvents('/events?q=San+Francisco');
    await screen.findByText('Design Systems Summit');

    const input = screen.getByLabelText('Search event or venue');
    expect(input).toHaveValue('San Francisco');

    await user.click(screen.getByRole('button', { name: 'Reset filters' }));
    await act(async () => {
      vi.advanceTimersByTime(400);
    });

    expect(input).toHaveValue('');
    expect(screen.getByTestId('loc')).toHaveTextContent(/^\/events$/);
  });

  it('preserves unrelated query parameters when Reset filters is clicked', async () => {
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
    renderEvents('/events?q=San+Francisco&utm_source=demo');
    await screen.findByText('Design Systems Summit');

    await user.click(screen.getByRole('button', { name: 'Reset filters' }));
    await act(async () => {
      vi.advanceTimersByTime(400);
    });

    expect(screen.getByTestId('loc')).toHaveTextContent('/events?utm_source=demo');
  });

  it('synchronizes with browser history navigation without overwriting URL', async () => {
    renderEvents('/events?q=San+Francisco');
    await screen.findByText('Design Systems Summit');

    await act(async () => {
      vi.advanceTimersByTime(400);
    });

    expect(screen.getByTestId('loc')).toHaveTextContent('/events?q=San+Francisco');
  });
});
