import { useId, useRef } from 'react';
import { useTranslations } from 'next-intl';
import { Box, IconButton, InputAdornment, Stack, TextField } from '@mui/material';
import ClearIcon from '@mui/icons-material/Clear';
import SearchIcon from '@mui/icons-material/Search';
import { controlHeight } from './tokens';

export interface FilterInputProps {
  value: string;
  placeholder: string;
  onChange: (value: string) => void;
  onClear?: () => void;
}

export function FilterInput({ value, placeholder, onChange, onClear }: FilterInputProps) {
  const t = useTranslations('pages.index.search');
  const inputRef = useRef<HTMLInputElement>(null);

  const clear = () => {
    if (onClear) onClear();
    else onChange('');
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

export interface ChoiceGroupProps<T extends string | number> {
  label: string;
  value: T;
  options: readonly { value: T; label: string }[];
  onChange: (value: T) => void;
}

export function ChoiceGroup<T extends string | number>({
  label,
  value,
  options,
  onChange
}: ChoiceGroupProps<T>) {
  const groupId = useId();

  return (
    <Stack
      direction="row"
      role="radiogroup"
      aria-label={label}
      sx={{ flexWrap: 'wrap', gap: 1, minWidth: 0, width: { xs: '100%', sm: 'auto' } }}
    >
      {options.map(option => {
        const selected = option.value === value;
        return (
          <Box
            key={option.value}
            component="label"
            sx={{
              typography: 'button',
              position: 'relative',
              display: 'inline-flex',
              flex: { xs: '1 1 0', sm: '0 1 auto' },
              minWidth: controlHeight,
              minHeight: controlHeight,
              alignItems: 'center',
              justifyContent: 'center',
              textAlign: 'center',
              overflowWrap: 'anywhere',
              px: { xs: 0.5, sm: 1.5 },
              lineHeight: 1.35,
              py: 0.75,
              border: '1px solid',
              borderRadius: 1,
              borderColor: selected ? 'primary.main' : 'divider',
              bgcolor: selected ? 'primary.main' : 'background.paper',
              color: selected ? 'primary.contrastText' : 'text.primary',
              '&:hover': {
                borderColor: 'primary.dark',
                bgcolor: selected ? 'primary.dark' : 'action.hover'
              },
              '&:has(input:focus-visible)': {
                outline: '2px solid',
                outlineColor: 'primary.dark',
                outlineOffset: 2
              }
            }}
          >
            <input
              type="radio"
              name={groupId}
              value={option.value}
              checked={selected}
              onChange={() => onChange(option.value)}
              style={{
                position: 'absolute',
                inset: 0,
                width: '100%',
                height: '100%',
                margin: 0,
                opacity: 0,
                cursor: 'pointer'
              }}
            />
            {option.label}
          </Box>
        );
      })}
    </Stack>
  );
}
