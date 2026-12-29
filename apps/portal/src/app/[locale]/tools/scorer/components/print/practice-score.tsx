'use client';

import { useTranslations } from 'next-intl';
import { useMissionContext } from '../mission-context';
import styles from './scoresheet-print.module.css';

export function PracticeScore() {
  const t = useTranslations();
  const { points, missions, validatorErrors, missionErrors } = useMissionContext();
  const answered = missions.some(m => m.clauses.some(c => c.value != null));
  if (missionErrors.length || validatorErrors.length) {
    return (
      <strong className={styles.warning}>
        {t('pages.tools.scorer.invalid')}{' '}
        <bdi dir="ltr">{missionErrors.map(error => error.mission?.toUpperCase()).join(', ')}</bdi>
      </strong>
    );
  }
  return (
    <strong>
      {t('teamDay.practiceScore')} ·{' '}
      {answered ? t('pages.tools.scorer.score', { points }) : '_______'}
    </strong>
  );
}
