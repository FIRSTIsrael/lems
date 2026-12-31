import express from 'express';
import { TeamTransferConflictError } from '@lems/database';
import { AdminReplaceTeamRequestSchema, type ReplaceTeamRequest } from '@lems/types/api/admin';
import db from '../../../../../lib/database';
import { getReplaceTeamBlockers, isSwapOutsideEvent } from '../../../../../lib/team-replacement';
import { AdminDivisionRequest } from '../../../../../types/express';
import { asHandler } from '../../../../../types/express-handlers';
import { requirePermission } from '../../../middleware/require-permission';

const router = express.Router({ mergeParams: true });

router.use(requirePermission('MANAGE_EVENT_DETAILS'));

const parseRequest = async (req: AdminDivisionRequest): Promise<ReplaceTeamRequest | null> => {
  const { data } = AdminReplaceTeamRequestSchema.safeParse(req.body);
  if (!data) return null;
  // Teams in the same division use the regular schedule swap
  const isSamePlace =
    data.outgoingTeamId === data.incomingTeamId || data.swapDivisionId === req.divisionId;
  // Teams may be registered to several events, so swaps stay within one event
  if (isSamePlace || (await isSwapOutsideEvent(req.eventId, data))) return null;
  return data;
};

router.post(
  '/preview',
  asHandler<AdminDivisionRequest>(async (req, res) => {
    const request = await parseRequest(req);
    if (!request) {
      res.status(400).json({ error: 'Invalid team replacement data' });
      return;
    }

    try {
      res.status(200).json({ blockers: await getReplaceTeamBlockers(req, request) });
    } catch (error) {
      console.error('Error previewing team replacement:', error);
      res.status(500).json({ error: 'Failed to preview team replacement' });
    }
  })
);

router.post(
  '/',
  asHandler<AdminDivisionRequest>(async (req, res) => {
    const request = await parseRequest(req);
    if (!request) {
      res.status(400).json({ error: 'Invalid team replacement data' });
      return;
    }

    try {
      const blockers = await getReplaceTeamBlockers(req, request);
      if (blockers.length > 0) {
        res.status(409).json({ blockers });
        return;
      }

      await db.teamTransfers.transfer({ divisionId: req.divisionId, ...request });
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
