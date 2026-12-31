'use client';

import React, { useMemo } from 'react';
import useSWR from 'swr';
import { useTranslations } from 'next-intl';
import { Autocomplete, Stack, TextField, Typography } from '@mui/material';
import { Division, Team, TeamWithDivision } from '@lems/types/api/admin';

export interface ReplacementTarget {
  team: Team;
  /** The team's current division when swapping, null when it joins as a new team. */
  swapDivisionId: string | null;
}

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

  const { data: availableTeams = [], isLoading: availableLoading } = useSWR<Team[]>(
    `/admin/events/${division.eventId}/teams/available`
  );
  const { data: registeredTeams = [], isLoading: registeredLoading } = useSWR<
    TeamWithDivision[]
  >(`/admin/events/${division.eventId}/teams`);

  // Teams outside the event join as new teams, teams in another division swap places
  const options = useMemo<ReplacementTarget[]>(
    () =>
      [
        ...availableTeams.map(team => ({ team, swapDivisionId: null })),
        ...registeredTeams
          .filter(team => team.division.id !== division.id)
          .map(({ division: teamDivision, ...team }) => ({
            team,
            swapDivisionId: teamDivision.id
          }))
      ].sort((a, b) => a.team.number - b.team.number),
    [availableTeams, registeredTeams, division.id]
  );

  return (
    <Autocomplete
      options={options}
      value={value}
      loading={availableLoading || registeredLoading}
      disabled={disabled}
      getOptionLabel={({ team }) => `#${team.number} ${team.name}`}
      getOptionKey={option => option.team.id}
      isOptionEqualToValue={(option, selected) => option.team.id === selected.team.id}
      onChange={(_, target) => onChange(target)}
      renderOption={({ key, ...props }, { team }) => (
        <li key={key} {...props}>
          <Stack>
            <Typography variant="body2">{`#${team.number} ${team.name}`}</Typography>
            <Typography variant="caption" sx={{ color: 'text.secondary' }}>
              {[team.affiliation, team.city, team.region].filter(Boolean).join(', ')}
            </Typography>
          </Stack>
        </li>
      )}
      renderInput={params => <TextField {...params} label={t('team')} />}
    />
  );
};
