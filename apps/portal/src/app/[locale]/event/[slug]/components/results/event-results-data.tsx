'use client';

import type {
  Award,
  EventDetails,
  EventDetailsDivision,
  ScoreboardEntry,
  Team
} from '@lems/types/api/portal';
import { useRealtimeData } from '../../../../hooks/use-realtime-data';
import { EventResults } from './event-results';
import { ResultPanel } from './event-result-panel';
import type { ResultRequest } from './result-request';

interface EventResultsDataProps {
  event: EventDetails;
  divisions: EventDetailsDivision[];
  teams: Team[];
  published: boolean;
  completed: boolean;
  showAwards: boolean;
  onShowAwardsChange: (showAwards: boolean) => void;
  divisionName?: string;
}

function ScoreboardData(request: ResultRequest) {
  const { data, error, mutate } = useRealtimeData<ScoreboardEntry[]>(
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
