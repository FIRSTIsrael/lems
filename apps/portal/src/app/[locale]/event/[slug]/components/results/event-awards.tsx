'use client';

import { useTranslations } from 'next-intl';
import { Box, Stack, Typography } from '@mui/material';
import { useAwardTranslations } from '@lems/localization';
import { getEdition } from '@lems/shared/edition';
import type { Award } from '@lems/types/api/portal';
import { AwardPlace } from '../../../../components/award-place';
import { controlHeight } from '../../../../../../lib/tokens';
import type { ResultRequest } from './result-request';
import { EmptyResults } from './empty-results';
import { TeamLink } from './result-team-link';

function groupAwards(awards: Award[]) {
  const groups = new Map<string, Award[]>();
  for (const award of awards) {
    if (!award.winner) continue;
    const group = groups.get(award.name);
    if (group) group.push(award);
    else groups.set(award.name, [award]);
  }
  const names = [...groups.keys()];
  if (groups.has('advancement') && groups.has('champions')) {
    names.splice(names.indexOf('advancement'), 1);
    names.splice(names.indexOf('champions'), 0, 'advancement');
  }
  return names.map(name => ({
    name,
    winners: groups.get(name)!.sort((a, b) => a.place - b.place)
  }));
}

export function Awards({
  awards,
  division,
  teamsById,
  selectedTeam,
  ...links
}: ResultRequest & { awards: Award[] }) {
  const { getName } = useAwardTranslations(getEdition(division));
  const t = useTranslations('eventResults');
  const groups = groupAwards(
    selectedTeam
      ? awards.filter(
          award =>
            award.type === 'TEAM' &&
            award.winner &&
            teamsById.get(award.winner)?.slug === selectedTeam
        )
      : awards
  );
  if (!groups.length && selectedTeam)
    return (
      <Typography role="status" color="text.secondary">
        {t('noTeamAwards')}
      </Typography>
    );
  if (!groups.length) return <EmptyResults kind="awards" />;

  return (
    <Box component="dl" sx={{ m: 0 }}>
      {groups.map(({ name, winners }) => (
        <Box
          key={name}
          sx={{
            display: 'grid',
            gridTemplateColumns: { xs: 'minmax(0,1fr)', sm: 'minmax(0, 35%) minmax(0, 1fr)' },
            columnGap: 2,
            py: 1,
            borderBlockStart: '1px solid',
            borderColor: 'divider',
            overflowWrap: 'anywhere'
          }}
        >
          <Typography component="dt" sx={{ fontWeight: 600, py: 1.25 }}>
            {getName(name)}
          </Typography>
          {winners.map(award => {
            const team =
              award.type === 'TEAM' && award.winner ? teamsById.get(award.winner) : undefined;
            const selected = team && team.slug === selectedTeam;
            return (
              <Stack
                key={award.id}
                component="dd"
                direction="row"
                sx={{
                  m: 0,
                  minHeight: controlHeight,
                  gridColumn: { sm: 2 },
                  gap: 1,
                  flexWrap: 'wrap',
                  alignItems: 'center',
                  bgcolor: selected ? 'action.selected' : undefined
                }}
              >
                {award.showPlaces && <AwardPlace place={award.place} />}
                {team ? (
                  <TeamLink {...links} team={team} />
                ) : (
                  <bdi>{award.type === 'PERSONAL' ? award.winner : t('unknownTeam')}</bdi>
                )}
              </Stack>
            );
          })}
        </Box>
      ))}
    </Box>
  );
}
