'use client';

import type { ElementType, ReactNode } from 'react';
import { Box, Button, Container, Stack, Typography, useTheme } from '@mui/material';
import ChevronLeft from '@mui/icons-material/ChevronLeft';
import ChevronRight from '@mui/icons-material/ChevronRight';
import { useLocale, useTranslations } from 'next-intl';
import { useAwardTranslations } from '@lems/localization';
import { getEdition } from '@lems/shared/edition';
import { getRankingStrategy } from '@lems/shared/utils/robot-game-ranking';
import type { Award, TeamAtEventData, TeamRobotPerformance } from '@lems/types/api/portal';
import { AwardPlace } from './award-place';
import { colors } from './tokens';
import { TeamDayPrint } from './team-day-print';
import { CopyLink } from './copy-link';
import { Feedback } from './feedback';
import { teamHref } from './portal-search-targets';
import { TeamIdentity } from './team-identity';
import { NextActivity, TeamTimeline } from './team-day-schedule';
import { matchForRound, planTeamDay, type TeamActivities, type TeamDayPlan } from './team-day-plan';

export interface TeamDayProps {
  details: TeamAtEventData;
  activities?: TeamActivities;
  performance?: TeamRobotPerformance;
  awards?: Award[];
  now: number;
  updatedAt?: number;
  refreshing?: boolean;
  errors?: { details?: boolean; activities?: boolean; performance?: boolean; awards?: boolean };
  refresh: () => void;
  linkComponent?: ElementType;
  returnHref?: string;
}

const panelStyle = {
  backgroundColor: colors.homeIntro,
  px: { xs: 2, sm: 3 },
  py: { xs: 2, sm: 2.5 },
  overflowWrap: 'anywhere'
} as const;

function TeamScore({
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
                    {t('rank')}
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
                  key={match?.id ?? performance.stage + '-' + round}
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
                  <strong>{number.format(value)}</strong>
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

export function TeamDay({
  details,
  activities,
  performance,
  awards,
  errors,
  now,
  refresh,
  refreshing,
  updatedAt,
  returnHref,
  linkComponent: Link = 'a'
}: TeamDayProps) {
  const t = useTranslations('teamDay');
  const retryLabel = useTranslations('pages.season')('retry');
  const locale = useLocale();
  const { team, event, division } = details;
  const divisionLabel = useTranslations('eventPage')('division');
  const Back = useTheme().direction === 'rtl' ? ChevronRight : ChevronLeft;
  const plan = planTeamDay(event, now, activities, performance);
  const formatter = new Intl.DateTimeFormat(locale, {
    timeZone: event.timezone,
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  });
  const date = formatter.formatRange(new Date(event.startDate), new Date(event.endDate));
  const updateTime =
    !plan.ended &&
    !plan.upcoming &&
    updatedAt != null &&
    new Intl.DateTimeFormat(locale, {
      timeZone: event.timezone,
      hour: '2-digit',
      minute: '2-digit',
      hourCycle: 'h23'
    }).format(updatedAt);
  const failures = {
    stale:
      errors?.details ||
      (errors?.performance && !!performance) ||
      (errors?.activities && !!activities) ||
      (errors?.awards && !!awards),
    scoreError: errors?.performance && !performance,
    awardsError: errors?.awards && !awards,
    scheduleError: errors?.activities && !activities
  };
  // A retry reloads all resources, so give the first visible error a single action.
  const firstFailure = Object.entries(failures).find(([, failed]) => failed)?.[0];
  function notice(key: keyof typeof failures) {
    if (!failures[key]) return null;
    return (
      <Stack direction="row" sx={{ alignItems: 'center', flexWrap: 'wrap', columnGap: 1 }}>
        <Typography role="alert" color="error">
          {t(key)}
        </Typography>
        {firstFailure === key && (
          <Button onClick={refreshing ? undefined : refresh} aria-disabled={refreshing}>
            {retryLabel}
          </Button>
        )}
      </Stack>
    );
  }
  return (
    <>
      <div data-team-screen="">
        <Box sx={{ backgroundColor: 'primary.main', color: 'common.white' }}>
          <Container maxWidth="lg">
            <Box
              component={Link}
              href={
                returnHref ?? `/event/${event.slug}?division=${encodeURIComponent(division.id)}`
              }
              sx={{
                display: 'flex',
                alignItems: 'center',
                minHeight: 48,
                py: 1,
                gap: 1,
                color: 'inherit',
                textDecoration: 'none',
                fontWeight: 500,
                overflowWrap: 'anywhere',
                '&:hover': { textDecoration: 'underline' },
                '&:focus-visible': { outline: '2px solid white', outlineOffset: -3 }
              }}
            >
              <Back sx={{ marginInlineStart: -0.5 }} />
              <Box component="span" sx={{ flex: 1 }}>
                <bdi>{event.name}</bdi>
              </Box>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, maxWidth: '45%' }}>
                {division.color && (
                  <Box
                    aria-hidden
                    sx={{
                      bgcolor: division.color,
                      border: '1px solid white',
                      borderRadius: '50%',
                      flexShrink: 0,
                      width: 12,
                      height: 12
                    }}
                  />
                )}
                <span>
                  {divisionLabel} <bdi>{division.name}</bdi>
                </span>
              </Box>
            </Box>
          </Container>
        </Box>
        <Container maxWidth="lg" sx={{ pt: { xs: 2, md: 3 }, pb: 4 }}>
          <Box sx={{ mb: { xs: 2, md: 3 } }}>
            <Typography
              variant="h1"
              sx={{
                fontSize: { xs: '1.625rem', sm: '2rem', md: '2.5rem' },
                overflowWrap: 'anywhere'
              }}
            >
              <Box
                component={Link}
                href={teamHref(team.slug) + '?season=' + encodeURIComponent(event.seasonSlug)}
                title={t('profile')}
                sx={{
                  color: 'inherit',
                  textDecoration: 'none',
                  '&:hover': { textDecoration: 'underline' }
                }}
              >
                <TeamIdentity team={team} size="large" />
              </Box>
            </Typography>
            <Typography
              color="text.secondary"
              sx={{ mt: 0.25, fontSize: { xs: '0.9375rem', md: '1rem' } }}
            >
              {date}
            </Typography>
          </Box>

          {failures.stale && <Box sx={{ mb: 2 }}>{notice('stale')}</Box>}
          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: {
                xs: 'minmax(0,1fr)',
                md: 'minmax(0,1fr) minmax(0,1.6fr)'
              },
              alignItems: 'start',
              gap: { xs: 2, md: 3 }
            }}
          >
            <Stack sx={{ gap: 2, minWidth: 0 }}>
              {!plan.ended && !!plan.entries.length && (
                <Box sx={panelStyle}>
                  <NextActivity plan={plan} timezone={event.timezone} now={now} />
                </Box>
              )}
              <Box sx={panelStyle}>
                <TeamScore
                  plan={plan}
                  performance={performance}
                  details={details}
                  awards={awards}
                  scoreError={notice('scoreError')}
                  awardsError={notice('awardsError')}
                />
              </Box>
            </Stack>
            {activities ? (
              <TeamTimeline plan={plan} timezone={event.timezone} />
            ) : (
              (notice('scheduleError') ?? <Feedback kind="loading" message={t('schedule')} />)
            )}
          </Box>
          <Stack
            direction="row"
            sx={{
              mt: 2,
              pt: 1,
              alignItems: 'center',
              gap: 1,
              flexWrap: 'wrap',
              justifyContent: updateTime ? 'space-between' : 'flex-end',
              borderTop: 1,
              borderColor: 'divider'
            }}
          >
            {updateTime && (
              <Typography variant="body2" color="text.secondary">
                {t('updated', { time: updateTime })}
              </Typography>
            )}
            <CopyLink />
          </Stack>
        </Container>
      </div>
      <TeamDayPrint
        details={details}
        plan={plan}
        activities={activities}
        performance={performance}
        awards={awards}
        errors={errors}
        stale={!!failures.stale}
        now={now}
        date={date}
      />
    </>
  );
}
