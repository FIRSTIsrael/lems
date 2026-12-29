'use client';

import { useTranslations } from 'next-intl';
import { Stack, Typography } from '@mui/material';
import { RecentTeamLink } from '../../components/homepage/recent-team-link';
import { HomeLink } from '../../components/home-link';
import { eventPath, type TodayEvent } from '../../../../lib/links';
import type { TeamDirectoryProps } from './team-directory';

export function DirectoryShortcuts({
  event,
  teams,
  recent,
  onForget
}: Pick<TeamDirectoryProps, 'teams' | 'recent' | 'onForget'> & {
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
          <HomeLink href={eventPath(event.slug)}>
            <bdi>{event.name}</bdi>
          </HomeLink>
        </Typography>
      )}
      {resume && recent && <RecentTeamLink team={recent} event={resume} onForget={onForget} />}
    </Stack>
  );
}
