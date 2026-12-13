import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { AdminEventsTableSkeleton } from './AdminEventsTableSkeleton';

describe('AdminEventsTableSkeleton', () => {
  it('renders placeholder rows hidden from assistive technology', () => {
    const { container } = render(<AdminEventsTableSkeleton />);

    const root = container.firstElementChild;
    expect(root).toHaveAttribute('aria-hidden', 'true');
    expect(container.querySelectorAll('[data-skeleton-row]').length).toBeGreaterThanOrEqual(3);
  });
});
