import type { RefObject } from 'react';
import { useTranslations } from 'next-intl';
import {
  type AutocompleteRenderInputParams,
  IconButton,
  InputAdornment,
  TextField
} from '@mui/material';
import { visuallyHidden } from '@mui/utils';
import ClearIcon from '@mui/icons-material/Clear';
import SearchIcon from '@mui/icons-material/Search';
import SearchOutlinedIcon from '@mui/icons-material/SearchOutlined';
import { colors, controlHeight } from '../../../../lib/tokens';

interface SearchInputProps {
  params: AutocompleteRenderInputParams;
  inputRef: RefObject<HTMLInputElement | null>;
  label: string;
  placeholder?: string;
  size: 'home' | 'nav' | 'event';
  query: string;
  onClear: () => void;
}

export function SearchInput({
  params: { slotProps, ...params },
  inputRef,
  label,
  placeholder,
  size,
  query,
  onClear
}: SearchInputProps) {
  const t = useTranslations('pages.index.search');
  const home = size === 'home';
  const clear = query && (
    <IconButton
      type="button"
      aria-label={t('clear')}
      onMouseDown={event => event.preventDefault()}
      onClick={() => {
        inputRef.current?.focus();
        onClear();
      }}
      sx={{
        width: controlHeight,
        height: controlHeight,
        ...(home && {
          '&:focus-visible': {
            outline: '2px solid',
            outlineColor: 'primary.dark',
            outlineOffset: -4
          }
        })
      }}
    >
      <ClearIcon fontSize="small" />
    </IconButton>
  );

  return (
    <TextField
      {...params}
      inputRef={inputRef}
      placeholder={placeholder ?? label}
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
          startAdornment: !home && (
            <InputAdornment position="start">
              <SearchIcon color="primary" />
            </InputAdornment>
          ),
          endAdornment: home ? (
            <>
              {clear}
              <IconButton
                type="submit"
                aria-label={label}
                sx={{
                  flex: { xs: '0 0 52px', md: '0 0 56px' },
                  alignSelf: 'stretch',
                  borderRadius: 0,
                  bgcolor: colors.action,
                  color: 'common.white',
                  '&:hover': { bgcolor: 'text.primary' },
                  '&:focus-visible': { outline: '3px solid currentColor', outlineOffset: -6 }
                }}
              >
                <SearchOutlinedIcon sx={{ fontSize: 28 }} />
              </IconButton>
            </>
          ) : (
            clear
          )
        }
      }}
      sx={{
        '&& .MuiOutlinedInput-root': inputStyles[size],
        '& input::placeholder': { color: 'text.secondary', opacity: 1 }
      }}
    />
  );
}

const inputStyles = {
  home: {
    minHeight: { xs: 52, md: 56 },
    '@media (pointer: coarse)': { minHeight: 52 },
    p: 0,
    bgcolor: 'common.white',
    borderRadius: '2px',
    overflow: 'hidden',
    fontSize: { xs: '1rem', md: '1.125rem' },
    '& .MuiAutocomplete-input': { paddingInlineStart: 2, paddingInlineEnd: 1 },
    boxShadow: `inset 0 0 0 1px ${colors.muted}`,
    '& fieldset': { border: 0 },
    '&:focus-within': {
      outline: '3px solid',
      outlineColor: 'primary.dark',
      outlineOffset: 3
    },
    '@media (forced-colors: active)': {
      '& fieldset': { border: '1px solid CanvasText' },
      '&:focus-within': { outlineColor: 'Highlight' }
    }
  },
  event: { minHeight: 50, py: 0.25, bgcolor: 'background.paper' },
  nav: {
    minHeight: controlHeight,
    py: 0,
    bgcolor: 'background.paper',
    borderRadius: 1,
    '&:not(:hover, .Mui-focused) fieldset': { borderColor: 'divider' }
  }
} as const;
