'use client';

import React from 'react';
import { useTranslations } from 'next-intl';
import { AwardWinnerSlideAward } from './types';

export const AwardTitle: React.FC<{ award: AwardWinnerSlideAward }> = ({ award }) => {
  const t = useTranslations('awards-presentation');
  return (
    <>
      {award.title}
      {award.place ? ` | ${t('place', { place: award.place })}` : ''}
    </>
  );
};
