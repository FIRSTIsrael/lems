'use client';

import { useMemo } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { Box, Button, Typography } from '@mui/material';
import ExpandLess from '@mui/icons-material/ExpandLess';
import ExpandMore from '@mui/icons-material/ExpandMore';
import type { EventDetails } from '@lems/types/api/portal';
import { clockFormat } from '../../../../../../lib/date-format';
import {
  collapsedMatches,
  collapsedPractice,
  fieldGrid,
  judgingGrid,
  scheduleFilters,
  scheduleSlots,
  showsActivity,
  type ScheduleFilter,
  type ScheduleSource
} from '../../event-schedule-model';
import { ChoiceGroup } from '../../../../components/choice-group';
import { Feedback } from '../../../../components/feedback';
import { AgendaSchedule } from './agenda-schedule';
import { AssignmentSchedule } from './assignment-schedule';
import { PracticeSchedule } from './practice-schedule';

interface ScheduleProps {
  event: Pick<EventDetails, 'slug' | 'timezone' | 'startDate' | 'endDate'>;
  sources?: ScheduleSource[];
  now: number;
  filter: ScheduleFilter;
  onFilterChange: (filter: ScheduleFilter) => void;
  divisionName?: string;
  earlier: boolean;
  onEarlierChange: (value: boolean) => void;
  refreshing?: boolean;
  onRetry: () => void;
}

export function EventSchedule({
  event,
  sources,
  filter,
  onFilterChange,
  divisionName,
  earlier: expanded,
  onEarlierChange,
  now,
  refreshing,
  onRetry
}: ScheduleProps) {
  const t = useTranslations('eventSchedule');
  const locale = useLocale();
  const grids = useMemo(() => {
    if (filter !== 'field' && filter !== 'judging') return [];
    return (sources ?? []).map(filter === 'field' ? fieldGrid : judgingGrid);
  }, [sources, filter]);
  const slots = useMemo(
    () =>
      filter === 'agenda' || filter === 'practice'
        ? scheduleSlots(sources ?? [], filter, event.timezone)
        : [],
    [sources, filter, event.timezone]
  );
  const empty = !slots.length && grids.every(grid => !grid.rows.length);
  const issues =
    sources?.flatMap(source =>
      (source.failed ?? [])
        .filter(kind => showsActivity(filter, kind))
        .map(kind => ({ division: source.division, kind, stale: source[kind] !== undefined }))
    ) ?? [];
  const clock = clockFormat(locale, event.timezone);
  const date = new Intl.DateTimeFormat(locale, {
    timeZone: event.timezone,
    weekday: 'long',
    day: 'numeric',
    month: 'long'
  });
  const multiDay = date.format(new Date(event.startDate)) !== date.format(new Date(event.endDate));
  const dayFormat = multiDay ? date : undefined;
  const matches = collapsedMatches(filter === 'field' ? grids : [], now);
  const practice = collapsedPractice(filter === 'practice' ? slots : [], now);
  const hiddenCount = matches.hiddenCount + practice.hiddenCount;
  return (
    <Box component="section" sx={{ minWidth: 0, overflowWrap: 'anywhere' }}>
      <Typography
        component="h2"
        variant="h2"
        sx={{
          display: 'flex',
          alignItems: 'baseline',
          flexWrap: 'wrap',
          columnGap: 1.5,
          m: 0,
          pb: 2
        }}
      >
        {t(filter)}
        {divisionName && (
          <Typography component="bdi" variant="body1" color="text.secondary">
            {divisionName}
          </Typography>
        )}
      </Typography>
      <Box sx={{ mb: 2 }}>
        <ChoiceGroup
          label={t('tabs.label')}
          value={filter}
          onChange={onFilterChange}
          options={scheduleFilters.map(value => ({ value, label: t(`tabs.${value}`) }))}
        />
      </Box>
      {!sources && <Feedback kind="loading" message={t('loading')} />}
      {issues.length > 0 && (
        <Box role="alert" sx={{ mb: 1 }}>
          <Typography sx={{ fontWeight: 600 }}>
            {t(issues.some(issue => issue.stale) ? 'stale' : !empty ? 'partial' : 'failed')}
          </Typography>
          {issues.map(({ division, kind }) => (
            <Typography key={division.id + kind} variant="body2" color="text.secondary">
              <bdi>{division.name}</bdi> · {t(kind)}
            </Typography>
          ))}
          <Button onClick={onRetry} disabled={refreshing}>
            {t('retry')}
          </Button>
        </Box>
      )}
      {sources && empty && !issues.length && (
        <Typography role="status" color="text.secondary">
          {t('unpublished')}
        </Typography>
      )}
      {hiddenCount > 0 && (
        <Button
          aria-expanded={expanded}
          onClick={() => onEarlierChange(!expanded)}
          endIcon={expanded ? <ExpandLess /> : <ExpandMore />}
          sx={{ mb: 1 }}
        >
          {t('earlier')} ({hiddenCount})
        </Button>
      )}
      {filter === 'practice' && (
        <PracticeSchedule
          slots={expanded ? slots : practice.remaining}
          sources={sources ?? []}
          clock={clock}
          date={dayFormat}
          now={now}
          event={event}
        />
      )}
      {(filter === 'field' || filter === 'judging') && (
        <AssignmentSchedule
          kind={filter}
          grids={filter === 'field' && !expanded ? matches.remaining : grids}
          showDivisions={grids.length > 1}
          clock={clock}
          date={dayFormat}
          event={event}
        />
      )}
      {filter === 'agenda' && slots.length > 0 && (
        <AgendaSchedule
          slots={slots}
          clock={clock}
          date={dayFormat}
          divisionCount={sources?.length ?? 0}
        />
      )}
    </Box>
  );
}
