'use client';

import { Typography } from '@mui/material';
import { useTranslations } from 'next-intl';

export function PracticeNote() {
  const t = useTranslations('teamDay');
  return (
    <Typography variant="body2" color="text.secondary">
      {t('practiceNote')}
    </Typography>
  );
}
