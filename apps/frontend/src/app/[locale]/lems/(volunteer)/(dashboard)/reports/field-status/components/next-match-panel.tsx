'use client';

import { ReactNode } from 'react';
import { useTranslations } from 'next-intl';
import dayjs from 'dayjs';
import { Paper, Stack, Typography, Box, Chip } from '@mui/material';
import { WarningAmberRounded } from '@mui/icons-material';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import HourglassEmptyIcon from '@mui/icons-material/HourglassEmpty';
import PersonPinIcon from '@mui/icons-material/PersonPin';
import CancelIcon from '@mui/icons-material/Cancel';
import { useMatchTranslations } from '@lems/localization';
import { TablePairOutline } from '@lems/shared/components';
import { groupFilledParticipantsByPair } from '@lems/shared/utils';
import { useTime } from '../../../../../../../../lib/time/hooks';

export interface NextMatchParticipant {
  id: string;
  team?: {
    id: string;
    number: number;
    name: string;
    arrived: boolean;
  } | null;
  table: {
    id: string;
    name: string;
    pairKey: string;
    side: string;
  };
  queued: boolean;
  present: boolean;
  ready: boolean;
}

interface Match {
  id: string;
  slug: string;
  stage: string;
  round: number;
  number: number;
  scheduledTime: string;
  status: string;
  participants: NextMatchParticipant[];
}

interface NextMatchPanelProps {
  match: Match | null;
  renderParticipantAction?: (matchId: string, participant: NextMatchParticipant) => ReactNode;
}

/**
 * Display panel for next loaded match
 * Shows readiness status and conflicts
 */
export function NextMatchPanel({ match, renderParticipantAction }: NextMatchPanelProps) {
  const t = useTranslations('pages.reports.field-status');
  const { getStage } = useMatchTranslations();
  const currentTime = useTime({ interval: 1000 });

  if (!match) {
    return (
      <Paper sx={{ p: 3, height: '100%', display: 'flex', flexDirection: 'column' }}>
        <Stack spacing={2} sx={{ flex: 1 }}>
          <Typography
            variant="h5"
            sx={{
              fontWeight: 600
            }}
          >
            {t('next-match.title')}
          </Typography>
          <Typography
            sx={{
              color: 'text.secondary'
            }}
          >
            {t('next-match.no-match')}
          </Typography>
        </Stack>
      </Paper>
    );
  }

  const participants = match.participants.filter(p => p.team);
  const pairGroups = groupFilledParticipantsByPair(
    participants,
    match.participants.map(p => p.table)
  );
  const tablesReady = participants.filter(p => p.ready).length;
  const totalTables = participants.length;

  const getParticipantStatus = (participant: NextMatchParticipant) => {
    if (participant.ready) return 'ready';
    if (participant.present) return 'present';
    if (participant.queued) return 'queued';
    return 'not-present';
  };

  const getStatusIcon = (status: string) => {
    const iconProps = { sx: { fontSize: '1.5rem' } };

    switch (status) {
      case 'ready':
        return <CheckCircleIcon {...iconProps} color="success" />;
      case 'present':
        return <PersonPinIcon {...iconProps} color="warning" />;
      case 'queued':
        return <HourglassEmptyIcon {...iconProps} color="info" />;
      default:
        return <CancelIcon {...iconProps} color="error" />;
    }
  };

  return (
    <Paper sx={{ p: 3, height: '100%', display: 'flex', flexDirection: 'column' }}>
      <Stack spacing={2} sx={{ flex: 1 }}>
        <Stack
          direction="row"
          spacing={2}
          sx={{
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap'
          }}
        >
          <Typography
            variant="h5"
            sx={{
              fontWeight: 700,
              fontSize: '1.35rem'
            }}
          >
            {getStage(match.stage)} #{match.number}
          </Typography>
          <Typography
            variant="body2"
            sx={{
              color: 'text.secondary',
              fontSize: '1.05rem',
              fontWeight: 700
            }}
          >
            {currentTime
              .set('hour', dayjs(match.scheduledTime).hour())
              .set('minute', dayjs(match.scheduledTime).minute())
              .format('HH:mm')}
          </Typography>
        </Stack>

        <Stack
          direction="row"
          spacing={1}
          sx={{
            alignItems: 'center'
          }}
        >
          <Typography
            variant="subtitle1"
            sx={{
              fontWeight: 700,
              fontSize: '1.05rem'
            }}
          >
            {t('next-match.tables-ready')}:
          </Typography>
          <Chip
            label={`${tablesReady}/${totalTables}`}
            color={
              tablesReady === totalTables ? 'success' : tablesReady > 0 ? 'warning' : 'default'
            }
            size="small"
          />
        </Stack>

        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 360px), 1fr))',
            gap: 1
          }}
        >
          {pairGroups.map(group => (
            <TablePairOutline key={group.key} sx={{ flexDirection: 'column' }}>
              {group.participants.map(participant => {
                const status = getParticipantStatus(participant);

                return (
                  <Stack
                    key={participant.id}
                    direction="row"
                    spacing={0.5}
                    sx={{
                      alignItems: 'center',
                      py: 0.75,
                      px: 2,
                      borderRadius: 1,
                      border: '2px solid',

                      borderColor:
                        status === 'ready'
                          ? 'success.main'
                          : status === 'present'
                            ? 'warning.main'
                            : status === 'queued'
                              ? 'info.main'
                              : 'error.main'
                    }}
                  >
                    <Typography
                      variant="body2"
                      sx={{
                        fontWeight: 500,
                        minWidth: 80,
                        fontSize: '1.05rem'
                      }}
                    >
                      {participant.table.name}:
                    </Typography>
                    <Typography
                      variant="body2"
                      sx={{ flex: 1, fontSize: '1.05rem', fontWeight: 500 }}
                    >
                      {participant.team
                        ? `${t('next-match.team-number', { number: participant.team.number })} ${participant.team.name}`
                        : '—'}
                    </Typography>
                    <Box
                      sx={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        minWidth: 32,
                        width: 32,
                        height: 32,
                        ml: 0.5
                      }}
                    >
                      {getStatusIcon(status)}
                    </Box>
                    {participant.team?.arrived === false && (
                      <Chip
                        icon={<WarningAmberRounded />}
                        label={t('next-match.status.not-arrived')}
                        color="warning"
                        variant="outlined"
                        size="small"
                        sx={{ ml: 1 }}
                      />
                    )}
                    {renderParticipantAction?.(match.id, participant)}
                  </Stack>
                );
              })}
            </TablePairOutline>
          ))}
        </Box>
      </Stack>
    </Paper>
  );
}
