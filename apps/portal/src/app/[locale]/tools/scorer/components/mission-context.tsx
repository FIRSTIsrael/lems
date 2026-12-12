'use client';

import { createContext, use, ReactNode, useEffect, useEffectEvent } from 'react';
import { Mission } from '@lems/types/scoring';
import { useScore, ErrorWithMessage } from '../hooks/use-score';
import { useToolScoresheet } from '../hooks/use-tool-scoresheet';

interface MissionContextType {
  points: number;
  scoreOverridden: boolean;
  missions: Mission[];
  missionErrors: ErrorWithMessage[];
  validatorErrors: ErrorWithMessage[];
  onUpdateClause: (
    missionIndex: number,
    clauseIndex: number,
    value: string | number | boolean | null
  ) => void;
  resetScore: () => Promise<void>;
}

const MissionContext = createContext<MissionContextType | null>(null);

export const useMissionContext = () => {
  const context = use(MissionContext);
  if (!context) throw new Error('useMissionContext must be used within a MissionProvider');
  return context;
};

export function MissionProvider({ children }: { children: ReactNode }) {
  const scoresheet = useToolScoresheet();
  const { score, updateScore, resetScore, loading } = useScore();

  const initializeScore = useEffectEvent(() => {
    const missions: Mission[] = scoresheet.missions.map(mission => ({
      id: mission.id,
      clauses: mission.clauses.map(({ type }) => ({ type, value: null }))
    }));
    void updateScore(missions);
  });

  useEffect(() => {
    if (!loading && !score) initializeScore();
  }, [loading, score]);

  const onUpdateClause = (
    missionIndex: number,
    clauseIndex: number,
    value: string | number | boolean | null
  ) => {
    if (!score) return;
    const newMissions = structuredClone(score.missions);
    newMissions[missionIndex].clauses[clauseIndex].value = value;
    updateScore(newMissions);
  };

  return (
    <MissionContext
      value={{
        points: score?.points ?? 0,
        scoreOverridden: score?.scoreOverridden ?? false,
        missions: score?.missions || [],
        missionErrors: score?.missionErrors || [],
        validatorErrors: score?.validatorErrors || [],
        onUpdateClause,
        resetScore
      }}
    >
      {children}
    </MissionContext>
  );
}

export const useMission = (index: number) => {
  const context = useMissionContext();
  const mission = context.missions[index];
  const errors = context.missionErrors.filter(error => error.mission === mission?.id);
  const updateClause = (clauseIndex: number, value: string | number | boolean | null) => {
    context.onUpdateClause(index, clauseIndex, value);
  };

  return { mission, errors, updateClause };
};
