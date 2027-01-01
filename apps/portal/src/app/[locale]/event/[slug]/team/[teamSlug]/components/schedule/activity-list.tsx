import { useLocale, useTranslations } from 'next-intl';
import { Box, Typography, useTheme } from '@mui/material';
import { clockFormat, shortDateFormat } from '../../../../../../../../lib/date-format';
import { colors } from '../../../../../../../../lib/tokens';
import type { Activity } from '../../../../../../../../lib/team-day-plan';
import { rowColor } from '../../../../components/schedule/schedule-table';
import { ActivityName, ActivityLocation } from './activity-labels';
import { activityEnd } from './team-activity';

type Clock = { timezone: string; showDates: boolean };

export function ActivityList({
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
  const { direction } = useTheme();
  const t = useTranslations('teamDay');
  const tSchedule = useTranslations('eventSchedule');
  const time = clockFormat(locale, clock.timezone);
  const date = shortDateFormat(locale, clock.timezone);
  return (
    <Box component="ul" sx={{ p: 0, m: 0, listStyle: 'none' }}>
      {entries.map((entry, index) => {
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
              px: 1,
              py: 1.5,
              bgcolor: rowColor(index),
              borderBottom: 1,
              borderColor: 'divider',
              overflowWrap: 'anywhere',
              ...(entry === delayed && { bgcolor: colors.surface }),
              '&[aria-current="step"]': {
                bgcolor: colors.homeIntro,
                fontWeight: 700,
                boxShadow: `inset ${direction === 'rtl' ? -4 : 4}px 0 ${colors.blue}`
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
