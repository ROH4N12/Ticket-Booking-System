import { act, fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { EMPTY_FILTERS } from '../lib/eventFilters';
import { mockMatchMedia, type MockMatchMediaController } from '../test/mockMatchMedia';
import { EventFilterBar } from './EventFilterBar';

describe('EventFilterBar mobile layout', () => {
  let mm: MockMatchMediaController | null = null;

  afterEach(() => {
    mm?.restore();
    mm = null;
  });

  it('keeps the "Filter events" search landmark and search field outside any dialog', () => {
    mm = mockMatchMedia(true);
    render(
      <EventFilterBar
        filters={EMPTY_FILTERS}
        errors={{}}
        resultSummary="6 events shown"
        resultCount={6}
        onChange={vi.fn()}
        onReset={vi.fn()}
      />
    );

    const search = screen.getByRole('search', { name: 'Filter events' });
    expect(
      within(search).getByLabelText('Search event or venue')
    ).toBeInTheDocument();
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('shows a Filters button with aria-haspopup="dialog" and hides secondary fields until opened', () => {
    mm = mockMatchMedia(true);
    render(
      <EventFilterBar
        filters={EMPTY_FILTERS}
        errors={{}}
        resultSummary="6 events shown"
        resultCount={6}
        onChange={vi.fn()}
        onReset={vi.fn()}
      />
    );

    const filtersBtn = screen.getByRole('button', { name: 'Filters' });
    expect(filtersBtn).toHaveAttribute('aria-haspopup', 'dialog');
    expect(screen.queryByLabelText('From date')).not.toBeInTheDocument();
    expect(screen.queryByLabelText('To date')).not.toBeInTheDocument();
    expect(screen.queryByLabelText('Min price (₹)')).not.toBeInTheDocument();
    expect(screen.queryByLabelText('Max price (₹)')).not.toBeInTheDocument();
    expect(
      screen.queryByRole('group', { name: 'Category' })
    ).not.toBeInTheDocument();
  });

  it('shows active filter count in Filters button name and current category line', () => {
    mm = mockMatchMedia(true);
    const { rerender } = render(
      <EventFilterBar
        filters={{ ...EMPTY_FILTERS, category: 'concert', from: '2026-12-18' }}
        errors={{}}
        resultSummary="2 events shown"
        resultCount={2}
        onChange={vi.fn()}
        onReset={vi.fn()}
      />
    );

    expect(
      screen.getByRole('button', { name: 'Filters, 2 active' })
    ).toBeInTheDocument();
    expect(screen.getByText('Category: Concert')).toBeInTheDocument();

    rerender(
      <EventFilterBar
        filters={EMPTY_FILTERS}
        errors={{}}
        resultSummary="6 events shown"
        resultCount={6}
        onChange={vi.fn()}
        onReset={vi.fn()}
      />
    );

    expect(screen.getByRole('button', { name: 'Filters' })).toBeInTheDocument();
    expect(screen.getByText('Category: All')).toBeInTheDocument();
  });

  it('shows Reset filters button outside the sheet only when at least one filter is active', async () => {
    mm = mockMatchMedia(true);
    const user = userEvent.setup();
    const onReset = vi.fn();

    const { rerender } = render(
      <EventFilterBar
        filters={EMPTY_FILTERS}
        errors={{}}
        resultSummary="6 events shown"
        resultCount={6}
        onChange={vi.fn()}
        onReset={onReset}
      />
    );

    expect(
      screen.queryByRole('button', { name: 'Reset filters' })
    ).not.toBeInTheDocument();

    rerender(
      <EventFilterBar
        filters={{ ...EMPTY_FILTERS, category: 'sports' }}
        errors={{}}
        resultSummary="1 event shown"
        resultCount={1}
        onChange={vi.fn()}
        onReset={onReset}
      />
    );

    await user.click(screen.getByRole('button', { name: 'Reset filters' }));
    expect(onReset).toHaveBeenCalledTimes(1);
  });

  it('opens a modal FilterSheet dialog containing Category group, four fields, Reset filters, Close filters, and primary button', async () => {
    mm = mockMatchMedia(true);
    const user = userEvent.setup();
    render(
      <EventFilterBar
        filters={EMPTY_FILTERS}
        errors={{}}
        resultSummary="6 events shown"
        resultCount={6}
        onChange={vi.fn()}
        onReset={vi.fn()}
      />
    );

    await user.click(screen.getByRole('button', { name: 'Filters' }));

    const dialog = screen.getByRole('dialog');
    expect(dialog).toHaveAttribute('aria-modal', 'true');
    const heading = within(dialog).getByRole('heading', {
      level: 2,
      name: 'Filters',
    });
    expect(dialog).toHaveAttribute('aria-labelledby', heading.id);
    expect(
      within(dialog).getByRole('group', { name: 'Category' })
    ).toBeInTheDocument();
    expect(within(dialog).getByLabelText('From date')).toBeInTheDocument();
    expect(within(dialog).getByLabelText('To date')).toBeInTheDocument();
    expect(within(dialog).getByLabelText('Min price (₹)')).toBeInTheDocument();
    expect(within(dialog).getByLabelText('Max price (₹)')).toBeInTheDocument();
    expect(
      within(dialog).getByRole('button', { name: 'Reset filters' })
    ).toBeInTheDocument();
    expect(
      within(dialog).getByRole('button', { name: 'Close filters' })
    ).toBeInTheDocument();
    expect(
      within(dialog).getByRole('button', { name: 'Show 6 events' })
    ).toBeInTheDocument();
  });

  it('formats the primary button label for 6, 1, 0, and undefined resultCount', async () => {
    mm = mockMatchMedia(true);
    const user = userEvent.setup();
    const { rerender } = render(
      <EventFilterBar
        filters={EMPTY_FILTERS}
        errors={{}}
        resultSummary="6 events shown"
        resultCount={6}
        onChange={vi.fn()}
        onReset={vi.fn()}
      />
    );

    await user.click(screen.getByRole('button', { name: 'Filters' }));
    expect(
      screen.getByRole('button', { name: 'Show 6 events' })
    ).toBeInTheDocument();

    rerender(
      <EventFilterBar
        filters={EMPTY_FILTERS}
        errors={{}}
        resultSummary="1 event shown"
        resultCount={1}
        onChange={vi.fn()}
        onReset={vi.fn()}
      />
    );
    expect(
      screen.getByRole('button', { name: 'Show 1 event' })
    ).toBeInTheDocument();

    rerender(
      <EventFilterBar
        filters={EMPTY_FILTERS}
        errors={{}}
        resultSummary="0 events shown"
        resultCount={0}
        onChange={vi.fn()}
        onReset={vi.fn()}
      />
    );
    expect(
      screen.getByRole('button', { name: 'Show 0 events' })
    ).toBeInTheDocument();

    rerender(
      <EventFilterBar
        filters={EMPTY_FILTERS}
        errors={{}}
        resultSummary="Loading..."
        onChange={vi.fn()}
        onReset={vi.fn()}
      />
    );
    expect(
      screen.getByRole('button', { name: 'Show results' })
    ).toBeInTheDocument();
  });

  it('moves focus to the sheet heading (tabIndex -1) on open', async () => {
    mm = mockMatchMedia(true);
    const user = userEvent.setup();
    render(
      <EventFilterBar
        filters={EMPTY_FILTERS}
        errors={{}}
        resultSummary="6 events shown"
        resultCount={6}
        onChange={vi.fn()}
        onReset={vi.fn()}
      />
    );

    await user.click(screen.getByRole('button', { name: 'Filters' }));
    const heading = screen.getByRole('heading', { level: 2, name: 'Filters' });
    expect(heading).toHaveAttribute('tabindex', '-1');
    expect(heading).toHaveFocus();
  });

  it('traps Tab and Shift+Tab between first and last focusable elements inside the sheet', async () => {
    mm = mockMatchMedia(true);
    const user = userEvent.setup();
    render(
      <EventFilterBar
        filters={EMPTY_FILTERS}
        errors={{}}
        resultSummary="6 events shown"
        resultCount={6}
        onChange={vi.fn()}
        onReset={vi.fn()}
      />
    );

    await user.click(screen.getByRole('button', { name: 'Filters' }));
    const closeBtn = screen.getByRole('button', { name: 'Close filters' });
    const showBtn = screen.getByRole('button', { name: 'Show 6 events' });

    await user.tab();
    expect(closeBtn).toHaveFocus();

    await user.tab({ shift: true });
    expect(showBtn).toHaveFocus();

    await user.tab();
    expect(closeBtn).toHaveFocus();
  });

  it('closes on Escape, overlay click, Close filters, and primary button, locks/restores scroll, ignores inner clicks, and returns focus to Filters', async () => {
    mm = mockMatchMedia(true);
    const user = userEvent.setup();
    render(
      <EventFilterBar
        filters={EMPTY_FILTERS}
        errors={{}}
        resultSummary="6 events shown"
        resultCount={6}
        onChange={vi.fn()}
        onReset={vi.fn()}
      />
    );

    const filtersBtn = screen.getByRole('button', { name: 'Filters' });

    await user.click(filtersBtn);
    expect(document.body.style.overflow).toBe('hidden');
    await user.click(screen.getByRole('heading', { level: 2, name: 'Filters' }));
    expect(screen.getByRole('dialog')).toBeInTheDocument();

    await user.keyboard('{Escape}');
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(document.body.style.overflow).toBe('');
    expect(filtersBtn).toHaveFocus();

    await user.click(filtersBtn);
    await user.click(screen.getByRole('dialog').parentElement!);
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(filtersBtn).toHaveFocus();

    await user.click(filtersBtn);
    await user.click(screen.getByRole('button', { name: 'Close filters' }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(filtersBtn).toHaveFocus();

    await user.click(filtersBtn);
    await user.click(screen.getByRole('button', { name: 'Show 6 events' }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(filtersBtn).toHaveFocus();
  });

  it('calls onChange for category chips, dates, and prices inside the sheet with aria-pressed', async () => {
    mm = mockMatchMedia(true);
    const user = userEvent.setup();
    const onChange = vi.fn();

    render(
      <EventFilterBar
        filters={{ ...EMPTY_FILTERS, category: 'concert' }}
        errors={{}}
        resultSummary="2 events shown"
        resultCount={2}
        onChange={onChange}
        onReset={vi.fn()}
      />
    );

    await user.click(screen.getByRole('button', { name: 'Filters, 1 active' }));
    const dialog = screen.getByRole('dialog');

    expect(
      within(dialog).getByRole('button', { name: 'Concert' })
    ).toHaveAttribute('aria-pressed', 'true');

    await user.click(within(dialog).getByRole('button', { name: 'Sports' }));
    expect(onChange).toHaveBeenCalledWith({
      ...EMPTY_FILTERS,
      category: 'sports',
    });

    fireEvent.change(within(dialog).getByLabelText('From date'), {
      target: { value: '2026-12-18' },
    });
    expect(onChange).toHaveBeenCalledWith({
      ...EMPTY_FILTERS,
      category: 'concert',
      from: '2026-12-18',
    });

    await user.type(within(dialog).getByLabelText('Min price (₹)'), '5');
    expect(onChange).toHaveBeenCalledWith({
      ...EMPTY_FILTERS,
      category: 'concert',
      min: '5',
    });
  });

  it('shows validation errors for from, to, min, and max inside the sheet with aria-invalid and aria-describedby', async () => {
    mm = mockMatchMedia(true);
    const user = userEvent.setup();
    render(
      <EventFilterBar
        filters={EMPTY_FILTERS}
        errors={{
          from: 'From error',
          to: 'To error',
          min: 'Min error',
          max: 'Max error',
        }}
        resultSummary="0 events shown"
        resultCount={0}
        onChange={vi.fn()}
        onReset={vi.fn()}
      />
    );

    await user.click(screen.getByRole('button', { name: 'Filters' }));
    const dialog = screen.getByRole('dialog');

    expect(within(dialog).getByLabelText('From date')).toHaveAttribute(
      'aria-invalid',
      'true'
    );
    expect(within(dialog).getByLabelText('From date')).toHaveAccessibleDescription(
      'From error'
    );
    expect(within(dialog).getByLabelText('To date')).toHaveAccessibleDescription(
      'To error'
    );
    expect(
      within(dialog).getByLabelText('Min price (₹)')
    ).toHaveAccessibleDescription('Min error');
    expect(
      within(dialog).getByLabelText('Max price (₹)')
    ).toHaveAccessibleDescription('Max error');
  });

  it('calls onReset from inside the sheet and leaves the sheet open', async () => {
    mm = mockMatchMedia(true);
    const user = userEvent.setup();
    const onReset = vi.fn();
    render(
      <EventFilterBar
        filters={EMPTY_FILTERS}
        errors={{}}
        resultSummary="6 events shown"
        resultCount={6}
        onChange={vi.fn()}
        onReset={onReset}
      />
    );

    await user.click(screen.getByRole('button', { name: 'Filters' }));
    const dialog = screen.getByRole('dialog');
    await user.click(
      within(dialog).getByRole('button', { name: 'Reset filters' })
    );

    expect(onReset).toHaveBeenCalledTimes(1);
    expect(screen.getByRole('dialog')).toBeInTheDocument();
  });

  it('keeps the result summary visible outside the sheet with role status', async () => {
    mm = mockMatchMedia(true);
    const user = userEvent.setup();
    render(
      <EventFilterBar
        filters={EMPTY_FILTERS}
        errors={{}}
        resultSummary="6 events shown"
        resultCount={6}
        onChange={vi.fn()}
        onReset={vi.fn()}
      />
    );

    await user.click(screen.getByRole('button', { name: 'Filters' }));
    const status = screen.getByRole('status');
    expect(status).toHaveTextContent('6 events shown');
    expect(screen.getByRole('dialog')).not.toContainElement(status);
  });

  it('closes the sheet and switches to desktop layout when media query stops matching, and back when it matches again', async () => {
    mm = mockMatchMedia(true);
    const user = userEvent.setup();
    render(
      <EventFilterBar
        filters={EMPTY_FILTERS}
        errors={{}}
        resultSummary="6 events shown"
        resultCount={6}
        onChange={vi.fn()}
        onReset={vi.fn()}
      />
    );

    await user.click(screen.getByRole('button', { name: 'Filters' }));
    expect(screen.getByRole('dialog')).toBeInTheDocument();

    act(() => {
      mm!.setMatches(false);
    });

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(screen.getByLabelText('From date')).toBeInTheDocument();
    expect(
      screen.queryByRole('button', { name: 'Filters' })
    ).not.toBeInTheDocument();

    act(() => {
      mm!.setMatches(true);
    });

    expect(screen.getByRole('button', { name: 'Filters' })).toBeInTheDocument();
    expect(screen.queryByLabelText('From date')).not.toBeInTheDocument();
  });

  it('does not update state after unmount when media query changes', () => {
    mm = mockMatchMedia(true);
    const consoleErrorSpy = vi
      .spyOn(console, 'error')
      .mockImplementation(() => {});

    const { unmount } = render(
      <EventFilterBar
        filters={EMPTY_FILTERS}
        errors={{}}
        resultSummary="6 events shown"
        resultCount={6}
        onChange={vi.fn()}
        onReset={vi.fn()}
      />
    );

    unmount();
    act(() => {
      mm!.setMatches(false);
    });

    expect(consoleErrorSpy).not.toHaveBeenCalled();
    consoleErrorSpy.mockRestore();
  });
});
