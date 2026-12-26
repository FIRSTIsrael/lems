'use client';

import { useMemo } from 'react';
import { Box, CircularProgress } from '@mui/material';
import { useEvent } from '../../../components/event-context';
import { usePageData } from '../../../hooks/use-page-data';
import {
  GET_FIELD_STATUS_DATA,
  parseFieldStatusData,
  createMatchLoadedSubscription,
  createMatchStartedSubscription,
  createMatchCompletedSubscription,
  createMatchAbortedSubscription,
  createParticipantStatusUpdatedSubscription,
  createMatchStageAdvancedSubscription
} from '../../reports/field-status/graphql';
import { FieldStatusProvider } from '../../reports/field-status/components/field-status-context';
import { FieldStatusContent } from '../../reports/field-status/components/field-status-content';
import { QueueParticipantCheckbox } from './queue-participant-checkbox';

export function FieldStatusSection() {
  const { currentDivision } = useEvent();

  const subscriptions = useMemo(
    () => [
      createMatchLoadedSubscription(currentDivision.id),
      createMatchStartedSubscription(currentDivision.id),
      createMatchCompletedSubscription(currentDivision.id),
      createMatchAbortedSubscription(currentDivision.id),
      createParticipantStatusUpdatedSubscription(currentDivision.id),
      createMatchStageAdvancedSubscription(currentDivision.id)
    ],
    [currentDivision.id]
  );

  const { data, loading, error } = usePageData(
    GET_FIELD_STATUS_DATA,
    { divisionId: currentDivision.id },
    parseFieldStatusData,
    subscriptions
  );

  if (error) throw error;

  if (loading || !data) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', py: 6 }}>
        <CircularProgress />
      </Box>
    );
  }

  return (
    <FieldStatusProvider data={data}>
      <FieldStatusContent
        showUpcomingMatches={false}
        renderNextMatchParticipantAction={(matchId, participant) => (
          <QueueParticipantCheckbox matchId={matchId} participant={participant} />
        )}
      />
    </FieldStatusProvider>
  );
}
