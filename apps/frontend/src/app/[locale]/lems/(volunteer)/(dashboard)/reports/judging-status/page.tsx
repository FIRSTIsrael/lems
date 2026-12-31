'use client';

import { useMemo } from 'react';
import { useTranslations } from 'next-intl';
import { Box, Container, CircularProgress, Paper, Stack, Typography } from '@mui/material';
import { useEvent } from '../../../components/event-context';
import { PageHeader } from '../../components/page-header';
import { usePageData } from '../../../hooks/use-page-data';
import {
  GET_JUDGING_STATUS,
  createJudgingSessionStartedSubscription,
  createJudgingSessionCompletedSubscription,
  createJudgingSessionUpdatedSubscription,
  createTeamArrivalSubscription
} from './graphql';
import { JudgingStatusProvider, useJudgingStatus } from './judging-status-context';
import { SummaryBar } from './components/summary-bar';
import { RoomsTable } from './components/rooms-table';

function JudgingStatusContent() {
  const t = useTranslations('pages.judging-status');
  const { rooms } = useJudgingStatus();

  return (
    <>
      <PageHeader title={t('page-title')} />

      <Stack spacing={3} sx={{ py: 3 }}>
        <SummaryBar />
        {rooms.length === 0 ? (
          <Paper sx={{ p: 6, textAlign: 'center' }}>
            <Typography variant="h6" sx={{ color: 'text.secondary' }}>
              {t('empty-state.message')}
            </Typography>
          </Paper>
        ) : (
          <>
            <RoomsTable
              title={t('current-sessions')}
              rows={rooms.map(({ room, current, state }) => ({ room, session: current, state }))}
              emptyLabel={row => (row.state === 'done' ? t('all-done') : '—')}
              showLegend
            />
            <RoomsTable
              title={t('next-sessions')}
              rows={rooms.map(({ room, upNext, upNextState }) => ({
                room,
                session: upNext,
                state: upNextState
              }))}
              emptyLabel={() => t('no-more')}
            />
          </>
        )}
      </Stack>
    </>
  );
}

export default function JudgingStatusPage() {
  const { currentDivision } = useEvent();

  const subscriptions = useMemo(
    () => [
      createJudgingSessionStartedSubscription(currentDivision.id),
      createJudgingSessionCompletedSubscription(currentDivision.id),
      createJudgingSessionUpdatedSubscription(currentDivision.id),
      createTeamArrivalSubscription(currentDivision.id)
    ],
    [currentDivision.id]
  );

  const { data, loading, error } = usePageData(
    GET_JUDGING_STATUS,
    { divisionId: currentDivision.id },
    undefined,
    subscriptions
  );

  if (error) {
    throw error || new Error('Failed to load judging status data');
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
    <JudgingStatusProvider data={data}>
      <JudgingStatusContent />
    </JudgingStatusProvider>
  );
}
