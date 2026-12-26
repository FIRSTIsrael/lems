import express, { Response } from 'express';
import type { EventSettings } from '@lems/database';
import type { ScoreboardEntry } from '@lems/types/api/portal';
import db from '../../../lib/database';
import { PortalDivisionRequest } from '../../../types/express';
import { attachDivision } from '../middleware/attach-division';
import { makePortalTeamResponse } from '../teams/util';
import { calculateRobotGameRankings } from '../utils/ranking-calculator';
import { asHandler } from '../../../types/express-handlers';
import {
  makePortalDivisionResponse,
  makePortalJudgingSessionResponse,
  makePortalAwardsResponse,
  makePortalMatchResponse,
  makePortalAgendaResponse
} from './util';
import practiceTablesRouter from './practice-tables';

const router = express.Router({ mergeParams: true });

router.use('/:divisionId', attachDivision());
router.use('/:divisionId/practice-tables', practiceTablesRouter);

router.get(
  '/:divisionId',
  asHandler<PortalDivisionRequest>(async (req, res: Response) => {
    const division = await db.divisions.byId(req.divisionId).get();
    if (!division) {
      res.status(404).json({ error: 'Division not found' });
      return;
    }
    res.status(200).json(makePortalDivisionResponse(division));
  })
);

router.get(
  '/:divisionId/teams',
  asHandler<PortalDivisionRequest>(async (req, res: Response) => {
    const divisionId = req.divisionId;
    const teams = await db.teams.byDivisionId(divisionId).getAll();
    res.status(200).json(teams.map(makePortalTeamResponse));
  })
);

router.get(
  '/:divisionId/schedule/judging',
  asHandler<PortalDivisionRequest>(async (req, res: Response) => {
    const teams = await db.teams.byDivisionId(req.divisionId).getAll();
    const rooms = await db.rooms.byDivisionId(req.divisionId).getAll();
    const judgingSchedule = await db.judgingSessions.byDivision(req.divisionId).getAll();

    const sessions = judgingSchedule.map(session =>
      makePortalJudgingSessionResponse(session, rooms, teams)
    );
    res.status(200).json(sessions);
  })
);

router.get(
  '/:divisionId/schedule/field',
  asHandler<PortalDivisionRequest>(async (req, res: Response) => {
    const teams = await db.teams.byDivisionId(req.divisionId).getAll();
    const tables = await db.tables.byDivisionId(req.divisionId).getAll();
    const fieldSchedule = await db.robotGameMatches.byDivision(req.divisionId).getAll();

    const matches = fieldSchedule.map(match => makePortalMatchResponse(match, tables, teams));
    res.status(200).json(matches);
  })
);

router.get(
  '/:divisionId/agenda',
  asHandler<PortalDivisionRequest>(async (req, res: Response) => {
    const agendaPublic = await db.divisions.byId(req.divisionId).agenda().getAll('public');
    const agendaTeams = await db.divisions.byId(req.divisionId).agenda().getAll('teams');
    const agenda = [...agendaPublic, ...agendaTeams].sort(
      (a, b) => a.start_time.getTime() - b.start_time.getTime()
    );

    res.status(200).json(agenda.map(makePortalAgendaResponse));
  })
);

router.get(
  '/:divisionId/scoreboard',
  asHandler<PortalDivisionRequest>(async (req, res: Response) => {
    const teams = await db.teams.byDivisionId(req.divisionId).getAll();
    const settings: EventSettings = res.locals.eventSettings;
    const { stage, rankings } = await calculateRobotGameRankings(
      req.divisionId,
      settings.completed || settings.published ? 'RANKING' : undefined
    );

    const scoreboard = teams.map<ScoreboardEntry>(team => {
      const rankingData = rankings.get(team.id);

      const scores = rankingData?.scores ?? [];

      return {
        stage,
        team: {
          id: team.id,
          name: team.name,
          number: team.number,
          affiliation: team.affiliation,
          city: team.city,
          region: team.region,
          slug: `${team.region}-${team.number}`.toUpperCase()
        },
        robotGameRank: rankingData?.rank ?? null,
        maxScore: rankingData?.maxScore ?? null,
        scores: scores.some(score => score != null) ? scores : null
      };
    });

    res.status(200).json(scoreboard);
  })
);

router.get(
  '/:divisionId/awards',
  asHandler<PortalDivisionRequest>(async (req, res: Response) => {
    const division = await db.divisions.byId(req.divisionId).get();
    if (!division) {
      res.status(404).json({ error: 'Division not found' });
      return;
    }
    const eventSettings = await db.events.byId(division.event_id).getSettings();

    if (!eventSettings?.published) {
      res.status(200).json(null);
      return;
    }

    const awards = await db.awards.byDivisionId(req.divisionId).getAll();
    res.status(200).json(awards.map(makePortalAwardsResponse));
  })
);

export default router;
