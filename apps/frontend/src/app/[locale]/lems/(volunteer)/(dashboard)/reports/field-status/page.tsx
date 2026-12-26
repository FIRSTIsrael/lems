'use client';

import { useMemo } from 'react';
import { Box, Container, CircularProgress } from '@mui/material';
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
} from './graphql';
import { FieldStatusProvider } from './components/field-status-context';
import { FieldStatusContent } from './components/field-status-content';

export default function FieldStatusPage() {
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
    {
      divisionId: currentDivision.id
    },
    parseFieldStatusData,
    subscriptions
  );

  if (error) {
    throw error || new Error('Failed to load field status data');
  }

  if (loading || !data) {
    return (
      <Container maxWidth="xl">
        <Box
          sx={{
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            minHeight: '50vh'
          }}
        >
          <CircularProgress />
        </Box>
      </Container>
    );
  }

  return (
    <FieldStatusProvider data={data}>
      <Container maxWidth="xl" sx={{ py: 4 }}>
        <FieldStatusContent />
      </Container>
    </FieldStatusProvider>
  );
}
