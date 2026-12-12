import { Mic, Music, Theater, Trophy, type LucideIcon } from 'lucide-react';
import type { Category } from '../api/types';
import { categoryLabel } from './categories';

export interface CategoryArt {
  label: string;
  gradientClass: string;
  badgeClass: string;
  Icon: LucideIcon;
}

const CATEGORY_ART: Record<Category, CategoryArt> = {
  concert: {
    label: categoryLabel('concert'),
    gradientClass: 'bg-gradient-to-br from-oxblood/80 via-ember/60 to-ink',
    badgeClass: 'bg-ember/25 text-ivory border-ember/40',
    Icon: Music,
  },
  conference: {
    label: categoryLabel('conference'),
    gradientClass: 'bg-gradient-to-br from-petrol/85 via-petrol/50 to-ink',
    badgeClass: 'bg-petrol/35 text-ivory border-petrol/50',
    Icon: Mic,
  },
  sports: {
    label: categoryLabel('sports'),
    gradientClass: 'bg-gradient-to-br from-oxblood/85 via-oxblood/50 to-ink',
    badgeClass: 'bg-oxblood/40 text-ivory border-soldout/40',
    Icon: Trophy,
  },
  theatre: {
    label: categoryLabel('theatre'),
    gradientClass: 'bg-gradient-to-br from-ember/75 via-oxblood/60 to-ink',
    badgeClass: 'bg-brass/20 text-ivory border-brass/35',
    Icon: Theater,
  },
};

/** Return label, gradient token, badge classes, and icon for an event category. */
export function getCategoryArt(category: Category): CategoryArt {
  return CATEGORY_ART[category];
}
