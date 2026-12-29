'use client';

import { Suspense } from 'react';
import { useTranslations } from 'next-intl';
import { useRouter, useSearchParams } from 'next/navigation';
import { Paper, Tabs, Tab, Box } from '@mui/material';
import { TeamsTab } from './tabs/teams-tab';
import { DivisionProvider, useDivision } from './division-data-context';
import { ScoreboardTab } from './tabs/scoreboard/scoreboard-tab';
import { AwardsTab } from './tabs/awards/awards-tab';
import { FieldScheduleTab } from './tabs/field-schedule-tab';
import { JudgingScheduleTab } from './tabs/judging-schedule-tab';
import { AgendaTab } from './tabs/agenda-tab';
import { PracticeTablesTab } from './tabs/practice-tables-tab';
import { PitMapTab } from './tabs/pit-map-tab';
import { LoadingTab } from './tabs/loading-tab';

interface DivisionTabBarProps {
  divisionId: string;
}

const PIT_MAP_TAB = 7;

export const DivisionTabBar: React.FC<DivisionTabBarProps> = ({ divisionId }) => (
  <DivisionProvider divisionId={divisionId}>
    <DivisionTabs />
  </DivisionProvider>
);

const DivisionTabs: React.FC = () => {
  const t = useTranslations('pages.event');
  const router = useRouter();
  const searchParams = useSearchParams();
  const division = useDivision();
  const hasPitMap = !!division.pitMapUrl;

  const requestedTab = parseInt(searchParams.get('tab') || '0', 10);
  const activeTab = requestedTab === PIT_MAP_TAB && !hasPitMap ? 0 : requestedTab;

  const handleTabChange = (newTab: number) => {
    const params = new URLSearchParams(Array.from(searchParams.entries()));
    params.set('tab', newTab.toString());
    router.replace(`?${params.toString()}`, { scroll: false });
  };

  return (
    <>
      <Paper sx={{ mb: 3 }}>
        <Tabs
          value={activeTab}
          onChange={(_, value) => handleTabChange(value)}
          variant="scrollable"
          scrollButtons="auto"
          sx={{ borderBottom: 1, borderColor: 'divider' }}
        >
          <Tab label={t('teams')} />
          <Tab label={t('quick-links.scoreboard')} />
          <Tab label={t('quick-links.awards')} />
          <Tab label={t('quick-links.field-schedule')} />
          <Tab label={t('quick-links.judging-schedule')} />
          <Tab label={t('quick-links.practice-tables')} />
          <Tab label={t('quick-links.agenda')} />
          {hasPitMap && <Tab label={t('quick-links.pit-map')} value={PIT_MAP_TAB} />}
        </Tabs>
      </Paper>
      <Box
        sx={{
          width: '100%'
        }}
      >
        {activeTab === 0 && (
          <Suspense fallback={<LoadingTab />}>
            <TeamsTab />
          </Suspense>
        )}

        {activeTab === 1 && (
          <Suspense fallback={<LoadingTab />}>
            <ScoreboardTab />
          </Suspense>
        )}

        {activeTab === 2 && (
          <Suspense fallback={<LoadingTab />}>
            <AwardsTab />
          </Suspense>
        )}

        {activeTab === 3 && (
          <Suspense fallback={<LoadingTab />}>
            <FieldScheduleTab />
          </Suspense>
        )}

        {activeTab === 4 && (
          <Suspense fallback={<LoadingTab />}>
            <JudgingScheduleTab />
          </Suspense>
        )}

        {activeTab === 5 && (
          <Suspense fallback={<LoadingTab />}>
            <PracticeTablesTab />
          </Suspense>
        )}
        {activeTab === 6 && (
          <Suspense fallback={<LoadingTab />}>
            <AgendaTab />
          </Suspense>
        )}
        {activeTab === PIT_MAP_TAB && (
          <Suspense fallback={<LoadingTab />}>
            <PitMapTab />
          </Suspense>
        )}
      </Box>
    </>
  );
};
