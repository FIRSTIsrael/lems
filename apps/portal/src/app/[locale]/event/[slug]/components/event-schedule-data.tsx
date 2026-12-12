'use client';

import type { ElementType } from 'react';
import { useNow } from 'next-intl';
import useSWR, { unstable_serialize, useSWRConfig } from 'swr';
import { swrFetcher } from '@lems/shared';
import type { EventDetails, EventDetailsDivision } from '@lems/types/api/portal';
import { liveEventOptions } from '../../../hooks/use-realtime-data';
import { EventSchedule, type ScheduleFilter } from '../../../../../ui/event-schedule';
import type { ScheduleSource, ScheduleKind } from '../../../../../ui/event-schedule-model';

export type { ScheduleFilter };

async function fetchSchedule(
  division: EventDetailsDivision,
  previous?: ScheduleSource
): Promise<ScheduleSource> {
  const failed: ScheduleKind[] = [];
  const read = async <K extends ScheduleKind>(
    kind: K,
    path: string
  ): Promise<ScheduleSource[K]> => {
    try {
      return (await swrFetcher(
        '/portal/divisions/' + division.id + '/' + path
      )) as ScheduleSource[K];
    } catch {
      failed.push(kind);
      return previous?.[kind];
    }
  };
  const [field, judging, practice, agenda] = await Promise.all([
    read('field', 'schedule/field'),
    read('judging', 'schedule/judging'),
    read('practice', 'practice-tables'),
    read('agenda', 'agenda')
  ]);
  return { division, field, judging, practice, agenda, failed };
}

interface Props {
  event: EventDetails;
  divisions: EventDetailsDivision[];
  filter: ScheduleFilter;
  earlier: boolean;
  onEarlierChange: (value: boolean) => void;
  divisionName?: string;
  linkComponent: ElementType;
}

export function EventScheduleData({ event, divisions, ...props }: Props) {
  const now = useNow({ updateInterval: 60_000 });
  const { cache } = useSWRConfig();
  const key = ['event-schedule', event.slug, divisions];
  const { data, mutate, isValidating } = useSWR(
    key,
    () => {
      const previous: ScheduleSource[] | undefined = cache.get(unstable_serialize(key))?.data;
      return Promise.all(
        divisions.map((division, index) => fetchSchedule(division, previous?.[index]))
      );
    },
    liveEventOptions
  );
  return (
    <EventSchedule
      {...props}
      event={event}
      sources={data}
      now={now.getTime()}
      refreshing={isValidating}
      onRetry={() => void mutate()}
    />
  );
}
