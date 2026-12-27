import { useState } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { Box, Button, Stack, Typography, useMediaQuery } from '@mui/material';
import ExpandMore from '@mui/icons-material/ExpandMore';
import ExpandLess from '@mui/icons-material/ExpandLess';
import { useMatchTranslations } from '@lems/localization';
import type { TeamRobotGameMatch } from '@lems/types/api/portal';
import { colors } from './tokens';
import type { Activity, TeamDayPlan } from './team-day-plan';

type Clock = { timezone: string; showDates: boolean };

function MatchName({ match }: { match: TeamRobotGameMatch }) {
  const t = useTranslations('teamDay');
  const { getTablePartnerLabel } = useMatchTranslations();
  return (
    <>
      {t(match.stage === 'PRACTICE' ? 'practice' : 'match', { number: match.number })}
      {match.tablePartner && (
        <>
          {' '}
          ·{' '}
          <strong>
            <bdi>{getTablePartnerLabel(match.tablePartner)}</bdi>
            <Box component="bdi" sx={{ displayPrint: 'none', overflowWrap: 'anywhere' }}>
              {' '}
              {match.tablePartner.name}
            </Box>
          </strong>
        </>
      )}
    </>
  );
}

function entryLocation(entry: Exclude<Activity, { kind: 'agenda' }>) {
  switch (entry.kind) {
    case 'judging':
      return entry.room;
    case 'match':
      return entry.match.table.name;
    case 'practice':
      return String(entry.assignment.tableNumber) + (entry.assignment.side ?? '');
  }
}

export function ActivityName({ entry }: { entry: Activity }) {
  const t = useTranslations('teamDay');
  switch (entry.kind) {
    case 'match':
      return (
        <>
          <MatchName match={entry.match} /> · {t('round', { round: entry.match.round })}
        </>
      );
    case 'judging':
      return t('judging');
    case 'practice':
      return t('practiceTable');
    case 'agenda':
      return <bdi>{entry.title}</bdi>;
  }
}

export function ActivityLocation({ entry }: { entry: Activity }) {
  const t = useTranslations('teamDay');
  if (entry.kind === 'agenda') return <bdi>{entry.location}</bdi>;
  return (
    <>
      {entry.kind !== 'practice' && t(entry.kind === 'judging' ? 'room' : 'table') + ' '}
      <bdi dir="auto">{entryLocation(entry)}</bdi>
    </>
  );
}

export function activityEnd(entry: Activity) {
  if (entry.kind === 'practice') return new Date(entry.assignment.endTime).getTime();
  if (entry.kind === 'agenda' && entry.end > entry.time) return entry.end;
}

function ActivityList({
  entries,
  clock,
  current,
  delayed
}: {
  entries: Activity[];
  clock: Clock;
  current?: Activity;
  delayed?: Activity;
}) {
  const locale = useLocale();
  const t = useTranslations('teamDay');
  const tSchedule = useTranslations('eventSchedule');
  const time = new Intl.DateTimeFormat(locale, {
    timeZone: clock.timezone,
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23'
  });
  const date = new Intl.DateTimeFormat(locale, {
    timeZone: clock.timezone,
    day: 'numeric',
    month: 'short'
  });
  return (
    <Box component="ul" sx={{ p: 0, m: 0, listStyle: 'none' }}>
      {entries.map(entry => {
        const end = activityEnd(entry);
        return (
          <Box
            component="li"
            key={entry.key}
            aria-current={entry === current ? 'step' : undefined}
            sx={{
              display: 'grid',
              gridTemplateColumns: {
                xs: '4.75rem minmax(0,1fr) fit-content(32%)',
                sm: '6.75rem minmax(0,1fr) fit-content(32%)'
              },
              alignItems: 'baseline',
              gap: { xs: 1, sm: 2 },
              py: 1.75,
              borderBottom: 1,
              borderColor: 'divider',
              overflowWrap: 'anywhere',
              ...(entry === delayed && { bgcolor: colors.surface }),
              '&[aria-current="step"]': {
                bgcolor: colors.homeIntro,
                fontWeight: 700,
                mx: -1,
                px: 1
              }
            }}
          >
            <Box
              component="time"
              dateTime={new Date(entry.time).toISOString()}
              sx={{ fontVariantNumeric: 'tabular-nums', fontWeight: 700, fontSize: '1.125rem' }}
            >
              <bdi dir="ltr">{time.format(entry.time)}</bdi>
              {end != null && (
                <Typography
                  component="span"
                  variant="body2"
                  color="text.secondary"
                  sx={{ display: 'block' }}
                >
                  {tSchedule('until', { time: time.format(end) })}
                </Typography>
              )}
              {clock.showDates && (
                <Typography variant="body2" component="span" sx={{ display: 'block' }}>
                  {date.format(entry.time)}
                </Typography>
              )}
            </Box>
            <Box>
              <ActivityName entry={entry} />
            </Box>
            <Box sx={{ textAlign: 'end', fontWeight: entry.kind === 'agenda' ? 400 : 500 }}>
              <ActivityLocation entry={entry} />
            </Box>
            {entry === delayed && (
              <Typography variant="body2" color="text.secondary" sx={{ gridColumn: '2 / -1' }}>
                {t('behind')}
              </Typography>
            )}
          </Box>
        );
      })}
    </Box>
  );
}

export function NextActivity({
  plan,
  timezone,
  now
}: {
  plan: TeamDayPlan;
  timezone: string;
  now: number;
}) {
  const locale = useLocale();
  const t = useTranslations('teamDay');
  const schedule = useTranslations('eventSchedule');
  const { next, day } = plan;
  if (!next)
    return (
      <Typography variant="h5" component="h2">
        {t(plan.matches.length ? 'noMore' : 'noMatches')}
      </Typography>
    );
  const { time } = next;
  const match = next.kind === 'match' ? next.match : undefined;
  const delayed = next === plan.delayed;
  const title = match
    ? t(match.status === 'in-progress' ? 'playing' : delayed ? 'awaitingUpdate' : 'next')
    : next.kind === 'judging'
      ? t(next.inProgress ? 'judgingNow' : 'judging')
      : t(time <= now ? 'practiceNow' : 'practiceTable');
  const location = entryLocation(next);
  const clock = new Intl.DateTimeFormat(locale, {
    timeZone: timezone,
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23'
  });
  const date = new Intl.DateTimeFormat(locale, {
    timeZone: timezone,
    day: 'numeric',
    month: 'long'
  }).format(time);
  const valueStyle = {
    fontSize: { xs: 'clamp(2.1rem, 11.5vw, 3.5rem)', md: 'clamp(2.25rem, 4.5vw, 3.5rem)' },
    fontWeight: 800,
    lineHeight: 1.12,
    letterSpacing: '-0.035em',
    fontVariantNumeric: 'tabular-nums'
  };
  return (
    <Box component="section">
      <Typography variant="h4" component="h2" sx={{ fontWeight: 700 }}>
        {title}
        {day.format(time) !== day.format(now) && <> · {date}</>}
      </Typography>
      <Box
        component="dl"
        sx={{
          display: 'grid',
          gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
          m: 0,
          my: 1.25,
          '& > div': { display: 'grid', gridRow: 'span 2', gridTemplateRows: 'subgrid' }
        }}
      >
        <Box>
          <Typography component="dt" variant="body2" color="text.secondary">
            {t('planned')}
          </Typography>
          <Box component="dd" sx={{ m: 0, ...valueStyle }}>
            <time dateTime={new Date(time).toISOString()}>
              <bdi dir="ltr">{clock.format(time)}</bdi>
            </time>
          </Box>
        </Box>
        <Box
          sx={{
            borderInlineStart: '1px solid',
            borderColor: 'divider',
            paddingInlineStart: { xs: 2.5, md: 4 },
            minWidth: 0
          }}
        >
          <Typography component="dt" variant="body2" color="text.secondary">
            {t(next.kind === 'judging' ? 'room' : 'table')}
          </Typography>
          <Box
            component="dd"
            sx={{
              m: 0,
              ...valueStyle,
              overflowWrap: 'anywhere',
              ...(location.length > 4 && { fontSize: '2rem' })
            }}
          >
            <bdi dir="auto">{location}</bdi>
          </Box>
        </Box>
      </Box>
      {match && (
        <Typography sx={{ fontSize: '1.0625rem' }}>
          <ActivityName entry={next} />
        </Typography>
      )}
      {next.kind === 'practice' && (
        <Typography>
          {schedule('until', { time: clock.format(new Date(next.assignment.endTime)) })}
        </Typography>
      )}
      {delayed && (
        <Typography sx={{ mt: 1 }} color="text.secondary">
          {t('behind')}
        </Typography>
      )}
    </Box>
  );
}

export function TeamTimeline({ plan, timezone }: { plan: TeamDayPlan; timezone: string }) {
  const t = useTranslations('teamDay');
  const [expanded, setExpanded] = useState(false);
  const sideBySide = useMediaQuery(theme => theme.breakpoints.up('md'));
  const { ended, earlier, later, next, laterToday } = plan;
  const clock = { timezone, showDates: plan.multiDay };
  if (!plan.entries.length) return <Typography>{t(ended ? 'noHistory' : 'noSchedule')}</Typography>;
  const full = sideBySide || ended || plan.upcoming || (!next && !later.length);
  const entries = full || expanded ? plan.entries : later;
  if (!entries.length && !earlier.length) return null;
  return (
    <Box component="section" sx={{ minWidth: 0 }}>
      <Stack
        direction="row"
        sx={{
          alignItems: 'baseline',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: 1,
          pb: 1.5,
          borderBottom: '1px solid',
          borderColor: 'text.primary'
        }}
      >
        <Typography component="h2" variant="h4">
          {t(laterToday && !full && !expanded ? 'later' : 'schedule')}
        </Typography>
        <Typography variant="body2" color="text.secondary">
          {t('timezone')}
        </Typography>
      </Stack>
      {!full && !!earlier.length && (
        <Button
          onClick={() => setExpanded(!expanded)}
          aria-expanded={expanded}
          variant="text"
          endIcon={expanded ? <ExpandLess /> : <ExpandMore />}
          sx={{
            my: 0.5,
            px: 0.5,
            fontSize: '1rem'
          }}
        >
          {t(expanded ? 'less' : 'more')}
        </Button>
      )}
      <ActivityList
        entries={entries}
        clock={clock}
        current={plan.upcoming ? undefined : next}
        delayed={plan.delayed === next ? undefined : plan.delayed}
      />
    </Box>
  );
}
