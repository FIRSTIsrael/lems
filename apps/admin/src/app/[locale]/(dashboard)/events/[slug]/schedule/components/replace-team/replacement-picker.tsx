'use client';

import React, { useState } from 'react';
import useSWR from 'swr';
import { useTranslations } from 'next-intl';
import {
  Alert,
  Autocomplete,
  FormControlLabel,
  Radio,
  RadioGroup,
  Stack,
  TextField,
  Typography
} from '@mui/material';
import { Division, Event, Team } from '@lems/types/api/admin';
import { useEvent } from '../../../components/event-context';

type ReplacementSource = 'new' | 'division' | 'event';

export interface ReplacementTarget {
  team: Team;
  /** The team's current division when swapping, null when it joins as a new team. */
  swapDivisionId: string | null;
}

const optionIdentity = {
  getOptionKey: (option: { id: string }) => option.id,
  isOptionEqualToValue: (option: { id: string }, value: { id: string }) => option.id === value.id
};

interface ReplacementPickerProps {
  division: Division;
  value: ReplacementTarget | null;
  disabled: boolean;
  onChange: (value: ReplacementTarget | null) => void;
}

export const ReplacementPicker: React.FC<ReplacementPickerProps> = ({
  division,
  value,
  disabled,
  onChange
}) => {
  const t = useTranslations('pages.events.schedule.replace-team');
  const currentEvent = useEvent();

  const [source, setSource] = useState<ReplacementSource>('new');
  const [otherEvent, setOtherEvent] = useState<Event | null>(null);
  const [otherDivision, setOtherDivision] = useState<Division | null>(null);

  const { data: currentDivisions = [] } = useSWR<Division[]>(
    `/admin/events/${currentEvent.id}/divisions`
  );
  const { data: myEvents = [], isLoading: eventsLoading } = useSWR<Event[]>(
    source === 'event' ? '/admin/events/me?completed=false' : null
  );
  const { data: otherEventDivisions = [] } = useSWR<Division[]>(
    source === 'event' && otherEvent ? `/admin/events/${otherEvent.id}/divisions` : null
  );

  const siblingDivisions = currentDivisions.filter(d => d.id !== division.id && d.hasSchedule);
  const otherEvents = myEvents
    .filter(event => event.id !== currentEvent.id)
    .sort((a, b) => new Date(b.startDate).getTime() - new Date(a.startDate).getTime());
  const divisionOptions =
    source === 'division' ? siblingDivisions : otherEventDivisions.filter(d => d.hasSchedule);

  // An event with one division leaves nothing to pick, so it is used as is
  const isSingleDivisionEvent = source === 'event' && otherEventDivisions.length === 1;
  const swapDivision = isSingleDivisionEvent ? (divisionOptions[0] ?? null) : otherDivision;

  const teamsKey =
    source === 'new'
      ? `/admin/events/${currentEvent.id}/teams/available`
      : swapDivision
        ? `/admin/events/${swapDivision.eventId}/divisions/${swapDivision.id}/teams`
        : null;
  const { data: teams = [], isLoading: teamsLoading } = useSWR<Team[]>(teamsKey);

  const handleSourceChange = (newSource: ReplacementSource) => {
    setSource(newSource);
    setOtherEvent(null);
    setOtherDivision(null);
    onChange(null);
  };

  return (
    <Stack spacing={2}>
      <RadioGroup
        value={source}
        onChange={(_, newSource) => handleSourceChange(newSource as ReplacementSource)}
      >
        <FormControlLabel
          value="new"
          control={<Radio />}
          label={t('sources.new')}
          disabled={disabled}
        />
        {siblingDivisions.length > 0 && (
          <FormControlLabel
            value="division"
            control={<Radio />}
            label={t('sources.division')}
            disabled={disabled}
          />
        )}
        <FormControlLabel
          value="event"
          control={<Radio />}
          label={t('sources.event')}
          disabled={disabled}
        />
      </RadioGroup>

      {source === 'event' && (
        <Autocomplete
          options={otherEvents}
          value={otherEvent}
          loading={eventsLoading}
          disabled={disabled}
          getOptionLabel={option => option.name}
          {...optionIdentity}
          onChange={(_, event) => {
            setOtherEvent(event);
            setOtherDivision(null);
            onChange(null);
          }}
          renderInput={params => <TextField {...params} label={t('fields.event')} />}
        />
      )}

      {source === 'event' && otherEventDivisions.length > 0 && divisionOptions.length === 0 && (
        <Alert severity="info">{t('no-schedule-in-event')}</Alert>
      )}

      {divisionOptions.length > 0 && !isSingleDivisionEvent && (
        <Autocomplete
          options={divisionOptions}
          value={otherDivision}
          disabled={disabled}
          getOptionLabel={option => option.name}
          {...optionIdentity}
          onChange={(_, newDivision) => {
            setOtherDivision(newDivision);
            onChange(null);
          }}
          renderInput={params => <TextField {...params} label={t('fields.division')} />}
        />
      )}

      <Autocomplete
        options={teams}
        value={value?.team ?? null}
        loading={teamsLoading}
        disabled={disabled || !teamsKey}
        getOptionLabel={option => `#${option.number} ${option.name}`}
        {...optionIdentity}
        onChange={(_, team) => onChange(team && { team, swapDivisionId: swapDivision?.id ?? null })}
        renderOption={({ key, ...props }, option) => (
          <li key={key} {...props}>
            <Stack>
              <Typography variant="body2">{`#${option.number} ${option.name}`}</Typography>
              <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                {[option.affiliation, option.city, option.region].filter(Boolean).join(', ')}
              </Typography>
            </Stack>
          </li>
        )}
        renderInput={params => <TextField {...params} label={t('fields.team')} />}
      />
    </Stack>
  );
};
