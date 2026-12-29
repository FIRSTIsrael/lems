'use client';

import { PracticePrint } from '../../../components/practice-print';
import { useToolScoresheet } from '../../hooks/use-tool-scoresheet';
import { FoundersScoresheet } from './founders-scoresheet';
import { FutureScoresheet } from './future-scoresheet';
import { PracticeScore } from './practice-score';
import { printLayouts } from './print-layouts';

export function ScoresheetPrint() {
  const { season } = useToolScoresheet();
  const layout = printLayouts[season];
  if (!layout) return null;

  return (
    <PracticePrint orientation={layout.orientation}>
      {layout.template === 'future' ? (
        <FutureScoresheet layout={layout}>
          <PracticeScore />
        </FutureScoresheet>
      ) : (
        <FoundersScoresheet layout={layout} />
      )}
    </PracticePrint>
  );
}
