'use client';

import { Fragment } from 'react';
import { useTranslations } from 'next-intl';
import { Box, Typography } from '@mui/material';
import type { AgendaEntry } from '../../event-schedule-model';

function MatchNumbers({ numbers }: { numbers: number[] }) {
  const t = useTranslations('eventSchedule');
  const range = numbers.length > 1 && numbers.at(-1) === numbers[0] + numbers.length - 1;
  return (
    <Typography component="span" variant="body2" color="text.secondary">
      {t('matchNumbers', { count: numbers.length })}{' '}
      <bdi dir="ltr">{range ? `${numbers[0]}-${numbers.at(-1)}` : numbers.join(', ')}</bdi>
    </Typography>
  );
}

export interface ActivityHeadingProps {
  entry: AgendaEntry;
  divisionCount: number;
  clock: Intl.DateTimeFormat;
}

export function ActivityHeading({ entry, divisionCount, clock }: ActivityHeadingProps) {
  const t = useTranslations('eventSchedule');
  const { divisions } = entry;
  return (
    <Box
      component="span"
      sx={{
        display: 'flex',
        alignItems: 'baseline',
        flexWrap: 'wrap',
        columnGap: 1.5,
        rowGap: 0.25
      }}
    >
      <Typography component="span" sx={{ fontWeight: 700 }}>
        {entry.kind === 'agenda' ? (
          <bdi>{entry.item.title}</bdi>
        ) : (
          t(entry.stage, { round: entry.number })
        )}
      </Typography>
      {entry.kind === 'round' && entry.matches && <MatchNumbers numbers={entry.matches} />}
      {divisionCount > 1 && divisions.length < divisionCount && (
        <Typography component="span" variant="body2" color="text.secondary">
          {divisions.map((division, index) => (
            <Fragment key={division.id}>
              {index > 0 && ' · '}
              <bdi>{division.name}</bdi>
            </Fragment>
          ))}
        </Typography>
      )}
      {entry.kind === 'agenda' && (
        <Typography component="span" variant="body2" color="text.secondary">
          {t('until', { time: clock.format(entry.end) })}
        </Typography>
      )}
    </Box>
  );
}
