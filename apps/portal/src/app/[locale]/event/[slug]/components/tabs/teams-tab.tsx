'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { useLocale, useTranslations } from 'next-intl';
import useSWR from 'swr';
import { Avatar, Box, Stack, Typography } from '@mui/material';
import { ChevronLeft, ChevronRight } from '@mui/icons-material';
import { DirectionalIcon } from '@lems/localization';
import { Flag, swrFetcher } from '@lems/shared';
import type { EventDetailsDivision, Team } from '@lems/types/api/portal';
import { liveEventOptions } from '../../../../hooks/use-realtime-data';
import { normalizeQuery, teamHref } from '../../../../../../ui/portal-search-targets';
import { TeamNumber } from '../../../../../../ui/directory-rows';
import { Feedback } from '../../../../../../ui/feedback';
import { FilterInput } from '../../../../../../ui/filter-controls';

interface Registration {
  team: Team;
  division: EventDetailsDivision;
}

async function loadRoster(divisions: EventDetailsDivision[]) {
  const entries = await Promise.all(
    divisions.map(async division => {
      const teams = (await swrFetcher(`/portal/divisions/${division.id}/teams`)) as Team[];
      return teams.map(team => ({ team, division }));
    })
  );
  return entries
    .flat()
    .sort((a, b) => a.team.number - b.team.number || a.team.slug.localeCompare(b.team.slug));
}

export function TeamsTab({ divisions }: { divisions: EventDetailsDivision[] }) {
  const { slug } = useParams<{ slug: string }>();
  const locale = useLocale();
  const t = useTranslations('roster');
  const teams = useTranslations('pages.teams');
  const [search, setSearch] = useState('');
  const { data, error, mutate } = useSWR<Registration[]>(
    ['event-roster', slug, divisions],
    () => loadRoster(divisions),
    liveEventOptions
  );
  const query = normalizeQuery(search).toLocaleLowerCase(locale);
  const matches = data?.filter(
    ({ team }) =>
      String(team.number).startsWith(query) ||
      team.name.toLocaleLowerCase(locale).includes(query) ||
      team.slug.toLocaleLowerCase(locale) === query
  );

  return (
    <Stack sx={{ gap: 2 }}>
      <Stack
        direction={{ xs: 'column', sm: 'row' }}
        sx={{ gap: 1.5, alignItems: { sm: 'center' }, justifyContent: 'space-between' }}
      >
        <Typography variant="h5" component="h2">
          {divisions.length > 1 ? t('all') : <bdi>{divisions[0].name || t('teams')}</bdi>}
          {matches && (
            <Box
              component="span"
              aria-live="polite"
              sx={{ color: 'text.secondary', fontWeight: 400 }}
            >
              {' '}
              ({matches.length})
            </Box>
          )}
        </Typography>
        <Box sx={{ width: { xs: '100%', sm: 340 }, maxWidth: '100%' }}>
          <FilterInput value={search} onChange={setSearch} placeholder={t('search')} />
        </Box>
      </Stack>
      {error && (
        <Feedback
          kind="error"
          message={teams('error')}
          action={{ label: teams('retry'), onClick: () => mutate() }}
        />
      )}
      {!data && !error && <Feedback kind="loading" message={teams('loading')} />}
      {!error && matches?.length === 0 && (
        <Feedback kind="empty" message={query ? t('noMatches') : t('empty')} />
      )}
      {matches && matches.length > 0 && (
        <Box
          component="ul"
          sx={{ m: 0, p: 0, listStyle: 'none', borderBottom: 1, borderColor: 'divider' }}
        >
          {matches.map(({ team, division }) => (
            <Box
              component="li"
              key={`${division.id}-${team.id}`}
              sx={{ borderTop: 1, borderColor: 'divider' }}
            >
              <Box
                component={Link}
                href={teamHref(team.slug, { slug })}
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  py: 1.5,
                  gap: { xs: 1, sm: 2 },
                  color: 'text.primary',
                  textDecoration: 'none',
                  overflowWrap: 'anywhere',
                  '&:hover': { bgcolor: 'action.hover' }
                }}
              >
                <Avatar
                  src={team.logoUrl ?? '/assets/default-avatar.svg'}
                  alt=""
                  sx={{ width: 36, height: 36 }}
                />
                <Box
                  sx={{
                    display: 'grid',
                    gridTemplateColumns: {
                      xs: '1fr',
                      md:
                        divisions.length > 1
                          ? 'minmax(0,3fr) minmax(0,2fr) minmax(0,1fr)'
                          : 'minmax(0,3fr) minmax(0,2fr)'
                    },
                    alignItems: 'center',
                    flex: 1,
                    minWidth: 0,
                    columnGap: 2,
                    rowGap: 0.5
                  }}
                >
                  <Stack
                    direction="row"
                    sx={{ alignItems: 'center', gap: 1, flexWrap: 'wrap', fontWeight: 700 }}
                  >
                    <TeamNumber number={team.number} />
                    <bdi>{team.name}</bdi>
                    <Flag region={team.region} size={18} />
                  </Stack>
                  <Typography variant="body2" color="text.secondary">
                    <bdi>{team.affiliation}</bdi>
                    {team.affiliation && team.city && ' · '}
                    <bdi>{team.city}</bdi>
                  </Typography>
                  {divisions.length > 1 && (
                    <Typography variant="body2" sx={{ fontWeight: 600 }}>
                      <bdi>{division.name}</bdi>
                    </Typography>
                  )}
                </Box>
                <DirectionalIcon ltr={ChevronRight} rtl={ChevronLeft} color="primary" />
              </Box>
            </Box>
          ))}
        </Box>
      )}
    </Stack>
  );
}
