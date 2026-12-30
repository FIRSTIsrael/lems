'use client';

import React from 'react';
import dayjs from 'dayjs';
import { useTranslations } from 'next-intl';
import { Alert, Box, Stack, Typography } from '@mui/material';
import { ReplaceTeamPreview, ReplaceTeamSlots } from '@lems/types/api/admin';

interface PreviewTeam {
  id: string;
  number: number;
  timezone: string;
}

interface ReplacementPreviewProps {
  preview: ReplaceTeamPreview;
  outgoing: PreviewTeam;
  incoming: PreviewTeam;
}

export const ReplacementPreview: React.FC<ReplacementPreviewProps> = ({
  preview,
  outgoing,
  incoming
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

  const renderSlots = (team: PreviewTeam, slots: ReplaceTeamSlots) => (
    <Box>
      <Typography variant="subtitle2">{t('preview.gives-up', { number: team.number })}</Typography>
      <Typography variant="body2" sx={{ color: 'text.secondary' }}>
        {[
          slots.judgingSession
            ? t('preview.judging', {
                time: dayjs(slots.judgingSession.scheduledTime).tz(team.timezone).format('HH:mm'),
                room: slots.judgingSession.roomName
              })
            : t('preview.no-judging'),
          t('preview.matches', { count: slots.matchCount }),
          t('preview.practice-slots', { count: slots.practiceSlotCount })
        ].join(' · ')}
      </Typography>
    </Box>
  );

  return (
    <Stack spacing={2}>
      {renderSlots(outgoing, preview.outgoing)}
      {preview.incoming ? (
        renderSlots(incoming, preview.incoming)
      ) : (
        <Alert severity="info">{t('preview.leaves-event', { number: outgoing.number })}</Alert>
      )}
    </Stack>
  );
};
