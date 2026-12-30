import express from 'express';
import { SchedulerRequest } from '@lems/types/api/scheduler';
import { getEdition } from '@lems/shared/edition';
import { getMinimumJudgingSessionLength } from '@lems/shared/judging';
import db from '../../../../../lib/database';
import { AdminDivisionRequest } from '../../../../../types/express';
import { requirePermission } from '../../../middleware/require-permission';
import { asHandler } from '../../../../../types/express-handlers';
import {
  makeAdminJudgingSessionResponse,
  makeAdminJudgingRoomResponse,
  makeAdminRobotGameMatchResponse
} from './util';
import agendaRouter from './agenda';
import replaceTeamRouter from './replace-team';

const router = express.Router({ mergeParams: true });

const SCHEDULER_DOMAIN = process.env.SCHEDULER_URL;
if (!SCHEDULER_DOMAIN) throw new Error('SCHEDULER_URL is not configured');

router.use('/agenda', agendaRouter);
router.use('/replace-team', replaceTeamRouter);

/** Returns an error message if the judging session cannot fit the edition's fixed stages. */
const validateJudgingSessionLength = async (
  divisionId: string,
  settings: SchedulerRequest
): Promise<string | null> => {
  const division = await db.divisions.byId(divisionId).get();
  if (!division) return 'Division not found';
  const minimum = getMinimumJudgingSessionLength(getEdition(division));
  if (settings.judging_session_length_seconds < minimum) {
    return `Judging session length must be at least ${minimum / 60} minutes for this edition`;
  }
  return null;
};

router.post(
  '/validate',
  requirePermission('MANAGE_EVENT_DETAILS'),
  asHandler<AdminDivisionRequest>(async (req, res) => {
    try {
      const settings: SchedulerRequest = req.body;

      if (!settings) {
        res.status(400).json({ error: 'Settings are required' });
        return;
      }

      const sessionLengthError = await validateJudgingSessionLength(req.divisionId, settings);
      if (sessionLengthError) {
        res.status(400).json({ error: sessionLengthError });
        return;
      }

      const response = await fetch(`${SCHEDULER_DOMAIN}/scheduler/validate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(settings)
      });

      const data = await response.json();
      if (data.is_valid) {
        res.status(200).json(data);
        return;
      }

      res.status(400).json(data);
    } catch (error) {
      console.log('❌ Error validating schedule');
      console.debug(error);
      res.status(500).json({ error: 'INTERNAL_SERVER_ERROR' });
    }
  })
);

router.post(
  '/generate',
  requirePermission('MANAGE_EVENT_DETAILS'),
  asHandler<AdminDivisionRequest>(async (req, res) => {
    try {
      const settings: SchedulerRequest = req.body;

      if (!settings) {
        res.status(400).json({ error: 'Settings are required' });
        return;
      }

      const sessionLengthError = await validateJudgingSessionLength(req.divisionId, settings);
      if (sessionLengthError) {
        res.status(400).json({ error: sessionLengthError });
        return;
      }

      const response = await fetch(`${SCHEDULER_DOMAIN}/scheduler`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(settings)
      });

      const data = await response.json();
      if (response.ok) {
        res.status(200).json(data);
        return;
      }

      res.status(400).json(data);
    } catch (error) {
      console.log('❌ Error validating schedule');
      console.debug(error);
      res.status(500).json({ error: 'INTERNAL_SERVER_ERROR' });
    }
  })
);

router.delete(
  '/',
  requirePermission('MANAGE_EVENT_DETAILS'),
  asHandler<AdminDivisionRequest>(async (req, res) => {
    try {
      await Promise.all([
        db.judgingSessions.byDivision(req.divisionId).deleteAll(),
        db.rubrics.byDivision(req.divisionId).deleteAll(),

        db.robotGameMatches.byDivision(req.divisionId).deleteAll(),
        db.scoresheets.byDivision(req.divisionId).deleteAll(),

        db.judgingDeliberations.byDivision(req.divisionId).deleteAll(),
        db.finalDeliberations.byDivision(req.divisionId).delete(),

        db.divisions.byId(req.divisionId).agenda().delete(),
        db.divisions.byId(req.divisionId).update({ has_schedule: false })
      ]);

      res.status(200).json({ ok: true });
    } catch (error) {
      console.error('Error deleting division schedule:', error);
      res.status(500).json({ error: 'Failed to delete division schedule' });
    }
  })
);

router.get(
  '/teams/:teamId',
  requirePermission('MANAGE_EVENT_DETAILS'),
  asHandler<AdminDivisionRequest>(async (req, res) => {
    try {
      const { teamId } = req.params;
      if (!teamId || typeof teamId !== 'string') {
        res.status(400).json({ error: 'TEAM_ID_REQUIRED' });
        return;
      }

      const team = await db.teams.byId(teamId).get();
      if (!team) {
        res.status(404).json({ error: 'Team not found' });
        return;
      }

      const isInDivision = await db.teams.byId(teamId).isInDivision(req.divisionId);
      if (!isInDivision) {
        res.status(403).json({ error: 'Team not in this division' });
        return;
      }

      const judgingSession = await db.judgingSessions.byDivision(req.divisionId).getByTeam(teamId);

      const matches = await db.robotGameMatches.byDivision(req.divisionId).getByTeam(teamId);

      res.status(200).json({
        team,
        judgingSession: judgingSession ? makeAdminJudgingSessionResponse(judgingSession) : null,
        matches: matches.map(makeAdminRobotGameMatchResponse)
      });
    } catch (error) {
      console.error('Error fetching team schedule:', error);
      res.status(500).json({ error: 'Failed to fetch team schedule' });
    }
  })
);

router.get(
  '/judging-sessions',
  requirePermission('MANAGE_EVENT_DETAILS'),
  asHandler<AdminDivisionRequest>(async (req, res) => {
    try {
      const sessions = await db.judgingSessions.byDivision(req.divisionId).getAll();
      const rooms = await db.rooms.byDivisionId(req.divisionId).getAll();

      res.status(200).json({
        sessions: sessions.map(makeAdminJudgingSessionResponse),
        rooms: rooms.map(makeAdminJudgingRoomResponse)
      });
    } catch (error) {
      console.error('Error fetching judging sessions:', error);
      res.status(500).json({ error: 'Failed to fetch judging sessions' });
    }
  })
);

router.put(
  '/swap',
  requirePermission('MANAGE_EVENT_DETAILS'),
  asHandler<AdminDivisionRequest>(async (req, res) => {
    try {
      const { teamId1, teamId2 } = req.body;

      if (!teamId1 || !teamId2) {
        res.status(400).json({ error: 'Missing required fields' });
        return;
      }

      // Verify both teams exist and are in this division
      const team1 = await db.teams.byId(teamId1).get();
      const team2 = await db.teams.byId(teamId2).get();

      if (!team1 || !team2) {
        res.status(404).json({ error: 'One or both teams not found' });
        return;
      }

      const team1InDivision = await db.teams.byId(teamId1).isInDivision(req.divisionId);
      const team2InDivision = await db.teams.byId(teamId2).isInDivision(req.divisionId);

      if (!team1InDivision || !team2InDivision) {
        res.status(403).json({ error: 'One or both teams not in this division' });
        return;
      }

      // Swap judging sessions and match participants
      await Promise.all([
        db.judgingSessions.swapTeams(teamId1, teamId2, req.divisionId),
        db.robotGameMatches.swapTeams(teamId1, teamId2, req.divisionId)
      ]);

      res.status(200).json({ ok: true });
    } catch (error) {
      console.error('Error swapping team schedules:', error);
      res.status(500).json({ error: 'Failed to swap team schedules' });
    }
  })
);

export default router;
