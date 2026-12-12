'use client';

import useSWR from 'swr';
import { useParams, useSearchParams } from 'next/navigation';
import { useNow, useTranslations } from 'next-intl';
import type { Season, TeamSummary } from '@lems/types/api/portal';
import { Feedback } from '../../../../ui/feedback';
import { PageContainer } from '../../../../ui/page-container';
import { TeamHeader } from './components/team-header';
import { TeamResults } from './components/team-results';

export default function TeamPage() {
  const { teamSlug } = useParams<{ teamSlug: string }>();
  const requestedSeason = useSearchParams().get('season');
  const now = useNow();
  const t = useTranslations('pages');
  const base = `/portal/teams/${encodeURIComponent(teamSlug)}`;
  const { data: team, error } = useSWR<TeamSummary>(`${base}/summary`);
  const { data: seasons, error: seasonError, mutate } = useSWR<Season[]>(`${base}/seasons`);

  if (error) throw error;

  // The team's public seasons come back newest first. Prefer the current season over advance registrations.
  const season =
    seasons?.find(s => s.slug === requestedSeason) ??
    seasons?.find(s => new Date(s.startDate) <= now && now <= new Date(s.endDate)) ??
    seasons?.[0];

  return (
    <PageContainer maxWidth="md">
      {team && <TeamHeader team={team} seasons={seasons ?? []} season={season} />}
      {seasonError ? (
        <Feedback
          kind="error"
          message={t('season.error')}
          action={{ label: t('season.retry'), onClick: () => mutate() }}
        />
      ) : !team || !seasons ? (
        <Feedback kind="loading" message={t('teams.loading')} />
      ) : (
        <TeamResults teamSlug={team.slug} season={season?.slug} />
      )}
    </PageContainer>
  );
}
