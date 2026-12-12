'use client';

import { useId, useState, type ElementType, type ReactNode } from 'react';
import { useTranslations } from 'next-intl';
import {
  Box,
  Button,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Typography
} from '@mui/material';
import ExpandMore from '@mui/icons-material/ExpandMore';
import ArrowDownward from '@mui/icons-material/ArrowDownward';
import ArrowUpward from '@mui/icons-material/ArrowUpward';
import { visuallyHidden } from '@mui/utils';
import { useAwardTranslations } from '@lems/localization';
import { getEdition } from '@lems/shared/edition';
import {
  formatHeadlineScore,
  getRankingStrategy,
  type RankingStrategy
} from '@lems/shared/utils/robot-game-ranking';
import type { Award, EventDetailsDivision, ScoreboardEntry, Team } from '@lems/types/api/portal';
import { Feedback } from './feedback';
import { teamHref } from './portal-search-targets';
import { TeamIdentity } from './team-identity';
import { controlHeight } from './tokens';

type Division = Pick<EventDetailsDivision, 'id' | 'name' | 'futureEdition'>;
type ResultTeam = Pick<Team, 'id' | 'name' | 'number' | 'slug'> & { logoUrl?: string | null };

// The division API returns null until the first submitted score for a team.
export type ResultScore = Omit<ScoreboardEntry, 'scores'> & {
  scores: ScoreboardEntry['scores'] | null;
};

export interface ResultRequest {
  kind: 'scoreboard' | 'awards';
  division: Division;
  teamsById: ReadonlyMap<string, ResultTeam>;
  eventSlug: string;
  linkComponent: ElementType;
  selectedTeam?: string;
}

export interface EventResultsProps {
  eventSlug: string;
  divisions: Division[];
  divisionName?: string;
  teams: ResultTeam[];
  published: boolean;
  completed: boolean;
  showAwards: boolean;
  selectedTeam?: string;
  linkComponent?: ElementType;
  renderPanel: (request: ResultRequest) => ReactNode;
}

export function EventResults({
  eventSlug,
  divisions,
  divisionName,
  teams,
  published,
  completed,
  showAwards,
  selectedTeam,
  linkComponent = 'a',
  renderPanel
}: EventResultsProps) {
  const t = useTranslations('eventResults');
  const day = useTranslations('teamDay');
  const teamsById = new Map(teams.map(team => [team.id, team]));
  const kind = published && showAwards ? 'awards' : 'scoreboard';

  return (
    <Stack component="section" sx={{ gap: 2, minWidth: 0 }}>
      <Typography variant="h2" component="h2" sx={{ overflowWrap: 'anywhere' }}>
        {t(kind)}
        {divisionName && (
          <Box
            component="span"
            sx={{ color: 'text.secondary', fontSize: '0.8em', fontWeight: 400 }}
          >
            {' · '}
            <bdi>{divisionName}</bdi>
          </Box>
        )}
      </Typography>
      {completed && !published && <Typography color="text.secondary">{day('pending')}</Typography>}
      {!divisions.length && <EmptyResults kind={kind} />}
      {divisions.map((division, index) => {
        const next = divisions[index + 1];
        const target = next ?? divisions[0];
        return (
          <Box key={division.id} sx={{ minWidth: 0 }}>
            {divisions.length > 1 && (
              <Stack
                direction="row"
                sx={{
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  flexWrap: 'wrap',
                  columnGap: 2,
                  mb: 1
                }}
              >
                <Typography
                  id={kind + '-' + division.id}
                  tabIndex={-1}
                  variant="h5"
                  component="h3"
                  sx={{
                    scrollMarginBlockStart: 'calc(var(--event-menu-height, 0px) + 16px)',
                    overflowWrap: 'anywhere'
                  }}
                >
                  <bdi>{division.name}</bdi>
                </Typography>
                {kind === 'scoreboard' && (
                  <Button
                    component="a"
                    href={'#scoreboard-' + target.id}
                    aria-label={t(kind) + ' - ' + target.name}
                    endIcon={next ? <ArrowDownward /> : <ArrowUpward />}
                    sx={{ px: 0, minHeight: controlHeight, overflowWrap: 'anywhere' }}
                  >
                    <bdi>{target.name}</bdi>
                  </Button>
                )}
              </Stack>
            )}
            {renderPanel({ kind, division, teamsById, eventSlug, linkComponent, selectedTeam })}
          </Box>
        );
      })}
    </Stack>
  );
}

function EmptyResults({ kind }: Pick<ResultRequest, 'kind'>) {
  const t = useTranslations('eventResults');
  return (
    <Typography role="status" color="text.secondary">
      {t(kind === 'awards' ? 'emptyAwards' : 'emptyScores')}
    </Typography>
  );
}

interface ResultPanelProps extends ResultRequest {
  scores?: ResultScore[];
  awards?: Award[] | null;
  error?: boolean;
  onRetry: () => void;
}

export function ResultPanel({ scores, awards, error, onRetry, ...request }: ResultPanelProps) {
  const t = useTranslations('eventResults');
  const season = useTranslations('pages.season');
  const isAwards = request.kind === 'awards';
  const loaded = (isAwards ? awards : scores) !== undefined;
  if (!loaded && !error) return <Feedback kind="loading" message={t(request.kind)} />;

  return (
    <Stack sx={{ gap: 1.5 }}>
      {error && (
        <Feedback
          kind="error"
          message={t(loaded ? 'stale' : isAwards ? 'awardError' : 'scoreError')}
          action={{ label: season('retry'), onClick: onRetry }}
        />
      )}
      {loaded &&
        (isAwards ? (
          <Awards {...request} awards={awards ?? []} />
        ) : (
          <Standings {...request} scores={scores ?? []} />
        ))}
    </Stack>
  );
}

function TeamLink({
  team,
  eventSlug,
  linkComponent: Link
}: Pick<ResultRequest, 'eventSlug' | 'linkComponent'> & { team: ResultTeam }) {
  return (
    <Box
      component={Link}
      href={teamHref(team.slug, { slug: eventSlug })}
      sx={{
        display: 'inline-flex',
        alignItems: 'center',
        minHeight: controlHeight,
        minWidth: 0,
        maxWidth: '100%',
        verticalAlign: 'middle',
        color: 'text.primary',
        textDecoration: 'none',
        '&:hover': { textDecoration: 'underline' }
      }}
    >
      <TeamIdentity team={team} size="small" />
    </Box>
  );
}

function Standings({ scores, ...request }: ResultRequest & { scores: ResultScore[] }) {
  const t = useTranslations('eventResults');
  if (!scores.some(entry => entry.maxScore != null)) return <EmptyResults kind="scoreboard" />;

  const strategy = getRankingStrategy(getEdition(request.division));
  // The API assigns tied ranks and the edition-specific headline score.
  const ordered = [...scores].sort(
    (a, b) => (a.robotGameRank ?? Infinity) - (b.robotGameRank ?? Infinity)
  );

  return (
    <Table
      size="small"
      stickyHeader
      aria-label={t('scoreboard') + ' - ' + request.division.name}
      sx={{
        tableLayout: 'fixed',
        fontVariantNumeric: 'tabular-nums',
        '& td, & th': { px: 0.5, py: 0.75, borderColor: 'divider', overflowWrap: 'anywhere' },
        '& thead th': {
          top: 'var(--event-menu-height, 0px)',
          color: 'text.secondary',
          fontWeight: 500,
          fontSize: '0.875rem'
        },
        '& tbody tr, & tbody a, & tbody button': {
          scrollMarginBlockStart: 'calc(var(--event-menu-height, 0px) + 4rem)'
        }
      }}
    >
      <TableHead>
        <TableRow>
          <TableCell scope="col" align="center" sx={{ width: { xs: 44, sm: 72 } }}>
            <Box component="span" sx={{ display: { xs: 'none', sm: 'inline' } }}>
              {t('rank')}
            </Box>
            <Box component="span" sx={{ display: { xs: 'inline', sm: 'none' } }}>
              <span aria-hidden>#</span>
              <Box component="span" sx={visuallyHidden}>
                {t('rank')}
              </Box>
            </Box>
          </TableCell>
          <TableCell scope="col" sx={{ textAlign: 'start' }}>
            {t('team')}
          </TableCell>
          <TableCell scope="col" sx={{ textAlign: 'end', width: { xs: 96, sm: 160 } }}>
            {t(strategy)}
          </TableCell>
        </TableRow>
      </TableHead>
      <TableBody>
        {ordered.map(entry => (
          <TeamScore key={entry.team.id} {...request} entry={entry} strategy={strategy} />
        ))}
      </TableBody>
    </Table>
  );
}

// A stable callback ref runs on selection or mount, not on score refresh.
function revealTeam(row: HTMLTableRowElement | null) {
  if (!row) return;
  const { top, bottom } = row.getBoundingClientRect();
  const viewport = window.visualViewport;
  const start = viewport?.offsetTop ?? 0;
  const end = start + (viewport?.height ?? window.innerHeight);
  const headerBottom = row.closest('table')?.tHead?.getBoundingClientRect().bottom ?? start;
  if (top >= Math.max(start, headerBottom) && bottom <= end) return;
  row.focus({ preventScroll: true });
  row.scrollIntoView({ block: 'nearest' });
}

function TeamScore({
  entry,
  strategy,
  teamsById,
  selectedTeam,
  ...links
}: ResultRequest & { entry: ResultScore; strategy: RankingStrategy }) {
  const t = useTranslations('eventResults');
  const [open, setOpen] = useState(false);
  const detailsId = useId();
  const team = teamsById.get(entry.team.id) ?? entry.team;
  const selected = selectedTeam === team.slug;
  const score = entry.maxScore == null ? null : formatHeadlineScore(entry.maxScore, strategy);
  const scores = entry.scores ?? [];
  const expandable = scores.some(value => value != null);
  const rounds = open ? scores.map((value, index) => ({ number: index + 1, value })) : [];
  const missing = (
    <>
      <span aria-hidden>-</span>
      <Box component="span" sx={visuallyHidden}>
        {t('missing')}
      </Box>
    </>
  );

  return (
    <>
      <TableRow
        ref={selected ? revealTeam : undefined}
        id={'result-' + team.slug}
        tabIndex={-1}
        aria-current={selected || undefined}
        sx={{
          bgcolor: selected ? 'action.selected' : undefined,
          '&:focus': { outline: '2px solid', outlineColor: 'primary.main', outlineOffset: -2 }
        }}
      >
        <TableCell align="center" sx={{ fontSize: '1rem' }}>
          {entry.robotGameRank ?? '-'}
        </TableCell>
        <TableCell component="th" scope="row" sx={{ textAlign: 'start' }}>
          <TeamLink {...links} team={team} />
        </TableCell>
        <TableCell sx={{ textAlign: 'end' }}>
          {expandable ? (
            <Button
              aria-expanded={open}
              aria-controls={open ? detailsId : undefined}
              aria-label={[score, t('details', { team: String(team.number) })].join(' - ')}
              onClick={() => setOpen(!open)}
              sx={{
                minHeight: controlHeight,
                minWidth: controlHeight,
                gap: 0.5,
                p: 0,
                fontSize: '1rem',
                fontWeight: 700,
                color: 'text.primary',
                '&:hover': { color: 'primary.main' }
              }}
            >
              <bdi dir="ltr">{score ?? missing}</bdi>
              <ExpandMore
                color="primary"
                fontSize="small"
                sx={{ transform: open ? 'rotate(180deg)' : undefined }}
              />
            </Button>
          ) : (
            <Box component="span" sx={{ paddingInlineEnd: 3 }}>
              {score ?? missing}
            </Box>
          )}
        </TableCell>
      </TableRow>
      {expandable && open && (
        <TableRow id={detailsId} sx={{ bgcolor: 'action.hover' }}>
          <TableCell colSpan={3}>
            <Box
              component="dl"
              sx={{
                m: 0,
                py: 0.75,
                display: 'flex',
                gap: 2,
                justifyContent: 'space-around',
                flexWrap: 'wrap',
                textAlign: 'center'
              }}
            >
              {rounds.map(round => (
                <Box component="div" key={round.number}>
                  <Typography component="dt" variant="body2" color="text.secondary">
                    {t('round', { number: round.number })}
                  </Typography>
                  <Typography component="dd" sx={{ m: 0, fontWeight: 600 }}>
                    {round.value ?? missing}
                  </Typography>
                </Box>
              ))}
            </Box>
          </TableCell>
        </TableRow>
      )}
    </>
  );
}

function groupAwards(awards: Award[]) {
  const groups = new Map<string, Award[]>();
  for (const award of awards) {
    if (!award.winner) continue;
    const group = groups.get(award.name);
    if (group) group.push(award);
    else groups.set(award.name, [award]);
  }
  const names = [...groups.keys()];
  if (groups.has('advancement') && groups.has('champions')) {
    names.splice(names.indexOf('advancement'), 1);
    names.splice(names.indexOf('champions'), 0, 'advancement');
  }
  return names.map(name => ({
    name,
    winners: groups.get(name)!.sort((a, b) => a.place - b.place)
  }));
}

function Awards({
  awards,
  division,
  teamsById,
  selectedTeam,
  ...links
}: ResultRequest & { awards: Award[] }) {
  const { getName } = useAwardTranslations(getEdition(division));
  const t = useTranslations('eventResults');
  const labels = useTranslations('pages.team-in-event.awards');
  const groups = groupAwards(awards);
  if (!groups.length) return <EmptyResults kind="awards" />;

  return (
    <Box component="dl" sx={{ m: 0 }}>
      {groups.map(({ name, winners }) => (
        <Box
          key={name}
          sx={{
            display: 'grid',
            gridTemplateColumns: { xs: 'minmax(0,1fr)', sm: 'minmax(0, 35%) minmax(0, 1fr)' },
            columnGap: 2,
            py: 1,
            borderBlockStart: '1px solid',
            borderColor: 'divider',
            overflowWrap: 'anywhere'
          }}
        >
          <Typography component="dt" sx={{ fontWeight: 600, py: 1.25 }}>
            {getName(name)}
          </Typography>
          {winners.map(award => {
            const team =
              award.type === 'TEAM' && award.winner ? teamsById.get(award.winner) : undefined;
            const selected = team && team.slug === selectedTeam;
            return (
              <Stack
                key={award.id}
                component="dd"
                direction="row"
                sx={{
                  m: 0,
                  minHeight: controlHeight,
                  gridColumn: { sm: 2 },
                  gap: 1,
                  flexWrap: 'wrap',
                  alignItems: 'center',
                  bgcolor: selected ? 'action.selected' : undefined
                }}
              >
                {award.showPlaces && (
                  <Typography component="span" variant="body2" color="text.secondary">
                    {labels('place', { place: award.place })}
                  </Typography>
                )}
                {team ? (
                  <TeamLink {...links} team={team} />
                ) : (
                  <bdi>{award.type === 'PERSONAL' ? award.winner : t('unknownTeam')}</bdi>
                )}
              </Stack>
            );
          })}
        </Box>
      ))}
    </Box>
  );
}
