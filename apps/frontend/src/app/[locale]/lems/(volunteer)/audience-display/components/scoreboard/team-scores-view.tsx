'use client';

import { AnimatePresence, motion } from 'motion/react';
import { Box } from '@mui/material';
import { getScoreboardRoundCount } from '@lems/shared/utils';
import { DISPLAY_COLORS } from '@lems/presentations';
import { useRotatingIndex } from '../../hooks/use-rotating-index';
import { useTeamScores } from './hooks/use-team-scores';
import { getPageSize, paginate } from './scoreboard-rules';
import { useScoreboard } from './scoreboard-context';
import { TeamScoreCard } from './team-score-card';

const PAGE_DURATION_MS = 10_000;

export const TeamScoresView = () => {
  const { scoresheets, currentStage, rankingRoundCount } = useScoreboard();

  const roundCount = getScoreboardRoundCount(
    currentStage,
    rankingRoundCount,
    scoresheets
      .filter(sheet => sheet.stage === currentStage && sheet.status === 'submitted')
      .map(sheet => sheet.round)
  );
  const teams = useTeamScores(roundCount);
  const hasScores = teams.some(team => team.scores.some(score => score !== undefined));

  const pageSize = getPageSize(currentStage, roundCount);
  const pages = hasScores ? paginate(teams, pageSize) : [];
  const page = useRotatingIndex(pages.length, PAGE_DURATION_MS);

  return (
    <>
      <AnimatePresence initial={false}>
        <motion.div
          key={page}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.3, ease: 'easeOut' }}
          style={{ position: 'absolute', inset: 0 }}
        >
          {pages[page]?.map((team, index) => (
            <TeamScoreCard
              key={team.teamId}
              team={team}
              stage={currentStage}
              index={index}
              layout={pageSize === 6 ? 'wide' : 'narrow'}
            />
          ))}
        </motion.div>
      </AnimatePresence>
      {pages.length > 1 && (
        <Box
          sx={{
            position: 'absolute',
            insetInline: 0,
            top: 841,
            height: 49,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '10px'
          }}
        >
          {pages.map((_, index) => (
            <Box
              key={index}
              sx={{
                width: index === page ? 32 : 24,
                height: index === page ? 32 : 24,
                borderRadius: '50%',
                bgcolor: index === page ? DISPLAY_COLORS.dark : DISPLAY_COLORS.pale,
                transition: 'all 0.3s ease-out'
              }}
            />
          ))}
        </Box>
      )}
    </>
  );
};
