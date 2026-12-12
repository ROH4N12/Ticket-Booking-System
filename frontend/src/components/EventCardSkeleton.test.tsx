import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { EventCardSkeleton } from './EventCardSkeleton';

describe('EventCardSkeleton', () => {
  it('renders a placeholder hidden from assistive technology', () => {
    const { container } = render(<EventCardSkeleton />);
    const root = container.firstElementChild;
    expect(root).toBeInTheDocument();
    expect(root).toHaveAttribute('aria-hidden', 'true');
  });
});
