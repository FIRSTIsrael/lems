'use client';

import Link from 'next/link';
import { useLocale, useTranslations } from 'next-intl';
import { Typography, Stack, Chip, Button, Link as MuiLink } from '@mui/material';
import {
  CalendarTodayOutlined,
  LocationOnOutlined,
  MapOutlined,
  CelebrationOutlined
} from '@mui/icons-material';
import type { EventDetails } from '@lems/types/api/portal';
import { EditionBadge } from '@lems/shared';
import { PageHeading } from '../../../../../ui/page-heading';

interface EventHeaderProps {
  eventData: EventDetails;
  onShowLocation?: () => void;
}

export const EventHeader = ({ eventData, onShowLocation }: EventHeaderProps) => {
  const { seasonName, seasonSlug, name, startDate, timezone, location, official } = eventData;
  const locale = useLocale();
  const t = useTranslations('pages.index.events');
  const tNavigation = useTranslations('pages.event.navigation');
  const date = new Date(startDate);
  const dateLabel = new Intl.DateTimeFormat(locale, {
    dateStyle: 'long',
    timeZone: timezone
  }).format(date);

  return (
    <>
      <MuiLink
        component={Link}
        href={`/events?season=${encodeURIComponent(seasonSlug)}`}
        variant="body2"
        underline="hover"
        sx={{ display: 'inline-block', mb: 1, fontWeight: 600, overflowWrap: 'anywhere' }}
      >
        <bdi>{seasonName}</bdi>
      </MuiLink>
      <PageHeading title={<bdi>{name}</bdi>}>
        <Stack
          direction="row"
          sx={{
            flexWrap: 'wrap',
            alignItems: 'center',
            columnGap: 2,
            rowGap: 1,
            color: 'text.secondary'
          }}
        >
          <Stack direction="row" sx={{ alignItems: 'center', gap: 1 }}>
            <CalendarTodayOutlined fontSize="small" />
            <Typography component="time" variant="body2" dateTime={date.toISOString()}>
              {dateLabel}
            </Typography>
          </Stack>
          <Stack direction="row" sx={{ alignItems: 'center', gap: 1, overflowWrap: 'anywhere' }}>
            <LocationOnOutlined fontSize="small" />
            <Typography variant="body2">
              <bdi>{location}</bdi>
            </Typography>
          </Stack>
          {onShowLocation && (
            <Button size="small" startIcon={<MapOutlined />} onClick={onShowLocation}>
              {tNavigation('show-map')}
            </Button>
          )}
          <EditionBadge isFuture={eventData.divisions.some(division => division.futureEdition)} />
          {!official && (
            <Chip
              icon={<CelebrationOutlined />}
              label={t('unofficial-event')}
              size="small"
              variant="outlined"
            />
          )}
        </Stack>
      </PageHeading>
    </>
  );
};
