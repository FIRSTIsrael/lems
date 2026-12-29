import { Box } from '@mui/material';
import { useLocale, useTranslations } from 'next-intl';
import type { SeasonResult } from '../../team-season';

export function SeasonEventScores({ item, record }: { item: SeasonResult; record: boolean }) {
  const { results, rounds, score, strategy } = item;
  const locale = useLocale();
  const t = useTranslations();
  const labels = useTranslations('robot-game.headline-score');
  const points = new Intl.NumberFormat(locale, {
    maximumFractionDigits: 2,
    minimumFractionDigits: strategy === 'average' ? 2 : 0
  });
  if (!results || (score == null && results.robotGameRank == null)) return null;
  return (
    <Box
      sx={{
        display: 'flex',
        flexWrap: 'wrap',
        gap: { xs: 1.5, sm: 2.5 },
        '& dl': { display: 'flex', flexWrap: 'wrap', m: 0, gap: { xs: 1.75, sm: 2.5 } },
        '& dt': { typography: 'body2', color: 'text.secondary' },
        '& dd': {
          m: 0,
          fontSize: '1.25rem',
          fontVariantNumeric: 'tabular-nums',
          lineHeight: 1.45
        }
      }}
    >
      <Box component="dl" sx={{ '& dd': { fontWeight: 600 } }}>
        {score != null && (
          <Box>
            <Box component="dt">
              {record
                ? t(strategy === 'max' ? 'profile.best' : 'profile.bestAverage')
                : labels(strategy)}
            </Box>
            <Box component="dd" sx={{ color: record ? 'primary.dark' : 'text.primary' }}>
              {points.format(score)}
            </Box>
          </Box>
        )}
        {results.robotGameRank != null && (
          <Box>
            <Box component="dt">{t('teamDay.rank')}</Box>
            <Box component="dd">{results.robotGameRank}</Box>
          </Box>
        )}
      </Box>
      {rounds.length > 0 && (
        <Box
          component="dl"
          sx={{
            borderInlineStart: { sm: '1px solid' },
            borderColor: { sm: 'divider' },
            paddingInlineStart: { sm: 2.5 }
          }}
        >
          {rounds.map(round => (
            <Box key={round.number}>
              <Box component="dt">{t('teamDay.round', { round: round.number })}</Box>
              <Box
                component="dd"
                sx={
                  strategy === 'max' && round.score === score
                    ? { color: 'primary.dark', fontWeight: 800 }
                    : undefined
                }
              >
                {round.score}
              </Box>
            </Box>
          ))}
        </Box>
      )}
    </Box>
  );
}
