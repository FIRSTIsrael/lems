'use client';

import { useRef, useState, type ReactNode } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { Autocomplete, Box, IconButton, InputAdornment, TextField } from '@mui/material';
import Close from '@mui/icons-material/Close';
import Search from '@mui/icons-material/Search';
import { visuallyHidden } from '@mui/utils';
import { TeamIdentity } from './team-identity';
import { PortalSearchDialog } from './portal-header';
import { findRegistrations, type Registration } from './event-view';

type Option = Registration | 'portal' | 'message';

interface Props {
  label: string;
  roster: Registration[];
  loading: boolean;
  partial: boolean;
  showDivision: boolean;
  query: string;
  onQueryChange: (value: string) => void;
  onSelect: (entry: Registration) => void;
  renderSearch: (close: () => void, query: string) => ReactNode;
}

export function EventFinder({
  label,
  roster,
  loading,
  partial,
  showDivision,
  query,
  onQueryChange,
  onSelect,
  renderSearch
}: Props) {
  const locale = useLocale();
  const t = useTranslations('eventPage');
  const ui = useTranslations('pages.index.search');
  const [portal, setPortal] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const matches = findRegistrations(roster, query, locale);
  const options: Option[] = matches.length ? matches.slice(0, 12) : ['message'];
  options.push('portal');
  const close = () => setPortal(false);
  const message = loading
    ? ui('searching')
    : partial
      ? t('partial')
      : roster.length
        ? t('notFound')
        : t('empty');

  return (
    <>
      <Autocomplete<Option>
        fullWidth
        openOnFocus
        autoHighlight={!!query && !!matches.length}
        clearOnBlur={false}
        clearOnEscape
        forcePopupIcon={false}
        inputValue={query}
        options={options}
        filterOptions={all => all}
        getOptionDisabled={item => item === 'message'}
        getOptionKey={item => (typeof item === 'string' ? item : item.division.id + item.team.id)}
        getOptionLabel={item =>
          item === 'message'
            ? message
            : item === 'portal'
              ? t('portal')
              : item.team.name + ' #' + item.team.number
        }
        value={null}
        onInputChange={(_, value, reason) => {
          if (reason === 'input' || reason === 'clear') onQueryChange(value);
        }}
        onChange={(_, item) => {
          if (item === 'portal') setPortal(true);
          else if (item && item !== 'message') onSelect(item);
        }}
        slotProps={{
          paper: { variant: 'outlined', sx: { mt: 0.5, boxShadow: 1 } },
          listbox: {
            sx: {
              py: 0,
              maxHeight: 'min(46dvh,380px)',
              // MUI scrolls to the list edge. A pinned action would cover keyboard focus.
              '&:not(:has(.Mui-focusVisible)) .MuiAutocomplete-option:last-child': {
                position: 'sticky',
                bottom: 0,
                backgroundColor: 'background.paper',
                '&.Mui-focused': { bgcolor: 'grey.100' }
              },
              '& .MuiAutocomplete-option': { minHeight: 48, py: 1.25, px: 2 },
              '& .MuiAutocomplete-option + .MuiAutocomplete-option': {
                borderBlockStart: 1,
                borderColor: 'divider'
              },
              '& .MuiAutocomplete-option[aria-disabled=true]': {
                opacity: 1,
                color: 'text.secondary'
              }
            }
          }
        }}
        renderInput={({ slotProps, ...params }) => (
          <TextField
            {...params}
            inputRef={inputRef}
            placeholder={label}
            label={label}
            slotProps={{
              inputLabel: { ...slotProps.inputLabel, shrink: true, sx: visuallyHidden },
              htmlInput: {
                ...slotProps.htmlInput,
                dir: query ? 'auto' : undefined,
                enterKeyHint: 'search'
              },
              input: {
                ...slotProps.input,
                notched: false,
                startAdornment: (
                  <InputAdornment position="start">
                    <Search color="primary" />
                  </InputAdornment>
                ),
                endAdornment: query && (
                  <IconButton
                    aria-label={ui('clear')}
                    onMouseDown={e => e.preventDefault()}
                    onClick={() => {
                      onQueryChange('');
                      inputRef.current?.focus();
                    }}
                    sx={{ width: 44, height: 44 }}
                  >
                    <Close fontSize="small" />
                  </IconButton>
                )
              }
            }}
            sx={{
              '& .MuiOutlinedInput-root': { minHeight: 50, py: 0.25, bgcolor: 'background.paper' },
              '& input::placeholder': { color: 'text.secondary', opacity: 1 }
            }}
          />
        )}
        renderOption={({ key, ...props }, item) => (
          <li key={key} {...props}>
            {item === 'message' ? (
              message
            ) : item === 'portal' ? (
              <Box
                component="span"
                sx={{ display: 'flex', gap: 1, color: 'primary.main', alignItems: 'center' }}
              >
                <Search fontSize="small" />
                {t('portal')}
              </Box>
            ) : (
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
            )}
          </li>
        )}
      />
      <PortalSearchDialog open={portal} onClose={close}>
        {portal && renderSearch(close, query)}
      </PortalSearchDialog>
    </>
  );
}
