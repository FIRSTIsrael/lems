'use client';

import { useTranslations } from 'next-intl';
import { Typography, Paper, Stack, Divider } from '@mui/material';
import type { Award, Team } from '@lems/types/api/portal';
import { useRealtimeData } from '../../../../../hooks/use-realtime-data';
import { useDivision } from '../../division-data-context';
import { AwardRow } from './award-row';

function groupAwards(awards: Award[]) {
  const groups = new Map<string, Award[]>();
  for (const award of awards) {
    const group = groups.get(award.name);
    if (group) group.push(award);
    else groups.set(award.name, [award]);
  }
  for (const group of groups.values()) group.sort((a, b) => a.place - b.place);

  // Keep the published order, with advancement immediately before champions.
  const names = [...groups.keys()];
  if (groups.has('advancement') && groups.has('champions')) {
    names.splice(names.indexOf('advancement'), 1);
    names.splice(names.indexOf('champions'), 0, 'advancement');
  }
  return names.map(name => ({ name, awards: groups.get(name)! }));
}

export function AwardsTab() {
  const t = useTranslations('pages.event');
  const division = useDivision();
  const path = `/portal/divisions/${division.id}`;
  const { data: awards } = useRealtimeData<Award[] | null>(path + '/awards', { suspense: true });
  const { data: teams } = useRealtimeData<Team[]>(awards?.length ? path + '/teams' : null, {
    suspense: true
  });

  return (
    <Paper sx={{ p: 3 }}>
      <Typography variant="h2" gutterBottom>
        {t('quick-links.awards')}
      </Typography>
      {awards?.length ? (
        <Stack spacing={3} divider={<Divider />}>
          {groupAwards(awards).map(group => (
            <AwardRow
              key={group.name}
              awardName={group.name}
              awardList={group.awards}
              teams={teams ?? []}
            />
          ))}
        </Stack>
      ) : (
        <Typography variant="h6" align="center" color="text.secondary" sx={{ py: 8 }}>
          {t('awards.no-data')}
        </Typography>
      )}
    </Paper>
  );
}
