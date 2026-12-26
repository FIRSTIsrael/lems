'use client';

import { useTranslations } from 'next-intl';
import { useMutation } from '@apollo/client/react';
import toast from 'react-hot-toast';
import { Checkbox, Tooltip } from '@mui/material';
import { useEvent } from '../../../components/event-context';
import { UPDATE_PARTICIPANT_STATUS_MUTATION } from '../../field-head-queuer/graphql';
import type { NextMatchParticipant } from '../../reports/field-status/components/next-match-panel';

interface QueueParticipantCheckboxProps {
  matchId: string;
  participant: NextMatchParticipant;
}

export function QueueParticipantCheckbox({ matchId, participant }: QueueParticipantCheckboxProps) {
  const t = useTranslations('pages.field-head-queuer.active-match');
  const { currentDivision } = useEvent();

  const [updateParticipantStatus, { loading }] = useMutation(UPDATE_PARTICIPANT_STATUS_MUTATION, {
    onError: () => toast.error(t('error.update-participant-failed'))
  });

  if (!participant.team) return null;

  const isSignedIn = participant.team.arrived;
  const isQueued = participant.queued;

  return (
    <Tooltip
      title={
        !isSignedIn
          ? t('mark-disabled-not-signed-in')
          : isQueued
            ? t('unmark-arrived-to-match')
            : t('mark-arrived-to-match')
      }
      arrow
    >
      <span>
        <Checkbox
          checked={isQueued}
          disabled={!isSignedIn || loading}
          onChange={() =>
            updateParticipantStatus({
              variables: {
                divisionId: currentDivision.id,
                matchId,
                participantId: participant.id,
                queued: !isQueued
              }
            })
          }
          sx={{ p: 0.5 }}
        />
      </span>
    </Tooltip>
  );
}
