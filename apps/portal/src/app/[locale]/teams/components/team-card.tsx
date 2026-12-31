import { useTranslations } from 'next-intl';
import { Box } from '@mui/material';
import { visuallyHidden } from '@mui/utils';
import ArrowBack from '@mui/icons-material/ArrowBack';
import ArrowForward from '@mui/icons-material/ArrowForward';
import ExpandMore from '@mui/icons-material/ExpandMore';
import { DirectionalIcon } from '@lems/localization';
import { Flag } from '@lems/shared/components/flag';
import type { Team } from '@lems/types/api/portal';
import { Link } from '../../../../i18n/navigation';
import { Highlight } from '../../components/search/highlight';
import { teamHref } from '../../../../lib/links';
import { TeamIdentity } from '../../components/team-identity';

interface TeamCardProps {
  team: Team;
  term: string;
  sharedEvent: boolean;
  country?: string;
  countryMatch: boolean;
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

export function TeamCard({ team, term, sharedEvent, country, countryMatch }: TeamCardProps) {
  const t = useTranslations('teamSearch');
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
              {team.city && team.affiliation && ' · '}
              <bdi>{highlight(team.affiliation)}</bdi>
              {team.region && (
                <>
                  {(team.city || team.affiliation) && ' · '}
                  <Box
                    component={countryMatch ? 'mark' : 'span'}
                    sx={{ bgcolor: countryMatch ? 'action.selected' : undefined, px: 0.25 }}
                  >
                    <Flag region={team.region} size={16} style={{ verticalAlign: 'middle' }} />
                  </Box>
                </>
              )}
            </>
          }
        />
        {!events.length && (
          <DirectionalIcon
            ltr={ArrowForward}
            rtl={ArrowBack}
            sx={{ fontSize: 18, flexShrink: 0 }}
          />
        )}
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
          <DirectionalIcon
            ltr={ArrowForward}
            rtl={ArrowBack}
            sx={{ fontSize: 18, flexShrink: 0 }}
          />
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
              <DirectionalIcon ltr={ArrowForward} rtl={ArrowBack} sx={{ fontSize: 18 }} />
            </Box>
          ))}
        </Box>
      )}
    </Box>
  );
}
