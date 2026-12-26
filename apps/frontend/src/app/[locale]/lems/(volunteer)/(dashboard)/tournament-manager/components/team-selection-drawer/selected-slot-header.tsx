import { Box, Typography, IconButton } from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import { useTranslations } from 'next-intl';
import type { SlotInfo } from '../types';

interface SelectedSlotHeaderProps {
  selectedSlot: SlotInfo | null;
  onClose: () => void;
}

export function SelectedSlotHeader({ selectedSlot, onClose }: SelectedSlotHeaderProps) {
  const t = useTranslations('pages.tournament-manager');
  const isMissingTeam = !selectedSlot?.matchId && !selectedSlot?.sessionId;

  return (
    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
      <Box sx={{ flex: 1, minWidth: 0 }}>
        {!isMissingTeam && (
          <Typography
            variant="caption"
            sx={{
              color: 'text.secondary',
              display: 'block'
            }}
          >
            {selectedSlot?.type === 'match'
              ? `${t('labels.match')} - ${selectedSlot.tableName}`
              : `${t('labels.session')} - ${selectedSlot?.roomName}`}
          </Typography>
        )}
        {isMissingTeam && (
          <Typography
            variant="caption"
            sx={{
              color: 'warning.main',
              display: 'block'
            }}
          >
            {t('labels.not-assigned')}
          </Typography>
        )}
        <Typography
          variant="h6"
          color="primary"
          noWrap
          sx={{
            fontWeight: 700
          }}
        >
          {selectedSlot?.team
            ? `#${selectedSlot.team.number} ${selectedSlot.team.name}`
            : t('labels.no-team')}
        </Typography>
        {(selectedSlot?.team?.affiliation || selectedSlot?.team?.city) && (
          <Typography
            variant="body2"
            noWrap
            sx={{
              color: 'text.secondary'
            }}
          >
            {[selectedSlot.team.affiliation, selectedSlot.team.city].filter(Boolean).join(' • ')}
          </Typography>
        )}
      </Box>
      <IconButton onClick={onClose} size="small" sx={{ color: 'text.secondary', ml: 1 }}>
        <CloseIcon />
      </IconButton>
    </Box>
  );
}
