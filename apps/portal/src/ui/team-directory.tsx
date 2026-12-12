'use client';

import { useCallback, useEffect, useRef, type ElementType } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { Box, IconButton, Pagination, Stack, Typography } from '@mui/material';
import Close from '@mui/icons-material/Close';
import type { Team } from '@lems/types/api/portal';
import { Feedback } from './feedback';
import { FilterInput } from './filter-controls';
import { HomeLink } from './home-link';
import { DirectoryFrame } from './directory-frame';
import type { RecentTeam } from './portal-home';
import { minimumQueryLength, teamHref, type TodayEvent } from './portal-search-targets';
import { TeamCard } from './team-card';
import type { TeamSearch } from './team-search';

export interface TeamDirectoryProps {
  teams?: Team[];
  totalCount?: number;
  page: number;
  numberOfPages: number;
  query: string;
  search: TeamSearch;
  error?: boolean;
  regionsError?: boolean;
  recent?: RecentTeam;
  onForget?: () => void;
  onQueryChange: (value: string) => void;
  onPageChange: (page: number) => void;
  onRetry: () => void;
  linkComponent?: ElementType;
}

function DirectoryContext({
  event,
  teams,
  recent,
  onForget,
  linkComponent: Link = 'a'
}: Pick<TeamDirectoryProps, 'teams' | 'recent' | 'onForget' | 'linkComponent'> & {
  event?: TodayEvent;
}) {
  const t = useTranslations('pages.index.home');
  const resume =
    recent &&
    teams
      ?.find(team => team.slug === recent.teamSlug)
      ?.todayEvents?.find(today => today.slug === recent.eventSlug);
  if (!event && !resume) return null;
  return (
    <Stack
      direction="row"
      sx={{ alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', columnGap: 2 }}
    >
      {event && (
        <Typography
          sx={{
            display: 'flex',
            alignItems: 'center',
            gap: 0.75,
            overflowWrap: 'anywhere',
            fontWeight: 500
          }}
        >
          {t('today')} ·{' '}
          <HomeLink linkComponent={Link} href={'/event/' + encodeURIComponent(event.slug)}>
            <bdi>{event.name}</bdi>
          </HomeLink>
        </Typography>
      )}
      {resume && recent && (
        <Stack direction="row" sx={{ alignItems: 'center' }}>
          <HomeLink linkComponent={Link} href={teamHref(recent.teamSlug, resume)}>
            <span>
              {t.rich('back', {
                number: chunks => <bdi dir="ltr">#{chunks}</bdi>,
                numberValue: String(recent.number)
              })}
            </span>
          </HomeLink>
          {onForget && (
            <IconButton aria-label={t('forget')} onClick={onForget} sx={{ width: 44, height: 44 }}>
              <Close fontSize="small" />
            </IconButton>
          )}
        </Stack>
      )}
    </Stack>
  );
}

function sharedEventFor(teams?: Team[]) {
  const event = teams?.[0]?.todayEvents?.[0];
  return event &&
    teams?.every(team => team.todayEvents?.length === 1 && team.todayEvents[0].slug === event.slug)
    ? event
    : undefined;
}

export function TeamDirectory({
  teams,
  totalCount,
  page,
  numberOfPages,
  query,
  search,
  error,
  regionsError,
  recent,
  onForget,
  onQueryChange,
  onPageChange,
  onRetry,
  linkComponent: Link = 'a'
}: TeamDirectoryProps) {
  const t = useTranslations('pages.teams');
  const title = useTranslations('layouts.main.app-bar')('teams');
  const clear = useTranslations('pages.index.search')('clear');
  const locale = useLocale();
  const countries = new Intl.DisplayNames(locale, { type: 'region' });
  const term = search.term.length >= minimumQueryLength ? search.term : '';
  const filtered = !!term || !!search.region;
  const sharedEvent = sharedEventFor(teams);
  const teamNumbers = new Set<number>();
  const duplicates = new Set<number>();
  for (const team of teams ?? []) {
    if (teamNumbers.has(team.number)) duplicates.add(team.number);
    teamNumbers.add(team.number);
  }
  const listRef = useRef<HTMLUListElement>(null);
  const pendingRef = useRef(false);

  // Enter can precede the response. Only follow a unique exact match for this submission.
  const exact =
    !!term &&
    totalCount === 1 &&
    teams?.length === 1 &&
    (String(teams[0].number) === term || teams[0].name.toLowerCase() === term.toLowerCase());
  const openMatch = useCallback(() => {
    if (!exact || error || !listRef.current) return;
    const choices = listRef.current.querySelector('details');
    if (choices) {
      choices.open = true;
      choices.querySelector('a')?.focus();
    } else {
      listRef.current.querySelector<HTMLAnchorElement>('a[data-primary]')?.click();
    }
  }, [exact, error]);
  useEffect(() => {
    if (!pendingRef.current || (!teams && !error)) return;
    pendingRef.current = false;
    openMatch();
  }, [teams, error, openMatch]);

  return (
    <DirectoryFrame
      title={title}
      linkComponent={Link}
      controls={
        <>
          <Typography
            component="span"
            role="status"
            sx={{
              color: 'text.secondary',
              marginInlineStart: { xs: 'auto', md: 0 },
              fontSize: { xs: '0.9375rem', sm: '1rem' }
            }}
          >
            {totalCount !== undefined && t('count', { count: totalCount })}
          </Typography>
          <Box
            component="form"
            role="search"
            sx={{
              marginInlineStart: 'auto',
              width: { xs: '100%', md: 384 },
              '@media (max-width: 359px)': { '& input::placeholder': { fontSize: '0.875rem' } }
            }}
            onBlur={() => {
              pendingRef.current = false;
            }}
            onSubmit={event => {
              event.preventDefault();
              if (!term || error) return;
              if (teams) openMatch();
              else pendingRef.current = true;
            }}
          >
            <FilterInput
              value={query}
              placeholder={t('search.placeholder')}
              onChange={value => {
                pendingRef.current = false;
                onQueryChange(value);
              }}
            />
          </Box>
        </>
      }
    >
      {teams && search.term && !term && (
        <Typography role="status" variant="body2" color="text.secondary">
          {t('search.hint')}
        </Typography>
      )}
      {(error || regionsError) && (
        <Feedback
          kind="error"
          message={error ? t(teams?.length ? 'stale' : 'error') : t('regionsError')}
          action={{ label: t('retry'), onClick: onRetry }}
        />
      )}
      {!teams && !error && <Feedback kind="loading" message={t('loading')} />}
      {!error && teams?.length === 0 && (
        <Feedback
          kind="empty"
          title={t(filtered ? 'no-results.title' : 'no-teams.title')}
          message={t(filtered ? 'no-results.message' : 'no-teams.message')}
          action={filtered ? { label: clear, onClick: () => onQueryChange('') } : undefined}
        />
      )}
      {!!teams?.length && (
        <>
          <DirectoryContext
            event={sharedEvent}
            teams={teams}
            recent={filtered ? undefined : recent}
            onForget={onForget}
            linkComponent={Link}
          />
          <Box
            component="ul"
            ref={listRef}
            sx={{
              m: 0,
              mt: 1,
              p: 0,
              listStyle: 'none',
              display: 'grid',
              alignItems: 'start',
              gridTemplateColumns: { xs: 'minmax(0,1fr)', md: 'repeat(2,minmax(0,1fr))' },
              rowGap: { xs: 1, sm: 1.5, md: 2 },
              columnGap: { md: 3 }
            }}
          >
            {teams.map(team => (
              <TeamCard
                key={team.slug}
                team={team}
                term={term}
                sharedEvent={!!sharedEvent}
                country={
                  (search.region || duplicates.has(team.number)) && /^[a-z]{2}$/i.test(team.region)
                    ? countries.of(team.region)
                    : undefined
                }
                countryMatch={!!search.region}
                linkComponent={Link}
              />
            ))}
          </Box>
          {numberOfPages > 1 && (
            <Pagination
              page={page}
              count={numberOfPages}
              color="primary"
              onChange={(_, value) => onPageChange(value)}
              sx={{ mt: 3, '& ul': { justifyContent: 'center' } }}
            />
          )}
        </>
      )}
    </DirectoryFrame>
  );
}
