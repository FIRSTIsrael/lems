'use client';

import type { ElementType } from 'react';
import type { Award, EventDetails, EventDetailsDivision, Team } from '@lems/types/api/portal';
import {
  EventResults,
  ResultPanel,
  type ResultRequest,
  type ResultScore
} from '../../../../../ui/event-results';
import { useRealtimeData } from '../../../hooks/use-realtime-data';

interface EventResultsDataProps {
  event: EventDetails;
  divisions: EventDetailsDivision[];
  teams: Team[];
  published: boolean;
  completed: boolean;
  showAwards: boolean;
  divisionName?: string;
  linkComponent: ElementType;
  selectedTeam?: string;
}

function ScoreboardData(request: ResultRequest) {
  const { data, error, mutate } = useRealtimeData<ResultScore[]>(
    `/portal/divisions/${request.division.id}/scoreboard`
  );
  return <ResultPanel {...request} scores={data} error={!!error} onRetry={() => void mutate()} />;
}

function AwardsData(request: ResultRequest) {
  const { data, error, mutate } = useRealtimeData<Award[] | null>(
    `/portal/divisions/${request.division.id}/awards`
  );
  return <ResultPanel {...request} awards={data} error={!!error} onRetry={() => void mutate()} />;
}

export function EventResultsData({ event, ...props }: EventResultsDataProps) {
  return (
    <EventResults
      {...props}
      eventSlug={event.slug}
      renderPanel={request =>
        request.kind === 'awards' ? <AwardsData {...request} /> : <ScoreboardData {...request} />
      }
    />
  );
}
