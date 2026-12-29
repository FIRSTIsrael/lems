'use client';

import { Fragment } from 'react';
import { useTranslations } from 'next-intl';
import { Box, Typography } from '@mui/material';
import type { ScheduleEntry, ScheduleFilter } from '../../event-schedule-model';

function ActivityTitle({ entry }: { entry: ScheduleEntry }) {
  const t = useTranslations('eventSchedule');
  switch (entry.kind) {
    case 'agenda':
      return <bdi>{entry.item.title}</bdi>;
    case 'round':
      return t(entry.stage, { round: entry.number });
    case 'field':
      return t(entry.match.stage === 'PRACTICE' ? 'practiceMatch' : 'match', {
        number: entry.match.number,
        round: entry.match.round
      });
    default:
      return t(entry.kind);
  }
}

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
  entry: ScheduleEntry;
  divisionCount: number;
  clock: Intl.DateTimeFormat;
  filter: ScheduleFilter;
}

export function ActivityHeading({ entry, divisionCount, clock, filter }: ActivityHeadingProps) {
  const t = useTranslations('eventSchedule');
  const divisions = 'divisions' in entry ? entry.divisions : [entry.division];
  const practiceOnly = filter === 'practice';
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
      {!practiceOnly && (
        <Typography component="span" sx={{ fontWeight: 700 }}>
          <ActivityTitle entry={entry} />
        </Typography>
      )}
      {entry.kind === 'round' && entry.matches && <MatchNumbers numbers={entry.matches} />}
      {divisionCount > 1 && divisions.length < divisionCount && (
        <Typography
          component="span"
          variant={practiceOnly ? 'body1' : 'body2'}
          sx={practiceOnly ? { fontWeight: 700 } : { color: 'text.secondary' }}
        >
          {divisions.map((division, index) => (
            <Fragment key={division.id}>
              {index > 0 && ' · '}
              <bdi>{division.name}</bdi>
            </Fragment>
          ))}
        </Typography>
      )}
      {'end' in entry && (
        <Typography component="span" variant="body2" color="text.secondary">
          {t('until', { time: clock.format(entry.end) })}
        </Typography>
      )}
    </Box>
  );
}
