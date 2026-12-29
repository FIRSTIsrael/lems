import { FUTURE_SCORESHEET_SEASON } from '@lems/shared/scoresheet';

interface PageLayout {
  orientation: 'landscape' | 'portrait';
  logo: string;
  secondColumnStartsAt: string;
}

export interface FoundersLayout extends PageLayout {
  template: 'founders';
  forumCountMission?: string;
}

export type FutureMissionLayout =
  | { format: 'microbiomes'; eachPoints: number; bonusPoints: number }
  | { format: 'penalties' }
  | { format: 'haven'; points: [number] }
  | { format?: 'standard'; points: number[]; showMaximum?: number[] };

export interface FutureLayout extends PageLayout {
  template: 'future';
  background: string;
  missions: Record<string, FutureMissionLayout>;
}

// Keys match the scoresheet schema, including the separate Future edition.
// Points here are annotations on the official forms. The shared scorer calculates totals.
export const printLayouts: Partial<Record<string, FoundersLayout | FutureLayout>> = {
  bioglow: {
    template: 'founders',
    orientation: 'landscape',
    logo: '/assets/print/bioglow-founders.webp',
    secondColumnStartsAt: 'm07'
  },
  unearthed: {
    template: 'founders',
    orientation: 'landscape',
    logo: '/assets/print/unearthed.webp',
    secondColumnStartsAt: 'm08',
    forumCountMission: 'm14'
  },
  [FUTURE_SCORESHEET_SEASON]: {
    template: 'future',
    orientation: 'landscape',
    logo: '/assets/print/bioglow-future.webp',
    background: '/assets/print/canopy.webp',
    secondColumnStartsAt: 'm04',
    missions: {
      m01: { format: 'microbiomes', eachPoints: 20, bonusPoints: 40 },
      m02: { points: [5, 10], showMaximum: [1] },
      m03: { points: [5], showMaximum: [0] },
      m04: { points: [30, 20] },
      m05: { format: 'haven', points: [5] },
      luc: { points: [20, 10] },
      pt: { format: 'penalties' }
    }
  }
};
