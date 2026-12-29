'use client';

import Image from 'next/image';
import { useTranslations } from 'next-intl';
import { EquipmentSymbol } from './equipment-symbol';
import { PracticeScore } from './practice-score';
import type { FoundersLayout } from './print-layouts';
import styles from './scoresheet-print.module.css';

export function ScoresheetHeader({ layout }: { layout: FoundersLayout }) {
  const t = useTranslations();

  return (
    <header className={styles.header}>
      <div className={styles.identification}>
        <Image
          unoptimized
          src="/assets/print/fll-challenge.webp"
          alt=""
          width={112}
          height={66}
          loading="eager"
        />
        <Image unoptimized src={layout.logo} alt="" width={95} height={68} loading="eager" />
        <div className={styles.fields}>
          <div>
            <span>{t('eventResults.team')}</span>
            <span>{t('pages.tools.scorer.round')}</span>
            <span>{t('pages.tools.scorer.referee')}</span>
            <span>{t('teamDay.table')}</span>
          </div>
          <strong>{t('pages.tools.scorer.signature')}</strong>
        </div>
      </div>
      <div className={styles.legend}>
        <EquipmentSymbol />
        <div>
          {t('practiceTools.equipment')}
          <div>{t('pages.tools.scorer.equipmentNote')}</div>
        </div>
      </div>
      <PracticeScore />
    </header>
  );
}
