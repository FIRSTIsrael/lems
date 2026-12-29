'use client';

import { useLocale, useTranslations } from 'next-intl';
import {
  useScoresheetGeneralTranslations,
  useScoresheetMissionTranslations
} from '@lems/localization';
import {
  futureScoresheet,
  type MissionSchema,
  type ScoresheetClauseValue
} from '@lems/shared/scoresheet';
import { useMissionContext } from '../mission-context';
import { FuturePenalties } from './future-penalties';
import type { FutureMissionLayout } from './print-layouts';
import styles from './future-scoresheet.module.css';

function Choices({ value }: { value: ScoresheetClauseValue }) {
  const { yes, no } = useScoresheetGeneralTranslations(futureScoresheet.season);
  return (
    <div className={styles.decision}>
      <span className={value === false ? styles.chosen : undefined}>{no}</span>|
      <span className={value === true ? styles.chosen : undefined}>{yes}</span>
    </div>
  );
}

// The official form combines both Central Haven counts into one box.
function haven(answers: ScoresheetClauseValue[]) {
  const [species, resources] = answers.map(value => (typeof value === 'number' ? value : null));
  if (species == null && resources == null) return null;
  const sum = species != null && resources != null ? `=${species + resources}` : '';
  return `${species ?? '__'}+${resources ?? '__'}${sum}`;
}

export function FutureMission({
  mission,
  layout
}: {
  mission: MissionSchema;
  layout: FutureMissionLayout;
}) {
  const locale = useLocale();
  const t = useTranslations('pages.tools.scorer.future');
  const { id, clauses } = mission;
  const { title, getClauseDescription, getClauseLabel } = useScoresheetMissionTranslations(
    futureScoresheet.season,
    id
  );
  const { missions } = useMissionContext();
  const answers = missions.find(m => m.id === id)?.clauses.map(c => c.value) ?? [];
  const name = title.slice(0, 1) + title.slice(1).toLocaleLowerCase(locale);
  const habitats = [t('young'), t('grand'), t('hollow')];

  return (
    <section className={styles.taskGroup}>
      <div className={styles.heading}>
        {id.startsWith('m') ? t('mission', { number: id.slice(1), title: name }) : name}
      </div>
      {layout.format === 'microbiomes' && (
        <div className={`${styles.row} ${styles.microbiomes}`}>
          <div className={styles.label}>
            {t('microbiomes')}{' '}
            <span className={styles.points}>{t('each', { points: layout.eachPoints })}</span>
          </div>
        </div>
      )}
      {layout.format === 'penalties' ? (
        <FuturePenalties mission={mission} selected={answers[0]} />
      ) : (
        clauses.map((clause, index) => {
          if (layout.format === 'haven' && index > 0) return null;
          const value = answers[index] ?? null;
          const bonus = layout.format === 'microbiomes' && clause.type === 'boolean';
          const points =
            layout.format === 'microbiomes'
              ? bonus
                ? layout.bonusPoints
                : 0
              : layout.points[index];
          const maximum =
            clause.options?.at(-1) ??
            ('showMaximum' in layout && layout.showMaximum?.includes(index) ? clause.max : null);
          const label =
            layout.format === 'haven'
              ? t('haven')
              : layout.format === 'microbiomes' && !bonus
                ? habitats[index]
                : getClauseDescription(index);
          return (
            <div
              className={`${styles.row} ${bonus ? styles.bonus : ''}`}
              key={[id, index].join('-')}
            >
              <div className={styles.label}>
                {label}{' '}
                {points > 0 && (
                  <span className={styles.points}>
                    {t(bonus ? 'bonus' : clause.type === 'boolean' ? 'points' : 'each', { points })}
                  </span>
                )}
              </div>
              <div className={styles.answer}>
                {clause.type === 'boolean' ? (
                  <Choices value={value} />
                ) : (
                  <>
                    <bdi dir="ltr" className={styles.quantity}>
                      {layout.format === 'haven'
                        ? haven(answers)
                        : typeof value === 'string'
                          ? getClauseLabel(index, value)
                          : value}
                    </bdi>
                    {maximum != null && (
                      <span className={styles.maximum}>{t('max', { count: maximum })}</span>
                    )}
                  </>
                )}
              </div>
            </div>
          );
        })
      )}
    </section>
  );
}
