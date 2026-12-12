import { describe, expect, it } from 'vitest';
import { CATEGORIES } from './categories';
import { getCategoryArt } from './categoryArt';

describe('categoryArt', () => {
  it('returns a distinct label, gradient token, and icon for each of the four categories', () => {
    const entries = CATEGORIES.map((category) => getCategoryArt(category));

    const labels = entries.map((e) => e.label);
    const gradients = entries.map((e) => e.gradientClass);
    const icons = entries.map((e) => e.Icon);

    expect(new Set(labels).size).toBe(4);
    expect(new Set(gradients).size).toBe(4);
    expect(new Set(icons).size).toBe(4);

    for (const entry of entries) {
      expect(entry.label.length).toBeGreaterThan(0);
      expect(entry.gradientClass.length).toBeGreaterThan(0);
      expect(entry.Icon).toBeDefined();
    }
  });
});
