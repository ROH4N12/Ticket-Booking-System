import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { EventFilterBar } from './EventFilterBar';
import { EMPTY_FILTERS } from '../lib/eventFilters';
import { mockMatchMedia } from '../test/mockMatchMedia';

describe('FilterSheet portal rendering', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('renders FilterSheet dialog outside the .glass filter section via document.body portal', async () => {
    mockMatchMedia(true);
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
    const searchRegion = screen.getByRole('search', { name: 'Filter events' });

    expect(dialog).toBeInTheDocument();
    expect(searchRegion.contains(dialog)).toBe(false);
    expect(dialog.closest('.glass')).toBeNull();
  });
});
