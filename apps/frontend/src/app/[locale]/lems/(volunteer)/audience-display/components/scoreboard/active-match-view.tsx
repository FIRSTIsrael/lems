'use client';

import { useMemo } from 'react';
import dayjs from 'dayjs';
import { useTranslations } from 'next-intl';
import { Box } from '@mui/material';
import { DISPLAY_COLORS, DISPLAY_FONT, FitText, Ltr, Panel } from '@lems/presentations';
import { useCountdown } from '../../../../../../../lib/time/hooks/use-countdown';
import type { Match } from './graphql';
import { PreviousResults } from './previous-results';
import { ResultsQr } from './results-qr';
import { useScoreboard } from './scoreboard-context';

const MatchTimer: React.FC<{ match: Match }> = ({ match }) => {
  const { matchLength } = useScoreboard();
  const matchEnd = useMemo(
    () =>
      dayjs(match.startTime ?? undefined)
        .add(matchLength, 'seconds')
        .toDate(),
    [match.startTime, matchLength]
  );
  const [days, hours, minutes, seconds] = useCountdown(matchEnd);
  const isOver = days < 0;

  return (
    <Box
      dir="ltr"
      sx={{
        position: 'absolute',
        insetInline: 0,
        top: 119,
        height: 290,
        display: 'grid',
        placeItems: 'center',
        color: '#fff',
        fontFamily: DISPLAY_FONT,
        fontSize: 300,
        fontWeight: 700,
        fontVariantNumeric: 'tabular-nums',
        letterSpacing: '-0.03em',
        lineHeight: 1
      }}
    >
      {isOver ? '0:00' : `${minutes + hours * 60}:${String(seconds).padStart(2, '0')}`}
    </Box>
  );
};

const MatchTeams: React.FC<{ match: Match }> = ({ match }) => {
  const teams = match.participants.flatMap(({ team }) => (team ? [team] : []));
  const columns = teams.length <= 4 ? teams.length : Math.max(4, Math.ceil(teams.length / 2));

  return (
    <Box
      sx={{
        position: 'absolute',
        insetInlineStart: 598,
        top: 586,
        width: 1230,
        display: 'grid',
        gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))`,
        gridAutoRows: 136,
        gap: '17px 15px'
      }}
    >
      {teams.map(team => (
        <Box
          key={team.id}
          sx={{
            px: '14px',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
            borderRadius: '10px',
            bgcolor: DISPLAY_COLORS.light,
            color: DISPLAY_COLORS.text,
            lineHeight: 1.2
          }}
        >
          <FitText max={52} min={36} sx={{ height: 58, lineHeight: 1.1 }}>
            <Ltr>#{team.number}</Ltr>
          </FitText>
          <FitText max={23} min={15} sx={{ height: 29 }}>
            {team.name}
            {team.city && ','}
          </FitText>
          <FitText max={23} min={15} sx={{ height: 29 }}>
            {team.city}
          </FitText>
        </Box>
      ))}
    </Box>
  );
};

export const ActiveMatchView: React.FC<{ match: Match }> = ({ match }) => {
  const t = useTranslations('pages.audience-display.scoreboard');

  return (
    <>
      <PreviousResults />
      <Panel name="timer" width={738} height={410} sx={{ insetInlineStart: 598, top: 134 }}>
        <FitText
          max={50}
          min={32}
          sx={{
            position: 'absolute',
            insetInlineStart: 67,
            top: 26,
            width: 590,
            height: 70,
            color: DISPLAY_COLORS.text,
            lineHeight: 1.25
          }}
        >
          {match.stage === 'TEST'
            ? t('test-match')
            : t.rich('current-match', { number: () => <Ltr>#{match.number}</Ltr> })}
        </FitText>
        <MatchTimer match={match} />
      </Panel>
      <ResultsQr />
      <MatchTeams match={match} />
    </>
  );
};
