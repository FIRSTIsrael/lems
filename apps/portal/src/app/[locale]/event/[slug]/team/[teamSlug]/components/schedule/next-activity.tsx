import { useLocale, useTranslations } from 'next-intl';
import { Box, Typography } from '@mui/material';
import { clockFormat } from '../../../../../../../../lib/date-format';
import type { TeamDayPlan } from '../../../../../../../../lib/team-day-plan';
import { ActivityName } from './activity-labels';
import { entryLocation } from './team-activity';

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
  const clock = clockFormat(locale, timezone);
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
              ...(location.length > 4 && {
                fontSize: '1.5rem',
                letterSpacing: 0,
                alignSelf: 'center'
              })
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
