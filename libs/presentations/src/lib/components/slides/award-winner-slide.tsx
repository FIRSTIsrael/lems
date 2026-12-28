'use client';

import React from 'react';
import { useTranslations } from 'next-intl';
import { Box } from '@mui/material';
import { Appear } from '../appear';
import { FitText, Ltr } from '../display';
import { Slide } from '../slide';
import { AwardPanel } from './award-panel';
import { AwardTitle } from './award-title';
import { AwardWinnerSlideAward, getTeamLine, getTeamWinners } from './types';

export const AwardWinnerSlide: React.FC<{ award: AwardWinnerSlideAward }> = ({ award }) => {
  const t = useTranslations('awards-presentation');

  if (!award.winner) {
    return null;
  }

  const teams = getTeamWinners(award);
  const columnWidth = teams.length > 1 ? 480 : 995;

  return (
    <Slide>
      <AwardPanel title={<AwardTitle award={award} />}>
        <Appear activeStyle={{ opacity: 1, scale: 1 }} inactiveStyle={{ opacity: 0, scale: 0.95 }}>
          <Box
            sx={{
              height: 290,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              color: '#fff',
              textAlign: 'center',
              lineHeight: 1.15
            }}
          >
            <FitText max={42} min={28} sx={{ width: 995, height: 70 }}>
              {t(teams.length > 0 ? 'awarded-to-team' : 'awarded-to')}
            </FitText>
            {teams.length > 0 ? (
              <Box sx={{ display: 'flex', justifyContent: 'center', gap: '35px' }}>
                {teams.map(team => (
                  <Box key={team.id} sx={{ width: columnWidth }}>
                    <FitText max={90} min={60} sx={{ height: 110, lineHeight: 1.1 }}>
                      <Ltr>#{team.number}</Ltr>
                    </FitText>
                    <FitText
                      max={teams.length > 1 ? 44 : 64}
                      min={24}
                      lines={teams.length > 1 ? 2 : 1}
                      sx={{ height: 104 }}
                    >
                      {getTeamLine(team)}
                    </FitText>
                  </Box>
                ))}
              </Box>
            ) : (
              <FitText max={90} min={44} lines={2} sx={{ width: 995, height: 214 }}>
                {award.winner.name}
              </FitText>
            )}
          </Box>
        </Appear>
      </AwardPanel>
    </Slide>
  );
};
