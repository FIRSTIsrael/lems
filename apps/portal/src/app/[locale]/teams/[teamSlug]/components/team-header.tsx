'use client';

import { useRouter, useSearchParams } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { Stack, Typography } from '@mui/material';
import type { Season, TeamSummary } from '@lems/types/api/portal';
import { Flag } from '@lems/shared/components/flag';
import { PageHeading } from '../../../../../ui/page-heading';
import { TeamIdentity } from '../../../../../ui/team-identity';
import { SeasonField } from '../../../../../ui/season-field';

interface TeamHeaderProps {
  team: TeamSummary;
  seasons: Season[];
  season?: Season;
}

export function TeamHeader({ team, seasons, season }: TeamHeaderProps) {
  const t = useTranslations('pages.events');
  const router = useRouter();
  const search = useSearchParams();

  function changeSeason(value: string) {
    const params = new URLSearchParams(search);
    params.set('season', value);
    router.push(`?${params}`, { scroll: false });
  }

  return (
    <PageHeading
      title={
        <TeamIdentity size="large" team={team} flag={<Flag region={team.region} size={24} />} />
      }
      actions={
        season &&
        seasons.length > 1 && (
          <SeasonField
            label={t('select-season')}
            value={season.slug}
            seasons={seasons}
            onChange={changeSeason}
          />
        )
      }
    >
      <Stack
        direction="row"
        sx={{
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: 1,
          color: 'text.secondary',
          overflowWrap: 'anywhere'
        }}
      >
        <Typography>
          <bdi>{team.affiliation}</bdi>
          {team.affiliation && team.city && ' · '}
          <bdi>{team.city}</bdi>
        </Typography>
        {season && seasons.length === 1 && (
          <Typography>
            <bdi>{season.name}</bdi>
          </Typography>
        )}
      </Stack>
    </PageHeading>
  );
}
