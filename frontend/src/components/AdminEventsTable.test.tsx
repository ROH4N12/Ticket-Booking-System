import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import type { EventDto } from '../api/types';
import { AdminEventsTable } from './AdminEventsTable';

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

describe('AdminEventsTable', () => {
  it('renders a table with caption "Events" and all required column headers', () => {
    render(
      <AdminEventsTable
        events={[]}
        now={fixedNow}
        onEdit={vi.fn()}
        onAddSeats={vi.fn()}
        onDelete={vi.fn()}
      />
    );

    const table = screen.getByRole('table', { name: 'Events' });
    const headers = within(table)
      .getAllByRole('columnheader')
      .map((cell) => cell.textContent);

    expect(headers).toEqual([
      'Code',
      'Name',
      'Venue',
      'Category',
      'Date and time',
      'Price',
      'Seats left',
      'Status',
      'Actions',
    ]);
  });

  it('renders one row per event in the given order', () => {
    const events = [
      makeEvent({ id: 2, code: 'EVT202', name: 'Second Event' }),
      makeEvent({ id: 1, code: 'EVT101', name: 'First Event' }),
    ];

    render(
      <AdminEventsTable
        events={events}
        now={fixedNow}
        onEdit={vi.fn()}
        onAddSeats={vi.fn()}
        onDelete={vi.fn()}
      />
    );

    const rows = screen.getAllByRole('row').slice(1);
    expect(rows).toHaveLength(2);
    expect(within(rows[0]).getByRole('rowheader')).toHaveTextContent('Second Event');
    expect(within(rows[1]).getByRole('rowheader')).toHaveTextContent('First Event');
  });

  it('renders code, rowheader name, venue, category label, local date/time, price, and seats', () => {
    render(
      <AdminEventsTable
        events={[makeEvent()]}
        now={fixedNow}
        onEdit={vi.fn()}
        onAddSeats={vi.fn()}
        onDelete={vi.fn()}
      />
    );

    const row = screen.getAllByRole('row')[1];
    expect(within(row).getByText('EVT101')).toBeInTheDocument();
    expect(within(row).getByRole('rowheader', { name: 'Symphony Under Glass' })).toBeInTheDocument();
    expect(within(row).getByText('Walt Disney Concert Hall, Los Angeles')).toBeInTheDocument();
    expect(within(row).getByText('Concert')).toBeInTheDocument();
    expect(within(row).getByText('18 Dec 2026, 8:00 PM')).toBeInTheDocument();
    expect(within(row).getByText('$85.00')).toBeInTheDocument();
    expect(within(row).getByText('18')).toBeInTheDocument();
  });

  it('renders Available, Few seats left, Sold out, and Started statuses with data-status and hidden icons', () => {
    const events = [
      makeEvent({ id: 1, code: 'E1', name: 'Ten Plus', seatsAvailable: 10 }),
      makeEvent({ id: 2, code: 'E2', name: 'Nine Left', seatsAvailable: 9 }),
      makeEvent({ id: 3, code: 'E3', name: 'Zero Future', seatsAvailable: 0 }),
      makeEvent({
        id: 4,
        code: 'E4',
        name: 'Zero Started',
        seatsAvailable: 0,
        startsAt: '2026-12-10T12:00:00.000Z',
      }),
    ];

    render(
      <AdminEventsTable
        events={events}
        now={fixedNow}
        onEdit={vi.fn()}
        onAddSeats={vi.fn()}
        onDelete={vi.fn()}
      />
    );

    const rows = screen.getAllByRole('row').slice(1);
    expect(rows[0]).toHaveAttribute('data-status', 'available');
    expect(within(rows[0]).getByText('Available')).toBeInTheDocument();

    expect(rows[1]).toHaveAttribute('data-status', 'few_seats');
    expect(within(rows[1]).getByText('Few seats left')).toBeInTheDocument();

    expect(rows[2]).toHaveAttribute('data-status', 'sold_out');
    expect(within(rows[2]).getByText('Sold out')).toBeInTheDocument();

    expect(rows[3]).toHaveAttribute('data-status', 'started');
    expect(within(rows[3]).getByText('Started')).toBeInTheDocument();

    for (const row of rows) {
      const svgs = row.querySelectorAll('svg');
      expect(svgs.length).toBeGreaterThan(0);
      svgs.forEach((svg) => expect(svg).toHaveAttribute('aria-hidden', 'true'));
    }
  });

  it('renders accessible Add seats, Edit, and Delete buttons with expected visible text', () => {
    render(
      <AdminEventsTable
        events={[makeEvent()]}
        now={fixedNow}
        onEdit={vi.fn()}
        onAddSeats={vi.fn()}
        onDelete={vi.fn()}
      />
    );

    const addSeatsBtn = screen.getByRole('button', { name: 'Add seats to Symphony Under Glass' });
    const editBtn = screen.getByRole('button', { name: 'Edit Symphony Under Glass' });
    const deleteBtn = screen.getByRole('button', { name: 'Delete Symphony Under Glass' });

    expect(addSeatsBtn).toHaveTextContent('Add seats');
    expect(editBtn).toHaveTextContent('Edit');
    expect(deleteBtn).toHaveTextContent('Delete');
  });

  it('calls onAddSeats, onEdit, and onDelete once with the row event when clicked', async () => {
    const user = userEvent.setup();
    const event = makeEvent();
    const onEdit = vi.fn();
    const onAddSeats = vi.fn();
    const onDelete = vi.fn();

    render(
      <AdminEventsTable
        events={[event]}
        now={fixedNow}
        onEdit={onEdit}
        onAddSeats={onAddSeats}
        onDelete={onDelete}
      />
    );

    await user.click(screen.getByRole('button', { name: 'Add seats to Symphony Under Glass' }));
    await user.click(screen.getByRole('button', { name: 'Edit Symphony Under Glass' }));
    await user.click(screen.getByRole('button', { name: 'Delete Symphony Under Glass' }));

    expect(onAddSeats).toHaveBeenCalledTimes(1);
    expect(onAddSeats).toHaveBeenCalledWith(event);
    expect(onEdit).toHaveBeenCalledTimes(1);
    expect(onEdit).toHaveBeenCalledWith(event);
    expect(onDelete).toHaveBeenCalledTimes(1);
    expect(onDelete).toHaveBeenCalledWith(event);
  });

  it('disables Add seats for a started event while keeping Edit and Delete enabled', async () => {
    const user = userEvent.setup();
    const onAddSeats = vi.fn();
    const startedEvent = makeEvent({
      startsAt: '2026-12-10T11:59:00.000Z',
    });

    render(
      <AdminEventsTable
        events={[startedEvent]}
        now={fixedNow}
        onEdit={vi.fn()}
        onAddSeats={onAddSeats}
        onDelete={vi.fn()}
      />
    );

    const addSeatsBtn = screen.getByRole('button', { name: 'Add seats to Symphony Under Glass' });
    expect(addSeatsBtn).toBeDisabled();
    await user.click(addSeatsBtn);
    expect(onAddSeats).not.toHaveBeenCalled();

    expect(screen.getByRole('button', { name: 'Edit Symphony Under Glass' })).toBeEnabled();
    expect(screen.getByRole('button', { name: 'Delete Symphony Under Glass' })).toBeEnabled();
  });

  it('keeps Add seats enabled for a sold-out future event', () => {
    render(
      <AdminEventsTable
        events={[makeEvent({ seatsAvailable: 0 })]}
        now={fixedNow}
        onEdit={vi.fn()}
        onAddSeats={vi.fn()}
        onDelete={vi.fn()}
      />
    );

    expect(screen.getByRole('button', { name: 'Add seats to Symphony Under Glass' })).toBeEnabled();
  });

  it('wraps the table in a focusable region named "Events table"', () => {
    render(
      <AdminEventsTable
        events={[makeEvent()]}
        now={fixedNow}
        onEdit={vi.fn()}
        onAddSeats={vi.fn()}
        onDelete={vi.fn()}
      />
    );

    const region = screen.getByRole('region', { name: 'Events table' });
    expect(region).toHaveAttribute('tabindex', '0');
    expect(within(region).getByRole('table', { name: 'Events' })).toBeInTheDocument();
  });

  it('renders only the header row when events is empty', () => {
    render(
      <AdminEventsTable
        events={[]}
        now={fixedNow}
        onEdit={vi.fn()}
        onAddSeats={vi.fn()}
        onDelete={vi.fn()}
      />
    );

    expect(screen.getAllByRole('row')).toHaveLength(1);
  });
});
