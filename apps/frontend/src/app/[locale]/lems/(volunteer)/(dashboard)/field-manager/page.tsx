'use client';

import { useMemo, useState } from 'react';
import { useTranslations } from 'next-intl';
import {
  Box,
  CircularProgress,
  Container,
  FormControlLabel,
  Stack,
  Switch,
  Typography
} from '@mui/material';
import { useEvent } from '../../components/event-context';
import { usePageData } from '../../hooks/use-page-data';
import { PageHeader } from '../components/page-header';
import {
  GET_SCOREKEEPER_DATA,
  parseScorekeeperData,
  createTeamArrivalSubscription,
  createMatchLoadedSubscription,
  createMatchStartedSubscription,
  createMatchStageAdvancedSubscription,
  createMatchCompletedSubscription,
  createMatchAbortedSubscription,
  createParticipantStatusUpdatedSubscription
} from '../scorekeeper/graphql';
import { ScorekeeperProvider } from '../scorekeeper/components/scorekeeper-context';
import { ControlButtons } from '../scorekeeper/components/control/control-buttons';
import { MatchScheduleTable } from '../scorekeeper/components/schedule/match-schedule-table';
import { FieldStatusSection } from './components/field-status-section';
import { ScheduleChangesSection } from './components/schedule-changes-section';
import { CollapsibleSection } from './components/collapsible-section';

export default function FieldManagerPage() {
  const t = useTranslations('pages.field-manager');
  const { currentDivision } = useEvent();
  const [hideCompletedMatches, setHideCompletedMatches] = useState(true);

  const subscriptions = useMemo(
    () => [
      createTeamArrivalSubscription(currentDivision.id),
      createMatchLoadedSubscription(currentDivision.id),
      createMatchStartedSubscription(currentDivision.id),
      createMatchStageAdvancedSubscription(currentDivision.id),
      createMatchCompletedSubscription(currentDivision.id),
      createMatchAbortedSubscription(currentDivision.id),
      createParticipantStatusUpdatedSubscription(currentDivision.id)
    ],
    [currentDivision.id]
  );

  const { data, loading, error } = usePageData(
    GET_SCOREKEEPER_DATA,
    { divisionId: currentDivision.id },
    parseScorekeeperData,
    subscriptions
  );

  if (error) throw error;

  if (loading || !data) {
    return (
      <>
        <PageHeader title={t('page-title')} />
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
      </>
    );
  }

  return (
    <>
      <PageHeader title={t('page-title')} />
      <Container maxWidth="xl" sx={{ pt: 3, pb: 3 }}>
        <ScorekeeperProvider data={data}>
          <Stack spacing={3}>
            <Stack spacing={2}>
              <Typography variant="subtitle2" sx={{ fontWeight: 600, px: 0.5 }}>
                {t('sections.controls')}
              </Typography>
              <ControlButtons />
            </Stack>

            <FieldStatusSection />

            <Stack spacing={2}>
              <Stack direction="row" sx={{ alignItems: 'center', justifyContent: 'space-between' }}>
                <Typography variant="subtitle2" sx={{ fontWeight: 600, px: 0.5 }}>
                  {t('sections.match-schedule.title')}
                </Typography>
                <FormControlLabel
                  control={
                    <Switch
                      checked={hideCompletedMatches}
                      onChange={() => setHideCompletedMatches(!hideCompletedMatches)}
                    />
                  }
                  label={
                    <Typography variant="subtitle2">
                      {t('sections.match-schedule.hide-completed')}
                    </Typography>
                  }
                />
              </Stack>
              <MatchScheduleTable hideCompleted={hideCompletedMatches} />
            </Stack>

            <CollapsibleSection
              title={t('sections.schedule-changes.title')}
              description={t('sections.schedule-changes.description')}
            >
              <ScheduleChangesSection />
            </CollapsibleSection>
          </Stack>
        </ScorekeeperProvider>
      </Container>
    </>
  );
}
