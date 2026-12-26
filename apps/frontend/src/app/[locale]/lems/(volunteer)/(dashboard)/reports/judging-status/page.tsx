'use client';

import { useMemo, useState } from 'react';
import { useTranslations } from 'next-intl';
import {
  Box,
  Container,
  CircularProgress,
  IconButton,
  Paper,
  Stack,
  Tooltip,
  Typography
} from '@mui/material';
import InfoOutlinedIcon from '@mui/icons-material/InfoOutlined';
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
import { RoomCard } from './components/room-card';
import { StatusLegend } from './components/status-legend';

function JudgingStatusContent() {
  const t = useTranslations('pages.judging-status');
  const { rooms } = useJudgingStatus();
  const [anchorEl, setAnchorEl] = useState<HTMLButtonElement | null>(null);

  return (
    <>
      <PageHeader title={t('page-title')}>
        <Tooltip title={t('legend.title')} arrow>
          <IconButton onClick={event => setAnchorEl(event.currentTarget)} color="primary">
            <InfoOutlinedIcon />
          </IconButton>
        </Tooltip>
      </PageHeader>

      <Stack spacing={3} sx={{ py: 3 }}>
        <SummaryBar />
        {rooms.length === 0 ? (
          <Paper sx={{ p: 6, textAlign: 'center' }}>
            <Typography variant="h6" sx={{ color: 'text.secondary' }}>
              {t('empty-state.message')}
            </Typography>
          </Paper>
        ) : (
          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))',
              gap: 2
            }}
          >
            {rooms.map(status => (
              <RoomCard key={status.room.id} status={status} />
            ))}
          </Box>
        )}
      </Stack>

      <StatusLegend open={!!anchorEl} anchorEl={anchorEl} onClose={() => setAnchorEl(null)} />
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
