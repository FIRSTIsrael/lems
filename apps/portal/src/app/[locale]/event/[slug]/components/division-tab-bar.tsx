'use client';

import { Suspense } from 'react';
import { useTranslations } from 'next-intl';
import { useRouter, useSearchParams } from 'next/navigation';
import { Tabs, Tab, Box } from '@mui/material';
import type { EventDetailsDivision } from '@lems/types/api/portal';
import { DivisionSelector } from './division-selector';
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

// Preserve the numeric tab values used by existing event and results links.
const divisionTabs = [
  { label: 'quick-links.scoreboard', Content: ScoreboardTab },
  { label: 'quick-links.awards', Content: AwardsTab },
  { label: 'quick-links.field-schedule', Content: FieldScheduleTab },
  { label: 'quick-links.judging-schedule', Content: JudgingScheduleTab },
  { label: 'quick-links.practice-tables', Content: PracticeTablesTab },
  { label: 'quick-links.agenda', Content: AgendaTab }
] as const;

export function DivisionTabBar({ divisions }: { divisions: EventDetailsDivision[] }) {
  const t = useTranslations('pages.event');
  const router = useRouter();
  const searchParams = useSearchParams();
  const tab = Number(searchParams.get('tab'));
  const activeTab = Number.isInteger(tab) && tab > 0 && tab <= divisionTabs.length ? tab : 0;
  const Content = activeTab ? divisionTabs[activeTab - 1].Content : null;
  const division = divisions.find(d => d.id === searchParams.get('division')) ?? divisions[0];

  const handleTabChange = (newTab: number) => {
    const params = new URLSearchParams(searchParams);
    params.set('tab', newTab.toString());
    router.replace(`?${params}`, { scroll: false });
  };

  return (
    <>
      <Tabs
        value={activeTab}
        onChange={(_, value) => handleTabChange(value)}
        variant="scrollable"
        scrollButtons="auto"
        aria-label={t('quick-links.title')}
        sx={{ mb: 3, borderBottom: 1, borderColor: 'divider' }}
      >
        <Tab id="event-tab-0" aria-controls="event-panel" label={t('teams')} />
        {divisionTabs.map(({ label }, index) => (
          <Tab
            key={label}
            id={`event-tab-${index + 1}`}
            aria-controls="event-panel"
            label={t(label)}
          />
        ))}
      </Tabs>
      <Box role="tabpanel" id="event-panel" aria-labelledby={`event-tab-${activeTab}`}>
        {Content ? (
          <>
            <DivisionSelector divisions={divisions} />
            <Suspense fallback={<LoadingTab />}>
              <DivisionProvider divisionId={division.id}>
                <Content />
              </DivisionProvider>
            </Suspense>
          </>
        ) : (
          <TeamsTab divisions={divisions} />
        )}
        {activeTab === PIT_MAP_TAB && (
          <Suspense fallback={<LoadingTab />}>
            <PitMapTab />
          </Suspense>
        )}
      </Box>
    </>
  );
}
