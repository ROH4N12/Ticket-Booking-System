import { render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { EMPTY_FILTERS } from '../lib/eventFilters';
import { mockMatchMedia, type MockMatchMediaController } from '../test/mockMatchMedia';
import { EventFilterBar } from './EventFilterBar';

describe('EventFilterBar desktop regression', () => {
  const originalMatchMedia = window.matchMedia;
  let mm: MockMatchMediaController | null = null;

  afterEach(() => {
    mm?.restore();
    mm = null;
    Object.defineProperty(window, 'matchMedia', {
      configurable: true,
      writable: true,
      value: originalMatchMedia,
    });
  });

  it('renders inline fields and category buttons without a Filters button when matchMedia returns false', () => {
    mm = mockMatchMedia(false);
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

    expect(
      screen.queryByRole('button', { name: /^Filters/ })
    ).not.toBeInTheDocument();
    expect(screen.getByLabelText('From date')).toBeInTheDocument();
    expect(screen.getByLabelText('To date')).toBeInTheDocument();
    expect(screen.getByLabelText('Min price ($)')).toBeInTheDocument();
    expect(screen.getByLabelText('Max price ($)')).toBeInTheDocument();
    expect(
      screen.getByRole('group', { name: 'Category' })
    ).toBeInTheDocument();
  });

  it('renders inline fields and category buttons without a Filters button when matchMedia is undefined', () => {
    Object.defineProperty(window, 'matchMedia', {
      configurable: true,
      writable: true,
      value: undefined,
    });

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

    expect(
      screen.queryByRole('button', { name: /^Filters/ })
    ).not.toBeInTheDocument();
    expect(screen.getByLabelText('From date')).toBeInTheDocument();
    expect(
      screen.getByRole('group', { name: 'Category' })
    ).toBeInTheDocument();
  });
});
