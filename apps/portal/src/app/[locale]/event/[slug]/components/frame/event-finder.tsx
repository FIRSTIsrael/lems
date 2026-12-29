'use client';

import { useRef } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { Autocomplete } from '@mui/material';
import { SearchInput } from '../../../../components/search/search-input';
import { TeamIdentity } from '../../../../components/team-identity';
import { findRegistrations, type Registration } from '../../event-view';

interface Props {
  roster: Registration[];
  loading: boolean;
  partial: boolean;
  showDivision: boolean;
  query: string;
  onQueryChange: (value: string) => void;
  onSelect: (entry: Registration) => void;
}

export function EventFinder({
  roster,
  loading,
  partial,
  showDivision,
  query,
  onQueryChange,
  onSelect
}: Props) {
  const locale = useLocale();
  const t = useTranslations('eventPage');
  const ui = useTranslations('pages.index.search');
  const inputRef = useRef<HTMLInputElement>(null);
  const matches = findRegistrations(roster, query, locale);

  return (
    <Autocomplete<Registration>
      fullWidth
      openOnFocus
      autoHighlight={!!query}
      clearOnBlur={false}
      clearOnEscape
      forcePopupIcon={false}
      inputValue={query}
      options={matches.slice(0, 12)}
      loading={loading}
      loadingText={ui('searching')}
      noOptionsText={t(partial ? 'partial' : roster.length ? 'notFound' : 'empty')}
      filterOptions={all => all}
      getOptionKey={item => `${item.division.id}:${item.team.id}`}
      getOptionLabel={({ team }) => `${team.name} #${team.number}`}
      value={null}
      onInputChange={(_, value, reason) => {
        if (reason === 'input' || reason === 'clear') onQueryChange(value);
      }}
      onChange={(_, item) => {
        if (item) onSelect(item);
      }}
      slotProps={{
        paper: { variant: 'outlined', sx: { mt: 0.5, boxShadow: 1 } },
        listbox: {
          sx: {
            py: 0,
            maxHeight: 'min(46dvh,380px)',
            '& .MuiAutocomplete-option': { minHeight: 48, py: 1.25, px: 2 },
            '& .MuiAutocomplete-option + .MuiAutocomplete-option': {
              borderBlockStart: 1,
              borderColor: 'divider'
            }
          }
        }
      }}
      renderInput={params => (
        <SearchInput
          params={params}
          inputRef={inputRef}
          size="event"
          label={t('find')}
          query={query}
          onClear={() => onQueryChange('')}
        />
      )}
      renderOption={({ key, ...props }, item) => (
        <li key={key} {...props}>
          <TeamIdentity
            team={item.team}
            secondary={
              <>
                {showDivision && <bdi>{item.division.name}</bdi>}
                {showDivision && item.team.city && ' · '}
                <bdi>{item.team.city}</bdi>
              </>
            }
          />
        </li>
      )}
    />
  );
}
