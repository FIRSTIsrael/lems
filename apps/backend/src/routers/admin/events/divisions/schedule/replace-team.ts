import express from 'express';
import { TeamTransferConflictError } from '@lems/database';
import { AdminReplaceTeamRequestSchema, type ReplaceTeamRequest } from '@lems/types/api/admin';
import db from '../../../../../lib/database';
import { getReplaceTeamBlockers } from '../../../../../lib/team-replacement';
import { AdminDivisionRequest } from '../../../../../types/express';
import { asHandler } from '../../../../../types/express-handlers';
import { requirePermission } from '../../../middleware/require-permission';

const router = express.Router({ mergeParams: true });

router.use(requirePermission('MANAGE_EVENT_DETAILS'));

const parseRequest = (req: AdminDivisionRequest): ReplaceTeamRequest | null => {
  const { data } = AdminReplaceTeamRequestSchema.safeParse(req.body);
  if (!data || data.outgoingTeamId === data.incomingTeamId) return null;
  return data;
};

router.post(
  '/preview',
  asHandler<AdminDivisionRequest>(async (req, res) => {
    const request = parseRequest(req);
    if (!request) {
      res.status(400).json({ error: 'Invalid team replacement data' });
      return;
    }

    try {
      const transfer = { divisionId: req.divisionId, ...request };
      res.status(200).json({ blockers: await getReplaceTeamBlockers(req.eventId, transfer) });
    } catch (error) {
      console.error('Error previewing team replacement:', error);
      res.status(500).json({ error: 'Failed to preview team replacement' });
    }
  })
);

router.post(
  '/',
  asHandler<AdminDivisionRequest>(async (req, res) => {
    const request = parseRequest(req);
    if (!request) {
      res.status(400).json({ error: 'Invalid team replacement data' });
      return;
    }

    try {
      const transfer = { divisionId: req.divisionId, ...request };
      const blockers = await getReplaceTeamBlockers(req.eventId, transfer);
      if (blockers.length > 0) {
        res.status(409).json({ blockers });
        return;
      }

      await db.teamTransfers.transfer(transfer);
      res.status(200).json({ ok: true });
    } catch (error) {
      if (error instanceof TeamTransferConflictError) {
        res.status(409).json({ blockers: error.conflicts });
        return;
      }
      console.error('Error replacing team:', error);
      res.status(500).json({ error: 'Failed to replace team' });
    }
  })
);

export default router;
