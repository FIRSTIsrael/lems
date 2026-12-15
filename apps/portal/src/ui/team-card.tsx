import type { ElementType } from 'react';
import { useTranslations } from 'next-intl';
import { Box, useTheme } from '@mui/material';
import { visuallyHidden } from '@mui/utils';
import ArrowBack from '@mui/icons-material/ArrowBack';
import ArrowForward from '@mui/icons-material/ArrowForward';
import ExpandMore from '@mui/icons-material/ExpandMore';
import type { Team } from '@lems/types/api/portal';
import { Highlight } from './highlight';
import { teamHref } from './portal-search-targets';
import { TeamIdentity } from './team-identity';

interface TeamCardProps {
  team: Team;
  term: string;
  sharedEvent: boolean;
  country?: string;
  countryMatch: boolean;
  linkComponent: ElementType;
}

const target = {
  display: 'flex',
  alignItems: 'center',
  minWidth: 0,
  minHeight: 44,
  gap: 0.5,
  textDecoration: 'none',
  overflowWrap: 'anywhere',
  px: { xs: 1.25, sm: 2.5 },
  py: { xs: 1, sm: 1.75 },
  '&:hover': { bgcolor: 'action.hover' },
  '&:focus-visible': { outlineOffset: -2 }
} as const;

const action = {
  ...target,
  justifyContent: 'space-between',
  color: 'primary.main',
  fontSize: { xs: '0.875rem', md: '1rem' },
  lineHeight: 1.35,
  fontWeight: 500,
  '&:hover': { bgcolor: 'action.hover', textDecoration: 'underline', textUnderlineOffset: 3 }
} as const;

export function TeamCard({
  team,
  term,
  sharedEvent,
  country,
  countryMatch,
  linkComponent: Link
}: TeamCardProps) {
  const t = useTranslations('teamSearch');
  const Arrow = useTheme().direction === 'rtl' ? ArrowBack : ArrowForward;
  const events = team.todayEvents ?? [];
  const single = events.length === 1 ? events[0] : undefined;
  const highlight = (text: string) => <Highlight text={text} term={term} />;
  const context = (
    <Box component="span" sx={visuallyHidden}>
      {' '}
      - #{team.number} {team.name}
    </Box>
  );

  return (
    <Box
      component="li"
      data-team-slug={team.slug}
      sx={{
        display: 'flex',
        alignItems: 'stretch',
        minWidth: 0,
        bgcolor: 'background.paper',
        border: 1,
        borderColor: 'divider',
        borderRadius: 1,
        '&:hover': { borderColor: 'text.secondary' },
        '&:has(details[open])': { flexDirection: 'column' }
      }}
    >
      <Box
        component={Link}
        href={teamHref(team.slug)}
        data-primary={!events.length || undefined}
        sx={{
          ...target,
          flex: 1,
          color: 'text.primary',
          justifyContent: 'space-between',
          fontSize: { xs: '1rem', md: '1.125rem' },
          lineHeight: 1.35
        }}
      >
        <TeamIdentity
          team={team}
          highlight={highlight}
          secondary={
            <>
              <bdi>{highlight(team.city)}</bdi>
              {team.city && country && ', '}
              {country && (
                <bdi>{countryMatch ? <Highlight text={country} term={country} /> : country}</bdi>
              )}
              {(team.city || country) && team.affiliation && ' · '}
              <bdi>{highlight(team.affiliation)}</bdi>
            </>
          }
        />
        {!events.length && <Arrow sx={{ fontSize: 18, flexShrink: 0 }} />}
      </Box>
      {single && (
        <Box
          component={Link}
          href={teamHref(team.slug, single)}
          data-primary
          sx={{
            ...action,
            maxWidth: 'max(135px, 38%)',
            paddingInlineStart: 0.5,
            '@media (max-width: 359px)': { maxWidth: 118, '& svg': { display: 'none' } }
          }}
        >
          <Box component="span">
            {!sharedEvent && (
              <Box
                component="bdi"
                sx={{ display: 'block', fontWeight: 400, color: 'text.secondary' }}
              >
                {single.name}
              </Box>
            )}
            {t('schedule')}
            <Box component="span" sx={visuallyHidden}>
              {' '}
              - {country} #{team.number}
            </Box>
          </Box>
          <Arrow sx={{ fontSize: 18, flexShrink: 0 }} />
        </Box>
      )}
      {events.length > 1 && (
        <Box
          component="details"
          sx={{
            maxWidth: 'max(135px, 38%)',
            '&[open]': {
              maxWidth: '100%',
              width: '100%',
              borderBlockStart: 1,
              borderColor: 'divider'
            }
          }}
        >
          <Box
            component="summary"
            sx={{
              ...action,
              cursor: 'pointer',
              height: '100%',
              listStyle: 'none',
              '&::-webkit-details-marker': { display: 'none' },
              'details[open] &': { height: 'auto', '& svg': { transform: 'rotate(180deg)' } }
            }}
          >
            <span>
              {t('choose')}
              {context}
            </span>
            <ExpandMore fontSize="small" />
          </Box>
          {events.map(event => (
            <Box
              component={Link}
              href={teamHref(team.slug, event)}
              key={event.slug}
              sx={{ ...action, borderBlockStart: 1, borderColor: 'divider' }}
            >
              <span>
                <bdi>{event.name}</bdi>
                {context}
              </span>
              <Arrow sx={{ fontSize: 18 }} />
            </Box>
          ))}
        </Box>
      )}
    </Box>
  );
}
