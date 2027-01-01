import { useTranslations } from 'next-intl';
import { Box, Stack, Typography } from '@mui/material';
import type { TeamDayPlan } from '../../../../../../../../lib/team-day-plan';
import { ActivityList } from './activity-list';

export function TeamTimeline({ plan, timezone }: { plan: TeamDayPlan; timezone: string }) {
  const t = useTranslations('teamDay');
  const { ended, entries, next } = plan;
  const clock = { timezone, showDates: plan.multiDay };
  if (!entries.length) return <Typography>{t(ended ? 'noHistory' : 'noSchedule')}</Typography>;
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
          {t('schedule')}
        </Typography>
        <Typography variant="body2" color="text.secondary">
          {t('timezone')}
        </Typography>
      </Stack>
      <ActivityList
        entries={entries}
        clock={clock}
        current={plan.upcoming ? undefined : next}
        delayed={plan.delayed === next ? undefined : plan.delayed}
      />
    </Box>
  );
}
