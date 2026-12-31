'use client';

import React, { useState } from 'react';
import useSWR from 'swr';
import { useTranslations } from 'next-intl';
import {
  Autocomplete,
  FormControlLabel,
  Radio,
  RadioGroup,
  Stack,
  TextField,
  Typography
} from '@mui/material';
import { Division, Team } from '@lems/types/api/admin';
import { useEvent } from '../../../components/event-context';

type ReplacementSource = 'new' | 'division';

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
  const [swapDivision, setSwapDivision] = useState<Division | null>(null);

  const { data: currentDivisions = [] } = useSWR<Division[]>(
    `/admin/events/${currentEvent.id}/divisions`
  );

  const siblingDivisions = currentDivisions.filter(d => d.id !== division.id && d.hasSchedule);

  const teamsKey =
    source === 'new'
      ? `/admin/events/${currentEvent.id}/teams/available`
      : swapDivision
        ? `/admin/events/${currentEvent.id}/divisions/${swapDivision.id}/teams`
        : null;
  const { data: teams = [], isLoading: teamsLoading } = useSWR<Team[]>(teamsKey);

  const handleSourceChange = (newSource: ReplacementSource) => {
    setSource(newSource);
    setSwapDivision(null);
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
      </RadioGroup>

      {source === 'division' && (
        <Autocomplete
          options={siblingDivisions}
          value={swapDivision}
          disabled={disabled}
          getOptionLabel={option => option.name}
          {...optionIdentity}
          onChange={(_, newDivision) => {
            setSwapDivision(newDivision);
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
