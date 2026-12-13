import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { BookingCardSkeleton } from './BookingCardSkeleton';

describe('BookingCardSkeleton', () => {
  it('renders a placeholder hidden from assistive technology', () => {
    const { container } = render(<BookingCardSkeleton />);
    const root = container.firstElementChild;
    expect(root).toBeInTheDocument();
    expect(root).toHaveAttribute('aria-hidden', 'true');
  });
});
