'use client';

import React, { useState } from 'react';
import useSWR from 'swr';
import { useTranslations } from 'next-intl';
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Stack
} from '@mui/material';
import { SwapHoriz } from '@mui/icons-material';
import { apiFetch } from '@lems/shared';
import {
  AdminReplaceTeamBlockerSchema,
  AdminReplaceTeamPreviewSchema,
  Division,
  ReplaceTeamPreview,
  ReplaceTeamRequest,
  TeamSchedule
} from '@lems/types/api/admin';
import { useEvent } from '../../../components/event-context';
import { ReplacementPicker, ReplacementTarget } from './replacement-picker';
import { ReplacementPreview } from './replacement-preview';

const postJson = (body: ReplaceTeamRequest) => ({
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify(body)
});

const parseBlockers = (error: unknown) => {
  const parsed = AdminReplaceTeamBlockerSchema.array().safeParse(
    (error as { blockers?: unknown } | null)?.blockers
  );
  return parsed.success && parsed.data.length > 0 ? parsed.data : null;
};

interface ReplaceTeamDialogProps {
  open: boolean;
  division: Division;
  team: TeamSchedule['team'];
  onClose: () => void;
  onReplaced: () => Promise<void>;
}

export const ReplaceTeamDialog: React.FC<ReplaceTeamDialogProps> = ({
  open,
  division,
  team,
  onClose,
  onReplaced
}) => {
  const t = useTranslations('pages.events.schedule.replace-team');
  const event = useEvent();
  const url = `/admin/events/${division.eventId}/divisions/${division.id}/schedule/replace-team`;

  const [target, setTarget] = useState<ReplacementTarget | null>(null);
  const [isReplacing, setIsReplacing] = useState(false);
  const [replaceFailed, setReplaceFailed] = useState(false);

  const request: ReplaceTeamRequest | null = target && {
    outgoingTeamId: team.id,
    incomingTeamId: target.team.id,
    swapDivisionId: target.swapDivisionId
  };

  const {
    data: preview,
    error: previewError,
    isValidating,
    mutate: mutatePreview
  } = useSWR<ReplaceTeamPreview>(
    request && [`${url}/preview`, request],
    async ([path, body]: [string, ReplaceTeamRequest]) => {
      const result = await apiFetch(path, postJson(body), AdminReplaceTeamPreviewSchema);
      if (!result.ok) throw new Error('Failed to preview team replacement');
      return result.data;
    },
    // Eligibility changes as the event runs, so never reuse a recent answer
    { dedupingInterval: 0 }
  );

  const handleTargetChange = (newTarget: ReplacementTarget | null) => {
    setTarget(newTarget);
    setReplaceFailed(false);
  };

  const handleConfirm = async () => {
    if (!request || !preview) return;

    setIsReplacing(true);
    setReplaceFailed(false);
    try {
      const result = await apiFetch(url, postJson(request));
      if (result.ok) {
        await onReplaced();
        return;
      }

      const blockers = parseBlockers(result.error);
      if (blockers) {
        await mutatePreview({ ...preview, blockers }, { revalidate: false });
      } else {
        setReplaceFailed(true);
      }
    } catch (error) {
      console.error('Error replacing team:', error);
      setReplaceFailed(true);
    } finally {
      setIsReplacing(false);
    }
  };

  const canConfirm = !!preview && preview.blockers.length === 0 && !isValidating && !isReplacing;

  return (
    <Dialog open={open} onClose={() => !isReplacing && onClose()} maxWidth="sm" fullWidth>
      <DialogTitle>{t('title', { number: team.number, name: team.name })}</DialogTitle>
      <DialogContent>
        <Stack spacing={3}>
          <ReplacementPicker
            division={division}
            value={target}
            disabled={isReplacing}
            onChange={handleTargetChange}
          />
          {target && !preview && !previewError && (
            <Box sx={{ textAlign: 'center' }}>
              <CircularProgress size={24} />
            </Box>
          )}
          {target && preview && (
            <ReplacementPreview
              preview={preview}
              outgoing={{ id: team.id, number: team.number, timezone: event.timezone }}
              incoming={{
                id: target.team.id,
                number: target.team.number,
                timezone: target.timezone
              }}
            />
          )}
          {(replaceFailed || (target && previewError)) && (
            <Alert severity="error">{t('error')}</Alert>
          )}
        </Stack>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose} disabled={isReplacing}>
          {t('cancel')}
        </Button>
        <Button
          onClick={handleConfirm}
          variant="contained"
          disabled={!canConfirm}
          startIcon={isReplacing ? <CircularProgress size={18} /> : <SwapHoriz />}
        >
          {isReplacing ? t('replacing') : t('confirm')}
        </Button>
      </DialogActions>
    </Dialog>
  );
};
