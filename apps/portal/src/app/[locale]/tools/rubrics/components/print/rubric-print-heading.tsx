'use client';

import Image from 'next/image';
import { useTranslations } from 'next-intl';
import { useJudgingCategoryTranslations } from '@lems/localization';
import { getRubricColors } from '@lems/shared/rubrics';
import { useToolEdition } from '../../../hooks/use-tool-edition';
import type { Category } from './rubric-print-utils';
import styles from './rubric-print.module.css';

export function RubricPrintHeading({ category }: { category?: Category }) {
  const t = useTranslations('pages.tools.rubrics');
  const edition = useToolEdition();
  const { getCategory } = useJudgingCategoryTranslations(edition);
  const future = edition === 'future';
  const instructions = !category ? 'feedback' : future ? 'futureRatings' : 'ratings';
  return (
    <>
      <div className={styles.heading}>
        <Image
          src={future ? '/assets/print/fll-future.webp' : '/assets/print/fll-challenge.webp'}
          alt="FIRST LEGO League"
          width={150}
          height={92}
          unoptimized
          loading="eager"
        />
        <div>
          <strong style={{ color: getRubricColors(edition, category ?? 'core-values').main }}>
            {category ? getCategory(category) : t('sessionFeedback')}
          </strong>
          <div className={styles.identity}>
            <div>{t('number')}</div>
            <div>{t('name')}</div>
            <div>{t('room')}</div>
          </div>
        </div>
      </div>
      <div className={styles.guidance}>
        <strong>{t('print.instructions')}</strong>
        {t(`print.${instructions}`)}
      </div>
    </>
  );
}
