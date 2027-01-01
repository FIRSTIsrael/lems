'use client';

import { useLocale, useTranslations } from 'next-intl';
import { Box, Typography } from '@mui/material';
import ChevronLeft from '@mui/icons-material/ChevronLeft';
import ChevronRight from '@mui/icons-material/ChevronRight';
import { DirectionalIcon } from '@lems/localization';
import { Flag } from '@lems/shared/components/flag';
import { Link } from '../../../../../../i18n/navigation';
import { findRegistrations, type Registration } from '../../event-view';
import { FilterInput } from '../../../../components/filter-input';
import { Feedback } from '../../../../components/feedback';
import { TeamIdentity } from '../../../../components/team-identity';
import { teamHref } from '../../../../../../lib/links';

export function EventRoster({
  slug,
  items,
  divisionName,
  showDivision,
  query,
  onQueryChange
}: {
  slug: string;
  items: Registration[];
  divisionName?: string;
  showDivision: boolean;
  query: string;
  onQueryChange: (query: string) => void;
}) {
  const t = useTranslations('roster');
  const locale = useLocale();
  const matches = findRegistrations(items, query, locale);
  return (
    <>
      <Typography variant="h2" sx={{ mb: 2 }}>
        {t('teams')}
        {divisionName && (
          <Box
            component="span"
            sx={{ color: 'text.secondary', fontSize: '0.8em', fontWeight: 400 }}
          >
            {' '}
            · <bdi>{divisionName}</bdi>
          </Box>
        )}
      </Typography>
      {items.length > 0 && (
        <Box sx={{ mb: 2 }}>
          <FilterInput value={query} placeholder={t('search')} onChange={onQueryChange} />
        </Box>
      )}
      {matches.length === 0 ? (
        <Feedback kind="empty" message={t(items.length ? 'noMatches' : 'empty')} />
      ) : (
        <Box
          component="ul"
          sx={{ listStyle: 'none', p: 0, m: 0, borderBottom: 1, borderColor: 'divider' }}
        >
          {matches.map(({ team, division }) => (
            <Box
              component="li"
              id={`team-${team.slug}`}
              key={division.id + team.id}
              sx={{
                borderTop: 1,
                borderColor: 'divider'
              }}
            >
              <Box
                component={Link}
                href={teamHref(team.slug, { slug })}
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 1.5,
                  py: 1.5,
                  color: 'inherit',
                  textDecoration: 'none',
                  '&:hover': { bgcolor: 'action.hover' }
                }}
              >
                <Box sx={{ flex: 1, minWidth: 0 }}>
                  <TeamIdentity
                    team={team}
                    secondary={
                      <>
                        {[team.affiliation, team.city].filter(Boolean).join(' · ')}
                        {team.region && (
                          <>
                            {(team.affiliation || team.city) && ' · '}
                            <Flag
                              region={team.region}
                              size={16}
                              style={{ verticalAlign: 'middle' }}
                            />
                          </>
                        )}
                      </>
                    }
                  />
                </Box>
                {showDivision && (
                  <Box
                    component="bdi"
                    sx={{ fontSize: '0.9375rem', maxWidth: '30%', overflowWrap: 'anywhere' }}
                  >
                    {division.name}
                  </Box>
                )}
                <DirectionalIcon
                  ltr={ChevronRight}
                  rtl={ChevronLeft}
                  color="primary"
                  fontSize="small"
                />
              </Box>
            </Box>
          ))}
        </Box>
      )}
    </>
  );
}
