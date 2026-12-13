import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { useDocumentTitle } from './useDocumentTitle';

function TitleProbe({ title }: { title: string }) {
  useDocumentTitle(title);
  return null;
}

describe('useDocumentTitle', () => {
  it('sets document.title to "<title> · Encore"', () => {
    render(<TitleProbe title="My Bookings" />);
    expect(document.title).toBe('My Bookings · Encore');
  });

  it('updates document.title when the title argument changes', () => {
    const { rerender } = render(<TitleProbe title="Sign in" />);
    expect(document.title).toBe('Sign in · Encore');

    rerender(<TitleProbe title="Register" />);
    expect(document.title).toBe('Register · Encore');
  });
});
