'use client';

import type { ReactNode } from 'react';
import { Box, Stack, Typography } from '@mui/material';
import { useLocale, useTranslations } from 'next-intl';
import { useAwardTranslations } from '@lems/localization';
import { getEdition } from '@lems/shared/edition';
import { getRankingStrategy } from '@lems/shared/utils/robot-game-ranking';
import { AwardPlace } from '../../../../../components/award-place';
import { RoundScore, topScore } from '../../../../../components/round-score';
import { Feedback } from '../../../../../components/feedback';
import { matchForRound, type TeamDayPlan } from '../../../../../../../lib/team-day-plan';
import type { TeamDayProps } from './team-day';

export function TeamDayScore({
  plan,
  details,
  performance,
  scoreError,
  awardsError,
  awards
}: Pick<TeamDayProps, 'details' | 'performance' | 'awards'> & {
  plan: TeamDayPlan;
  scoreError: ReactNode;
  awardsError: ReactNode;
}) {
  const t = useTranslations('teamDay');
  const caption = useTranslations('robot-game.headline-score');
  const labels = useTranslations('pages.team-in-event');
  const locale = useLocale();
  const edition = getEdition(details.division);
  const strategy = getRankingStrategy(edition);
  const { getName } = useAwardTranslations(edition);
  const practice = performance?.stage === 'PRACTICE';
  const score = performance?.highestScore;
  const number = new Intl.NumberFormat(locale, { maximumFractionDigits: 2 });
  const top = topScore(performance?.scores);
  const rank = performance?.robotGameRank;
  return (
    <Box component="section" sx={{ minWidth: 0 }}>
      <Typography variant="h4" component="h2" sx={{ mb: 1.25 }}>
        {t(practice ? 'practiceScore' : plan.ended ? 'results' : 'score')}
      </Typography>
      <Box aria-live={scoreError ? undefined : 'polite'}>
        {!performance ? (
          (scoreError ?? <Feedback kind="loading" message={t('score')} />)
        ) : score == null ? (
          <Typography color="text.secondary">{t(plan.ended ? 'noScore' : 'awaitScore')}</Typography>
        ) : (
          <>
            <Stack direction="row" sx={{ gap: 4, flexWrap: 'wrap', mb: 1.5 }}>
              <Box>
                <Typography variant="body2" color="text.secondary">
                  {caption(strategy)}
                </Typography>
                <Typography
                  component="strong"
                  sx={{ fontWeight: 800, fontSize: '2rem', lineHeight: 1.2 }}
                >
                  {number.format(score)}
                </Typography>
              </Box>
              {!practice && rank != null && (
                <Box>
                  <Typography variant="body2" color="text.secondary">
                    {t(details.event.divisionCount > 1 ? 'rank' : 'eventRank')}
                  </Typography>
                  <Typography
                    component="strong"
                    sx={{ fontWeight: 800, fontSize: '2rem', lineHeight: 1.2 }}
                  >
                    {rank}
                  </Typography>
                </Box>
              )}
            </Stack>
            {performance.scores.map((value, index) => {
              if (value == null) return null;
              const round = index + 1;
              const match = matchForRound(plan.matches, performance, round);
              return (
                <Stack
                  direction="row"
                  key={match?.id ?? `${performance.stage}-${round}`}
                  sx={{
                    justifyContent: 'space-between',
                    alignItems: 'baseline',
                    gap: 1,
                    borderTop: 1,
                    borderColor: 'divider',
                    py: 1
                  }}
                >
                  <Typography>
                    {t('round', { round })}
                    {match && (
                      <Typography component="span" color="text.secondary" variant="body2">
                        {' '}
                        · {t(practice ? 'practice' : 'match', { number: match.number })}
                      </Typography>
                    )}
                  </Typography>
                  <RoundScore value={value} top={top} format={number.format} />
                </Stack>
              );
            })}
          </>
        )}
      </Box>
      {plan.ended && !details.event.published && (
        <Typography sx={{ mt: 1.5 }} color="text.secondary">
          {t('pending')}
        </Typography>
      )}
      {details.event.published && !!awards?.length && (
        <Box sx={{ mt: 2 }}>
          <Typography variant="h6" component="h3" sx={{ mb: 0.5 }}>
            {labels('awards.title')}
          </Typography>
          {awards.map(award => (
            <Typography key={award.id}>
              {award.showPlaces && <AwardPlace place={award.place} />} {getName(award.name)}
            </Typography>
          ))}
        </Box>
      )}
      {awardsError}
    </Box>
  );
}
