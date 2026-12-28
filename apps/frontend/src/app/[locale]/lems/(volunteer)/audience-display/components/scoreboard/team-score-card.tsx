'use client';

import { useTranslations } from 'next-intl';
import { Box } from '@mui/material';
import {
  DISPLAY_ASSETS,
  DISPLAY_COLORS,
  DISPLAY_FONT,
  FitText,
  getTeamLine,
  Ltr,
  Panel
} from '@lems/presentations';
import type { MatchStage } from './graphql';
import type { TeamScoreData } from './hooks/use-team-scores';
import { getBestRound } from './scoreboard-rules';

interface CardLayout {
  panel: 'card-wide' | 'card-narrow';
  width: number;
  height: number;
  columns: number;
  /** Start edge of the first card, and the distance from one card to the next */
  start: number;
  pitch: number;
  /** Top edge of each row */
  rows: [number, number];
  lowerRowShift: number;
  /** Cards in the lower row have their straight edge at the bottom, so their content sits lower */
  lowerContentOffset: number;
  teamWidth: number;
  scores: { insetInline: number; top: number; gap: string };
}

const LAYOUTS: Record<'wide' | 'narrow', CardLayout> = {
  wide: {
    panel: 'card-wide',
    width: 598,
    height: 316,
    columns: 3,
    start: 31,
    pitch: 626,
    rows: [145, 472],
    lowerRowShift: 8,
    lowerContentOffset: 16,
    teamWidth: 336,
    scores: { insetInline: 24, top: 160, gap: '8px' }
  },
  narrow: {
    panel: 'card-narrow',
    width: 420,
    height: 327,
    columns: 4,
    start: 65,
    pitch: 455,
    rows: [143, 477],
    lowerRowShift: 0,
    lowerContentOffset: 14,
    teamWidth: 348,
    scores: { insetInline: 20, top: 163, gap: '20px' }
  }
};

interface TeamScoreCardProps {
  team: TeamScoreData;
  stage: MatchStage;
  /** Position on the page, which decides where the card goes and how it is slanted */
  index: number;
  layout: keyof typeof LAYOUTS;
}

const RoundScore: React.FC<{
  label: React.ReactNode;
  score: number | undefined;
  isBest: boolean;
}> = ({ label, score, isBest }) => {
  const t = useTranslations('pages.audience-display.scoreboard');
  return (
    <Box
      sx={{
        flex: isBest ? '1.5 1 0' : '1 1 0',
        minWidth: 0,
        maxWidth: isBest ? 170 : 115,
        textAlign: 'center',
        whiteSpace: 'nowrap',
        fontSize: 20,
        lineHeight: 1.25
      }}
    >
      <div>{label}</div>
      <Box sx={{ fontSize: isBest ? 65 : 45, lineHeight: 0.92 }}>{score ?? '–'}</Box>
      <div>{t('points')}</div>
    </Box>
  );
};

export const TeamScoreCard: React.FC<TeamScoreCardProps> = ({ team, stage, index, layout }) => {
  const t = useTranslations('pages.audience-display.scoreboard');
  const isWide = layout === 'wide';
  const card = LAYOUTS[layout];
  const column = index % card.columns;
  const isLowerRow = index >= card.columns;
  const offset = isLowerRow ? card.lowerContentOffset : 0;

  const bestRound = getBestRound(team.scores, stage);
  const hasPlayed = team.scores.some(score => score !== undefined);

  const rank = stage === 'RANKING' && (
    <Box sx={{ flexShrink: 0, textAlign: isWide ? 'end' : 'center', whiteSpace: 'nowrap' }}>
      <Box sx={{ fontSize: 36, lineHeight: 1.2 }}>{t('rank-label')}</Box>
      <Box sx={{ fontSize: 56, lineHeight: 1 }}>
        <Ltr>#{hasPlayed ? String(team.rank).padStart(2, '0') : '–'}</Ltr>
      </Box>
    </Box>
  );

  const scores = team.scores.map((score, round) => (
    <RoundScore
      key={round}
      label={
        stage === 'PRACTICE' && team.scores.length === 1
          ? t('practice')
          : t.rich(stage === 'PRACTICE' ? 'practice-round' : 'match-round', {
              number: () => <Ltr>#{round + 1}</Ltr>
            })
      }
      score={score}
      isBest={round === bestRound}
    />
  ));

  return (
    <Panel
      name={card.panel}
      width={card.width}
      height={card.height}
      flipX={(column % 2 === 0) !== isLowerRow}
      flipY={isLowerRow}
      sx={{
        insetInlineStart: card.start + column * card.pitch + (isLowerRow ? card.lowerRowShift : 0),
        top: card.rows[isLowerRow ? 1 : 0],
        color: DISPLAY_COLORS.text,
        fontFamily: DISPLAY_FONT,
        fontWeight: 700,
        letterSpacing: '-0.02em'
      }}
    >
      <Box
        sx={{
          position: 'absolute',
          insetInlineStart: 36,
          top: 32 + offset,
          width: card.teamWidth,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center'
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: '18px', height: 72 }}>
          <img
            src={team.logoUrl ?? `${DISPLAY_ASSETS}/default-team-logo.webp`}
            alt=""
            style={{ width: 69, height: 72, borderRadius: 8, objectFit: 'cover' }}
          />
          <Box sx={{ fontSize: 66, lineHeight: 1 }}>
            <Ltr>#{team.number}</Ltr>
          </Box>
        </Box>
        <FitText
          max={23}
          min={16}
          lines={2}
          sx={{ width: '100%', height: 44, textAlign: 'center', lineHeight: 1.15 }}
        >
          {getTeamLine(team)}
        </FitText>
      </Box>
      {isWide && (
        <Box sx={{ position: 'absolute', insetInlineEnd: 70, top: 33 + offset }}>{rank}</Box>
      )}
      <Box
        sx={{
          position: 'absolute',
          insetInline: card.scores.insetInline,
          top: card.scores.top + offset,
          height: 110,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: card.scores.gap
        }}
      >
        {!isWide && rank}
        {scores}
      </Box>
    </Panel>
  );
};
