'use client';

import { useSearchParams } from 'next/navigation';
import useSWR from 'swr';
import { useTranslations } from 'next-intl';
import { Stack } from '@mui/material';
import { Groups as GroupsIcon } from '@mui/icons-material';
import { Team } from '@lems/types/api/portal';
import { DirectoryList } from '../../../../ui/directory-rows';
import { Feedback } from '../../../../ui/feedback';
import { minimumQueryLength, normalizeQuery } from '../../../../ui/portal-search-targets';
import { TeamListItem } from './team-list-item';
import { TeamPagination } from './team-pagination';

export const TeamList: React.FC = () => {
  const t = useTranslations('pages.teams');
  const searchParams = useSearchParams();
  const pageNumber = Number(searchParams.get('page')) || 1;
  const region = searchParams.get('region') || '';
  const search = normalizeQuery(searchParams.get('search') || '');

  const buildQuery = () => {
    const params = new URLSearchParams();
    params.set('page', pageNumber.toString());
    if (region) params.set('region', region);
    if (search.length >= minimumQueryLength) params.set('search', search);
    return params.toString();
  };

  const { data, isLoading, error, mutate } = useSWR<{ teams: Team[]; numberOfPages: number }>(
    `/portal/teams?${buildQuery()}`
  );

  if (error && !data?.teams.length) {
    return (
      <Feedback
        kind="error"
        message={t('error')}
        action={{ label: t('retry'), onClick: () => mutate() }}
      />
    );
  }

  if (!data || isLoading) return <Feedback kind="loading" message={t('loading')} />;

  const teams = data.teams;
  const numberOfPages = data.numberOfPages;

  if (teams.length === 0) {
    const emptyKey = region || search.length >= minimumQueryLength ? 'no-results' : 'no-teams';
    return (
      <Feedback
        kind="empty"
        icon={<GroupsIcon />}
        title={t(`${emptyKey}.title`)}
        message={t(`${emptyKey}.message`)}
      />
    );
  }

  return (
    <Stack spacing={2}>
      {numberOfPages > 1 && <TeamPagination currentPage={pageNumber} totalPages={numberOfPages} />}
      <DirectoryList>
        {teams.map(team => (
          <TeamListItem key={team.id} team={team} />
        ))}
      </DirectoryList>
      {numberOfPages > 1 && <TeamPagination currentPage={pageNumber} totalPages={numberOfPages} />}
    </Stack>
  );
};
