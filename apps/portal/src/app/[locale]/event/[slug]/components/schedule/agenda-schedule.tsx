'use client';

import { Box, Stack, Typography } from '@mui/material';
import type { Slot } from '../../event-schedule-model';
import { ActivityHeading } from './activity-heading';
import { rowColor } from './schedule-table';

interface AgendaScheduleProps {
  slots: Slot[];
  clock: Intl.DateTimeFormat;
  date?: Intl.DateTimeFormat;
  divisionCount: number;
}

export function AgendaSchedule({ slots, clock, date, divisionCount }: AgendaScheduleProps) {
  return (
    <Box
      component="ol"
      sx={{ m: 0, p: 0, listStyle: 'none', borderBottom: 1, borderColor: 'divider' }}
    >
      {slots.map(({ time, entries }, i) => (
        <Box component="li" key={time}>
          {date && (!i || date.format(slots[i - 1].time) !== date.format(time)) && (
            <Typography variant="h6" component="h3" sx={{ mt: i ? 2 : 0, mb: 1 }}>
              {date.format(time)}
            </Typography>
          )}
          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: { xs: '3.5rem minmax(0,1fr)', sm: '5rem minmax(0,1fr)' },
              gap: { xs: 1, sm: 2 },
              alignItems: 'baseline',
              borderTop: 1,
              borderColor: 'divider',
              bgcolor: rowColor(i),
              px: 1,
              py: 1.25
            }}
          >
            <Typography
              component="time"
              dateTime={new Date(time).toISOString()}
              dir="ltr"
              sx={{
                justifySelf: 'start',
                fontWeight: 700,
                fontSize: '1.125rem',
                lineHeight: 1.25,
                fontVariantNumeric: 'tabular-nums'
              }}
            >
              {clock.format(time)}
            </Typography>
            <Stack sx={{ minWidth: 0, gap: 0.75 }}>
              {entries.map(entry => {
                if (entry.kind === 'practice') return null;
                const key =
                  entry.kind === 'round'
                    ? [entry.stage, entry.number, entry.divisions[0].id].join('-')
                    : entry.item.id;
                return (
                  <Box key={key}>
                    <ActivityHeading entry={entry} divisionCount={divisionCount} clock={clock} />
                    {entry.kind === 'agenda' && entry.item.location && (
                      <Typography variant="body2" color="text.secondary">
                        <bdi>{entry.item.location}</bdi>
                      </Typography>
                    )}
                  </Box>
                );
              })}
            </Stack>
          </Box>
        </Box>
      ))}
    </Box>
  );
}
