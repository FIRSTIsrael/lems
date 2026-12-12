'use client';

import Link from 'next/link';
import { useLocale, useTranslations } from 'next-intl';
import { Box, Stack, Typography } from '@mui/material';
import { ArrowBack, ArrowForward } from '@mui/icons-material';
import { DirectionalIcon, useAwardTranslations } from '@lems/localization';
import { getEdition } from '@lems/shared/edition';
import { getRankingStrategy, getRobotGameHeadlineScore } from '@lems/shared/utils';
import type { TeamEventResult } from '@lems/types/api/portal';
import type { Period } from './participation';

function PublishedResults({ results }: { results: NonNullable<TeamEventResult['results']> }) {
  const locale = useLocale();
  const t = useTranslations('pages.team.events');
  const labels = useTranslations('robot-game.headline-score');
  const edition = getEdition(results);
  const { getName } = useAwardTranslations(edition);
  const strategy = getRankingStrategy(edition);
  const scores = results.matches.map(match => match.score);
  const digits = strategy === 'average' ? 2 : 0;
  const score = scores.length
    ? getRobotGameHeadlineScore(scores, strategy).toLocaleString(locale, {
        maximumFractionDigits: digits,
        minimumFractionDigits: digits
      })
    : null;
  const rank = results.robotGameRank;

  return (
    <Stack
      direction="row"
      sx={{
        typography: 'body2',
        color: 'text.secondary',
        flexWrap: 'wrap',
        columnGap: 2,
        rowGap: 0.5
      }}
    >
      {score != null && (
        <span>
          {labels(strategy)}{' '}
          <strong>
            <bdi>{score}</bdi>
          </strong>
        </span>
      )}
      {rank != null && (
        <span>
          {t('robot-game-rank')}{' '}
          <strong>
            <bdi dir="ltr">#{rank}</bdi>
          </strong>
        </span>
      )}
      {results.awards.map(award => (
        <span key={`${award.name}-${award.place}`}>
          {getName(award.name)}
          {award.place != null && (
            <>
              {' '}
              <bdi dir="ltr">#{award.place}</bdi>
            </>
          )}
        </span>
      ))}
    </Stack>
  );
}

interface TeamEventRowProps {
  event: TeamEventResult;
  teamSlug: string;
  period: Period;
}

export function TeamEventRow({ event, teamSlug, period }: TeamEventRowProps) {
  const locale = useLocale();
  const t = useTranslations('profile');
  const results = event.published ? event.results : null;
  const ended = event.completed || period === 'past';
  const action = results ? t('results') : ended ? t('details') : t('schedule');
  const formatter = new Intl.DateTimeFormat(locale, {
    dateStyle: 'medium',
    timeZone: event.timezone
  });
  const start = new Date(event.eventDate);
  const end = new Date(event.endDate);

  return (
    <Box component="li" sx={{ borderTop: 1, borderColor: 'divider' }}>
      <Box
        component={Link}
        href={`/event/${encodeURIComponent(event.eventSlug)}/team/${encodeURIComponent(teamSlug)}`}
        sx={{
          display: 'grid',
          gridTemplateColumns: { xs: 'minmax(0,1fr)', sm: '9rem minmax(0,1fr) auto' },
          py: 2,
          gap: { xs: 0.5, sm: 2 },
          alignItems: 'center',
          color: 'text.primary',
          textDecoration: 'none',
          overflowWrap: 'anywhere',
          '&:hover': { backgroundColor: 'action.hover' }
        }}
      >
        <Typography
          component="time"
          variant="body2"
          dateTime={start.toISOString()}
          color="text.secondary"
        >
          <bdi>{end > start ? formatter.formatRange(start, end) : formatter.format(start)}</bdi>
        </Typography>
        <Stack sx={{ gap: 0.5 }}>
          <Typography component="span" variant="h6">
            <bdi>{event.eventName}</bdi>
          </Typography>
          {results && <PublishedResults results={results} />}
          {ended && !event.published && (
            <Typography variant="body2" color="text.secondary">
              {t('unpublished')}
            </Typography>
          )}
        </Stack>
        <Stack
          direction="row"
          sx={{
            alignItems: 'center',
            gap: 0.75,
            color: 'primary.main',
            typography: 'button',
            mt: { xs: 0.5, sm: 0 }
          }}
        >
          {action}
          <DirectionalIcon ltr={ArrowForward} rtl={ArrowBack} fontSize="small" />
        </Stack>
      </Box>
    </Box>
  );
}
