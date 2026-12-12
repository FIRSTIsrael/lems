import { useState } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { Box, Button, Stack, Typography } from '@mui/material';
import ExpandMore from '@mui/icons-material/ExpandMore';
import ExpandLess from '@mui/icons-material/ExpandLess';
import { useMatchTranslations } from '@lems/localization';
import type { TeamRobotGameMatch } from '@lems/types/api/portal';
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
          · <bdi>{getTablePartnerLabel(match.tablePartner)}</bdi>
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

function ActivityList({ entries, clock }: { entries: Activity[]; clock: Clock }) {
  const locale = useLocale();
  const t = useTranslations('teamDay');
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
        const location = entry.kind === 'agenda' ? entry.location : entryLocation(entry);
        const label =
          entry.kind === 'judging' ? t('room') : entry.kind === 'match' ? t('table') : '';
        return (
          <Box
            component="li"
            key={entry.key}
            sx={{
              display: 'grid',
              gridTemplateColumns: { xs: '4.25rem 1fr auto', sm: '6.75rem 1fr auto' },
              alignItems: 'baseline',
              gap: { xs: 1, sm: 2 },
              py: 1.75,
              borderBottom: 1,
              borderColor: 'divider',
              overflowWrap: 'anywhere'
            }}
          >
            <Box
              component="time"
              dateTime={new Date(entry.time).toISOString()}
              sx={{ fontVariantNumeric: 'tabular-nums', fontWeight: 700, fontSize: '1.125rem' }}
            >
              <bdi dir="ltr">{time.format(entry.time)}</bdi>
              {clock.showDates && (
                <Typography variant="body2" component="span" sx={{ display: 'block' }}>
                  {date.format(entry.time)}
                </Typography>
              )}
            </Box>
            <Box>
              {entry.kind === 'match' ? (
                <MatchName match={entry.match} />
              ) : entry.kind === 'judging' ? (
                t('judging')
              ) : entry.kind === 'practice' ? (
                t('practiceTable')
              ) : (
                <bdi>{entry.title}</bdi>
              )}
            </Box>
            {location && (
              <Box sx={{ textAlign: 'end', maxWidth: { xs: '7rem', sm: 'none' } }}>
                {label} <bdi dir={entry.kind === 'agenda' ? 'auto' : 'ltr'}>{location}</bdi>
              </Box>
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
  const { next, today, day } = plan;
  if (!next)
    return (
      <Typography variant="h5" component="h2">
        {plan.matches.length ? t('noMore') : t(plan.entries.length ? 'noMatches' : 'noSchedule')}
      </Typography>
    );
  const { time } = next;
  const match = next.kind === 'match' ? next.match : undefined;
  const current = match?.status === 'in-progress';
  const title = match
    ? t(current ? 'playing' : 'next')
    : t(next.kind === 'judging' ? 'judging' : 'practiceTable');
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
    fontSize: { xs: 'clamp(2.1rem, 12.5vw, 3.75rem)', md: '4rem' },
    fontWeight: 800,
    lineHeight: 1.12,
    letterSpacing: '-0.035em',
    fontVariantNumeric: 'tabular-nums'
  };
  return (
    <Box component="section">
      <Typography variant="h4" component="h2" sx={{ fontWeight: 700 }}>
        {title}
        {day.format(time) !== today && <> · {date}</>}
      </Typography>
      <Box
        component="dl"
        sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', m: 0, mt: 2, mb: 1.75 }}
      >
        <Box>
          <Typography component="dt" color="text.secondary">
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
          <Typography component="dt" color="text.secondary">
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
          <MatchName match={match} /> · {t('round', { round: match.round })}
        </Typography>
      )}
      {next.kind === 'practice' && (
        <Typography>
          {schedule('until', { time: clock.format(new Date(next.assignment.endTime)) })}
        </Typography>
      )}
      {match && !current && time + 60_000 < now && (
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
  const { ended, earlier, later, next, laterToday } = plan;
  const clock = { timezone, showDates: plan.multiDay };
  if (!plan.entries.length) return ended ? <Typography>{t('noHistory')}</Typography> : null;
  const full = ended || plan.upcoming || (!next && !later.length);
  const entries = full || expanded ? plan.entries : later;
  if (!entries.length && !earlier.length) return null;
  return (
    <Box component="section" sx={{ mt: 4 }}>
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
      <ActivityList entries={entries} clock={clock} />
    </Box>
  );
}
