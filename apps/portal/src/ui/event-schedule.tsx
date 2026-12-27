'use client';

import { Fragment, useMemo, type ElementType } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { Box, Button, Stack, Typography } from '@mui/material';
import ExpandLess from '@mui/icons-material/ExpandLess';
import ExpandMore from '@mui/icons-material/ExpandMore';
import PeopleOutlined from '@mui/icons-material/PeopleOutlined';
import type { EventDetails } from '@lems/types/api/portal';
import {
  scheduleSlots,
  showsActivity,
  type Place,
  type ScheduleEntry,
  type ScheduleFilter,
  type ScheduleSource
} from './event-schedule-model';
import { Feedback } from './feedback';
import { TeamIdentity } from './team-identity';
import { teamHref } from './portal-search-targets';

export type { ScheduleFilter };

interface ScheduleProps {
  event: Pick<EventDetails, 'slug' | 'timezone' | 'startDate' | 'endDate'>;
  sources?: ScheduleSource[];
  now: number;
  filter: ScheduleFilter;
  divisionName?: string;
  selectedTeam?: string;
  earlier: boolean;
  onEarlierChange: (value: boolean) => void;
  linkComponent: ElementType;
  refreshing?: boolean;
  onRetry: () => void;
}

type Links = Pick<ScheduleProps, 'linkComponent' | 'event' | 'selectedTeam'>;

function Places({
  places,
  kind,
  available = false,
  linkComponent: Link,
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
    const paired = pair.length === 2 && pair.every(place => place.team);
    const label = t(paired ? 'partners' : 'sharedTable');
    return (
      <Box
        key={pair[0].id}
        role="group"
        aria-label={label + ' ' + pair.map(place => place.name).join(', ')}
        sx={{
          mt: 1,
          px: 1.5,
          py: 0.75,
          borderInlineStart: '3px solid',
          borderColor: 'primary.main',
          bgcolor: 'action.hover'
        }}
      >
        <Typography
          variant="body2"
          color="primary"
          sx={{ display: 'flex', gap: 0.75, alignItems: 'center', fontWeight: 600 }}
        >
          <PeopleOutlined fontSize="small" />
          {label}
        </Typography>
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
      <bdi dir="ltr">{range ? numbers[0] + '-' + numbers.at(-1) : numbers.join(', ')}</bdi>
    </Typography>
  );
}

function PracticePlaces({
  entry,
  compact,
  now,
  ...links
}: Links & {
  entry: Extract<ScheduleEntry, { kind: 'practice' }>;
  compact: boolean;
  now: number;
}) {
  const t = useTranslations('eventSchedule');
  const home = useTranslations('pages.index.home');
  if (entry.blocked !== undefined) {
    return (
      <Typography variant="body2" color="text.secondary">
        {t('unavailable')}
        {entry.blocked && (
          <>
            {' '}
            · <bdi>{entry.blocked}</bdi>
          </>
        )}
      </Typography>
    );
  }
  const ended = entry.end <= now;
  const places = <TablePlaces entry={entry} available={!ended} {...links} />;
  if (!compact) return places;
  const sides = entry.pairs.flat();
  const vacancies = sides.filter(place => !place.team).length;
  return (
    <Box component="details">
      <Box
        component="summary"
        sx={{
          cursor: 'pointer',
          color: 'primary.main',
          py: 0.75,
          typography: 'body2',
          fontWeight: 600
        }}
      >
        {ended
          ? home('teams', { count: sides.length - vacancies })
          : t('free', { count: vacancies })}
      </Box>
      {places}
    </Box>
  );
}

function Activity({
  entry,
  divisionCount,
  clock,
  filter,
  now,
  ...links
}: Links & {
  entry: ScheduleEntry;
  divisionCount: number;
  clock: Intl.DateTimeFormat;
  filter: ScheduleFilter;
  now: number;
}) {
  const t = useTranslations('eventSchedule');
  const divisions = 'divisions' in entry ? entry.divisions : [entry.division];
  const practiceOnly = filter === 'practice';
  return (
    <Box sx={{ minWidth: 0 }}>
      <Stack
        direction="row"
        sx={{ alignItems: 'baseline', flexWrap: 'wrap', columnGap: 1.5, rowGap: 0.25 }}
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
      </Stack>
      {entry.kind === 'agenda' && entry.item.location && (
        <Typography variant="body2" color="text.secondary">
          <bdi>{entry.item.location}</bdi>
        </Typography>
      )}
      {entry.kind === 'field' && <TablePlaces entry={entry} {...links} />}
      {entry.kind === 'judging' && <Places kind="judging" places={entry.rooms} {...links} />}
      {entry.kind === 'practice' && (
        <PracticePlaces
          entry={entry}
          compact={filter === 'all' && !links.selectedTeam}
          now={now}
          {...links}
        />
      )}
    </Box>
  );
}

function collapsedSchedule(
  slots: ReturnType<typeof scheduleSlots>,
  filter: ScheduleFilter,
  now: number
) {
  if (filter === 'practice') {
    // Concurrent divisions can share a start time but have different slot lengths.
    let hiddenCount = 0;
    const remaining = slots.flatMap(slot => {
      const entries = slot.entries.filter(entry => entry.kind === 'practice' && entry.end > now);
      if (entries.length < slot.entries.length) hiddenCount++;
      return entries.length ? [{ ...slot, entries }] : [];
    });
    return remaining.length ? { hiddenCount, remaining } : { hiddenCount: 0, remaining: slots };
  }
  // A scheduled start alone doesn't establish match status. Keep the preceding time visible.
  const firstUpcoming = slots.findIndex(
    slot => slot.time >= now || slot.entries.some(e => 'end' in e && e.end > now)
  );
  const hiddenCount = filter !== 'agenda' && firstUpcoming > 3 ? firstUpcoming - 1 : 0;
  return { hiddenCount, remaining: slots.slice(hiddenCount) };
}

export function EventSchedule({
  event,
  sources,
  filter,
  divisionName,
  selectedTeam,
  earlier: expanded,
  onEarlierChange,
  linkComponent,
  now,
  refreshing,
  onRetry
}: ScheduleProps) {
  const t = useTranslations('eventSchedule');
  const locale = useLocale();
  const slots = useMemo(
    () => scheduleSlots(sources ?? [], filter, event.timezone, selectedTeam),
    [sources, filter, event.timezone, selectedTeam]
  );
  const issues =
    sources?.flatMap(source =>
      (source.failed ?? [])
        .filter(kind => showsActivity(filter, kind))
        .map(kind => ({ division: source.division, kind, stale: source[kind] !== undefined }))
    ) ?? [];
  const clock = new Intl.DateTimeFormat(locale, {
    timeZone: event.timezone,
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23'
  });
  const date = new Intl.DateTimeFormat(locale, {
    timeZone: event.timezone,
    weekday: 'long',
    day: 'numeric',
    month: 'long'
  });
  const multiDay = date.format(new Date(event.startDate)) !== date.format(new Date(event.endDate));
  const { hiddenCount, remaining } = selectedTeam
    ? { hiddenCount: 0, remaining: slots }
    : collapsedSchedule(slots, filter, now);
  const visible = expanded ? slots : remaining;
  const headingDivision =
    divisionName ??
    (filter === 'practice' && sources?.length === 1 ? sources[0].division.name : undefined);
  return (
    <Box component="section" sx={{ minWidth: 0, overflowWrap: 'anywhere' }}>
      <Typography
        component="h2"
        variant="h2"
        sx={{
          display: 'flex',
          alignItems: 'baseline',
          flexWrap: 'wrap',
          columnGap: 1.5,
          fontSize: { xs: '1.375rem', sm: '1.75rem' },
          m: 0,
          pb: 2
        }}
      >
        {t(filter === 'all' ? 'title' : filter)}
        {headingDivision && (
          <Typography component="bdi" variant="body1" color="text.secondary">
            {headingDivision}
          </Typography>
        )}
      </Typography>
      {!sources && <Feedback kind="loading" message={t('loading')} />}
      {issues.length > 0 && (
        <Box role="alert" sx={{ mb: 1 }}>
          <Typography sx={{ fontWeight: 600 }}>
            {t(issues.some(issue => issue.stale) ? 'stale' : slots.length ? 'partial' : 'failed')}
          </Typography>
          {issues.map(({ division, kind }) => (
            <Typography key={division.id + kind} variant="body2" color="text.secondary">
              <bdi>{division.name}</bdi> · {t(kind)}
            </Typography>
          ))}
          <Button onClick={onRetry} disabled={refreshing}>
            {t('retry')}
          </Button>
        </Box>
      )}
      {sources && !slots.length && !issues.length && (
        <Typography role="status" color="text.secondary">
          {t(filter === 'all' && !selectedTeam ? 'unpublished' : 'empty')}
        </Typography>
      )}
      {hiddenCount > 0 && (
        <Button
          aria-expanded={expanded}
          onClick={() => onEarlierChange(!expanded)}
          endIcon={expanded ? <ExpandLess /> : <ExpandMore />}
          sx={{ mb: 1 }}
        >
          {t('earlier')} ({hiddenCount})
        </Button>
      )}
      {visible.length > 0 && (
        <Box component="ol" sx={{ m: 0, p: 0, listStyle: 'none' }}>
          {visible.map(({ time, entries }, i) => (
            <Box component="li" id={'slot-' + time} key={time}>
              {multiDay && (!i || date.format(visible[i - 1].time) !== date.format(time)) && (
                <Typography variant="h6" component="h3" sx={{ mt: i ? 2 : 0, mb: 1 }}>
                  {date.format(time)}
                </Typography>
              )}
              <Box
                sx={{
                  display: 'grid',
                  gridTemplateColumns: { xs: '3.75rem minmax(0,1fr)', sm: '5.5rem minmax(0,1fr)' },
                  gap: { xs: 1, sm: 2 },
                  alignItems: 'start',
                  borderTop: 1,
                  borderColor: 'divider',
                  py: 1.5
                }}
              >
                <Typography
                  component="time"
                  dateTime={new Date(time).toISOString()}
                  dir="ltr"
                  sx={{
                    position: 'sticky',
                    top: 'calc(var(--event-menu-height, 0px) + 8px)',
                    justifySelf: 'start',
                    lineHeight: 1.25,
                    fontWeight: 700,
                    fontSize: { xs: '1.125rem', sm: '1.375rem' },
                    fontVariantNumeric: 'tabular-nums'
                  }}
                >
                  {clock.format(time)}
                </Typography>
                <Stack
                  sx={{
                    minWidth: 0,
                    '& > * + *':
                      filter === 'agenda'
                        ? { mt: 0.75 }
                        : {
                            mt: 1,
                            pt: 1.25,
                            borderBlockStart: '1px solid',
                            borderColor: 'divider'
                          }
                  }}
                >
                  {entries.map(entry => (
                    <Activity
                      key={
                        entry.kind === 'round'
                          ? [entry.stage, entry.number, entry.divisions[0].id].join('-')
                          : entry.kind === 'agenda'
                            ? entry.item.id
                            : entry.kind === 'field'
                              ? entry.match.id
                              : entry.kind + entry.division.id
                      }
                      entry={entry}
                      clock={clock}
                      now={now}
                      event={event}
                      divisionCount={sources?.length ?? 0}
                      linkComponent={linkComponent}
                      selectedTeam={selectedTeam}
                      filter={filter}
                    />
                  ))}
                </Stack>
              </Box>
            </Box>
          ))}
        </Box>
      )}
    </Box>
  );
}
