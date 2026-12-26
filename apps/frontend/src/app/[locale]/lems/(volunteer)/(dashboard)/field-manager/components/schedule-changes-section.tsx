'use client';

import { useMemo } from 'react';
import { useTranslations } from 'next-intl';
import { Box, CircularProgress, Alert } from '@mui/material';
import { useEvent } from '../../../components/event-context';
import { usePageData } from '../../../hooks/use-page-data';
import {
  GET_TOURNAMENT_MANAGER_DATA,
  createMatchLoadedSubscription,
  createMatchStartedSubscription,
  createMatchAbortedSubscription,
  createMatchCompletedSubscription,
  createSessionStartedSubscription,
  createSessionAbortedSubscription,
  createSessionCompletedSubscription,
  createTeamArrivedSubscription
} from '../../tournament-manager/graphql';
import { TournamentManagerProvider } from '../../tournament-manager/context';
import { ScheduleReference } from '../../tournament-manager/components/schedule/schedule-reference';

export function ScheduleChangesSection() {
  const t = useTranslations('pages.field-manager');
  const { currentDivision } = useEvent();

  const subscriptions = useMemo(
    () => [
      createMatchLoadedSubscription(currentDivision.id),
      createMatchStartedSubscription(currentDivision.id),
      createMatchAbortedSubscription(currentDivision.id),
      createMatchCompletedSubscription(currentDivision.id),
      createSessionStartedSubscription(currentDivision.id),
      createSessionAbortedSubscription(currentDivision.id),
      createSessionCompletedSubscription(currentDivision.id),
      createTeamArrivedSubscription(currentDivision.id)
    ],
    [currentDivision.id]
  );

  const { data, loading, error } = usePageData(
    GET_TOURNAMENT_MANAGER_DATA,
    { divisionId: currentDivision.id },
    undefined,
    subscriptions
  );

  if (error) {
    return <Alert severity="error">{t('errors.load-schedule-failed')}</Alert>;
  }

  if (loading || !data?.division) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', py: 6 }}>
        <CircularProgress />
      </Box>
    );
  }

  return (
    <TournamentManagerProvider division={data.division}>
      <ScheduleReference showJudgingSchedule={false} />
    </TournamentManagerProvider>
  );
}
