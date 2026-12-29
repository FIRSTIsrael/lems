'use client';

import { useTranslations } from 'next-intl';
import { Box, Button, Typography } from '@mui/material';
import ArrowDownward from '@mui/icons-material/ArrowDownward';
import type { Season } from '@lems/types/api/portal';
import { groupByPeriod, type CatalogEvent } from '../../../../lib/event-catalog';
import { Feedback } from '../../components/feedback';
import { DirectoryFrame } from '../../components/layout/directory-frame';
import { SeasonField } from '../../components/season-field';
import { EventList } from './event-list';

type SeasonOption = Pick<Season, 'slug' | 'name'>;

export interface EventDirectoryProps {
  season?: SeasonOption | null;
  seasons?: SeasonOption[];
  events?: CatalogEvent[];
  seasonsError?: boolean;
  error?: boolean;
  onRetry: () => void;
  onSeasonChange: (slug: string) => void;
}

export function EventDirectory({
  season,
  seasons = [],
  events,
  seasonsError,
  error,
  onRetry,
  onSeasonChange
}: EventDirectoryProps) {
  const t = useTranslations('pages');
  const fallbackTitle = useTranslations('layouts.main.app-bar')('events');
  const { today, upcoming, past } = groupByPeriod(events ?? []);
  const current = [...today, ...upcoming];
  const title = upcoming.length
    ? t('events.upcoming')
    : today.length
      ? t('events.today')
      : fallbackTitle;
  const chooseSeason = seasons.length > 1 || (!season && !!seasons.length && error);

  return (
    <DirectoryFrame
      title={title}
      controls={
        <>
          {chooseSeason && (
            <SeasonField
              label={t('events.select-season')}
              seasons={seasons}
              value={season?.slug ?? ''}
              onChange={onSeasonChange}
            />
          )}
          {current.length > 2 && past.length > 0 && (
            <Button
              component="a"
              href="#past-events"
              color="inherit"
              endIcon={<ArrowDownward />}
              sx={{
                marginInlineStart: 'auto',
                px: 0,
                fontWeight: 400,
                fontSize: { xs: '0.9375rem', sm: '1rem' },
                '&:hover': {
                  textDecoration: 'underline',
                  bgcolor: 'transparent',
                  textUnderlineOffset: 4
                }
              }}
            >
              {t('events.jumpToPast')}
            </Button>
          )}
        </>
      }
    >
      {(error || seasonsError) && (
        <Box sx={{ mb: 2 }}>
          <Feedback
            kind="error"
            message={
              error
                ? t(events ? 'index.home.stale' : season ? 'events.error' : 'season.error')
                : t('events.seasonsError')
            }
            action={{ label: t('season.retry'), onClick: onRetry }}
          />
        </Box>
      )}
      {!error &&
        !events?.length &&
        (events || season === null ? (
          <Feedback kind="empty" message={t(events ? 'index.home.empty' : 'season.empty')} />
        ) : (
          <Feedback kind="loading" message={t(season ? 'events.loading' : 'season.loading')} />
        ))}
      {current.length > 0 && <EventList items={current} />}
      {past.length > 0 && (
        <Box
          component="section"
          id="past-events"
          tabIndex={-1}
          aria-label={t('events.past')}
          sx={{ scrollMarginBlockStart: 24, '&:focus': { outline: 'none' } }}
        >
          <Typography
            variant="h2"
            sx={{
              mt: current.length ? { xs: 4, md: 6 } : 0,
              mb: 2,
              fontSize: { xs: '1.375rem', md: '1.875rem' }
            }}
          >
            {t('events.past')}
          </Typography>
          <EventList items={past} past />
        </Box>
      )}
    </DirectoryFrame>
  );
}
