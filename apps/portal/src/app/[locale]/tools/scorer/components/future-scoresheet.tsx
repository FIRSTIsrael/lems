'use client';

import type { ReactNode } from 'react';
import Image from 'next/image';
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
import { Paper } from '../../components/practice-print';
import { useMissionContext } from './mission-context';
import type { FutureLayout, FutureMissionLayout } from './print-layouts';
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

function Penalties({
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

// The official form combines both Central Haven counts into one box.
function haven(answers: ScoresheetClauseValue[]) {
  const [species, resources] = answers.map(value => (typeof value === 'number' ? value : null));
  if (species == null && resources == null) return null;
  const sum = species != null && resources != null ? '=' + (species + resources) : '';
  return (species ?? '__') + '+' + (resources ?? '__') + sum;
}

function Mission({ mission, layout }: { mission: MissionSchema; layout: FutureMissionLayout }) {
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
        <Penalties mission={mission} selected={answers[0]} />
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

export function FutureScoresheet({
  children,
  layout
}: {
  children: ReactNode;
  layout: FutureLayout;
}) {
  const t = useTranslations();
  const split = futureScoresheet.missions.findIndex(m => m.id === layout.secondColumnStartsAt);
  const sections = futureScoresheet.missions.map(m => (
    <Mission key={m.id} mission={m} layout={layout.missions[m.id] ?? { points: [] }} />
  ));
  return (
    <Paper className={styles.futureSheet}>
      <Image
        className={styles.canopy}
        src={layout.background}
        alt=""
        width={1644}
        height={708}
        loading="eager"
        unoptimized
      />
      <div className={styles.firstColumn}>
        <header>
          <div className={styles.masthead}>
            <Image
              src={layout.logo}
              alt="BIOGLOW"
              width={708}
              height={509}
              loading="eager"
              unoptimized
            />
            {t('pages.tools.scorer.future.sheet')}
          </div>
          <div className={styles.total}>{children}</div>
        </header>
        {sections.slice(0, split)}
      </div>
      <div className={styles.secondColumn}>
        {sections.slice(split)}
        <div className={styles.professionalism}>
          <strong>{t('pages.tools.scorer.gp')}</strong>
          <div className={styles.levels}>
            {(['developing', 'accomplished', 'exceeds'] as const).map(level => (
              <span key={level}>{t('shared.rubrics.columns.' + level)}</span>
            ))}
          </div>
          <div className={styles.ratings}>
            <span>2</span>
            <span>3</span>
            <span>4</span>
          </div>
        </div>
      </div>
      <div dir="ltr" className={styles.copyright}>
        {t('pages.tools.scorer.future.copyright')}
      </div>
    </Paper>
  );
}
