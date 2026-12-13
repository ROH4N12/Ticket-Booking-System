import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import type { EventDto } from '../api/types';
import { EventCard } from './EventCard';

const baseNow = new Date('2026-12-01T12:00:00.000Z');

function makeEvent(overrides: Partial<EventDto> = {}): EventDto {
  return {
    id: 1,
    code: 'EVT-101',
    name: 'Symphony Under Glass',
    venue: 'Walt Disney Concert Hall, Los Angeles',
    category: 'concert',
    startsAt: '2026-12-18T14:30:00.000Z',
    priceCents: 8500,
    seatsAvailable: 18,
    ...overrides,
  };
}

describe('EventCard', () => {
  it('renders an article with a level-2 heading containing the event name', () => {
    render(<EventCard event={makeEvent()} now={baseNow} onBook={vi.fn()} />);

    const article = screen.getByRole('article');
    expect(article).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { level: 2, name: 'Symphony Under Glass' })
    ).toBeInTheDocument();
  });

  it('shows code, category badge, venue, local date/time in Asia/Kolkata, and formatted price', () => {
    render(<EventCard event={makeEvent()} now={baseNow} onBook={vi.fn()} />);

    expect(screen.getByText('EVT-101')).toBeInTheDocument();
    expect(screen.getByText('Concert')).toBeInTheDocument();
    expect(
      screen.getByText('Walt Disney Concert Hall, Los Angeles')
    ).toBeInTheDocument();
    expect(screen.getByText('18 Dec 2026, 8:00 PM')).toBeInTheDocument();
    expect(screen.getByText('Ticket price')).toBeInTheDocument();
    expect(screen.getByText('₹85.00')).toBeInTheDocument();
  });

  it('shows "18 seats available" and an enabled Book Tickets button for an available event', () => {
    render(
      <EventCard
        event={makeEvent({ seatsAvailable: 18 })}
        now={baseNow}
        onBook={vi.fn()}
      />
    );

    expect(screen.getByText('18 seats available')).toBeInTheDocument();
    const button = screen.getByRole('button', {
      name: 'Book Tickets for Symphony Under Glass',
    });
    expect(button).toBeEnabled();
    expect(button).toHaveTextContent('Book Tickets');
  });

  it('shows "Few seats left (4)" and an enabled button when 4 seats remain', () => {
    render(
      <EventCard
        event={makeEvent({ seatsAvailable: 4 })}
        now={baseNow}
        onBook={vi.fn()}
      />
    );

    expect(screen.getByText('Few seats left (4)')).toBeInTheDocument();
    expect(
      screen.getByRole('button', {
        name: 'Book Tickets for Symphony Under Glass',
      })
    ).toBeEnabled();
  });

  it('shows "Sold out" and a disabled button with text "Sold out" when 0 seats remain', () => {
    render(
      <EventCard
        event={makeEvent({ seatsAvailable: 0 })}
        now={baseNow}
        onBook={vi.fn()}
      />
    );

    const button = screen.getByRole('button', { name: /sold out/i });
    expect(button).toBeDisabled();
    expect(button).toHaveTextContent('Sold out');
    expect(screen.getAllByText('Sold out').length).toBeGreaterThanOrEqual(2);
  });

  it('shows "Started" and a disabled button with text "Started" when event has started', () => {
    render(
      <EventCard
        event={makeEvent({ startsAt: '2026-12-01T11:00:00.000Z', seatsAvailable: 12 })}
        now={baseNow}
        onBook={vi.fn()}
      />
    );

    const button = screen.getByRole('button', { name: /started/i });
    expect(button).toBeDisabled();
    expect(button).toHaveTextContent('Started');
  });

  it('shows "Started" rather than "Sold out" when a started event has 0 seats', () => {
    render(
      <EventCard
        event={makeEvent({ startsAt: '2026-12-01T11:00:00.000Z', seatsAvailable: 0 })}
        now={baseNow}
        onBook={vi.fn()}
      />
    );

    expect(screen.queryByText('Sold out')).not.toBeInTheDocument();
    expect(screen.getByRole('article')).toHaveAttribute('data-status', 'started');
  });

  it('calls onBook once with the event when clicking the enabled Book Tickets button', async () => {
    const user = userEvent.setup();
    const onBook = vi.fn();
    const event = makeEvent();

    render(<EventCard event={event} now={baseNow} onBook={onBook} />);

    await user.click(
      screen.getByRole('button', {
        name: 'Book Tickets for Symphony Under Glass',
      })
    );

    expect(onBook).toHaveBeenCalledTimes(1);
    expect(onBook).toHaveBeenCalledWith(event);
  });

  it('does not call onBook when clicking a disabled button', async () => {
    const user = userEvent.setup();
    const onBook = vi.fn();

    render(
      <EventCard
        event={makeEvent({ seatsAvailable: 0 })}
        now={baseNow}
        onBook={onBook}
      />
    );

    await user.click(screen.getByRole('button', { name: /sold out/i }));
    expect(onBook).not.toHaveBeenCalled();
  });

  it('marks status icons as aria-hidden while keeping status labels as visible text', () => {
    const { container } = render(
      <EventCard
        event={makeEvent({ seatsAvailable: 4 })}
        now={baseNow}
        onBook={vi.fn()}
      />
    );

    const statusText = screen.getByText('Few seats left (4)');
    expect(statusText).toBeVisible();
    const statusBadge = statusText.closest('span, div');
    const icon = statusBadge?.querySelector('svg') ?? container.querySelector('svg');
    expect(icon).toHaveAttribute('aria-hidden', 'true');
  });

  it('sets data-status on the article for available, few_seats, sold_out, and started', () => {
    const { rerender } = render(
      <EventCard event={makeEvent({ seatsAvailable: 12 })} now={baseNow} onBook={vi.fn()} />
    );
    expect(screen.getByRole('article')).toHaveAttribute('data-status', 'available');

    rerender(
      <EventCard event={makeEvent({ seatsAvailable: 4 })} now={baseNow} onBook={vi.fn()} />
    );
    expect(screen.getByRole('article')).toHaveAttribute('data-status', 'few_seats');

    rerender(
      <EventCard event={makeEvent({ seatsAvailable: 0 })} now={baseNow} onBook={vi.fn()} />
    );
    expect(screen.getByRole('article')).toHaveAttribute('data-status', 'sold_out');

    rerender(
      <EventCard
        event={makeEvent({ startsAt: '2026-12-01T11:00:00.000Z' })}
        now={baseNow}
        onBook={vi.fn()}
      />
    );
    expect(screen.getByRole('article')).toHaveAttribute('data-status', 'started');
  });

  it('renders a decorative aria-hidden art area with data-category', () => {
    const { container } = render(
      <EventCard
        event={makeEvent({ category: 'theatre' })}
        now={baseNow}
        onBook={vi.fn()}
      />
    );

    const art = container.querySelector('[data-category="theatre"]');
    expect(art).toBeInTheDocument();
    expect(art).toHaveAttribute('aria-hidden', 'true');
  });

  it('treats startsAt equal to now as started and 1ms later as available', () => {
    const { rerender } = render(
      <EventCard
        event={makeEvent({ startsAt: baseNow.toISOString(), seatsAvailable: 15 })}
        now={baseNow}
        onBook={vi.fn()}
      />
    );
    expect(screen.getByRole('article')).toHaveAttribute('data-status', 'started');

    const oneMsLater = new Date(baseNow.getTime() + 1).toISOString();
    rerender(
      <EventCard
        event={makeEvent({ startsAt: oneMsLater, seatsAvailable: 15 })}
        now={baseNow}
        onBook={vi.fn()}
      />
    );
    expect(screen.getByRole('article')).toHaveAttribute('data-status', 'available');
  });
});
