'use client';

import { useId, useState } from 'react';
import {
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  IconButton,
  Typography
} from '@mui/material';
import DeleteOutlineRoundedIcon from '@mui/icons-material/DeleteOutlineRounded';
import RestartAltRoundedIcon from '@mui/icons-material/RestartAltRounded';
import { useTranslations } from 'next-intl';
import { controlHeight } from '../../../../ui/tokens';

interface ResetPracticeProps {
  tool: 'score' | 'rubrics';
  onReset: () => void | Promise<void>;
  disabled?: boolean;
}

export function ResetPractice({ tool, onReset, disabled }: ResetPracticeProps) {
  const t = useTranslations('practiceTools');
  const [open, setOpen] = useState(false);
  const [pending, setPending] = useState(false);
  const [failed, setFailed] = useState(false);
  const titleId = useId();
  const messageId = useId();
  const label = tool === 'score' ? t('resetScore') : t('resetRubrics');

  const show = () => {
    setFailed(false);
    setOpen(true);
  };

  const confirm = async () => {
    setPending(true);
    try {
      await onReset();
      setOpen(false);
    } catch {
      setFailed(true);
    } finally {
      setPending(false);
    }
  };

  return (
    <>
      {tool === 'score' ? (
        <IconButton
          aria-label={label}
          title={label}
          onClick={show}
          disabled={disabled}
          sx={{ width: controlHeight, height: controlHeight }}
        >
          <DeleteOutlineRoundedIcon />
        </IconButton>
      ) : (
        <Button
          onClick={show}
          disabled={disabled}
          aria-label={label}
          title={label}
          sx={{ minWidth: controlHeight, gap: 1 }}
        >
          <RestartAltRoundedIcon fontSize="small" />
          <Box component="span" sx={{ display: { xs: 'none', sm: 'inline' } }}>
            {label}
          </Box>
        </Button>
      )}
      <Dialog
        open={open}
        onClose={() => !pending && setOpen(false)}
        aria-labelledby={titleId}
        aria-describedby={messageId}
        maxWidth="xs"
      >
        <DialogTitle id={titleId}>{label}</DialogTitle>
        <DialogContent>
          <DialogContentText id={messageId}>
            {tool === 'score' ? t('scoreWarning') : t('rubricWarning')}
          </DialogContentText>
          {failed && (
            <Typography role="alert" color="error">
              {t('failed')}
            </Typography>
          )}
        </DialogContent>
        <DialogActions sx={{ p: 2, gap: 1 }}>
          <Button autoFocus onClick={() => setOpen(false)} disabled={pending}>
            {t('cancel')}
          </Button>
          <Button
            variant="contained"
            color="error"
            onClick={confirm}
            loading={pending}
            disabled={disabled}
          >
            {t('reset')}
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
}
