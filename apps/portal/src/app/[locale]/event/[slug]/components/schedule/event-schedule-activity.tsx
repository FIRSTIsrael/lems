'use client';

import { Fragment } from 'react';
import { useTranslations } from 'next-intl';
import { Box, Typography } from '@mui/material';
import ExpandMore from '@mui/icons-material/ExpandMore';
import type { EventDetails } from '@lems/types/api/portal';
import { Link } from '../../../../../../i18n/navigation';
import { type Place, type ScheduleEntry, type ScheduleFilter } from '../../event-schedule-model';
import { TeamIdentity } from '../../../../components/team-identity';
import { teamHref } from '../../../../../../lib/links';
import { controlHeight } from '../../../../../../lib/tokens';

interface Links {
  event: Pick<EventDetails, 'slug'>;
  selectedTeam?: string;
}

function Places({
  places,
  kind,
  available = false,
  selectedTeam,
  event
}: Links & {
  places: Place[];
  kind: 'field' | 'judging' | 'practice';
  available?: boolean;
}) {
  const t = useTranslations('eventSchedule');
  return (
    <Box
      sx={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit,minmax(min(100%, 16rem),1fr))',
        columnGap: 2,
        mt: 0.25
      }}
    >
      {places.map(({ id, name, team }) => (
        <Box
          key={id}
          sx={{
            display: 'grid',
            gridTemplateColumns: 'minmax(4.25rem, 25%) minmax(0,1fr)',
            alignItems: 'center',
            minWidth: 0,
            minHeight: 36,
            gap: 1
          }}
        >
          <Typography variant="body2" color="text.secondary">
            {t(kind === 'judging' ? 'room' : 'table')} <bdi dir="ltr">{name}</bdi>
          </Typography>
          {team ? (
            <Box
              component={Link}
              href={teamHref(team.slug, event)}
              aria-current={team.slug === selectedTeam || undefined}
              sx={{
                display: 'flex',
                alignItems: 'center',
                minHeight: 36,
                py: 0.5,
                color: 'text.primary',
                textDecoration: 'none',
                '&[aria-current]': { bgcolor: 'action.selected' },
                '&:hover': { textDecoration: 'underline', color: 'primary.main' }
              }}
            >
              <TeamIdentity team={team} size="small" />
            </Box>
          ) : (
            <Typography variant="body2">{t(available ? 'available' : 'unassigned')}</Typography>
          )}
        </Box>
      ))}
    </Box>
  );
}

function TablePlaces({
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

interface ActivityHeadingProps {
  entry: ScheduleEntry;
  divisionCount: number;
  clock: Intl.DateTimeFormat;
  filter: ScheduleFilter;
}

function ActivityHeading({ entry, divisionCount, clock, filter }: ActivityHeadingProps) {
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

export function Activity({
  entry,
  divisionCount,
  clock,
  filter,
  now,
  ...links
}: Links & ActivityHeadingProps & { now: number }) {
  const t = useTranslations('eventSchedule');
  const home = useTranslations('pages.index.home');
  const compact = filter === 'all' && !links.selectedTeam;
  const title = (
    <ActivityHeading entry={entry} divisionCount={divisionCount} clock={clock} filter={filter} />
  );
  const padding = compact ? 1.25 : 0;
  if (entry.kind === 'agenda' || entry.kind === 'round') {
    return (
      <Box sx={{ py: padding }}>
        {title}
        {entry.kind === 'agenda' && entry.item.location && (
          <Typography variant="body2" color="text.secondary">
            <bdi>{entry.item.location}</bdi>
          </Typography>
        )}
      </Box>
    );
  }
  const available = entry.kind === 'practice' && entry.end > now;
  const places =
    entry.kind === 'judging' ? (
      <Places kind="judging" places={entry.rooms} {...links} />
    ) : (
      <TablePlaces entry={entry} available={available} {...links} />
    );
  if (!compact) {
    return (
      <Box>
        {title}
        {places}
      </Box>
    );
  }

  const positions = entry.kind === 'judging' ? entry.rooms : entry.pairs.flat();
  const assigned = positions.filter(place => place.team).length;
  if (!positions.length) {
    return <Box sx={{ py: padding }}>{title}</Box>;
  }
  return (
    <Box component="details" sx={{ '&[open] > summary svg': { transform: 'rotate(180deg)' } }}>
      <Box
        component="summary"
        sx={{
          cursor: 'pointer',
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          columnGap: 1.5,
          boxSizing: 'border-box',
          minHeight: controlHeight,
          py: 0.75,
          '&::-webkit-details-marker': { display: 'none' },
          '&:hover': { bgcolor: 'action.hover' }
        }}
      >
        {title}
        <Typography
          component="span"
          variant="body2"
          color="primary"
          sx={{ fontWeight: 600, display: 'inline-flex', alignItems: 'center', gap: 0.5 }}
        >
          {assigned ? home('teams', { count: assigned }) : t('unassigned')}
          <ExpandMore fontSize="small" />
        </Typography>
      </Box>
      {places}
    </Box>
  );
}
