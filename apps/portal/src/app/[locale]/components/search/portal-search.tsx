import { useMemo, useRef, useState, type HTMLAttributes } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { Autocomplete, Box, Typography } from '@mui/material';
import { Flag } from '@lems/shared/components/flag';
import { eventPath, teamHref, type TodayEvent } from '../../../../lib/links';
import { minimumQueryLength, normalizeQuery } from '../../../../lib/search-query';
import { TeamIdentity } from '../team-identity';
import { controlHeight } from '../../../../lib/tokens';
import { Highlight } from './highlight';
import { SearchInput } from './search-input';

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
  /** The part of the query matched against results, when it differs from the typed query. */
  searchTerm?: string;
  onQueryChange: (query: string) => void;
  results: PortalSearchResult[];
  eventsFirst?: boolean;
  loading: boolean;
  error: boolean;
  size?: 'nav' | 'home';
  onNavigate: (href: string) => void;
}

interface SearchOption {
  result: PortalSearchResult;
  event?: TodayEvent;
  href: string;
}

// Each event is a separate keyboard destination, never a link nested inside another option.
function destinations(result: PortalSearchResult): SearchOption[] {
  if (result.type === 'event') return [{ result, href: eventPath(result.slug) }];
  if (!result.todayEvents?.length) return [{ result, href: teamHref(result.slug) }];
  return result.todayEvents.map(event => ({ result, event, href: teamHref(result.slug, event) }));
}

export function PortalSearch({
  query,
  searchTerm,
  onQueryChange,
  results,
  eventsFirst = false,
  loading,
  error,
  size = 'nav',
  onNavigate
}: PortalSearchProps) {
  const t = useTranslations('pages.index.search');
  const labels = useTranslations('teamSearch');
  const locale = useLocale();
  const countries = useMemo(() => new Intl.DisplayNames(locale, { type: 'region' }), [locale]);
  const inputRef = useRef<HTMLInputElement>(null);
  const home = size === 'home';
  const [homeOpen, setHomeOpen] = useState(false);
  const typed = normalizeQuery(query);
  const valid = typed.length >= minimumQueryLength;
  const term = searchTerm ?? typed;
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
  const emptyMessage = !typed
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
        popper: home ? undefined : { sx: { minWidth: 'min(360px, calc(100vw - 32px))' } },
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
      renderInput={params => (
        <SearchInput
          params={params}
          inputRef={inputRef}
          label={t('title')}
          placeholder={home ? labels('placeholder') : undefined}
          size={size}
          query={query}
          onClear={() => {
            onQueryChange('');
            if (home) setHomeOpen(false);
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
            {result.region && (
              <>
                {' · '}
                {number ? (
                  <Flag region={result.region} size={16} style={{ verticalAlign: 'middle' }} />
                ) : (
                  <bdi>
                    {/^[A-Z]{2}$/i.test(result.region)
                      ? countries.of(result.region.toUpperCase())
                      : result.region}
                  </bdi>
                )}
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
