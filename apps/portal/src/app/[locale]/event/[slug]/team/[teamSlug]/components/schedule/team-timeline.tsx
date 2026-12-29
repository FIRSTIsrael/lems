import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { Box, Button, Stack, Typography, useMediaQuery } from '@mui/material';
import ExpandMore from '@mui/icons-material/ExpandMore';
import ExpandLess from '@mui/icons-material/ExpandLess';
import type { TeamDayPlan } from '../../../../../../../../lib/team-day-plan';
import { ActivityList } from './activity-list';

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
