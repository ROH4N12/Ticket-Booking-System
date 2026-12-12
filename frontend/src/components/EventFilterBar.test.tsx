import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { EMPTY_FILTERS } from '../lib/eventFilters';
import { EventFilterBar } from './EventFilterBar';

describe('EventFilterBar', () => {
  it('renders a search landmark with accessible name "Filter events"', () => {
    render(
      <EventFilterBar
        filters={EMPTY_FILTERS}
        errors={{}}
        resultSummary="6 events shown"
        onChange={vi.fn()}
        onReset={vi.fn()}
      />
    );

    expect(
      screen.getByRole('search', { name: 'Filter events' })
    ).toBeInTheDocument();
  });

  it('renders labeled inputs for search, from date, to date, min price, and max price', () => {
    render(
      <EventFilterBar
        filters={EMPTY_FILTERS}
        errors={{}}
        resultSummary="6 events shown"
        onChange={vi.fn()}
        onReset={vi.fn()}
      />
    );

    expect(screen.getByLabelText('Search event or venue')).toBeInTheDocument();
    expect(screen.getByLabelText('From date')).toBeInTheDocument();
    expect(screen.getByLabelText('To date')).toBeInTheDocument();
    expect(screen.getByLabelText('Min price ($)')).toBeInTheDocument();
    expect(screen.getByLabelText('Max price ($)')).toBeInTheDocument();
  });

  it('renders Category group with All, Concert, Conference, Sports, and Theatre chips and aria-pressed', () => {
    render(
      <EventFilterBar
        filters={{ ...EMPTY_FILTERS, category: 'concert' }}
        errors={{}}
        resultSummary="2 events shown"
        onChange={vi.fn()}
        onReset={vi.fn()}
      />
    );

    const group = screen.getByRole('group', { name: 'Category' });
    expect(within(group).getByRole('button', { name: 'All' })).toHaveAttribute(
      'aria-pressed',
      'false'
    );
    expect(within(group).getByRole('button', { name: 'Concert' })).toHaveAttribute(
      'aria-pressed',
      'true'
    );
    expect(
      within(group).getByRole('button', { name: 'Conference' })
    ).toHaveAttribute('aria-pressed', 'false');
    expect(within(group).getByRole('button', { name: 'Sports' })).toHaveAttribute(
      'aria-pressed',
      'false'
    );
    expect(within(group).getByRole('button', { name: 'Theatre' })).toHaveAttribute(
      'aria-pressed',
      'false'
    );
  });

  it('typing into search calls onChange with the new q and other values unchanged', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();

    render(
      <EventFilterBar
        filters={{ ...EMPTY_FILTERS, category: 'sports' }}
        errors={{}}
        resultSummary="1 event shown"
        onChange={onChange}
        onReset={vi.fn()}
      />
    );

    await user.type(screen.getByLabelText('Search event or venue'), 'j');

    expect(onChange).toHaveBeenCalledWith({
      ...EMPTY_FILTERS,
      category: 'sports',
      q: 'j',
    });
  });

  it('choosing a date, typing a price, and clicking a category chip each call onChange', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();

    render(
      <EventFilterBar
        filters={EMPTY_FILTERS}
        errors={{}}
        resultSummary="6 events shown"
        onChange={onChange}
        onReset={vi.fn()}
      />
    );

    await user.type(screen.getByLabelText('From date'), '2026-12-18');
    expect(onChange).toHaveBeenCalledWith({
      ...EMPTY_FILTERS,
      from: '2026-12-18',
    });

    await user.type(screen.getByLabelText('Min price ($)'), '5');
    expect(onChange).toHaveBeenCalledWith({
      ...EMPTY_FILTERS,
      min: '5',
    });

    await user.click(screen.getByRole('button', { name: 'Theatre' }));
    expect(onChange).toHaveBeenCalledWith({
      ...EMPTY_FILTERS,
      category: 'theatre',
    });
  });

  it('clicking All sets category to empty string', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();

    render(
      <EventFilterBar
        filters={{ ...EMPTY_FILTERS, category: 'concert' }}
        errors={{}}
        resultSummary="2 events shown"
        onChange={onChange}
        onReset={vi.fn()}
      />
    );

    await user.click(screen.getByRole('button', { name: 'All' }));
    expect(onChange).toHaveBeenCalledWith({
      ...EMPTY_FILTERS,
      category: '',
    });
  });

  it('displays field errors with aria-invalid and aria-describedby only on invalid inputs', () => {
    render(
      <EventFilterBar
        filters={{ ...EMPTY_FILTERS, min: 'abc' }}
        errors={{ min: 'Enter a valid amount' }}
        resultSummary="6 events shown"
        onChange={vi.fn()}
        onReset={vi.fn()}
      />
    );

    const minInput = screen.getByLabelText('Min price ($)');
    const maxInput = screen.getByLabelText('Max price ($)');

    expect(minInput).toHaveAttribute('aria-invalid', 'true');
    const describedById = minInput.getAttribute('aria-describedby');
    expect(describedById).toBeTruthy();
    expect(document.getElementById(describedById!)).toHaveTextContent(
      'Enter a valid amount'
    );

    expect(maxInput).not.toHaveAttribute('aria-invalid', 'true');
    expect(maxInput).not.toHaveAttribute('aria-describedby');
  });

  it('renders resultSummary inside an element with role status', () => {
    render(
      <EventFilterBar
        filters={EMPTY_FILTERS}
        errors={{}}
        resultSummary="6 events shown"
        onChange={vi.fn()}
        onReset={vi.fn()}
      />
    );

    expect(screen.getByRole('status')).toHaveTextContent('6 events shown');
  });

  it('clicking Reset filters calls onReset', async () => {
    const user = userEvent.setup();
    const onReset = vi.fn();

    render(
      <EventFilterBar
        filters={EMPTY_FILTERS}
        errors={{}}
        resultSummary="6 events shown"
        onChange={vi.fn()}
        onReset={onReset}
      />
    );

    await user.click(screen.getByRole('button', { name: 'Reset filters' }));
    expect(onReset).toHaveBeenCalledTimes(1);
  });
});
