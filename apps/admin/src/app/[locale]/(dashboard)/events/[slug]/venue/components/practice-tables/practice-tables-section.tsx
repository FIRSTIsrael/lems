'use client';

import { useState, useCallback } from 'react';
import dayjs, { Dayjs } from 'dayjs';
import { Typography, Alert, Paper } from '@mui/material';
import { useTranslations } from 'next-intl';
import { Division } from '@lems/types/api/admin';
import { getApiBase } from '@lems/shared';
import { getEdition } from '@lems/shared/edition';
import { TABLE_SIDES } from '@lems/shared/utils';
import { useEvent } from '../../../components/event-context';
import { ConfigurationForm, PracticeTablesConfig } from './configuration-form';

interface PracticeTablesSectionProps {
  division: Division;
  onUpdate?: () => void;
}

export const PracticeTablesSection: React.FC<PracticeTablesSectionProps> = ({
  division,
  onUpdate
}) => {
  const t = useTranslations('pages.events.practice-tables');
  const event = useEvent();
  const settings = division.practiceTablesSettings;

  // Pickers work in the browser's local time, so convert to/from the event's wall-clock time
  const toEventWallClock = (iso: string) =>
    dayjs(dayjs(iso).tz(event.timezone).format('YYYY-MM-DDTHH:mm:ss'));

  // Initialize config from division settings or defaults
  const [config, setConfig] = useState<PracticeTablesConfig>(() => {
    const eventDate = toEventWallClock(dayjs(event.startDate).toISOString());
    return {
      tableCount: settings?.tableCount ?? 4,
      slotDuration: settings?.slotDurationMinutes ?? 15,
      startTime: settings
        ? toEventWallClock(settings.startTime)
        : eventDate.hour(7).minute(0).second(0),
      endTime: settings
        ? toEventWallClock(settings.endTime)
        : eventDate.hour(19).minute(0).second(0),
      blockedSlots: (settings?.blockedTimeSlots ?? []).map(slot => ({
        start: toEventWallClock(slot.start),
        end: toEventWallClock(slot.end),
        reason: slot.reason
      }))
    };
  });
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const handleSave = useCallback(async () => {
    setSaving(true);
    setMessage(null);

    const toEventIso = (value: Dayjs) => value.tz(event.timezone, true).toISOString();

    try {
      const response = await fetch(
        `${getApiBase()}/admin/events/${event.id}/divisions/${division.id}/practice-tables`,
        {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'include',
          body: JSON.stringify({
            tableCount: config.tableCount,
            slotDurationMinutes: config.slotDuration,
            startTime: toEventIso(config.startTime),
            endTime: toEventIso(config.endTime),
            blockedTimeSlots: config.blockedSlots.map(slot => ({
              start: toEventIso(slot.start),
              end: toEventIso(slot.end),
              reason: slot.reason
            }))
          })
        }
      );

      if (!response.ok) {
        throw new Error('Failed to save configuration');
      }

      setMessage({ type: 'success', text: t('messages.save-success') });

      // Trigger parent to refetch divisions
      if (onUpdate) {
        onUpdate();
      }
    } catch (error) {
      console.error('Failed to save configuration:', error);
      setMessage({ type: 'error', text: t('errors.save-failed') });
    } finally {
      setSaving(false);
    }
  }, [config, event.id, event.timezone, division.id, onUpdate, t]);

  return (
    <Paper sx={{ p: 3, height: '100%', display: 'flex', flexDirection: 'column' }}>
      <Typography variant="h6" gutterBottom>
        {t('title')}
      </Typography>

      {message && (
        <Alert severity={message.type} sx={{ mb: 2 }} onClose={() => setMessage(null)}>
          {message.text}
        </Alert>
      )}

      <ConfigurationForm config={config} onChange={setConfig} onSave={handleSave} saving={saving} />
      {getEdition(division) === 'future' && (
        <Typography variant="body2" color="text.secondary" sx={{ mt: 2 }}>
          {t('teams-per-slot-count', { count: config.tableCount * TABLE_SIDES.length })}
        </Typography>
      )}
    </Paper>
  );
};
