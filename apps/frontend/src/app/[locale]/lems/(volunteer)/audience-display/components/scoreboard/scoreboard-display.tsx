'use client';

import { useMemo } from 'react';
import { DisplayHeader, Scenery } from '@lems/presentations';
import { useEvent } from '../../../components/event-context';
import { usePageData } from '../../../hooks/use-page-data';
import {
  createMatchAbortedSubscription,
  createMatchCompletedSubscription,
  createMatchEndgameTriggeredSubscription,
  createMatchLoadedSubscription,
  createMatchStageAdvancedSubscription,
  createMatchStartedSubscription,
  createScoresheetUpdatedSubscription,
  GET_SCOREBOARD_DATA,
  parseScoreboardData
} from './graphql';
import { ScoreboardProvider } from './scoreboard-context';
import { ActiveMatchView } from './active-match-view';
import { TeamScoresView } from './team-scores-view';
import { useFieldSounds } from './hooks/use-field-sounds';

export const ScoreboardDisplay = () => {
  const { currentDivision } = useEvent();
  const playSound = useFieldSounds();

  const subscriptions = useMemo(
    () => [
      createMatchLoadedSubscription(currentDivision.id),
      createMatchStartedSubscription(currentDivision.id, () => playSound('start')),
      createMatchAbortedSubscription(currentDivision.id, () => playSound('abort')),
      createMatchEndgameTriggeredSubscription(currentDivision.id, () => playSound('endgame')),
      createMatchCompletedSubscription(currentDivision.id, () => playSound('end')),
      createMatchStageAdvancedSubscription(currentDivision.id),
      createScoresheetUpdatedSubscription(currentDivision.id)
    ],
    [currentDivision.id, playSound]
  );

  const { data, loading, error } = usePageData(
    GET_SCOREBOARD_DATA,
    {
      divisionId: currentDivision.id
    },
    parseScoreboardData,
    subscriptions
  );

  if (error) {
    throw error || new Error('Failed to load scoreboard data');
  }

  if (loading || !data) {
    return null;
  }

  const activeMatch = data.matches.find(match => match.id === data.activeMatch);

  return (
    <ScoreboardProvider fieldData={data}>
      <Scenery variant="grass" />
      <DisplayHeader />
      {activeMatch ? (
        <ActiveMatchView match={activeMatch} />
      ) : (
        <TeamScoresView key={data.currentStage} />
      )}
    </ScoreboardProvider>
  );
};
