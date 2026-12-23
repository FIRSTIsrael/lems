'use client';

import { useMemo, useState } from 'react';
import { Box } from '@mui/material';
import { useEvent } from '../components/event-context';
import useKeyboardShortcut from '../hooks/use-keyboard-shortcut';
import { usePageData } from '../hooks/use-page-data';
import { AudienceDisplayProvider } from './components/audience-display-context';
import { WelcomeDisplay } from './components/welcome-display';
import { MessageDisplay } from './components/message-display';
import { SponsorsDisplay } from './components/sponsors-display';
import { MatchPreviewDisplay } from './components/match-preview/match-preview-display';
import { ScoreboardDisplay } from './components/scoreboard/scoreboard-display';
import { AwardsDisplay } from './components/awards/awards-display';
import { SettingsModal } from './components/settings';
import { DisplayModeTransition } from './components/display-mode-transition';
import {
  createAudienceDisplaySettingUpdatedSubscription,
  createAudienceDisplaySwitchedSubscription,
  GET_AUDIENCE_DISPLAY_DATA,
  parseAudienceDisplayData,
  TeamWinner
} from './graphql';
import { createPresentationUpdatedSubscription } from './components/awards/graphql';

export default function AudienceDisplayPage() {
  const { currentDivision, eventName } = useEvent();
  const [settingsOpen, setSettingsOpen] = useState(false);

  console.log('Ctrl + Shift + L to open settings.');
  useKeyboardShortcut(
    () => {
      setSettingsOpen(prev => !prev);
    },
    { code: 'KeyL', ctrlKey: true, shiftKey: true }
  );

  const subscriptions = useMemo(
    () => [
      createAudienceDisplaySwitchedSubscription(currentDivision.id),
      createAudienceDisplaySettingUpdatedSubscription(currentDivision.id),
      createPresentationUpdatedSubscription(currentDivision.id)
    ],
    [currentDivision.id]
  );

  const { data, loading, error } = usePageData(
    GET_AUDIENCE_DISPLAY_DATA,
    {
      divisionId: currentDivision.id
    },
    rawData => {
      const displayState = parseAudienceDisplayData(rawData);
      const awardsAssigned = rawData.division.awardsAssigned;

      const awards = (rawData.division.judging?.awards ?? [])
        .filter(award => award.winner !== null && award.winner !== undefined)
        .map(award => {
          if (!award.winner) return undefined;

          const baseAward = {
            id: award.id,
            name: award.name,
            index: award.index,
            place: award.place,
            type: award.type,
            isOptional: award.isOptional
          };

          // Handle TEAM awards
          if (award.type === 'TEAM' && 'team' in award.winner) {
            const winner = award.winner as TeamWinner;

            return {
              ...baseAward,
              winner: {
                id: winner.team.id,
                name: winner.team.name,
                number: winner.team.number,
                city: winner.team.city,
                affiliation: winner.team.affiliation
              }
            };
          }

          // Handle PERSONAL awards
          if (award.type === 'PERSONAL' && 'name' in award.winner) {
            return {
              ...baseAward,
              winner: {
                name: award.winner.name
              }
            };
          }

          return undefined;
        })
        .filter((award): award is NonNullable<typeof award> => award !== undefined);

      return {
        displayState,
        awards,
        awardsAssigned,
        teamCount: rawData.division.teams.length
      };
    },
    subscriptions
  );

  if (error) {
    throw error || new Error('Failed to load audience display data');
  }

  if (loading || !data) {
    return null;
  }

  const activeDisplay = data.displayState.activeDisplay;

  return (
    <>
      <AudienceDisplayProvider
        displayState={data.displayState}
        awards={data.awards}
        awardsAssigned={data.awardsAssigned}
      >
        <Box sx={{ position: 'relative', width: '100%', height: '100%' }}>
          <DisplayModeTransition activeDisplay={activeDisplay}>
            {display => {
              switch (display) {
                case 'logo':
                  return <WelcomeDisplay eventName={eventName} teamCount={data.teamCount} />;
                case 'message':
                  return (
                    <MessageDisplay
                      message={(data.displayState.settings?.message?.value as string) ?? ''}
                    />
                  );
                case 'sponsors':
                  return <SponsorsDisplay />;
                case 'match_preview':
                  return <MatchPreviewDisplay />;
                case 'scoreboard':
                  return <ScoreboardDisplay />;
                case 'awards':
                  return (
                    <AwardsDisplay
                      awards={data.awards}
                      awardWinnerSlideStyle={
                        (data.displayState.settings?.awards?.awardWinnerSlideStyle as
                          'chroma' | 'full' | 'both') || 'both'
                      }
                    />
                  );
              }
            }}
          </DisplayModeTransition>
        </Box>
      </AudienceDisplayProvider>
      <SettingsModal open={settingsOpen} onClose={() => setSettingsOpen(false)} />
    </>
  );
}
