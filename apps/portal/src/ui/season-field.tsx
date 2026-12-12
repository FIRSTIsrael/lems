import { useId } from 'react';
import { FormControl, InputLabel, MenuItem, Select } from '@mui/material';

export interface SeasonFieldProps {
  label: string;
  seasons: { slug: string; name: string }[];
  value: string;
  onChange: (slug: string) => void;
}

export function SeasonField({ label, seasons, value, onChange }: SeasonFieldProps) {
  const labelId = useId();
  return (
    <FormControl size="small" sx={{ width: { xs: '100%', sm: 224 } }}>
      <InputLabel id={labelId}>{label}</InputLabel>
      <Select
        labelId={labelId}
        label={label}
        value={value}
        onChange={e => onChange(e.target.value)}
      >
        {seasons.map(season => (
          <MenuItem key={season.slug} value={season.slug}>
            <bdi>{season.name}</bdi>
          </MenuItem>
        ))}
      </Select>
    </FormControl>
  );
}
