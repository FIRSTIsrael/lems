'use client';

import { useMemo } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { Box, Button, Stack, Typography } from '@mui/material';
import ExpandLess from '@mui/icons-material/ExpandLess';
import ExpandMore from '@mui/icons-material/ExpandMore';
import type { EventDetails } from '@lems/types/api/portal';
import { clockFormat } from '../../../../../../lib/date-format';
import {
  collapsedSchedule,
  scheduleSlots,
  showsActivity,
  type ScheduleFilter,
  type ScheduleSource
} from '../../event-schedule-model';
import { Activity } from './event-schedule-activity';
import { Feedback } from '../../../../components/feedback';
import { PracticeSchedule } from './practice-schedule';
import { controlHeight } from '../../../../../../lib/tokens';

interface ScheduleProps {
  event: Pick<EventDetails, 'slug' | 'timezone' | 'startDate' | 'endDate'>;
  sources?: ScheduleSource[];
  now: number;
  filter: ScheduleFilter;
  divisionName?: string;
  selectedTeam?: string;
  earlier: boolean;
  onEarlierChange: (value: boolean) => void;
  refreshing?: boolean;
  onRetry: () => void;
}

export function EventSchedule({
  event,
  sources,
  filter,
  divisionName,
  selectedTeam,
  earlier: expanded,
  onEarlierChange,
  now,
  refreshing,
  onRetry
}: ScheduleProps) {
  const t = useTranslations('eventSchedule');
  const locale = useLocale();
  const slots = useMemo(
    () => scheduleSlots(sources ?? [], filter, event.timezone, selectedTeam),
    [sources, filter, event.timezone, selectedTeam]
  );
  const issues =
    sources?.flatMap(source =>
      (source.failed ?? [])
        .filter(kind => showsActivity(filter, kind, selectedTeam))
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
  const { hiddenCount, remaining } = selectedTeam
    ? { hiddenCount: 0, remaining: slots }
    : collapsedSchedule(slots, filter, now);
  const compact = filter === 'all' && !selectedTeam;
  const visible = expanded ? slots : remaining;
  const showPracticeGrid = filter === 'practice' && !selectedTeam;
  const headingDivision =
    divisionName ??
    (filter === 'practice' && sources?.length === 1 ? sources[0].division.name : undefined);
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
          fontSize: { xs: '1.375rem', sm: '1.75rem' },
          m: 0,
          pb: 2
        }}
      >
        {t(filter === 'all' ? 'title' : filter)}
        {headingDivision && (
          <Typography component="bdi" variant="body1" color="text.secondary">
            {headingDivision}
          </Typography>
        )}
      </Typography>
      {!sources && <Feedback kind="loading" message={t('loading')} />}
      {issues.length > 0 && (
        <Box role="alert" sx={{ mb: 1 }}>
          <Typography sx={{ fontWeight: 600 }}>
            {t(issues.some(issue => issue.stale) ? 'stale' : slots.length ? 'partial' : 'failed')}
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
      {sources && !slots.length && !issues.length && (
        <Typography role="status" color="text.secondary">
          {t(filter === 'all' && !selectedTeam ? 'unpublished' : 'empty')}
        </Typography>
      )}
      {hiddenCount > 0 && (
        <Button
          aria-expanded={expanded}
          onClick={() => onEarlierChange(!expanded)}
          endIcon={expanded ? <ExpandLess /> : <ExpandMore />}
          sx={{ mb: 1 }}
        >
          {t('earlier')}
          {!compact && ` (${hiddenCount})`}
        </Button>
      )}
      {showPracticeGrid && (
        <PracticeSchedule
          slots={visible}
          sources={sources ?? []}
          clock={clock}
          date={multiDay ? date : undefined}
          now={now}
          event={event}
        />
      )}
      {!showPracticeGrid && visible.length > 0 && (
        <Box component="ol" sx={{ m: 0, p: 0, listStyle: 'none' }}>
          {visible.map(({ time, entries }, i) => (
            <Box component="li" id={`slot-${time}`} key={time}>
              {multiDay && (!i || date.format(visible[i - 1].time) !== date.format(time)) && (
                <Typography variant="h6" component="h3" sx={{ mt: i ? 2 : 0, mb: 1 }}>
                  {date.format(time)}
                </Typography>
              )}
              <Box
                sx={{
                  display: 'grid',
                  gridTemplateColumns: {
                    xs: '3.75rem minmax(0,1fr)',
                    sm: '5.5rem minmax(0,1fr)'
                  },
                  gap: { xs: 1, sm: 2 },
                  alignItems: 'start',
                  borderTop: 1,
                  borderColor: 'divider',
                  py: compact ? 0 : 1.5
                }}
              >
                <Typography
                  component="time"
                  dateTime={new Date(time).toISOString()}
                  dir="ltr"
                  sx={{
                    position: 'sticky',
                    top: 'calc(var(--event-menu-height, 0px) + 8px)',
                    justifySelf: 'start',
                    fontWeight: 700,
                    fontSize: compact ? '1.0625rem' : { xs: '1.125rem', sm: '1.375rem' },
                    lineHeight: compact ? `${controlHeight}px` : 1.25,
                    fontVariantNumeric: 'tabular-nums'
                  }}
                >
                  {clock.format(time)}
                </Typography>
                <Stack
                  sx={{
                    minWidth: 0,
                    '& > * + *':
                      compact || filter === 'agenda'
                        ? { mt: compact ? 0 : 0.75 }
                        : {
                            mt: 1,
                            pt: 1.25,
                            borderBlockStart: '1px solid',
                            borderColor: 'divider'
                          }
                  }}
                >
                  {entries.map(entry => (
                    <Activity
                      key={
                        entry.kind === 'round'
                          ? [entry.stage, entry.number, entry.divisions[0].id].join('-')
                          : entry.kind === 'agenda'
                            ? entry.item.id
                            : entry.kind === 'field'
                              ? entry.match.id
                              : entry.kind + entry.division.id
                      }
                      entry={entry}
                      clock={clock}
                      now={now}
                      event={event}
                      divisionCount={sources?.length ?? 0}
                      selectedTeam={selectedTeam}
                      filter={filter}
                    />
                  ))}
                </Stack>
              </Box>
            </Box>
          ))}
        </Box>
      )}
    </Box>
  );
}
