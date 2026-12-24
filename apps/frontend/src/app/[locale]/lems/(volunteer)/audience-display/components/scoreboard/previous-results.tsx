'use client';

import { useMemo } from 'react';
import { useTranslations } from 'next-intl';
import { Box } from '@mui/material';
import {
  DISPLAY_ASSETS,
  DISPLAY_COLORS,
  DISPLAY_FONT,
  FitText,
  Ltr,
  p3
} from '@lems/presentations';
import { useTeamScores } from './hooks/use-team-scores';
import { getDisplayedScore, getResultBadge, ResultBadge } from './scoreboard-rules';
import { useScoreboard } from './scoreboard-context';

const BADGE_STYLES: Record<ResultBadge, { width: number; height: number; color: string }> = {
  max: { width: 53, height: 40, color: p3('#a95500') },
  'not-final': { width: 38, height: 40, color: p3('#352100') },
  'under-review': { width: 39, height: 40, color: p3('#0055bf') },
  rank: { width: 45, height: 30, color: DISPLAY_COLORS.text }
};

interface ResultRowProps {
  team: { number: number; name: string };
  score: number | null;
  badge: ResultBadge | null;
  rank?: number;
}

const ResultRow: React.FC<ResultRowProps> = ({ team, score, badge, rank }) => {
  const t = useTranslations('pages.audience-display.scoreboard');
  const isPending = badge === 'not-final' || badge === 'under-review';
  const style = badge && BADGE_STYLES[badge];

  return (
    <Box
      sx={{
        width: '100%',
        flex: '0 1 63px',
        minHeight: 0,
        px: '14px',
        display: 'flex',
        alignItems: 'center',
        gap: '10px',
        borderRadius: '10px',
        bgcolor: '#fff',
        color: DISPLAY_COLORS.text,
        fontFamily: DISPLAY_FONT,
        fontWeight: 700,
        letterSpacing: '-0.02em',
        lineHeight: 1.15,
        overflow: 'hidden'
      }}
    >
      <FitText max={27} min={17} lines={2} sx={{ flex: 1, minWidth: 0, height: 54 }}>
        <Ltr>#{team.number}</Ltr>, {team.name}
      </FitText>
      <Box
        sx={{
          width: 68,
          flexShrink: 0,
          color: isPending ? p3('#a95500') : undefined,
          fontSize: 21,
          textAlign: 'center'
        }}
      >
        <div>{score ?? t('to-be-determined')}</div>
        <div>{t('points')}</div>
      </Box>
      <Box
        sx={{
          width: 116,
          flexShrink: 0,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: '5px'
        }}
      >
        {style && (
          <>
            <img
              src={`${DISPLAY_ASSETS}/badges/${badge}.webp`}
              alt=""
              style={{ width: style.width, height: style.height, flexShrink: 0 }}
            />
            <Box
              sx={{
                width: 'min-content',
                color: style.color,
                fontSize: 15,
                textAlign: 'center'
              }}
            >
              {badge === 'rank' ? (
                <>
                  <div>{t('rank')}</div>
                  <Ltr>#{rank ?? '-'}</Ltr>
                </>
              ) : (
                t(`badges.${badge}`)
              )}
            </Box>
          </>
        )}
      </Box>
    </Box>
  );
};

export const PreviousResults = () => {
  const t = useTranslations('pages.audience-display.scoreboard');
  const { previousMatch: match, scoresheets, rankingRoundCount } = useScoreboard();
  const teamScores = useTeamScores(rankingRoundCount);

  const results = useMemo(() => {
    if (!match) return [];
    return match.participants.flatMap(({ team }) => {
      if (!team) return [];
      const teamSheets = scoresheets.filter(
        sheet => sheet.team.id === team.id && sheet.stage === match.stage
      );
      const scoresheet = teamSheets.find(sheet => sheet.round === match.round);
      const earlierScores = teamSheets
        .filter(sheet => sheet.round < match.round && sheet.status === 'submitted' && sheet.data)
        .map(sheet => sheet.data!.score);
      return [
        {
          team,
          score: getDisplayedScore(scoresheet),
          badge: getResultBadge(scoresheet, earlierScores, match.stage)
        }
      ];
    });
  }, [match, scoresheets]);

  return (
    <Box
      sx={{
        position: 'absolute',
        insetInlineStart: 57,
        top: 165,
        width: 501,
        height: 714,
        p: '18px 20px 24px',
        display: 'flex',
        flexDirection: 'column',
        gap: results.length > 8 ? '8px' : '17px',
        borderRadius: '10px',
        bgcolor: DISPLAY_COLORS.dark
      }}
    >
      <FitText
        max={31}
        min={20}
        sx={{
          height: 40,
          flexShrink: 0,
          mb: '-10px',
          color: '#fff',
          textAlign: 'center',
          lineHeight: 1.25
        }}
      >
        {match
          ? t.rich('results-title', { number: () => <Ltr>#{match.number}</Ltr> })
          : t('no-match')}
      </FitText>
      {results.map(({ team, score, badge }) => (
        <ResultRow
          key={team.id}
          team={team}
          score={score}
          badge={badge}
          rank={teamScores.find(entry => entry.teamId === team.id)?.rank}
        />
      ))}
    </Box>
  );
};
