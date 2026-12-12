'use client';

import { useState, type ElementType } from 'react';
import { Box, Button, Container, Stack, Typography, useTheme } from '@mui/material';
import ChevronLeft from '@mui/icons-material/ChevronLeft';
import ChevronRight from '@mui/icons-material/ChevronRight';
import Refresh from '@mui/icons-material/Refresh';
import LinkIcon from '@mui/icons-material/Link';
import { useLocale, useTranslations } from 'next-intl';
import { useAwardTranslations } from '@lems/localization';
import { getEdition } from '@lems/shared/edition';
import { getRankingStrategy } from '@lems/shared/utils/robot-game-ranking';
import type { Award, TeamAtEventData, TeamRobotPerformance } from '@lems/types/api/portal';
import { Feedback } from './feedback';
import { NextMatch, TeamTimeline } from './team-day-schedule';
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
}

function TeamScore({
  plan,
  details,
  performance,
  errors,
  awards
}: Pick<TeamDayProps, 'details' | 'performance' | 'errors' | 'awards'> & { plan: TeamDayPlan }) {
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
      <Box aria-live="polite">
        {!performance ? (
          errors?.performance ? (
            <Typography color="error">{t('scoreError')}</Typography>
          ) : (
            <Feedback kind="loading" message={t('score')} />
          )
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
              {getName(award.name)}
              {award.showPlaces && <> · {labels('awards.place', { place: award.place })}</>}
            </Typography>
          ))}
        </Box>
      )}
      {errors?.awards && !awards && <Typography color="error">{t('awardsError')}</Typography>}
    </Box>
  );
}

function CopyLink() {
  const [status, setStatus] = useState<'share' | 'copied' | 'copyFailed'>('share');
  const t = useTranslations('teamDay');
  return (
    <Button
      aria-label={t(status)}
      startIcon={<LinkIcon />}
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(window.location.href);
          setStatus('copied');
        } catch {
          setStatus('copyFailed');
        }
      }}
    >
      <span role="status">{t(status)}</span>
    </Button>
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
  linkComponent: Link = 'a'
}: TeamDayProps) {
  const t = useTranslations('teamDay');
  const locale = useLocale();
  const { team, event, division } = details;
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
    updatedAt &&
    new Intl.DateTimeFormat(locale, {
      timeZone: event.timezone,
      hour: '2-digit',
      minute: '2-digit',
      hourCycle: 'h23'
    }).format(updatedAt);
  const stale =
    errors?.details ||
    (errors?.performance && performance) ||
    (errors?.activities && activities) ||
    (errors?.awards && awards);
  const score = (
    <TeamScore
      plan={plan}
      performance={performance}
      details={details}
      awards={awards}
      errors={errors}
    />
  );
  const schedule = activities ? (
    <TeamTimeline plan={plan} timezone={event.timezone} />
  ) : errors?.activities ? (
    <Typography role="alert" color="error">
      {t('scheduleError')}
    </Typography>
  ) : (
    <Feedback kind="loading" message={t('schedule')} />
  );
  return (
    <>
      <Box sx={{ backgroundColor: 'primary.main', color: 'common.white' }}>
        <Container maxWidth="md">
          <Box
            component={Link}
            href={`/event/${event.slug}?division=${encodeURIComponent(division.id)}`}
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
            <Box component="bdi" sx={{ flex: 1 }}>
              {event.name}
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
              <bdi>{division.name}</bdi>
            </Box>
          </Box>
        </Container>
      </Box>
      <Container maxWidth="md" sx={{ pt: { xs: 2.5, md: 4 }, pb: 6 }}>
        <Stack
          direction="row"
          sx={{
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: 1,
            mb: { xs: 2.5, md: 4 }
          }}
        >
          <Box sx={{ minWidth: 0 }}>
            <Typography
              variant="h1"
              sx={{ fontSize: { xs: '1.75rem', md: '2.75rem' }, overflowWrap: 'anywhere' }}
            >
              <Box
                component={Link}
                href={`/teams/${team.slug}`}
                sx={{
                  color: 'inherit',
                  textDecoration: 'none',
                  '&:hover': { textDecoration: 'underline' }
                }}
              >
                <bdi>{team.name}</bdi>{' '}
                <Box component="bdi" dir="ltr" sx={{ fontWeight: 500 }}>
                  #{team.number}
                </Box>
              </Box>
            </Typography>
            <Typography color="text.secondary" sx={{ mt: 0.5 }}>
              {date}
            </Typography>
          </Box>
          <Button
            component={Link}
            href={`/teams/${team.slug}`}
            sx={{ display: { xs: 'none', sm: 'inline-flex' } }}
          >
            {t('profile')}
          </Button>
        </Stack>
        {stale && (
          <Typography role="alert" sx={{ mb: 2 }} color="error">
            {t('stale')}
          </Typography>
        )}
        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: { xs: 'minmax(0,1fr)', md: 'minmax(0, 1.25fr) minmax(0,1fr)' },
            columnGap: { md: 4 },
            borderTop: 1,
            borderColor: 'text.primary',
            pt: { xs: 2.25, md: 3 }
          }}
        >
          {plan.ended ? (
            score
          ) : activities ? (
            <NextMatch plan={plan} timezone={event.timezone} now={now} />
          ) : (
            schedule
          )}
          <Box
            sx={{
              mt: { xs: 2.5, md: 0 },
              pt: { xs: 2.25, md: 0 },
              paddingInlineStart: { md: 4 },
              borderTop: { xs: 1, md: 0 },
              borderInlineStart: { md: '1px solid' },
              borderColor: { xs: 'text.primary', md: 'divider' },
              '& > section': { mt: 0 }
            }}
          >
            {plan.ended ? schedule : score}
          </Box>
        </Box>
        {!plan.ended && activities && schedule}
        <Stack
          direction="row"
          sx={{
            mt: 3,
            pt: 1,
            alignItems: 'center',
            gap: 1,
            flexWrap: 'wrap',
            justifyContent: 'space-between',
            borderTop: 1,
            borderColor: 'divider'
          }}
        >
          <Stack direction="row" sx={{ alignItems: 'center', gap: 1, flexWrap: 'wrap' }}>
            <Button
              onClick={refreshing ? undefined : refresh}
              aria-disabled={refreshing}
              startIcon={<Refresh />}
            >
              {t('refresh')}
            </Button>
            {updateTime && (
              <Typography variant="body2" color="text.secondary">
                {t('updated', { time: updateTime })}
              </Typography>
            )}
          </Stack>
          <CopyLink />
          <Button component={Link} href={`/teams/${team.slug}`} sx={{ display: { sm: 'none' } }}>
            {t('profile')}
          </Button>
        </Stack>
      </Container>
    </>
  );
}
