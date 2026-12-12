'use client';

import React from 'react';
import { Grid, ToggleButton, ToggleButtonGroup, Typography } from '@mui/material';
import { MissionClauseSchema } from '@lems/shared/scoresheet';
import {
  useScoresheetGeneralTranslations,
  useScoresheetClauseTranslations
} from '@lems/localization';
import { NumberInput } from '@lems/shared';
import { ensureArray } from '@lems/shared/utils';

interface ClausePickerProps<T> {
  season: string;
  missionId: string;
  clauseIndex: number;
  value: T | null;
  onChange: (value: T) => void;
}

const BooleanClause: React.FC<ClausePickerProps<boolean>> = ({ value, onChange, season }) => {
  const { yes, no } = useScoresheetGeneralTranslations(season);

  return (
    <ToggleButtonGroup
      exclusive
      value={value}
      onChange={(_e, value) => value !== null && onChange(value)}
    >
      <ToggleButton value={false} sx={{ minWidth: '80px', minHeight: 44 }}>
        {no}
      </ToggleButton>
      <ToggleButton value={true} sx={{ minWidth: '80px', minHeight: 44 }}>
        {yes}
      </ToggleButton>
    </ToggleButtonGroup>
  );
};

interface EnumClauseProps extends ClausePickerProps<string> {
  values: string[];
  multiSelect: boolean;
}

const EnumClause: React.FC<EnumClauseProps> = ({
  season,
  missionId,
  clauseIndex,
  value,
  onChange,
  values,
  multiSelect
}) => {
  const { getLabel } = useScoresheetClauseTranslations(season, missionId, clauseIndex);

  return (
    <ToggleButtonGroup
      sx={{ flexWrap: 'wrap', maxWidth: '100%' }}
      exclusive={!multiSelect}
      value={value}
      onChange={(_e, value) => {
        if (value === null) return;
        if (multiSelect && ensureArray(value).length === 0) return;
        onChange(value);
      }}
    >
      {values.map(value => (
        <ToggleButton
          key={value}
          value={value}
          sx={{ minWidth: 44, minHeight: 44, flexGrow: 1, overflowWrap: 'anywhere' }}
        >
          <Typography>{getLabel(value)}</Typography>
        </ToggleButton>
      ))}
    </ToggleButtonGroup>
  );
};

interface NumericClauseProps extends ClausePickerProps<number> {
  min: number;
  max: number;
}

const NumericClause: React.FC<NumericClauseProps> = ({ min, max, value, onChange }) => {
  return (
    <NumberInput
      value={value}
      onValueChange={value => {
        if (value !== null) onChange(value);
      }}
      min={min}
      max={max}
      step={1}
    />
  );
};

interface MissionClauseProps {
  season: string;
  missionId: string;
  clauseIndex: number;
  clause: MissionClauseSchema;
  value: string | number | boolean | null;
  setValue: (value: string | number | boolean | null) => void;
}

const MissionClause: React.FC<MissionClauseProps> = ({
  season,
  missionId,
  clauseIndex,
  clause,
  value,
  setValue
}) => {
  const { description } = useScoresheetClauseTranslations(season, missionId, clauseIndex);

  return (
    <Grid component="fieldset" size={12} sx={{ m: 0, p: 0, border: 0, minWidth: 0 }}>
      <Typography component="legend" sx={{ p: 0, mb: 1 }}>
        {description}
      </Typography>
      {clause.type === 'boolean' ? (
        <BooleanClause
          season={season}
          missionId={missionId}
          clauseIndex={clauseIndex}
          value={value as boolean | null}
          onChange={setValue}
        />
      ) : clause.type === 'enum' ? (
        <EnumClause
          season={season}
          missionId={missionId}
          clauseIndex={clauseIndex}
          value={value as string | null}
          onChange={setValue}
          values={clause.options || []}
          multiSelect={!!clause.multiSelect}
        />
      ) : (
        <NumericClause
          season={season}
          missionId={missionId}
          clauseIndex={clauseIndex}
          min={clause.min || 0}
          max={clause.max || 0}
          value={value as number | null}
          onChange={setValue}
        />
      )}
    </Grid>
  );
};

export default MissionClause;
