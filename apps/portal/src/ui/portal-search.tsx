import { useMemo, useRef, useState, type HTMLAttributes } from 'react';
import { useTranslations } from 'next-intl';
import {
  Autocomplete,
  Box,
  IconButton,
  InputAdornment,
  TextField,
  Typography
} from '@mui/material';
import { visuallyHidden } from '@mui/utils';
import ClearIcon from '@mui/icons-material/Clear';
import SearchIcon from '@mui/icons-material/Search';
import SearchOutlinedIcon from '@mui/icons-material/SearchOutlined';
import {
  minimumQueryLength,
  normalizeQuery,
  teamHref,
  type TodayEvent
} from './portal-search-targets';
import { TeamIdentity } from './team-identity';
import { colors, controlHeight } from './tokens';

interface PortalSearchResult {
  type: 'team' | 'event';
  id: string;
  title: string;
  location: string;
  slug: string;
  region: string;
  logoUrl?: string | null;
  todayEvents?: TodayEvent[];
}

export interface PortalSearchProps {
  query: string;
  onQueryChange: (query: string) => void;
  results: PortalSearchResult[];
  eventsFirst?: boolean;
  autoFocus?: boolean;
  loading?: boolean;
  error?: boolean;
  size?: 'nav' | 'home';
  onNavigate?: (href: string) => void;
}

interface SearchOption {
  result: PortalSearchResult;
  event?: TodayEvent;
  href: string;
}

// Each event is a separate keyboard destination, never a link nested inside another option.
function destinations(result: PortalSearchResult): SearchOption[] {
  if (result.type === 'event')
    return [{ result, href: `/event/${encodeURIComponent(result.slug)}` }];
  if (!result.todayEvents?.length) return [{ result, href: teamHref(result.slug) }];
  return result.todayEvents.map(event => ({ result, event, href: teamHref(result.slug, event) }));
}

function Highlight({ text, term }: { text: string; term: string }) {
  const index = text.toLowerCase().indexOf(term.toLowerCase());
  if (!term || index === -1) return text;

  return (
    <>
      {text.slice(0, index)}
      <Box component="mark" sx={{ bgcolor: 'action.selected', color: 'inherit' }}>
        {text.slice(index, index + term.length)}
      </Box>
      {text.slice(index + term.length)}
    </>
  );
}

export function PortalSearch({
  query,
  onQueryChange,
  results,
  eventsFirst = false,
  autoFocus,
  loading = false,
  error = false,
  size = 'nav',
  onNavigate = href => window.location.assign(href)
}: PortalSearchProps) {
  const t = useTranslations('pages.index.search');
  const labels = useTranslations('teamSearch');
  const inputRef = useRef<HTMLInputElement>(null);
  const home = size === 'home';
  const [homeOpen, setHomeOpen] = useState(false);
  const term = normalizeQuery(query);
  const valid = term.length >= minimumQueryLength;
  const preferEvents = eventsFirst && !/^\d+$/.test(term);
  const options = useMemo(() => {
    if (!valid || error || loading) return [];
    const matches = results.flatMap(destinations);
    // A city can match both a venue and a team's hometown. Keep team numbers direct.
    if (preferEvents) {
      matches.sort((a, b) => Number(b.result.type === 'event') - Number(a.result.type === 'event'));
    }
    return matches;
  }, [valid, error, loading, results, preferEvents]);
  const emptyMessage = !term
    ? t('search-hint')
    : !valid
      ? t('min-length')
      : error
        ? t('error')
        : t('no-results');

  const navigate = (option: SearchOption) => {
    onQueryChange('');
    onNavigate(option.href);
  };
  const clear = query && (
    <IconButton
      type="button"
      aria-label={t('clear')}
      onMouseDown={event => event.preventDefault()}
      onClick={() => {
        onQueryChange('');
        inputRef.current?.focus();
        if (home) setHomeOpen(false);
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

  const search = (
    <Autocomplete
      fullWidth
      {...(home && {
        open: homeOpen,
        onOpen: () => setHomeOpen(true),
        onClose: () => setHomeOpen(false)
      })}
      autoHighlight={(options[0]?.result.todayEvents?.length ?? 0) < 2}
      clearOnBlur={false}
      clearOnEscape
      openOnFocus
      forcePopupIcon={false}
      options={options}
      filterOptions={items => items}
      getOptionKey={option => option.href}
      getOptionLabel={({ result, event }) =>
        event ? `${result.title} · ${event.name} · ${event.location}` : result.title
      }
      inputValue={query}
      value={null}
      onInputChange={(_, value, reason) => {
        if (reason === 'input' || reason === 'clear') onQueryChange(value);
      }}
      onChange={(event, option) => {
        if (!option) return;
        const native = event.nativeEvent;
        if (
          native instanceof MouseEvent &&
          (native.metaKey || native.ctrlKey || native.shiftKey || native.altKey)
        ) {
          return;
        }
        event.preventDefault();
        navigate(option);
      }}
      loading={valid && loading}
      loadingText={t('searching')}
      noOptionsText={emptyMessage}
      slotProps={{
        paper: { variant: 'outlined', sx: { my: 0.5, boxShadow: 'none', borderRadius: 1 } },
        listbox: {
          component: 'div',
          sx: {
            py: 0,
            maxHeight: 'min(50dvh, 400px)',
            '& .MuiAutocomplete-option': {
              px: 1.5,
              py: 1.25,
              minHeight: controlHeight,
              color: 'text.primary',
              textDecoration: 'none'
            },
            '& .MuiAutocomplete-option + .MuiAutocomplete-option': {
              borderBlockStart: '1px solid',
              borderColor: 'divider'
            },
            '& .MuiAutocomplete-option.Mui-focused': { bgcolor: 'action.hover' },
            '& .MuiAutocomplete-option.Mui-focusVisible': {
              outline: '2px solid',
              outlineColor: 'primary.main',
              outlineOffset: -2
            }
          }
        }
      }}
      renderInput={({ slotProps, ...params }) => (
        <TextField
          {...params}
          inputRef={inputRef}
          autoFocus={autoFocus}
          placeholder={labels('placeholder')}
          label={t('title')}
          slotProps={{
            inputLabel: { ...slotProps.inputLabel, shrink: true, sx: visuallyHidden },
            htmlInput: {
              ...slotProps.htmlInput,
              dir: term ? 'auto' : undefined,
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
                    aria-label={t('title')}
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
            '&& .MuiOutlinedInput-root': home
              ? {
                  minHeight: { xs: 52, md: 56 },
                  '@media (pointer: coarse)': { minHeight: 52 },
                  p: 0,
                  bgcolor: 'common.white',
                  borderRadius: '2px',
                  overflow: 'hidden',
                  fontSize: { xs: '1rem', md: '1.125rem' },
                  '& .MuiAutocomplete-input': { paddingInlineStart: 2, paddingInlineEnd: 1 },
                  boxShadow: 'inset 0 0 0 1px ' + colors.muted,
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
                }
              : {
                  minHeight: controlHeight,
                  py: 0,
                  bgcolor: 'background.paper',
                  borderRadius: 1,
                  '&:not(:hover, .Mui-focused) fieldset': { borderColor: 'divider' }
                },
            '& input::placeholder': { color: 'text.secondary', opacity: 1 }
          }}
        />
      )}
      renderOption={({ key, ...props }, { result, event, href }) => {
        const optionProps: HTMLAttributes<HTMLElement> = props;
        const team = result.type === 'team';
        const number = team && result.title.match(/ #(\d+)$/);
        const location = event ? event.location : result.location;
        const secondary = (
          <>
            {event ? (
              <>
                <Box component="span" sx={{ color: 'primary.dark', fontWeight: 600 }}>
                  {labels('today')} · {labels('schedule')}
                </Box>
                {' · '}
                <bdi>{event.name}</bdi>
              </>
            ) : team ? (
              labels('profile')
            ) : (
              t('type-event')
            )}
            {location && (
              <>
                {' · '}
                <bdi>
                  <Highlight text={location} term={term} />
                </bdi>
              </>
            )}
            {!number && result.region && (
              <>
                {' · '}
                <bdi dir="ltr">{result.region}</bdi>
              </>
            )}
          </>
        );
        return (
          <Box key={key} component="a" {...optionProps} href={href}>
            {number ? (
              <TeamIdentity
                team={{
                  name: result.title.slice(0, number.index),
                  number: Number(number[1]),
                  logoUrl: result.logoUrl
                }}
                region={result.region}
                highlight={text => <Highlight text={text} term={term} />}
                secondary={secondary}
              />
            ) : (
              <Box component="span" sx={{ minWidth: 0, flex: 1, overflowWrap: 'anywhere' }}>
                <Typography component="span" sx={{ display: 'block', fontWeight: 700 }}>
                  <bdi>
                    <Highlight text={result.title} term={term} />
                  </bdi>
                </Typography>
                <Typography component="span" variant="body2" color="text.secondary">
                  {secondary}
                </Typography>
              </Box>
            )}
          </Box>
        );
      }}
    />
  );

  if (!home) return search;

  return (
    <Box
      component="form"
      role="search"
      aria-label={t('title')}
      onSubmit={event => {
        event.preventDefault();
        inputRef.current?.focus();
        setHomeOpen(options.length !== 1);
        if (options.length === 1) navigate(options[0]);
      }}
    >
      {search}
    </Box>
  );
}
