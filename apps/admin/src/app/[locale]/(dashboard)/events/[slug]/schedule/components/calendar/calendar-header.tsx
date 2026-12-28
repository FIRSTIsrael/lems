'use client';

import { useState, useEffect } from 'react';
import { useTranslations } from 'next-intl';
import { mutate } from 'swr';
import { Box, Stack, Button, CircularProgress } from '@mui/material';
import { Add, CheckCircle, Error as ErrorIcon, RestartAlt, Send } from '@mui/icons-material';
import { Division } from '@lems/types/api/admin';
import { apiFetch } from '@lems/shared';
import { useSchedule } from '../schedule-context';
import { useCalendar } from './calendar-context';
import { NotificationBanner } from './notification-banner';
import {
  NotificationState,
  prepareAgendaRequest,
  prepareSchedulerRequest,
  ValidateScheduleResponseSchema
} from './schedule-utils';

export const CalendarHeader: React.FC<{ division: Division }> = ({ division }) => {
  const t = useTranslations('pages.events.schedule.calendar');
  const [isVerifying, setIsVerifying] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const calendarContext = useCalendar();
  const scheduleContext = useSchedule();
  const { addPracticeRound, addRankingRound } = calendarContext;
  const { initialBlocks, discardDraft, clearDraft } = scheduleContext;

  const [notification, setNotification] = useState<NotificationState>(() =>
    initialBlocks
      ? { variant: 'info', message: t('draft.restored'), show: true }
      : { variant: null, message: '', show: false }
  );
  const [verificationPassed, setVerificationPassed] = useState(false);

  // Disable "Generate" after any schedule/calendar change:
  useEffect(() => {
    // Whenever the schedule or calendar context changes, force re‑verify
    setVerificationPassed(false);
  }, [calendarContext, scheduleContext]);

  const handleVerify = async () => {
    setIsVerifying(true);
    setNotification({ variant: null, message: '', show: false });

    try {
      const requestData = prepareSchedulerRequest(calendarContext, scheduleContext, division.id);

      const result = await apiFetch(
        `/admin/events/${division.eventId}/divisions/${division.id}/schedule/validate`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(requestData)
        },
        ValidateScheduleResponseSchema
      );

      if (!result.ok) {
        setNotification({
          variant: 'error',
          message: t('verify.error', { error: (result.error as { error: string }).error }),
          show: true
        });
        setVerificationPassed(false);
      } else if (result.data.is_valid) {
        setNotification({
          variant: 'success',
          message: t('verify.success'),
          show: true
        });
        setVerificationPassed(true);
      }
    } catch (error: unknown) {
      setNotification({
        variant: 'error',
        message: t('verify.error', {
          error: error instanceof Error ? error.message : 'Unknown error'
        }),
        show: true
      });
      setVerificationPassed(false);
    } finally {
      setIsVerifying(false);
    }
  };

  const handleSubmit = async () => {
    setIsGenerating(true);
    setNotification({ variant: null, message: '', show: false });

    await handleSaveAgenda();
    try {
      const requestData = prepareSchedulerRequest(calendarContext, scheduleContext, division.id);

      const response = await apiFetch(
        `/admin/events/${division.eventId}/divisions/${division.id}/schedule/generate`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(requestData)
        }
      );

      if (!response.ok) {
        // The scheduler explains failures in `detail`, the backend in `error`
        const body = response.error as { detail?: unknown; error?: unknown } | null;
        const reason = body?.detail ?? body?.error;
        throw new Error(typeof reason === 'string' ? reason : response.statusText);
      }

      setNotification({ variant: 'success', message: t('generate.success'), show: true });
      await clearDraft();
      mutate(`/admin/events/${division.eventId}/divisions`);
    } catch (error: unknown) {
      setNotification({
        variant: 'error',
        message: t('generate.error', {
          error: error instanceof Error ? error.message : 'Unknown error'
        }),
        show: true
      });
    } finally {
      setIsGenerating(false);
    }
  };

  const handleSaveAgenda = async () => {
    setNotification({ variant: null, message: '', show: false });
    const requestData = prepareAgendaRequest(calendarContext, scheduleContext, division.id);

    const response = await apiFetch(
      `/admin/events/${division.eventId}/divisions/${division.id}/schedule/agenda`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(requestData)
      }
    );
    if (!response.ok) {
      throw new Error(response.statusText);
    }
    mutate(`/admin/events/${division.eventId}/divisions`);
  };

  const getIcon = () => {
    if (isVerifying) return <CircularProgress size={20} />;
    if (!notification.show) return <CheckCircle />;

    switch (notification.variant) {
      case 'success':
        return <CheckCircle />;
      case 'error':
        return <ErrorIcon />;
      default:
        return <CheckCircle />;
    }
  };

  const getGenerateIcon = () => {
    if (isGenerating) return <CircularProgress size={20} />;
    return <Send />;
  };

  return (
    <Box sx={{ p: 2, borderBottom: '1px solid', borderColor: 'divider' }}>
      <Stack
        direction="row"
        spacing={2}
        sx={{
          alignItems: 'center'
        }}
      >
        <Button size="small" variant="outlined" startIcon={<Add />} onClick={addPracticeRound}>
          {t('field.add-practice-round')}
        </Button>

        <Button size="small" variant="outlined" startIcon={<Add />} onClick={addRankingRound}>
          {t('field.add-ranking-round')}
        </Button>

        <Button
          size="small"
          variant="contained"
          startIcon={getIcon()}
          onClick={handleVerify}
          disabled={isVerifying}
          color={notification.variant === 'success' ? 'success' : 'primary'}
        >
          {isVerifying ? t('verify.verifying') : t('verify.title')}
        </Button>

        <Button
          size="small"
          variant="contained"
          color="primary"
          startIcon={getGenerateIcon()}
          onClick={handleSubmit}
          disabled={!verificationPassed || isGenerating}
        >
          {isGenerating ? t('generate.generating') : t('generate.generate-button')}
        </Button>

        <Button
          size="small"
          variant="text"
          color="inherit"
          startIcon={<RestartAlt />}
          onClick={discardDraft}
          disabled={isVerifying || isGenerating}
          sx={{ ml: 'auto' }}
        >
          {t('draft.discard')}
        </Button>
      </Stack>
      <NotificationBanner
        variant={notification.variant}
        message={notification.message}
        show={notification.show}
      />
    </Box>
  );
};
