'use client';

import React from 'react';
import { useTranslations } from 'next-intl';
import { Alert, Stack } from '@mui/material';
import { ReplaceTeamPreview } from '@lems/types/api/admin';

interface PreviewTeam {
  id: string;
  number: number;
}

interface ReplacementPreviewProps {
  preview: ReplaceTeamPreview;
  outgoing: PreviewTeam;
  incoming: PreviewTeam;
  isSwap: boolean;
}

export const ReplacementPreview: React.FC<ReplacementPreviewProps> = ({
  preview,
  outgoing,
  incoming,
  isSwap
}) => {
  const t = useTranslations('pages.events.schedule.replace-team');

  if (preview.blockers.length > 0) {
    return (
      <Stack spacing={1}>
        {preview.blockers.map(({ code, teamId }) => (
          <Alert key={`${code}-${teamId}`} severity="error">
            {t(`blockers.${code}`, {
              number: teamId === incoming.id ? incoming.number : outgoing.number
            })}
          </Alert>
        ))}
      </Stack>
    );
  }

  if (isSwap) return null;

  return <Alert severity="info">{t('leaves-event', { number: outgoing.number })}</Alert>;
};
