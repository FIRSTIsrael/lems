import express from 'express';
import { TeamTransferConflictError } from '@lems/database';
import { AdminReplaceTeamRequestSchema, type ReplaceTeamBlocker } from '@lems/types/api/admin';
import db from '../../../../../lib/database';
import { getReplaceTeamPreview } from '../../../../../lib/team-replacement';
import { AdminDivisionRequest } from '../../../../../types/express';
import { asHandler } from '../../../../../types/express-handlers';
import { requirePermission } from '../../../middleware/require-permission';

const router = express.Router({ mergeParams: true });

router.use(requirePermission('MANAGE_EVENT_DETAILS'));

router.post(
  '/preview',
  asHandler<AdminDivisionRequest>(async (req, res) => {
    const parsed = AdminReplaceTeamRequestSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Invalid team replacement data' });
      return;
    }

    try {
      const preview = await getReplaceTeamPreview({
        adminId: req.userId,
        eventId: req.eventId,
        divisionId: req.divisionId,
        request: parsed.data
      });
      res.status(200).json(preview);
    } catch (error) {
      console.error('Error previewing team replacement:', error);
      res.status(500).json({ error: 'Failed to preview team replacement' });
    }
  })
);

router.post(
  '/',
  asHandler<AdminDivisionRequest>(async (req, res) => {
    const parsed = AdminReplaceTeamRequestSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Invalid team replacement data' });
      return;
    }

    try {
      const { blockers } = await getReplaceTeamPreview({
        adminId: req.userId,
        eventId: req.eventId,
        divisionId: req.divisionId,
        request: parsed.data
      });
      if (blockers.length > 0) {
        res.status(409).json({ blockers });
        return;
      }

      await db.teamTransfers.transfer({ divisionId: req.divisionId, ...parsed.data });
      res.status(200).json({ ok: true });
    } catch (error) {
      if (error instanceof TeamTransferConflictError) {
        const blockers: ReplaceTeamBlocker[] = [{ code: error.code, teamId: error.teamId }];
        res.status(409).json({ blockers });
        return;
      }
      console.error('Error replacing team:', error);
      res.status(500).json({ error: 'Failed to replace team' });
    }
  })
);

export default router;
