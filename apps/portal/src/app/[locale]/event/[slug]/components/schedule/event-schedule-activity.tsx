'use client';

import { useTranslations } from 'next-intl';
import { Box, Typography } from '@mui/material';
import ExpandMore from '@mui/icons-material/ExpandMore';
import { controlHeight } from '../../../../../../lib/tokens';
import { ActivityHeading, type ActivityHeadingProps } from './activity-heading';
import { Places, type Links } from './schedule-places';
import { TablePlaces } from './table-places';

export function Activity({
  entry,
  divisionCount,
  clock,
  filter,
  now,
  ...links
}: Links & ActivityHeadingProps & { now: number }) {
  const t = useTranslations('eventSchedule');
  const home = useTranslations('pages.index.home');
  const compact = filter === 'all' && !links.selectedTeam;
  const title = (
    <ActivityHeading entry={entry} divisionCount={divisionCount} clock={clock} filter={filter} />
  );
  const padding = compact ? 1.25 : 0;
  if (entry.kind === 'agenda' || entry.kind === 'round') {
    return (
      <Box sx={{ py: padding }}>
        {title}
        {entry.kind === 'agenda' && entry.item.location && (
          <Typography variant="body2" color="text.secondary">
            <bdi>{entry.item.location}</bdi>
          </Typography>
        )}
      </Box>
    );
  }
  const available = entry.kind === 'practice' && entry.end > now;
  const places =
    entry.kind === 'judging' ? (
      <Places kind="judging" places={entry.rooms} {...links} />
    ) : (
      <TablePlaces entry={entry} available={available} {...links} />
    );
  if (!compact) {
    return (
      <Box>
        {title}
        {places}
      </Box>
    );
  }

  const positions = entry.kind === 'judging' ? entry.rooms : entry.pairs.flat();
  const assigned = positions.filter(place => place.team).length;
  if (!positions.length) {
    return <Box sx={{ py: padding }}>{title}</Box>;
  }
  return (
    <Box component="details" sx={{ '&[open] > summary svg': { transform: 'rotate(180deg)' } }}>
      <Box
        component="summary"
        sx={{
          cursor: 'pointer',
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          columnGap: 1.5,
          boxSizing: 'border-box',
          minHeight: controlHeight,
          py: 0.75,
          '&::-webkit-details-marker': { display: 'none' },
          '&:hover': { bgcolor: 'action.hover' }
        }}
      >
        {title}
        <Typography
          component="span"
          variant="body2"
          color="primary"
          sx={{ fontWeight: 600, display: 'inline-flex', alignItems: 'center', gap: 0.5 }}
        >
          {assigned ? home('teams', { count: assigned }) : t('unassigned')}
          <ExpandMore fontSize="small" />
        </Typography>
      </Box>
      {places}
    </Box>
  );
}
