'use client';

import { Box, Button } from '@mui/material';
import PrintOutlined from '@mui/icons-material/PrintOutlined';
import { useTranslations } from 'next-intl';
import { DEFAULT_SCORESHEET_SEASON } from '@lems/shared/scoresheet';
import { EditionToggle } from '../../components/edition-toggle';
import { useToolScoresheet, useToolSeason } from '../hooks/use-tool-scoresheet';
import { useMissionContext } from './mission-context';
import { printLayouts } from './print/print-layouts';
import { SeasonSelect } from './season-select';

export const ScorerOptions: React.FC = () => {
  const season = useToolSeason();
  const scoresheet = useToolScoresheet();
  const { missions } = useMissionContext();
  const t = useTranslations('practiceTools');

  return (
    <Box
      sx={{
        display: { xs: 'grid', sm: 'flex' },
        gridTemplateColumns: 'minmax(0, 1fr) auto',
        alignItems: 'center',
        flexWrap: 'wrap',
        gap: { xs: 1, sm: 2 }
      }}
    >
      <SeasonSelect />
      {season === DEFAULT_SCORESHEET_SEASON && (
        <Box sx={{ gridColumn: '1 / -1', gridRow: 2 }}>
          <EditionToggle />
        </Box>
      )}
      {printLayouts[scoresheet.season] && (
        <Button
          variant="outlined"
          startIcon={<PrintOutlined />}
          disabled={!missions.length}
          onClick={() => window.print()}
        >
          {t('print')}
        </Button>
      )}
    </Box>
  );
};
