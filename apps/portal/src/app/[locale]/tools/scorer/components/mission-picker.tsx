'use client';

import { useId, useRef, useState } from 'react';
import {
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  ListItemButton,
  Stack,
  Typography
} from '@mui/material';
import { useTranslations } from 'next-intl';
import { useScoresheetMissionTranslations, useScoresheetTranslations } from '@lems/localization';
import { controlHeight } from '../../../../../ui/tokens';
import { useToolScoresheet } from '../hooks/use-tool-scoresheet';
import { useMissionContext } from './mission-context';

interface MissionOptionProps {
  season: string;
  id: string;
  errors: string[];
  onSelect: (id: string) => void;
}

function MissionOption({ season, id, errors, onSelect }: MissionOptionProps) {
  const { title, getError } = useScoresheetMissionTranslations(season, id);
  return (
    <ListItemButton
      onClick={() => onSelect(id)}
      sx={{ gap: 1, minHeight: controlHeight, alignItems: 'baseline' }}
    >
      <Typography
        component="bdi"
        dir="ltr"
        sx={{ minWidth: 44, fontWeight: 700, color: errors.length ? 'error.main' : 'primary.main' }}
      >
        {id.toUpperCase()}
      </Typography>
      <Box>
        {title}
        {errors.map(error => (
          <Typography key={error} color="error" variant="body2">
            {getError(error)}
          </Typography>
        ))}
      </Box>
    </ListItemButton>
  );
}

export function MissionPicker() {
  const { missions, season } = useToolScoresheet();
  const { missionErrors, validatorErrors } = useMissionContext();
  const t = useTranslations('practiceTools');
  const { getError } = useScoresheetTranslations(season);
  const count = missionErrors.length + validatorErrors.length;
  const flagged = new Set(missionErrors.map(error => error.mission));
  const choices = flagged.size
    ? [
        ...missions.filter(mission => flagged.has(mission.id)),
        ...missions.filter(mission => !flagged.has(mission.id))
      ]
    : missions;
  const [open, setOpen] = useState(false);
  const titleId = useId();
  const destinationRef = useRef<string | null>(null);

  const select = (id: string) => {
    destinationRef.current = id;
    setOpen(false);
  };
  const goToSelection = () => {
    const id = destinationRef.current;
    if (!id) return;
    destinationRef.current = null;
    const target = document.getElementById(id);
    target?.focus({ preventScroll: true });
    target?.scrollIntoView({ block: 'start' });
  };

  return (
    <>
      <Button
        aria-haspopup="dialog"
        onClick={() => setOpen(true)}
        sx={{ minHeight: controlHeight, px: 1, gap: 0.5 }}
      >
        {t('missions')}
        {count > 0 && (
          <Box
            component="span"
            role="status"
            aria-label={[t('errors'), count].join(' ')}
            sx={{ fontWeight: 700, color: 'error.main' }}
          >
            ({count})
          </Box>
        )}
      </Button>
      <Dialog
        open={open}
        onClose={() => setOpen(false)}
        aria-labelledby={titleId}
        slotProps={{
          transition: { onExited: goToSelection },
          paper: { sx: { m: 2, width: 'calc(100% - 32px)' } }
        }}
        maxWidth="xs"
      >
        <DialogTitle id={titleId}>{t('jump')}</DialogTitle>
        <DialogContent dividers sx={{ p: 0 }}>
          {validatorErrors.length > 0 && (
            <ListItemButton
              onClick={() => select('score-validation')}
              sx={{ minHeight: controlHeight }}
            >
              <Stack sx={{ gap: 0.5 }}>
                <Typography color="error" sx={{ fontWeight: 700 }}>
                  {t('errors')}
                </Typography>
                {validatorErrors.map(error => (
                  <Typography key={error.id} variant="body2">
                    {getError(error.id)}
                  </Typography>
                ))}
              </Stack>
            </ListItemButton>
          )}
          {choices.map(mission => (
            <MissionOption
              key={mission.id}
              id={mission.id}
              season={season}
              errors={missionErrors
                .filter(error => error.mission === mission.id)
                .map(error => error.id)}
              onSelect={select}
            />
          ))}
        </DialogContent>
        <DialogActions>
          <Button sx={{ minHeight: controlHeight }} onClick={() => setOpen(false)}>
            {t('close')}
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
}
