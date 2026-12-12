'use client';

import { useState } from 'react';
import { useNow, useTranslations } from 'next-intl';
import { useParams } from 'next/navigation';
import type { Award, TeamAtEventData, TeamRobotPerformance } from '@lems/types/api/portal';
import { Link, usePathname } from '../../../../../../i18n/navigation';
import { useEventVisit } from '../../components/event-visit';
import { PageContainer } from '../../../../../../ui/page-container';
import { TeamDay } from '../../../../../../ui/team-day';
import type { TeamActivities } from '../../../../../../ui/team-day-plan';
import { Feedback } from '../../../../../../ui/feedback';
import { useRememberTeam } from '../../../../hooks/use-recent-team';
import { useRealtimeData } from '../../../../hooks/use-realtime-data';

function useTeamResource<T>(path: string) {
  const [updatedAt, setUpdatedAt] = useState<number>();
  const query = useRealtimeData<T>(path, {
    onSuccess: () => setUpdatedAt(Date.now()),
    dedupingInterval: 3000
  });
  return { ...query, updatedAt };
}

function Day({ path }: { path: string }) {
  const t = useTranslations();
  const pathname = usePathname();
  const { visit } = useEventVisit();
  const now = useNow({ updateInterval: 30000 });
  const details = useTeamResource<TeamAtEventData>(path);
  useRememberTeam(details.data);
  const activities = useTeamResource<TeamActivities>(path + '/activities');
  const performance = useTeamResource<TeamRobotPerformance>(path + '/robot-performance');
  const awards = useTeamResource<Award[]>(path + '/awards');
  const resources = [details, activities, performance, awards];
  const refresh = () => {
    void Promise.allSettled(resources.map(resource => resource.mutate()));
  };
  if (details.error?.status === 404) throw details.error;
  if (!details.data)
    return (
      <PageContainer>
        {details.error ? (
          <Feedback
            kind="error"
            message={t('teamDay.error')}
            action={{ label: t('pages.season.retry'), onClick: refresh }}
          />
        ) : (
          <Feedback kind="loading" message={t('pages.teams.loading')} />
        )}
      </PageContainer>
    );

  return (
    <TeamDay
      returnHref={visit?.to === pathname ? visit.from : undefined}
      details={details.data}
      activities={activities.data}
      performance={performance.data}
      awards={awards.data}
      now={now.getTime()}
      refresh={refresh}
      refreshing={resources.some(r => r.isValidating)}
      errors={{
        details: !!details.error,
        activities: !!activities.error,
        performance: !!performance.error,
        awards: !!awards.error
      }}
      updatedAt={
        resources.every(r => r.updatedAt)
          ? Math.min(...resources.map(r => r.updatedAt!))
          : undefined
      }
      linkComponent={Link}
    />
  );
}

export default function TeamAtEventPage() {
  const { slug, teamSlug } = useParams<{ slug: string; teamSlug: string }>();
  const path = `/portal/events/${encodeURIComponent(slug)}/teams/${encodeURIComponent(teamSlug)}`;
  return <Day key={path} path={path} />;
}
