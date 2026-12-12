import express, { Request, NextFunction, Response } from 'express';
import { Season } from '@lems/database';
import { TeamEventResult } from '@lems/types/api/portal';
import db from '../../../lib/database';
import { makePortalEventResponse } from '../events/util';
import { makePortalSeasonResponse } from '../seasons/util';
import { attachTeam } from '../middleware/attach-team';
import { PortalTeamRequest } from '../../../types/express';
import { getTeamRankingData } from '../utils/ranking-calculator';
import { asHandler, asMiddleware } from '../../../types/express-handlers';
import { makePortalTeamList, makePortalTeamSummaryResponse, normalizeTeamSearch } from './util';

const router = express.Router({ mergeParams: true });

router.get('/', async (req: Request, res: Response) => {
  const { page, region, search } = req.query;

  const searchQuery = search ? normalizeTeamSearch(String(search)) : undefined;
  const regionFilter = region ? String(region) : undefined;

  if (searchQuery && searchQuery.length < 2) {
    res.status(400).json({ error: 'Search query must be at least 2 characters long' });
    return;
  }

  if (searchQuery) {
    const pageNumber = page ? parseInt(page as string, 10) : undefined;

    if (pageNumber !== undefined && (isNaN(pageNumber) || pageNumber < 1)) {
      res.status(400).json({ error: 'Invalid page number' });
      return;
    }

    const [teams, numberOfPages] = await Promise.all([
      db.teams.search(searchQuery, { page: pageNumber, region: regionFilter }),
      db.teams.searchNumberOfPages(searchQuery, regionFilter)
    ]);
    res.status(200).json({ teams: await makePortalTeamList(teams), numberOfPages });
    return;
  }

  const numberOfPages = await db.teams.numberOfPages(regionFilter);

  if (!page) {
    const teams = await db.teams.getAll();
    res.status(200).json({ teams: await makePortalTeamList(teams), numberOfPages });
    return;
  }

  const pageNumber = parseInt(page as string, 10);

  if (isNaN(pageNumber) || pageNumber < 1) {
    res.status(400).json({ error: 'Invalid page number' });
    return;
  }

  const teams = await db.teams.getPage(pageNumber, regionFilter);
  res.status(200).json({ teams: await makePortalTeamList(teams), numberOfPages });
});

router.get('/regions', async (_req: Request, res: Response) => {
  const regions = await db.teams.getRegions();
  res.status(200).json(regions);
});

router.use('/:teamSlug', attachTeam());

async function visibleTeamEvents(teamId: string, seasonId?: string) {
  const events = await db.events.byTeam(teamId).getAllSummaries();
  return events.filter(event => event.visible && (!seasonId || event.season_id === seasonId));
}

async function visibleTeamSeasons(teamId: string) {
  const [events, seasons] = await Promise.all([visibleTeamEvents(teamId), db.seasons.getAll()]);
  const ids = new Set(events.map(event => event.season_id));
  return seasons.filter(season => ids.has(season.id)).map(makePortalSeasonResponse);
}

/**
 * Returns a team, as well as the latest season they competed at
 */
router.get(
  '/:teamSlug/summary',
  asHandler<PortalTeamRequest>(async (req, res: Response) => {
    const team = await db.teams.byId(req.teamId).get();
    if (!team) {
      res.status(404).json({ error: 'Team not found' });
      return;
    }

    const [latest] = await visibleTeamSeasons(req.teamId);
    res.json(makePortalTeamSummaryResponse(team, latest ?? null));
  })
);

/**
 * Returns the seasons a team competed at
 */
router.get(
  '/:teamSlug/seasons',
  asHandler<PortalTeamRequest>(async (req, res: Response) => {
    res.json(await visibleTeamSeasons(req.teamId));
  })
);

type PortalTeamWithSeasonRequest = PortalTeamRequest & { seasonId?: string };

const seasonFilter = async (
  req: PortalTeamWithSeasonRequest,
  res: Response,
  next: NextFunction
) => {
  const { season: seasonSlug } = req.query;

  let season: Season | null = null;
  if (seasonSlug && typeof seasonSlug === 'string') {
    if (seasonSlug === 'latest') {
      season = await db.seasons.getCurrent();
    } else {
      season = await db.seasons.bySlug(seasonSlug).get();
      if (!season) {
        res.status(404).json({ message: 'Season not found' });
        return;
      }
    }
  }

  req.seasonId = season ? season.id : undefined;
  next();
};

/**
 * Returns the events a team has competed at, optionally filtered by season
 */
router.get(
  '/:teamSlug/events',
  asMiddleware<PortalTeamWithSeasonRequest>(seasonFilter),
  asHandler<PortalTeamWithSeasonRequest>(async (req, res) => {
    const teamEvents = await visibleTeamEvents(req.teamId, req.seasonId);

    res.status(200).json(teamEvents.map(makePortalEventResponse));
  })
);

/**
 * Returns the event results for a team, optionally filtered by season
 */
router.get(
  '/:teamSlug/events/results',
  asMiddleware<PortalTeamWithSeasonRequest>(seasonFilter),
  asHandler<PortalTeamWithSeasonRequest>(async (req, res) => {
    const teamEvents = await visibleTeamEvents(req.teamId, req.seasonId);

    const eventResults: TeamEventResult[] = [];

    for (const event of teamEvents) {
      const eventResult: TeamEventResult = {
        eventName: event.name,
        eventSlug: event.slug,
        eventDate: event.date,
        endDate: event.end_date,
        timezone: event.timezone,
        completed: event.completed,
        published: event.published,
        results: null
      };

      if (!event.published) {
        eventResults.push(eventResult);
        continue;
      }

      // TODO: This isn't the most efficient way to check division registration,
      // we should improve this sometime by batch-requesting
      const teamDivision = await db.teams.byId(req.teamId).isInEvent(event.id);
      if (!teamDivision) {
        eventResults.push(eventResult);
        continue;
      }

      const awards = await db.awards.byDivisionId(teamDivision).getAll();
      const teamAwards = awards.filter(award => award.winner_id === req.teamId);

      const matches = await db.robotGameMatches.byDivision(teamDivision).getByTeam(req.teamId);
      const rankingMatches = matches.filter(match => match.stage === 'RANKING');

      // Use the same submitted scoresheets for the displayed scores and their rank.
      const { rankingData } = await getTeamRankingData(teamDivision, req.teamId, 'RANKING');
      const scoresByRound = new Map(rankingData?.scoresWithRounds.map(s => [s.round, s.score]));

      const teamMatchResults = rankingMatches
        .map(match => ({
          number: match.round,
          score: scoresByRound.get(match.round)
        }))
        .filter((match): match is { number: number; score: number } => match.score != null);

      const division = event.divisions.find(division => division.id === teamDivision);

      eventResult.results = {
        awards: teamAwards.map(award => ({
          name: award.name,
          place: award.show_places ? award.place : null
        })),
        matches: teamMatchResults,
        robotGameRank: rankingData?.rank ?? null,
        futureEdition: division?.futureEdition ?? false
      };

      eventResults.push(eventResult);
    }

    res.status(200).json(eventResults);
  })
);

export default router;
