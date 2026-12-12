'use client';

import useSWR from 'swr';
import { useParams, useRouter, useSearchParams } from 'next/navigation';
import { useNow, useTranslations } from 'next-intl';
import { Flag } from '@lems/shared/components/flag';
import type { Season, TeamEventResult, TeamSummary } from '@lems/types/api/portal';
import { Link } from '../../../../i18n/navigation';
import { Feedback } from '../../../../ui/feedback';
import { PageContainer } from '../../../../ui/page-container';
import { TeamProfile } from '../../../../ui/team-profile';
import { selectTeamSeason } from '../../../../ui/team-season';
import { liveEventOptions } from '../../hooks/use-realtime-data';
import { useTeamDirectoryHref } from '../components/use-directory-return';

const profileOptions = { ...liveEventOptions, refreshInterval: 300_000 };

export default function TeamPage() {
  const { teamSlug } = useParams<{ teamSlug: string }>();
  const router = useRouter();
  const search = useSearchParams();
  const directoryHref = useTeamDirectoryHref(teamSlug);
  const now = useNow({ updateInterval: 60_000 });
  const t = useTranslations('pages');
  const base = '/portal/teams/' + encodeURIComponent(teamSlug);
  const summary = useSWR<TeamSummary>(base + '/summary', profileOptions);
  const seasons = useSWR<Season[]>(base + '/seasons', profileOptions);
  const choices = seasons.data ?? [];
  const requested = search.get('season');
  const selected = selectTeamSeason(choices, requested, now);
  // The team list omits seasons without participation, even for a valid shared link.
  const linkedSeason = useSWR<Season | null>(
    requested && seasons.data && !selected
      ? '/portal/seasons/' + encodeURIComponent(requested)
      : null,
    profileOptions
  );
  const season = selected ?? linkedSeason.data ?? undefined;
  const results = useSWR<TeamEventResult[]>(
    season ? base + '/events/results?season=' + encodeURIComponent(season.slug) : null,
    liveEventOptions
  );

  function selectSeason(slug: string) {
    const params = new URLSearchParams(search);
    params.set('season', slug);
    router.push('?' + params, { scroll: false });
  }

  function retry() {
    for (const resource of [summary, seasons, linkedSeason, results]) {
      if (resource.error) void resource.mutate();
    }
  }

  const team = summary.data;
  if (summary.error?.status === 404) throw summary.error;
  if (!team) {
    return (
      <PageContainer>
        {summary.error ? (
          <Feedback
            kind="error"
            message={t('teams.error')}
            action={{ label: t('teams.retry'), onClick: retry }}
          />
        ) : (
          <Feedback kind="loading" message={t('teams.loading')} />
        )}
      </PageContainer>
    );
  }

  return (
    <TeamProfile
      team={team}
      flag={team.region && <Flag region={team.region} size={20} />}
      seasons={
        season && !choices.some(item => item.slug === season.slug) ? [season, ...choices] : choices
      }
      season={season}
      events={seasons.data?.length === 0 ? [] : results.data}
      now={now}
      error={!!(summary.error || seasons.error || linkedSeason.error || results.error)}
      directoryHref={directoryHref}
      onSeasonChange={selectSeason}
      onRetry={retry}
      linkComponent={Link}
    />
  );
}
