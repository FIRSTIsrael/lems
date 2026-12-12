'use client';

import type { ElementType, ReactNode } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { Avatar, Box, Chip, Stack, Typography, useTheme } from '@mui/material';
import CalendarTodayOutlined from '@mui/icons-material/CalendarTodayOutlined';
import CelebrationOutlined from '@mui/icons-material/CelebrationOutlined';
import ChevronLeft from '@mui/icons-material/ChevronLeft';
import ChevronRight from '@mui/icons-material/ChevronRight';
import GroupsOutlined from '@mui/icons-material/GroupsOutlined';
import LocationOnOutlined from '@mui/icons-material/LocationOnOutlined';
import { visuallyHidden } from '@mui/utils';
import type { EventSummary, Team } from '@lems/types/api/portal';
import { teamHref, type TodayEvent } from './portal-search-targets';

export function DirectoryList({ children }: { children: ReactNode }) {
  return (
    <Box
      component="ul"
      sx={{
        m: 0,
        p: 0,
        listStyle: 'none',
        bgcolor: 'background.paper',
        border: '1px solid',
        borderColor: 'divider',
        borderRadius: 1,
        '& > li + li': { borderBlockStart: '1px solid', borderColor: 'divider' }
      }}
    >
      {children}
    </Box>
  );
}

interface RowProps {
  linkComponent?: ElementType;
  flag?: ReactNode;
}

function DirectoryRow({
  linkComponent = 'a',
  href,
  action,
  children
}: Pick<RowProps, 'linkComponent'> & { href: string; action?: string; children: ReactNode }) {
  const Chevron = useTheme().direction === 'rtl' ? ChevronLeft : ChevronRight;
  return (
    <li>
      <Box
        component={linkComponent}
        href={href}
        sx={{
          display: 'flex',
          flexDirection: { xs: action ? 'column' : 'row', sm: 'row' },
          alignItems: { xs: action ? 'stretch' : 'center', sm: 'center' },
          gap: { xs: 1, sm: 2 },
          px: { xs: 2, sm: 2.5 },
          py: 2,
          color: 'text.primary',
          borderRadius: 1,
          textDecoration: 'none',
          overflowWrap: 'anywhere',
          '&:hover': { bgcolor: 'action.hover' },
          '&:focus-visible': {
            outline: theme => `3px solid ${theme.palette.primary.main}`,
            outlineOffset: '-3px'
          }
        }}
      >
        <Box sx={{ flex: 1, minWidth: 0 }}>{children}</Box>
        <Typography
          component="span"
          variant="body2"
          sx={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 0.5,
            color: 'primary.main',
            fontWeight: 700
          }}
        >
          {action}
          <Chevron fontSize="small" />
        </Typography>
      </Box>
    </li>
  );
}

function Metadata({ icon, children }: { icon: ReactNode; children: ReactNode }) {
  return (
    <Typography
      component="span"
      variant="body2"
      sx={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 0.75,
        color: 'text.secondary',
        '& > svg, & > img': { flexShrink: 0 }
      }}
    >
      {icon}
      {children}
    </Typography>
  );
}

type EventData = Pick<
  EventSummary,
  | 'slug'
  | 'name'
  | 'startDate'
  | 'timezone'
  | 'location'
  | 'teamsRegistered'
  | 'status'
  | 'official'
  | 'completed'
  | 'published'
>;

function EventStatus({ status, completed }: Pick<EventData, 'status' | 'completed'>) {
  const t = useTranslations('pages.index.events');
  const today = status === 'active';
  if (status === 'past' && !completed) return null;
  const label = today
    ? t('today')
    : status === 'past'
      ? t('status-completed')
      : t('status-upcoming');
  return (
    <Typography
      component="span"
      variant="body2"
      sx={{
        color: today ? 'error.main' : 'text.secondary',
        fontWeight: 600,
        display: 'inline-flex',
        alignItems: 'center',
        gap: 0.75
      }}
    >
      {today && (
        <Box
          component="span"
          sx={{ width: 8, height: 8, bgcolor: 'currentColor', borderRadius: '50%' }}
        />
      )}
      {label}
    </Typography>
  );
}

export function EventRow({
  event,
  linkComponent,
  flag,
  editionBadge
}: RowProps & {
  event: EventData;
  editionBadge?: ReactNode;
}) {
  const locale = useLocale();
  const t = useTranslations('pages.index.events');
  const results = event.status === 'past' && event.published;
  const action =
    event.status === 'active' ? t('view-event') : results ? t('view-results') : t('view-details');
  const startDate = new Date(event.startDate);
  const date = new Intl.DateTimeFormat(locale, {
    dateStyle: 'medium',
    timeZone: event.timezone
  }).format(startDate);

  return (
    <DirectoryRow
      linkComponent={linkComponent}
      href={`/event/${encodeURIComponent(event.slug)}${results ? '?tab=1' : ''}`}
      action={action}
    >
      <Stack useFlexGap sx={{ gap: 1 }}>
        <Stack direction="row" useFlexGap sx={{ alignItems: 'center', flexWrap: 'wrap', gap: 1 }}>
          <Typography
            variant="h6"
            component="span"
            sx={{ fontWeight: 700, width: { xs: '100%', sm: 'auto' }, lineHeight: 1.3 }}
          >
            <bdi>{event.name}</bdi>
          </Typography>
          <EventStatus status={event.status} completed={event.completed} />
          {editionBadge}
          {!event.official && (
            <Chip
              icon={<CelebrationOutlined />}
              label={t('unofficial-event')}
              size="small"
              variant="outlined"
            />
          )}
        </Stack>
        <Stack direction="row" useFlexGap sx={{ flexWrap: 'wrap', columnGap: 2, rowGap: 0.75 }}>
          <Metadata icon={<CalendarTodayOutlined fontSize="small" />}>
            <time dateTime={startDate.toISOString()}>{date}</time>
          </Metadata>
          <Metadata icon={<LocationOnOutlined fontSize="small" />}>
            <bdi>{event.location}</bdi>
            {flag}
          </Metadata>
          <Metadata icon={<GroupsOutlined fontSize="small" />}>
            {t('teams-registered', { count: event.teamsRegistered })}
          </Metadata>
        </Stack>
      </Stack>
    </DirectoryRow>
  );
}

export function TeamNumber({ number }: { number: number }) {
  return (
    <Box
      component="bdi"
      dir="ltr"
      sx={{ color: 'primary.main', fontVariantNumeric: 'tabular-nums', fontWeight: 700 }}
    >
      #{number}
    </Box>
  );
}

type TeamData = Pick<
  Team,
  'slug' | 'name' | 'number' | 'logoUrl' | 'affiliation' | 'city' | 'todayEvents'
> & {
  region?: string;
};

export function TeamIdentity({
  team,
  flag
}: {
  team: Pick<Team, 'name' | 'number' | 'logoUrl'>;
  flag?: ReactNode;
}) {
  const t = useTranslations('pages.team');
  return (
    <Box component="span" sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
      {team.logoUrl && (
        <Avatar
          component="span"
          variant="square"
          src={team.logoUrl}
          alt={t('team-logo-alt', { number: team.number })}
          sx={{
            width: { xs: 48, sm: 64 },
            height: { xs: 48, sm: 64 },
            '& img': { objectFit: 'contain' }
          }}
        />
      )}
      <Box
        component="span"
        sx={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', columnGap: 1, minWidth: 0 }}
      >
        <bdi>{team.name}</bdi>
        <TeamNumber number={team.number} />
        {flag}
      </Box>
    </Box>
  );
}

function TeamLabel({ team, flag }: { team: TeamData; flag?: ReactNode }) {
  return (
    <Typography
      component="span"
      sx={{
        display: 'flex',
        alignItems: 'center',
        flexWrap: 'wrap',
        columnGap: 1,
        fontWeight: 700
      }}
    >
      <bdi dir="ltr">
        {team.region && <>{team.region} </>}
        <TeamNumber number={team.number} />
      </bdi>
      <bdi>{team.name}</bdi>
      {!team.region && flag}
    </Typography>
  );
}

function EventName({ event }: { event: TodayEvent }) {
  return (
    <>
      <bdi>{event.name}</bdi>
      {event.location && event.location !== event.name && (
        <>
          {' '}
          · <bdi>{event.location}</bdi>
        </>
      )}
    </>
  );
}

export function TeamRow({ team, linkComponent, flag }: RowProps & { team: TeamData }) {
  const t = useTranslations('teamSearch');
  const today = team.todayEvents ?? [];
  const identity = <TeamLabel team={team} flag={flag} />;

  if (today.length > 1) {
    return (
      <li>
        <Box sx={{ px: { xs: 2, sm: 2.5 }, pt: 2, overflowWrap: 'anywhere' }}>
          {identity}
          <Typography variant="body2" color="text.secondary">
            {t('choose')}
          </Typography>
        </Box>
        <Box
          component="ul"
          sx={{
            m: 0,
            p: 0,
            listStyle: 'none',
            '& > li + li': { borderBlockStart: '1px solid', borderColor: 'divider' }
          }}
        >
          {today.map(event => (
            <DirectoryRow
              key={event.slug}
              linkComponent={linkComponent}
              href={teamHref(team.slug, event)}
              action={t('schedule')}
            >
              <Box component="span" sx={visuallyHidden}>
                {team.name} {team.region} #{team.number}
              </Box>
              <EventName event={event} />
            </DirectoryRow>
          ))}
        </Box>
      </li>
    );
  }

  const event = today[0];
  return (
    <DirectoryRow
      linkComponent={linkComponent}
      href={teamHref(team.slug, event)}
      action={event ? t('schedule') : undefined}
    >
      {identity}
      <Typography component="span" variant="body2" color="text.secondary">
        {event ? (
          <>
            <Box component="span" sx={{ color: 'primary.dark', fontWeight: 600 }}>
              {t('today')}
            </Box>
            {' · '}
            <EventName event={event} />
          </>
        ) : (
          <>
            <bdi>{team.city}</bdi>
            {team.city && team.affiliation && ' · '}
            <bdi>{team.affiliation}</bdi>
          </>
        )}
      </Typography>
    </DirectoryRow>
  );
}
