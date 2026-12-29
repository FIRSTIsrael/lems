'use client';

import type { ReactNode } from 'react';
import Image from 'next/image';
import { useTranslations } from 'next-intl';
import { futureScoresheet } from '@lems/shared/scoresheet';
import { Paper } from '../../../components/practice-print';
import { FutureMission } from './future-mission';
import type { FutureLayout } from './print-layouts';
import styles from './future-scoresheet.module.css';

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
    <FutureMission key={m.id} mission={m} layout={layout.missions[m.id] ?? { points: [] }} />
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
              <span key={level}>{t(`shared.rubrics.columns.${level}`)}</span>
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
