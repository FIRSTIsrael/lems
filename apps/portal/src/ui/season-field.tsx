import { useId } from 'react';
import { FormControl, InputLabel, MenuItem, Select } from '@mui/material';
import type { Season } from '@lems/types/api/portal';

type SeasonOption = Pick<Season, 'slug' | 'name'> & Partial<Pick<Season, 'startDate' | 'endDate'>>;

export interface SeasonFieldProps {
  label: string;
  seasons: SeasonOption[];
  value: string;
  onChange: (slug: string) => void;
}

function seasonYears({ startDate, endDate }: SeasonOption) {
  if (!startDate || !endDate) return null;
  const start = new Date(startDate).getUTCFullYear();
  const end = new Date(endDate).getUTCFullYear();
  return start === end ? String(start) : `${start}-${end}`;
}

export function SeasonField({ label, seasons, value, onChange }: SeasonFieldProps) {
  const labelId = useId();
  return (
    <FormControl size="small" sx={{ width: { xs: '100%', sm: 272 }, maxWidth: '100%' }}>
      <InputLabel id={labelId}>{label}</InputLabel>
      <Select
        labelId={labelId}
        label={label}
        value={value}
        onChange={e => onChange(e.target.value)}
      >
        {seasons.map(season => {
          const years = seasonYears(season);
          return (
            <MenuItem key={season.slug} value={season.slug}>
              <bdi>
                {season.name}
                {years && (
                  <>
                    {' '}
                    (<bdi dir="ltr">{years}</bdi>)
                  </>
                )}
              </bdi>
            </MenuItem>
          );
        })}
      </Select>
    </FormControl>
  );
}
