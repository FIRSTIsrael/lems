'use client';

import { useTranslations } from 'next-intl';
import { Box, Typography } from '@mui/material';
import type { EventDetails } from '@lems/types/api/portal';
import { Link } from '../../../../../../i18n/navigation';
import type { Place } from '../../event-schedule-model';
import { TeamIdentity } from '../../../../components/team-identity';
import { teamHref } from '../../../../../../lib/links';

export interface Links {
  event: Pick<EventDetails, 'slug'>;
  selectedTeam?: string;
}

export function Places({
  places,
  kind,
  available = false,
  selectedTeam,
  event
}: Links & {
  places: Place[];
  kind: 'field' | 'judging' | 'practice';
  available?: boolean;
}) {
  const t = useTranslations('eventSchedule');
  return (
    <Box
      sx={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit,minmax(min(100%, 16rem),1fr))',
        columnGap: 2,
        mt: 0.25
      }}
    >
      {places.map(({ id, name, team }) => (
        <Box
          key={id}
          sx={{
            display: 'grid',
            gridTemplateColumns: 'minmax(4.25rem, 25%) minmax(0,1fr)',
            alignItems: 'center',
            minWidth: 0,
            minHeight: 36,
            gap: 1
          }}
        >
          <Typography variant="body2" color="text.secondary">
            {t(kind === 'judging' ? 'room' : 'table')} <bdi dir="ltr">{name}</bdi>
          </Typography>
          {team ? (
            <Box
              component={Link}
              href={teamHref(team.slug, event)}
              aria-current={team.slug === selectedTeam || undefined}
              sx={{
                display: 'flex',
                alignItems: 'center',
                minHeight: 36,
                py: 0.5,
                color: 'text.primary',
                textDecoration: 'none',
                '&[aria-current]': { bgcolor: 'action.selected' },
                '&:hover': { textDecoration: 'underline', color: 'primary.main' }
              }}
            >
              <TeamIdentity team={team} size="small" />
            </Box>
          ) : (
            <Typography variant="body2">{t(available ? 'available' : 'unassigned')}</Typography>
          )}
        </Box>
      ))}
    </Box>
  );
}
