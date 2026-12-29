'use client';

import { useTranslations } from 'next-intl';
import { Typography } from '@mui/material';
import type { ResultRequest } from './result-request';

export function EmptyResults({ kind }: Pick<ResultRequest, 'kind'>) {
  const t = useTranslations('eventResults');
  return (
    <Typography role="status" color="text.secondary">
      {t(kind === 'awards' ? 'emptyAwards' : 'emptyScores')}
    </Typography>
  );
}
