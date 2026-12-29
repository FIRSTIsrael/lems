import { useRef } from 'react';
import { useTranslations } from 'next-intl';
import { IconButton, InputAdornment, TextField } from '@mui/material';
import ClearIcon from '@mui/icons-material/Clear';
import SearchIcon from '@mui/icons-material/Search';
import { controlHeight } from '../../../lib/tokens';

export interface FilterInputProps {
  value: string;
  placeholder: string;
  onChange: (value: string) => void;
}

export function FilterInput({ value, placeholder, onChange }: FilterInputProps) {
  const t = useTranslations('pages.index.search');
  const inputRef = useRef<HTMLInputElement>(null);

  const clear = () => {
    onChange('');
    inputRef.current?.focus();
  };

  return (
    <TextField
      fullWidth
      size="small"
      type="search"
      inputRef={inputRef}
      placeholder={placeholder}
      value={value}
      onChange={event => onChange(event.target.value)}
      onKeyDown={event => {
        if (event.key !== 'Escape' || !value || event.nativeEvent.isComposing) return;
        event.preventDefault();
        clear();
      }}
      slotProps={{
        htmlInput: {
          'aria-label': placeholder,
          dir: value ? 'auto' : undefined,
          enterKeyHint: 'search'
        },
        input: {
          startAdornment: (
            <InputAdornment position="start">
              <SearchIcon color="primary" fontSize="small" />
            </InputAdornment>
          ),
          endAdornment: value && (
            <IconButton
              type="button"
              aria-label={t('clear')}
              onClick={clear}
              sx={{
                width: controlHeight,
                height: controlHeight,
                '&:focus-visible': {
                  outline: '2px solid',
                  outlineColor: 'primary.dark',
                  outlineOffset: -4
                }
              }}
            >
              <ClearIcon fontSize="small" />
            </IconButton>
          )
        }
      }}
      sx={{
        '& .MuiOutlinedInput-root': {
          minHeight: controlHeight,
          paddingInlineEnd: value ? 0 : undefined,
          bgcolor: 'background.paper',
          '&:not(:hover, .Mui-focused) fieldset': { borderColor: 'divider' }
        },
        '& input::placeholder': { color: 'text.secondary', opacity: 1 },
        '& input::-webkit-search-cancel-button': { WebkitAppearance: 'none' }
      }}
    />
  );
}
