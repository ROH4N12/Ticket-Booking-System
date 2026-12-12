import type { Category } from '../api/types';

/** Ordered list of supported event categories. */
export const CATEGORIES: readonly Category[] = [
  'concert',
  'conference',
  'sports',
  'theatre',
];

const LABELS: Record<Category, string> = {
  concert: 'Concert',
  conference: 'Conference',
  sports: 'Sports',
  theatre: 'Theatre',
};

/** Return the human-readable label for a category. */
export function categoryLabel(category: Category): string {
  return LABELS[category];
}
