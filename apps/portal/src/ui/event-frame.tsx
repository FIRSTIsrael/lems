'use client';

import { useId, useRef, useState, type ElementType, type ReactNode } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import {
  Box,
  Button,
  Container,
  IconButton,
  Radio,
  RadioGroup,
  FormControlLabel,
  Stack,
  Typography,
  useTheme
} from '@mui/material';
import CalendarTodayOutlined from '@mui/icons-material/CalendarTodayOutlined';
import LocationOnOutlined from '@mui/icons-material/LocationOnOutlined';
import GroupsOutlined from '@mui/icons-material/GroupsOutlined';
import ChevronLeft from '@mui/icons-material/ChevronLeft';
import ChevronRight from '@mui/icons-material/ChevronRight';
import ExpandLess from '@mui/icons-material/ExpandLess';
import ExpandMore from '@mui/icons-material/ExpandMore';
import Close from '@mui/icons-material/Close';
import type { EventDetails, EventSummary } from '@lems/types/api/portal';
import { scheduleFilters } from './event-schedule-model';
import { EventFinder } from './event-finder';
import { eventHref, type EventSection, type EventView, type Registration } from './event-view';
import { Feedback } from './feedback';
import { PortalFooter } from './portal-footer';
import { CopyLink } from './copy-link';
import { TeamIdentity } from './team-identity';
import { teamHref } from './portal-search-targets';
import { colors, headerHeight } from './tokens';

export interface EventFrameProps {
  event: EventDetails;
  status: EventSummary['status'];
  published: boolean;
  view: EventView;
  roster: Registration[];
  loading?: boolean;
  partial?: boolean;
  stale?: boolean;
  recent?: string;
  onForget: () => void;
  onRetry: () => void;
  query: string;
  onQueryChange: (query: string) => void;
  onSelect: (item: Registration) => void;
  onViewChange: (view: EventView) => void;
  renderLocation?: (close: () => void) => ReactNode;
  linkComponent?: ElementType;
  renderFlag?: (region: string) => ReactNode;
  children?: ReactNode;
}

function EventNavigation({
  event,
  status,
  published,
  view,
  onViewChange,
  linkComponent: Link = 'a'
}: Pick<
  EventFrameProps,
  'event' | 'status' | 'published' | 'view' | 'onViewChange' | 'linkComponent'
>) {
  const t = useTranslations('eventPage');
  const schedule = useTranslations('eventSchedule');
  const Next = useTheme().direction === 'rtl' ? ChevronLeft : ChevronRight;
  const [expanded, setExpanded] = useState(false);
  const id = useId();
  const triggerRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLElement>(null);
  const sections: EventSection[] = [];
  if (status !== 'upcoming' || published) sections.push('results');
  if (published) sections.push('awards');
  sections.push('teams');

  const close = () => {
    if (expanded) {
      setExpanded(false);
      triggerRef.current?.focus({ preventScroll: true });
    }
  };
  function navigate() {
    close();
    const frame = menuRef.current?.parentElement;
    if (frame && frame.getBoundingClientRect().top < 0) frame.scrollIntoView({ block: 'start' });
  }
  function item(section: EventSection, filter: EventView['filter'] = 'all') {
    const active = section === view.section && filter === view.filter;
    const sub = section === 'schedule' && filter !== 'agenda';
    return (
      <Box
        key={section + '-' + filter}
        component={Link}
        href={eventHref(event.slug, { ...view, section, filter })}
        aria-current={active ? 'page' : undefined}
        onClick={navigate}
        sx={{
          minHeight: 44,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 1,
          py: 0.75,
          paddingInlineStart: 1.5,
          paddingInlineEnd: 1,
          textDecoration: 'none',
          fontSize: sub ? '1rem' : '1.0625rem',
          fontWeight: active ? 700 : sub ? 400 : 600,
          color: 'text.primary',
          bgcolor: active ? 'background.paper' : 'transparent',
          '&:hover:not([aria-current])': { bgcolor: 'rgba(255,255,255,0.55)' },
          '&:focus-visible': {
            outline: '2px solid currentColor',
            outlineOffset: -2
          }
        }}
      >
        {filter !== 'all' ? schedule(filter) : t(section)}
        {!active && <Next sx={{ fontSize: 19 }} />}
      </Box>
    );
  }

  return (
    <Box
      component="nav"
      ref={menuRef}
      aria-label={t('navigation')}
      onKeyDown={e => {
        if (e.key === 'Escape' && expanded) close();
      }}
      sx={{
        gridArea: 'nav',
        minWidth: 0,
        alignSelf: 'start',
        position: 'sticky',
        zIndex: 3,
        top: { xs: 0, md: 16 },
        maxHeight: { xs: '90dvh', md: 'calc(100dvh - 32px)' },
        overflowY: 'auto',
        bgcolor: colors.homeIntro,
        px: { xs: 1, md: 1.5 },
        py: { md: 1.5 }
      }}
    >
      <Button
        fullWidth
        ref={triggerRef}
        color="inherit"
        aria-controls={id}
        aria-expanded={expanded}
        onClick={() => setExpanded(!expanded)}
        endIcon={expanded ? <ExpandLess /> : <ExpandMore />}
        sx={{
          display: { md: 'none' },
          minHeight: 48,
          px: 1,
          justifyContent: 'space-between',
          fontSize: '1.0625rem',
          fontWeight: 600
        }}
      >
        {t('navigation')}
      </Button>
      <Typography
        component="h2"
        sx={{
          display: { xs: 'none', md: 'block' },
          px: 1.5,
          pt: 0.75,
          pb: 1.5,
          fontSize: '1.5rem',
          fontWeight: 600
        }}
      >
        {t('navigation')}
      </Typography>
      <Box
        id={id}
        sx={{ display: { xs: expanded ? 'block' : 'none', md: 'block' }, pb: { xs: 1, md: 0 } }}
      >
        <Box sx={{ borderBlock: '1px solid rgba(0,0,0,0.18)', py: 0.5 }}>
          {scheduleFilters
            .filter(filter => filter !== 'all')
            .map(filter => item('schedule', filter))}
        </Box>
        <Box sx={{ py: 0.5 }}>
          {sections.map(section => item(section))}
          {item('schedule', 'all')}
        </Box>
        {event.divisions.length > 1 && (
          <Box sx={{ borderBlockStart: '1px solid rgba(0,0,0,0.18)', px: 1.5, pt: 1.5 }}>
            <Typography id={id + '-division'} sx={{ fontWeight: 600 }}>
              {t('division')}
            </Typography>
            <RadioGroup
              row
              aria-labelledby={id + '-division'}
              value={view.division ?? ''}
              onChange={(_, division) => {
                navigate();
                onViewChange({ ...view, division: division || undefined, team: undefined });
              }}
              sx={{
                columnGap: 1.5,
                '& .MuiFormControlLabel-root': {
                  m: 0,
                  minHeight: 44,
                  maxWidth: '100%',
                  overflowWrap: 'anywhere'
                },
                '& .MuiRadio-root': { p: 0.5, marginInlineStart: -0.5 },
                '& .MuiFormControlLabel-label': { fontSize: '0.9375rem' }
              }}
            >
              <FormControlLabel
                value=""
                label={t('allDivisions')}
                control={<Radio size="small" color="default" />}
              />
              {event.divisions.map(d => (
                <FormControlLabel
                  key={d.id}
                  value={d.id}
                  label={<bdi>{d.name}</bdi>}
                  control={<Radio size="small" color="default" />}
                />
              ))}
            </RadioGroup>
          </Box>
        )}
      </Box>
    </Box>
  );
}

function Roster({
  slug,
  items,
  divisionName,
  showDivision,
  selectedTeam,
  renderFlag,
  linkComponent: Link
}: {
  slug: string;
  items: Registration[];
  divisionName?: string;
  showDivision: boolean;
  selectedTeam?: string;
  renderFlag?: EventFrameProps['renderFlag'];
  linkComponent: ElementType;
}) {
  const t = useTranslations('roster');
  const Next = useTheme().direction === 'rtl' ? ChevronLeft : ChevronRight;
  return (
    <>
      <Typography variant="h2" sx={{ mb: 2 }}>
        {t('teams')}
        {divisionName && (
          <Box
            component="span"
            sx={{ color: 'text.secondary', fontSize: '0.8em', fontWeight: 400 }}
          >
            {' '}
            · <bdi>{divisionName}</bdi>
          </Box>
        )}
      </Typography>
      {items.length === 0 ? (
        <Feedback kind="empty" message={t('empty')} />
      ) : (
        <Box
          component="ul"
          sx={{ listStyle: 'none', p: 0, m: 0, borderBottom: 1, borderColor: 'divider' }}
        >
          {items.map(({ team, division }) => (
            <Box
              component="li"
              id={'team-' + team.slug}
              key={division.id + team.id}
              sx={{
                borderTop: 1,
                borderColor: 'divider',
                bgcolor: selectedTeam === team.slug ? 'action.selected' : undefined
              }}
            >
              <Box
                component={Link}
                href={teamHref(team.slug, { slug })}
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 1.5,
                  py: 1.5,
                  color: 'inherit',
                  textDecoration: 'none',
                  '&:hover': { bgcolor: 'action.hover' }
                }}
              >
                <Box sx={{ flex: 1, minWidth: 0 }}>
                  <TeamIdentity
                    team={team}
                    flag={renderFlag?.(team.region)}
                    secondary={[team.affiliation, team.city].filter(Boolean).join(' · ')}
                  />
                </Box>
                {showDivision && (
                  <Box
                    component="bdi"
                    sx={{ fontSize: '0.9375rem', maxWidth: '30%', overflowWrap: 'anywhere' }}
                  >
                    {division.name}
                  </Box>
                )}
                <Next color="primary" fontSize="small" />
              </Box>
            </Box>
          ))}
        </Box>
      )}
    </>
  );
}

export function EventFrame({
  event,
  status,
  published,
  view,
  roster,
  loading = false,
  partial = false,
  stale = false,
  recent,
  onForget,
  onRetry,
  query,
  onQueryChange,
  onSelect,
  onViewChange,
  renderLocation,
  linkComponent: Link = 'a',
  renderFlag,
  children
}: EventFrameProps) {
  const t = useTranslations('eventPage');
  const ui = useTranslations('pages');
  const locale = useLocale();
  const [map, setMap] = useState(false);
  const Back = useTheme().direction === 'rtl' ? ChevronRight : ChevronLeft;
  const date = new Intl.DateTimeFormat(locale, {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: event.timezone
  }).formatRange(new Date(event.startDate), new Date(event.endDate));
  const showDivision = event.divisions.length > 1 && !view.division;
  // PostgreSQL can serialize a division's COUNT as a string.
  const count = event.divisions.reduce((sum, d) => sum + Number(d.teamCount), 0);
  const showLocation = !!event.coordinates && !!renderLocation;
  const scopedRoster = view.division
    ? roster.filter(item => item.division.id === view.division)
    : roster;
  const visibleTeams = view.team
    ? scopedRoster.filter(item => item.team.slug === view.team)
    : scopedRoster;
  const shortcut = view.team
    ? visibleTeams[0]
    : status === 'active' && scopedRoster.find(item => item.team.slug === recent);
  const unresolvedTeam = !!view.team && !visibleTeams.length;
  const rosterUnavailable = partial && !visibleTeams.length;
  const clearTeam = () => onViewChange({ ...view, team: undefined });

  function renderSection() {
    // Other sections can load independently unless a shared link needs its team resolved first.
    if (view.section !== 'teams' && !unresolvedTeam) return children;
    if (loading) return <Feedback kind="loading" message={ui('teams.loading')} />;
    if (rosterUnavailable) return null;
    return (
      <Roster
        renderFlag={renderFlag}
        slug={event.slug}
        items={visibleTeams}
        selectedTeam={view.team}
        showDivision={showDivision}
        divisionName={event.divisions.find(d => d.id === view.division)?.name}
        linkComponent={Link}
      />
    );
  }

  return (
    <Stack
      sx={{
        minHeight: {
          xs: 'calc(100dvh - ' + headerHeight.xs + 'px)',
          md: 'calc(100dvh - ' + headerHeight.md + 'px)'
        }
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
            href={'/events?season=' + encodeURIComponent(event.seasonSlug)}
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
            <Back sx={{ marginInlineStart: -0.75 }} />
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
          <Box sx={{ minWidth: 0 }}>
            <EventFinder
              roster={scopedRoster}
              loading={loading}
              partial={partial}
              showDivision={showDivision}
              query={query}
              onQueryChange={onQueryChange}
              onSelect={onSelect}
            />
            {unresolvedTeam && !loading && (
              <Button startIcon={<Close />} onClick={clearTeam}>
                {t('clearTeam')}
              </Button>
            )}
            {shortcut && (
              <Stack direction="row" sx={{ alignItems: 'center', gap: 0.5, mt: 0.5 }}>
                <Box
                  component={Link}
                  href={teamHref(shortcut.team.slug, event)}
                  sx={{
                    display: 'flex',
                    alignItems: 'center',
                    flexWrap: 'wrap',
                    gap: 1,
                    color: 'inherit',
                    fontSize: '0.9375rem',
                    minHeight: 44,
                    textDecoration: 'none',
                    '&:hover': { textDecoration: 'underline' }
                  }}
                >
                  <TeamIdentity team={shortcut.team} size="small" />
                  <Box component="span" sx={{ color: 'primary.main' }}>
                    {t(view.team ? 'day' : 'resume')}
                  </Box>
                </Box>
                <IconButton
                  aria-label={view.team ? t('clearTeam') : ui('index.home.forget')}
                  onClick={view.team ? clearTeam : onForget}
                  sx={{ width: 44, height: 44 }}
                >
                  <Close fontSize="small" />
                </IconButton>
              </Stack>
            )}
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
            linkComponent={Link}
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
      <PortalFooter linkComponent={Link} />
    </Stack>
  );
}
