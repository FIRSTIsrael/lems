'use client';

import { useTranslations } from 'next-intl';
import { Paper } from '../../../components/practice-print';
import { useToolScoresheet } from '../../hooks/use-tool-scoresheet';
import { PrintedMission } from './printed-mission';
import type { FoundersLayout } from './print-layouts';
import { ScoresheetHeader } from './scoresheet-header';
import styles from './scoresheet-print.module.css';

export function FoundersScoresheet({ layout }: { layout: FoundersLayout }) {
  const t = useTranslations();
  const { season, missions } = useToolScoresheet();
  const split = missions.findIndex(m => m.id === layout.secondColumnStartsAt);
  const sections = missions.map(mission => (
    <PrintedMission key={mission.id} season={season} mission={mission} layout={layout} />
  ));

  return (
    <Paper className={styles.sheet}>
      <div className={styles[season]}>
        <div className={styles.column}>
          <ScoresheetHeader layout={layout} />
          {sections.slice(0, split)}
        </div>
        <div className={styles.column}>
          {sections.slice(split)}
          <div className={styles.gp}>
            <strong>{t('pages.tools.scorer.gp')}</strong>
            <div>
              {(['developing', 'accomplished', 'exceeds'] as const).map((level, index) => (
                <span key={level}>
                  {t(`shared.rubrics.columns.${level}`)}
                  <br />
                  {index + 2}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </Paper>
  );
}
