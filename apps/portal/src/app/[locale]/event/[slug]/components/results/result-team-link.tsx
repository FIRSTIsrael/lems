'use client';

import { Box } from '@mui/material';
import { Link } from '../../../../../../i18n/navigation';
import { teamHref } from '../../../../../../lib/links';
import { TeamIdentity } from '../../../../components/team-identity';
import { controlHeight } from '../../../../../../lib/tokens';
import type { ResultRequest, ResultTeam } from './result-request';

export function TeamLink({
  team,
  eventSlug
}: Pick<ResultRequest, 'eventSlug'> & { team: ResultTeam }) {
  return (
    <Box
      component={Link}
      href={teamHref(team.slug, { slug: eventSlug })}
      sx={{
        display: 'inline-flex',
        alignItems: 'center',
        minHeight: controlHeight,
        minWidth: 0,
        maxWidth: '100%',
        verticalAlign: 'middle',
        color: 'text.primary',
        textDecoration: 'none',
        '&:hover': { textDecoration: 'underline' }
      }}
    >
      <TeamIdentity team={team} size="small" />
    </Box>
  );
}
