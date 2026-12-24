'use client';

import React from 'react';
import { useTranslations } from 'next-intl';
import { Box } from '@mui/material';
import { Stepper, Appear } from '../appear';
import { DISPLAY_COLORS, FitText, Ltr } from '../display';
import { Slide } from '../slide';

interface AdvancingTeam {
  id: string;
  name: string;
  number: string | number;
}

export interface AdvancingTeamsAward {
  id: string;
  name: string;
  place: number;
  winner?: AdvancingTeam;
}

interface AdvancingTeamsSlideProps {
  awards: AdvancingTeamsAward[];
}

const AREA_HEIGHT = 560;
const GAP = 20;

export const AdvancingTeamsSlide: React.FC<AdvancingTeamsSlideProps> = ({ awards }) => {
  const t = useTranslations('awards-presentation');
  const teams = [...awards]
    .sort((a, b) => a.place - b.place)
    .map(award => award.winner)
    .filter((team): team is AdvancingTeam => !!team?.id && !!team.name && !!team.number);

  if (teams.length === 0) {
    return null;
  }

  const columns = teams.length <= 3 ? teams.length : teams.length <= 12 ? 4 : 6;
  const rows = Math.ceil(teams.length / columns);
  const cardHeight = Math.min(170, (AREA_HEIGHT - GAP * (rows - 1)) / rows);

  return (
    <Slide>
      <Box
        sx={{
          position: 'absolute',
          insetInlineStart: 260,
          top: 150,
          width: 1400,
          p: '36px 50px 50px',
          borderRadius: '80px',
          bgcolor: DISPLAY_COLORS.dark,
          textAlign: 'center',
          lineHeight: 1.15
        }}
      >
        <Appear activeStyle={{ opacity: 1, y: 0 }} inactiveStyle={{ opacity: 0, y: 20 }}>
          <FitText max={60} min={40} sx={{ height: 90, mb: '16px', color: '#fff' }}>
            {t('advancing-teams')}
          </FitText>
        </Appear>
        <Appear>
          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))`,
              gap: `${GAP}px`
            }}
          >
            <Stepper
              values={teams}
              render={value => {
                const team = value as AdvancingTeam;
                return (
                  <Box
                    sx={{
                      height: cardHeight,
                      px: '16px',
                      display: 'flex',
                      flexDirection: 'column',
                      justifyContent: 'center',
                      borderRadius: '24px',
                      bgcolor: DISPLAY_COLORS.light,
                      color: DISPLAY_COLORS.text
                    }}
                  >
                    <FitText
                      max={Math.min(56, cardHeight * 0.36)}
                      min={20}
                      sx={{ height: cardHeight * 0.45 }}
                    >
                      <Ltr>#{team.number}</Ltr>
                    </FitText>
                    <FitText
                      max={Math.min(28, cardHeight * 0.2)}
                      min={12}
                      lines={2}
                      sx={{ height: cardHeight * 0.4 }}
                    >
                      {team.name}
                    </FitText>
                  </Box>
                );
              }}
            />
          </Box>
        </Appear>
      </Box>
    </Slide>
  );
};
