'use client';

import type { ElementType } from 'react';
import { useNow } from 'next-intl';
import type { EventDetails, EventDetailsDivision } from '@lems/types/api/portal';
import { EventSchedule, type ScheduleFilter } from '../../../../../ui/event-schedule';
import {
  showsActivity,
  type ScheduleKind,
  type ScheduleSource
} from '../../../../../ui/event-schedule-model';
import { useDivisionData } from './use-division-data';

export type { ScheduleFilter };

interface Props {
  event: EventDetails;
  divisions: EventDetailsDivision[];
  filter: ScheduleFilter;
  earlier: boolean;
  onEarlierChange: (value: boolean) => void;
  divisionName?: string;
  selectedTeam?: string;
  linkComponent: ElementType;
}

// Share the same activity cache across filters, including the rounds shown in the agenda.
function useScheduleActivity<K extends ScheduleKind>(
  { divisions, filter, selectedTeam }: Props,
  kind: K,
  path: string
) {
  const activity = useDivisionData<ScheduleSource[K]>(
    divisions,
    path,
    showsActivity(filter, kind, selectedTeam)
  );
  return { kind, ...activity };
}

export function EventScheduleData(props: Props) {
  const { divisions, ...scheduleProps } = props;
  const now = useNow({ updateInterval: 60_000 });
  const field = useScheduleActivity(props, 'field', 'schedule/field');
  const judging = useScheduleActivity(props, 'judging', 'schedule/judging');
  const practice = useScheduleActivity(props, 'practice', 'practice-tables');
  const agenda = useScheduleActivity(props, 'agenda', 'agenda');
  const activities = [field, judging, practice, agenda];
  const sources = activities.some(activity => activity.isLoading)
    ? undefined
    : divisions.map((division, index) => ({
        division,
        field: field.data?.[index].value,
        judging: judging.data?.[index].value,
        practice: practice.data?.[index].value,
        agenda: agenda.data?.[index].value,
        failed: activities
          .filter(activity => activity.data?.[index].failed)
          .map(activity => activity.kind)
      }));

  return (
    <EventSchedule
      {...scheduleProps}
      sources={sources}
      now={now.getTime()}
      refreshing={activities.some(activity => activity.isValidating)}
      onRetry={() => {
        for (const activity of activities) {
          if (activity.data?.some(result => result.failed)) void activity.mutate();
        }
      }}
    />
  );
}
