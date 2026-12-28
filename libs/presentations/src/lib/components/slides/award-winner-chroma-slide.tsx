'use client';

import React from 'react';
import { useTranslations } from 'next-intl';
import { Box } from '@mui/material';
import { Appear } from '../appear';
import { DISPLAY_COLORS, FitText, Ltr, Panel } from '../display';
import { Slide } from '../slide';
import { AwardTitle } from './award-title';
import { AwardWinnerSlideAward, getTeamLine, getTeamWinners } from './types';

const AwardWinnerChromaSlide: React.FC<{ award: AwardWinnerSlideAward }> = ({ award }) => {
  const t = useTranslations('awards-presentation');

  if (!award.winner) {
    return null;
  }

  const teams = getTeamWinners(award);

  return (
    <Slide chromaKey>
      <Panel
        name="chroma-back"
        width={1538}
        height={260}
        flipX
        sx={{ insetInlineStart: 191, top: 684 }}
      />
      <Panel
        name="chroma-front"
        width={1538}
        height={214}
        flipX
        sx={{ insetInlineStart: 191, top: 782 }}
      />
      <FitText
        max={50}
        min={32}
        sx={{
          position: 'absolute',
          insetInlineStart: 279,
          top: 706,
          width: 1330,
          height: 70,
          color: DISPLAY_COLORS.text,
          lineHeight: 1.25
        }}
      >
        <AwardTitle award={award} />
      </FitText>
      <Box
        sx={{
          position: 'absolute',
          insetInlineStart: 261,
          top: 808,
          width: 1398,
          color: '#fff',
          textAlign: 'center',
          lineHeight: 1.15
        }}
      >
        <Appear activeStyle={{ opacity: 1, scale: 1 }} inactiveStyle={{ opacity: 0, scale: 0.95 }}>
          <FitText max={45} min={28} sx={{ height: 66 }}>
            {t(teams.length > 0 ? 'awarded-to-team' : 'awarded-to')}
          </FitText>
          {teams.length > 0 ? (
            <Box sx={{ display: 'flex', justifyContent: 'center', gap: '40px' }}>
              {teams.map(team => (
                <FitText
                  key={team.id}
                  max={teams.length > 1 ? 48 : 80}
                  min={teams.length > 1 ? 26 : 36}
                  lines={teams.length > 1 ? 2 : 1}
                  sx={{ width: teams.length > 1 ? 679 : 1398, height: 108 }}
                >
                  <Ltr>#{team.number}</Ltr> | {getTeamLine(team)}
                </FitText>
              ))}
            </Box>
          ) : (
            <FitText max={80} min={36} sx={{ height: 108 }}>
              {award.winner.name}
            </FitText>
          )}
        </Appear>
      </Box>
    </Slide>
  );
};

export default AwardWinnerChromaSlide;
