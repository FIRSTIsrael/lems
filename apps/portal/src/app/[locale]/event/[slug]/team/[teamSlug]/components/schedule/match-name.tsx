import { useTranslations } from 'next-intl';
import { Box } from '@mui/material';
import { useMatchTranslations } from '@lems/localization';
import type { TeamRobotGameMatch } from '@lems/types/api/portal';

export function MatchName({ match }: { match: TeamRobotGameMatch }) {
  const t = useTranslations('teamDay');
  const { getTablePartnerLabel } = useMatchTranslations();
  return (
    <>
      {t(match.stage === 'PRACTICE' ? 'practice' : 'match', { number: match.number })}
      {match.tablePartner && (
        <>
          {' '}
          ·{' '}
          <strong>
            <bdi>{getTablePartnerLabel(match.tablePartner)}</bdi>
            <Box component="bdi" sx={{ displayPrint: 'none', overflowWrap: 'anywhere' }}>
              {' '}
              {match.tablePartner.name}
            </Box>
          </strong>
        </>
      )}
    </>
  );
}
