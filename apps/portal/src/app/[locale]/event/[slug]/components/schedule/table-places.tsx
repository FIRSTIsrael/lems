'use client';

import { Fragment } from 'react';
import { useTranslations } from 'next-intl';
import { Box } from '@mui/material';
import type { ScheduleEntry } from '../../event-schedule-model';
import { Places, type Links } from './schedule-places';

export function TablePlaces({
  entry,
  available,
  ...links
}: Links & {
  entry: Extract<ScheduleEntry, { kind: 'field' | 'practice' }>;
  available?: boolean;
}) {
  const t = useTranslations('eventSchedule');
  if (!entry.division.futureEdition && entry.kind === 'practice') {
    return <Places kind="practice" places={entry.pairs.flat()} available={available} {...links} />;
  }
  return entry.pairs.map(pair => {
    const places = <Places kind={entry.kind} places={pair} available={available} {...links} />;
    if (!entry.division.futureEdition) return <Fragment key={pair[0].id}>{places}</Fragment>;
    return (
      <Box
        key={pair[0].id}
        role="group"
        aria-label={`${t('sharedTable')} ${pair.map(place => place.name).join(', ')}`}
        sx={{
          mt: 1,
          px: 1.5,
          py: 0.75,
          borderInlineStart: '3px solid',
          borderColor: 'primary.main',
          bgcolor: 'action.hover'
        }}
      >
        {places}
      </Box>
    );
  });
}
