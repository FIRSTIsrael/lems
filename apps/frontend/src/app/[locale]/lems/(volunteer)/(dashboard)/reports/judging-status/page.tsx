'use client';

import { useMemo } from 'react';
import { useTranslations } from 'next-intl';
import { Box, Button, Container, CircularProgress, Paper, Stack, Typography } from '@mui/material';
import type { Theme } from '@mui/material/styles';
import SkipNextRoundedIcon from '@mui/icons-material/SkipNextRounded';
import SkipPreviousRoundedIcon from '@mui/icons-material/SkipPreviousRounded';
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
import { RoundTable } from './components/round-table';

const flipInRtl = (theme: Theme) => ({
  transform: theme.direction === 'rtl' ? 'scaleX(-1)' : 'none'
});

function RoundControls() {
  const t = useTranslations('pages.judging-status');
  const { canSkipRound, skipRound, canGoBack, goBackRound } = useJudgingStatus();

  if (!canSkipRound && !canGoBack) return null;

  return (
    <Stack direction="row" spacing={1}>
      {canGoBack && (
        <Button
          variant="text"
          size="small"
          startIcon={<SkipPreviousRoundedIcon sx={flipInRtl} />}
          onClick={goBackRound}
        >
          {t('previous-round')}
        </Button>
      )}
      {canSkipRound && (
        <Button
          variant="outlined"
          size="small"
          endIcon={<SkipNextRoundedIcon sx={flipInRtl} />}
          onClick={skipRound}
        >
          {t('skip-round')}
        </Button>
      )}
    </Stack>
  );
}

function JudgingStatusContent() {
  const t = useTranslations('pages.judging-status');
  const { rooms, currentRound, nextRound } = useJudgingStatus();

  const emptyMessage =
    rooms.length === 0 ? t('empty-state.message') : !currentRound ? t('all-done') : null;

  return (
    <>
      <PageHeader title={t('page-title')} />

      <Stack spacing={3} sx={{ py: 3 }}>
        <SummaryBar />
        {emptyMessage || !currentRound ? (
          <Paper sx={{ p: 6, textAlign: 'center' }}>
            <Stack spacing={2} sx={{ alignItems: 'center' }}>
              <Typography variant="h6" sx={{ color: 'text.secondary' }}>
                {emptyMessage}
              </Typography>
              <RoundControls />
            </Stack>
          </Paper>
        ) : (
          <>
            <RoundTable
              title={t('current-round', { number: currentRound.number })}
              round={currentRound}
              action={<RoundControls />}
            />
            {nextRound ? (
              <RoundTable title={t('next-round', { number: nextRound.number })} round={nextRound} />
            ) : (
              <Paper sx={{ p: 3, textAlign: 'center' }}>
                <Typography sx={{ color: 'text.secondary', fontWeight: 600 }}>
                  {t('no-next-round')}
                </Typography>
              </Paper>
            )}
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
    <JudgingStatusProvider key={currentDivision.id} data={data}>
      <JudgingStatusContent />
    </JudgingStatusProvider>
  );
}
