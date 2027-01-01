'use client';

import { useState, type ReactNode } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { Box, Button, Container, Stack, Typography } from '@mui/material';
import CalendarTodayOutlined from '@mui/icons-material/CalendarTodayOutlined';
import LocationOnOutlined from '@mui/icons-material/LocationOnOutlined';
import GroupsOutlined from '@mui/icons-material/GroupsOutlined';
import ChevronLeft from '@mui/icons-material/ChevronLeft';
import ChevronRight from '@mui/icons-material/ChevronRight';
import { DirectionalIcon } from '@lems/localization';
import type { EventDetails, EventSummary } from '@lems/types/api/portal';
import { Link } from '../../../../../../i18n/navigation';
import { dateFormat } from '../../../../../../lib/date-format';
import { type EventView, type Registration } from '../../event-view';
import { Feedback } from '../../../../components/feedback';
import { PortalFooter } from '../../../../components/layout/portal-footer';
import { CopyLink } from '../../../../components/copy-link';
import { contentHeight } from '../../../../../../lib/tokens';
import { EventRoster } from './event-roster';
import { EventNavigation } from './event-navigation';

export interface EventFrameProps {
  event: EventDetails;
  status: EventSummary['status'];
  published: boolean;
  view: EventView;
  roster: Registration[];
  loading: boolean;
  partial: boolean;
  stale: boolean;
  onRetry: () => void;
  query: string;
  onQueryChange: (query: string) => void;
  onViewChange: (view: EventView) => void;
  renderLocation: (close: () => void) => ReactNode;
  children?: ReactNode;
}

export function EventFrame({
  event,
  status,
  published,
  view,
  roster,
  loading,
  partial,
  stale,
  onRetry,
  query,
  onQueryChange,
  onViewChange,
  renderLocation,
  children
}: EventFrameProps) {
  const t = useTranslations('eventPage');
  const ui = useTranslations('pages');
  const locale = useLocale();
  const [map, setMap] = useState(false);
  const date = dateFormat(locale, event.timezone).formatRange(
    new Date(event.startDate),
    new Date(event.endDate)
  );
  const showDivision = event.divisions.length > 1 && !view.division;
  const count = event.divisions.reduce((sum, d) => sum + d.teamCount, 0);
  const showLocation = !!event.coordinates;
  const scopedRoster = view.division
    ? roster.filter(item => item.division.id === view.division)
    : roster;
  const rosterUnavailable = partial && !scopedRoster.length;

  function renderSection() {
    if (view.section !== 'teams') return children;
    if (loading) return <Feedback kind="loading" message={ui('teams.loading')} />;
    if (rosterUnavailable) return null;
    return (
      <EventRoster
        slug={event.slug}
        items={scopedRoster}
        query={query}
        onQueryChange={onQueryChange}
        showDivision={showDivision}
        divisionName={event.divisions.find(d => d.id === view.division)?.name}
      />
    );
  }

  return (
    <Stack
      sx={{
        minHeight: contentHeight
      }}
    >
      <Box
        sx={{
          bgcolor: 'primary.main',
          color: 'common.white',
          '& a:focus-visible,& button:focus-visible': {
            outline: '2px solid white',
            outlineOffset: -2
          }
        }}
      >
        <Container
          maxWidth="lg"
          sx={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            minHeight: 46,
            gap: 1
          }}
        >
          <Box
            component={Link}
            href={`/events?season=${encodeURIComponent(event.seasonSlug)}`}
            sx={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 0.5,
              minHeight: 44,
              color: 'inherit',
              textDecoration: 'none',
              '&:hover': { textDecoration: 'underline' },
              fontWeight: 500
            }}
          >
            <DirectionalIcon
              ltr={ChevronLeft}
              rtl={ChevronRight}
              sx={{ marginInlineStart: -0.75 }}
            />
            {ui('index.home.all')}
          </Box>
          <CopyLink color="inherit" />
        </Container>
      </Box>
      <Container maxWidth="lg" sx={{ flex: 1, pt: { xs: 2, md: 4 }, pb: { xs: 4, md: 7 } }}>
        <Box
          sx={{
            display: 'grid',
            alignItems: 'center',
            gridTemplateColumns: { xs: 'minmax(0,1fr)', md: 'minmax(0,1fr) minmax(320px,34%)' },
            columnGap: 4,
            rowGap: 1.5
          }}
        >
          <Box>
            <Typography
              variant="h1"
              sx={{
                fontSize: { xs: '1.875rem', md: '2.75rem' },
                fontWeight: 600,
                overflowWrap: 'anywhere'
              }}
            >
              <bdi>{event.name}</bdi>
            </Typography>
            <Stack
              direction="row"
              sx={{
                alignItems: 'center',
                flexWrap: 'wrap',
                columnGap: { xs: 1.75, md: 2.5 },
                rowGap: 0.75,
                mt: 1,
                fontSize: { xs: '0.9375rem', md: '1rem' },
                color: 'text.secondary',
                '& > span, & > time': { display: 'inline-flex', alignItems: 'center', gap: 0.75 },
                '& .MuiSvgIcon-root': { fontSize: 19 }
              }}
            >
              <time dateTime={new Date(event.startDate).toISOString()}>
                <CalendarTodayOutlined />
                <bdi>{date}</bdi>
              </time>
              {event.location && (
                <span>
                  <LocationOnOutlined />
                  <bdi>{event.location}</bdi>
                </span>
              )}
              <span>
                <GroupsOutlined />
                {ui('index.home.teams', { count })}
              </span>
              {!event.official && <span>{ui('index.events.unofficial-event')}</span>}
              {showLocation && (
                <Button
                  variant="text"
                  onClick={() => setMap(!map)}
                  aria-expanded={map}
                  sx={{ px: 0 }}
                >
                  {ui(map ? 'event.navigation.close' : 'event.navigation.directions')}
                </Button>
              )}
            </Stack>
          </Box>
        </Box>
        {map && showLocation && <Box sx={{ mt: 2 }}>{renderLocation(() => setMap(false))}</Box>}
        {(partial || stale) && (
          <Box sx={{ mt: 2 }}>
            <Feedback
              kind="error"
              message={
                rosterUnavailable
                  ? ui('teams.error')
                  : stale
                    ? ui('index.home.stale')
                    : t('partial')
              }
              action={{ label: ui('season.retry'), onClick: onRetry }}
            />
          </Box>
        )}
        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: { xs: 'minmax(0,1fr)', md: 'minmax(0,1fr) minmax(240px,28%)' },
            gridTemplateAreas: { xs: '"nav" "body"', md: '"body nav"' },
            columnGap: { md: 5, lg: 7 },
            rowGap: 2.5,
            mt: { xs: 2, md: 3 },
            pt: { md: 3 },
            borderBlockStart: { md: '1px solid' },
            borderColor: 'divider'
          }}
        >
          <EventNavigation
            event={event}
            status={status}
            published={published}
            view={view}
            onViewChange={onViewChange}
          />
          <Box
            sx={{
              gridArea: 'body',
              minWidth: 0,
              '--event-menu-height': { xs: '48px', md: '0px' },
              '& a, & button': { scrollMarginBlockStart: 'calc(var(--event-menu-height) + 8px)' }
            }}
          >
            {renderSection()}
          </Box>
        </Box>
      </Container>
      <PortalFooter />
    </Stack>
  );
}
