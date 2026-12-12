'use client';

import { useNow, useTranslations } from 'next-intl';
import { Box, Stack, Typography } from '@mui/material';
import useSWR from 'swr';
import type { TeamEventResult } from '@lems/types/api/portal';
import { Feedback } from '../../../../../ui/feedback';
import { liveEventOptions } from '../../../hooks/use-realtime-data';
import { groupEvents, periods } from './participation';
import { TeamEventRow } from './team-event-row';

export function TeamResults({ teamSlug, season }: { teamSlug: string; season?: string }) {
  const t = useTranslations('profile');
  const events = useTranslations('pages.events');
  const now = useNow({ updateInterval: 60000 });
  const { data, error, mutate } = useSWR<TeamEventResult[]>(
    season
      ? `/portal/teams/${encodeURIComponent(teamSlug)}/events/results?season=${encodeURIComponent(season)}`
      : null,
    liveEventOptions
  );

  if (error)
    return (
      <Feedback
        kind="error"
        message={events('error')}
        action={{ label: t('retry'), onClick: () => mutate() }}
      />
    );
  if (season && !data) return <Feedback kind="loading" message={events('loading')} />;
  if (!data?.length) return <Feedback kind="empty" message={t('empty')} />;

  const groups = groupEvents(data, now);
  return (
    <Stack sx={{ gap: { xs: 3, sm: 4 } }}>
      {periods.map(
        period =>
          groups[period].length > 0 && (
            <Box key={period} component="section">
              <Typography component="h2" variant="h4" sx={{ mb: 1 }}>
                {t(period)}
              </Typography>
              <Box
                component="ul"
                sx={{ listStyle: 'none', p: 0, m: 0, borderBottom: 1, borderColor: 'divider' }}
              >
                {groups[period].map(event => (
                  <TeamEventRow
                    key={event.eventSlug}
                    event={event}
                    teamSlug={teamSlug}
                    period={period}
                  />
                ))}
              </Box>
            </Box>
          )
      )}
    </Stack>
  );
}
