'use client';

import { useTranslations } from 'next-intl';
import { useScoresheetMissionTranslations } from '@lems/localization';
import {
  futureScoresheet,
  type MissionSchema,
  type ScoresheetClauseValue
} from '@lems/shared/scoresheet';
import styles from './future-scoresheet.module.css';

export function FuturePenalties({
  mission,
  selected
}: {
  mission: MissionSchema;
  selected?: ScoresheetClauseValue;
}) {
  const t = useTranslations('pages.tools.scorer.future');
  const { getClauseDescription } = useScoresheetMissionTranslations(
    futureScoresheet.season,
    mission.id
  );
  return (
    <div className={`${styles.row} ${styles.penalties}`}>
      <div className={styles.label}>{getClauseDescription(0)}</div>
      <div>
        {mission.clauses[0].options?.map(option => {
          const points = mission.calculation(option);
          return (
            <div className={styles.penalty} key={option}>
              <svg className={styles.box} viewBox="0 0 10 10">
                {option === selected && (
                  <path d="M1 5L4 8L9 2" fill="none" stroke="currentColor" strokeWidth={1.8} />
                )}
              </svg>
              <bdi dir="ltr">{option}</bdi>
              <span className={styles.points}>
                {option === '3+' ? t('zero') : points ? t('points', { points }) : null}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
