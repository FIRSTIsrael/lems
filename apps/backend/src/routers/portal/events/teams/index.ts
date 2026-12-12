import express, { Response } from 'express';
import type { EventSettings } from '@lems/database';
import type { TeamAtEventData, TeamRobotPerformance } from '@lems/types/api/portal';
import { getEdition } from '@lems/shared/edition';
import db from '../../../../lib/database';
import { PortalTeamAtEventRequest } from '../../../../types/express';
import { attachTeamAtEvent } from '../../middleware/attach-team-at-event';
import { makePortalAwardsResponse, makePortalDivisionResponse } from '../../divisions/util';
import { makePortalTeamResponse } from '../../teams/util';
import { getTeamRankingData } from '../../utils/ranking-calculator';
import { asHandler } from '../../../../types/express-handlers';
import {
  makePortalTeamJudgingSessionResponse,
  makePortalTeamRobotGameMatchResponse,
  makeAgendaResponse
} from './util';

const router = express.Router({ mergeParams: true });

router.use('/:teamSlug', attachTeamAtEvent());

router.get(
  '/:teamSlug',
  asHandler<PortalTeamAtEventRequest>(async (req, res: Response) => {
    const team = await db.teams.byId(req.teamId).get();
    if (!team) {
      res.status(404).json({ error: 'Team not found' });
      return;
    }
    const division = await db.divisions.byId(req.divisionId).get();
    if (!division) {
      res.status(404).json({ error: 'Division not found' });
      return;
    }
    const event = await db.events.byId(division.event_id).getWithSeasonSlug();
    if (!event) {
      res.status(404).json({ error: 'Event not found' });
      return;
    }

    const settings: EventSettings = res.locals.eventSettings;
    res.json({
      team: makePortalTeamResponse(team),
      event: {
        id: event.id,
        name: event.name,
        slug: event.slug,
        seasonSlug: event.season_slug,
        timezone: event.timezone,
        startDate: event.start_date,
        endDate: event.end_date,
        completed: settings.completed,
        published: settings.published
      },
      division: makePortalDivisionResponse(division)
    } satisfies TeamAtEventData);
  })
);

router.get(
  '/:teamSlug/activities',
  asHandler<PortalTeamAtEventRequest>(async (req, res: Response) => {
    const [
      division,
      divisionTeams,
      session,
      rooms,
      matches,
      tables,
      agendaPublic,
      agendaTeams,
      practiceAssignments
    ] = await Promise.all([
      db.divisions.byId(req.divisionId).get(),
      db.teams.byDivisionId(req.divisionId).getAll(),
      db.judgingSessions.byDivision(req.divisionId).getByTeam(req.teamId),
      db.rooms.byDivisionId(req.divisionId).getAll(),
      db.robotGameMatches.byDivision(req.divisionId).getByTeam(req.teamId),
      db.tables.byDivisionId(req.divisionId).getAll(),
      db.divisions.byId(req.divisionId).agenda().getAll('public'),
      db.divisions.byId(req.divisionId).agenda().getAll('teams'),
      db.divisions.byId(req.divisionId).practiceTables().getTeamAssignments(req.teamId)
    ]);

    if (!division) {
      res.status(404).json({ error: 'Division not found' });
      return;
    }
    const edition = getEdition(division);

    const agenda = [...agendaPublic, ...agendaTeams];

    // Format practice table assignments with ISO datetime strings
    const formattedPracticeAssignments = practiceAssignments.map(a => ({
      id: a.id,
      tableNumber: a.table_number + 1, // stored 0-based; every view displays it 1-based
      startTime: a.start_time.toISOString(),
      endTime: a.end_time.toISOString(),
      side: a.side
    }));

    res.json({
      session: session ? makePortalTeamJudgingSessionResponse(req.teamId, session, rooms) : null,
      matches: matches
        .filter(match => match.stage !== 'TEST')
        .map(match =>
          makePortalTeamRobotGameMatchResponse(req.teamId, match, tables, divisionTeams, edition)
        ),
      agenda: agenda.map(a => makeAgendaResponse(a)),
      practiceAssignments: formattedPracticeAssignments
    });
  })
);

router.get(
  '/:teamSlug/awards',
  asHandler<PortalTeamAtEventRequest>(async (req, res: Response) => {
    const eventSettings: EventSettings = res.locals.eventSettings;
    if (!eventSettings.published) {
      res.status(200).json([]);
      return;
    }

    const teamAwards = await db.awards.byDivisionId(req.divisionId).getByTeam(req.teamId);
    res.status(200).json(teamAwards.map(makePortalAwardsResponse));
  })
);

router.get(
  '/:teamSlug/robot-performance',
  asHandler<PortalTeamAtEventRequest>(async (req, res: Response) => {
    const settings: EventSettings = res.locals.eventSettings;
    const { stage, rankingData } = await getTeamRankingData(
      req.divisionId,
      req.teamId,
      settings.completed || settings.published ? 'RANKING' : undefined
    );
    res.status(200).json({
      stage,
      scores: rankingData?.scores ?? [],
      highestScore: rankingData?.maxScore ?? null,
      robotGameRank: rankingData?.rank ?? null
    } satisfies TeamRobotPerformance);
  })
);

export default router;
