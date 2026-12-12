'use client';

import type { ElementType, ReactNode } from 'react';
import { useTranslations } from 'next-intl';
import { Box, Typography, useTheme } from '@mui/material';
import ChevronLeft from '@mui/icons-material/ChevronLeft';
import ChevronRight from '@mui/icons-material/ChevronRight';
import { visuallyHidden } from '@mui/utils';
import type { Team } from '@lems/types/api/portal';
import { teamHref, type TodayEvent } from './portal-search-targets';
import { TeamIdentity } from './team-identity';

export { TeamIdentity, TeamNumber } from './team-identity';

export function DirectoryList({ children }: { children: ReactNode }) {
  return (
    <Box
      component="ul"
      sx={{
        m: 0,
        p: 0,
        listStyle: 'none',
        bgcolor: 'background.paper',
        border: '1px solid',
        borderColor: 'divider',
        borderRadius: 1,
        '& > li + li': { borderBlockStart: '1px solid', borderColor: 'divider' }
      }}
    >
      {children}
    </Box>
  );
}

interface RowProps {
  linkComponent?: ElementType;
  flag?: ReactNode;
}

function DirectoryRow({
  linkComponent = 'a',
  href,
  action,
  children
}: Pick<RowProps, 'linkComponent'> & { href: string; action?: string; children: ReactNode }) {
  const Chevron = useTheme().direction === 'rtl' ? ChevronLeft : ChevronRight;
  return (
    <li>
      <Box
        component={linkComponent}
        href={href}
        sx={{
          display: 'flex',
          flexDirection: { xs: action ? 'column' : 'row', sm: 'row' },
          alignItems: { xs: action ? 'stretch' : 'center', sm: 'center' },
          gap: { xs: 1, sm: 2 },
          px: { xs: 2, sm: 2.5 },
          py: 2,
          color: 'text.primary',
          borderRadius: 1,
          textDecoration: 'none',
          overflowWrap: 'anywhere',
          '&:hover': { bgcolor: 'action.hover' },
          '&:focus-visible': {
            outline: theme => `3px solid ${theme.palette.primary.main}`,
            outlineOffset: '-3px'
          }
        }}
      >
        <Box sx={{ flex: 1, minWidth: 0 }}>{children}</Box>
        <Typography
          component="span"
          variant="body2"
          sx={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 0.5,
            color: 'primary.main',
            fontWeight: 700
          }}
        >
          {action}
          <Chevron fontSize="small" />
        </Typography>
      </Box>
    </li>
  );
}

type TeamData = Pick<
  Team,
  'slug' | 'name' | 'number' | 'logoUrl' | 'affiliation' | 'city' | 'todayEvents'
> & {
  region?: string;
};

function EventName({ event }: { event: TodayEvent }) {
  return (
    <>
      <bdi>{event.name}</bdi>
      {event.location && event.location !== event.name && (
        <>
          {' '}
          · <bdi>{event.location}</bdi>
        </>
      )}
    </>
  );
}

export function TeamRow({ team, linkComponent, flag }: RowProps & { team: TeamData }) {
  const t = useTranslations('teamSearch');
  const today = team.todayEvents ?? [];
  const identity = { team, region: team.region, flag: team.region ? undefined : flag };

  if (today.length > 1) {
    return (
      <li>
        <Box sx={{ px: { xs: 2, sm: 2.5 }, pt: 2, overflowWrap: 'anywhere' }}>
          <TeamIdentity {...identity} secondary={t('choose')} />
        </Box>
        <Box
          component="ul"
          sx={{
            m: 0,
            p: 0,
            listStyle: 'none',
            '& > li + li': { borderBlockStart: '1px solid', borderColor: 'divider' }
          }}
        >
          {today.map(event => (
            <DirectoryRow
              key={event.slug}
              linkComponent={linkComponent}
              href={teamHref(team.slug, event)}
              action={t('schedule')}
            >
              <Box component="span" sx={visuallyHidden}>
                {team.name} {team.region} #{team.number}
              </Box>
              <EventName event={event} />
            </DirectoryRow>
          ))}
        </Box>
      </li>
    );
  }

  const event = today[0];
  return (
    <DirectoryRow
      linkComponent={linkComponent}
      href={teamHref(team.slug, event)}
      action={event ? t('schedule') : undefined}
    >
      <TeamIdentity
        {...identity}
        secondary={
          event ? (
            <>
              <Box component="span" sx={{ color: 'primary.dark', fontWeight: 600 }}>
                {t('today')}
              </Box>
              {' · '}
              <EventName event={event} />
            </>
          ) : (
            <>
              <bdi>{team.city}</bdi>
              {team.city && team.affiliation && ' · '}
              <bdi>{team.affiliation}</bdi>
            </>
          )
        }
      />
    </DirectoryRow>
  );
}
