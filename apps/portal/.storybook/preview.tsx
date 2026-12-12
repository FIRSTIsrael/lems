import { useLayoutEffect, useMemo, type ReactNode } from 'react';
import { CacheProvider } from '@emotion/react';
import createCache from '@emotion/cache';
import { CssBaseline, ThemeProvider } from '@mui/material';
import { NextIntlClientProvider } from 'next-intl';
import type { Preview } from '@storybook/react-vite';
import {
  Locales,
  type Locale,
  getEmotionCacheOptions,
  messages as shared
} from '@lems/localization';
import '@fontsource-variable/heebo';
import '@fontsource-variable/roboto';
import he from '../locale/he.json';
import en from '../locale/en.json';
import pl from '../locale/pl.json';
import { getLocalizedTheme } from '../src/theme';
import './preview.css';

const messages = { he, en, pl };
function PortalPreview({ locale, children }: { locale: Locale; children: ReactNode }) {
  const cache = useMemo(() => createCache(getEmotionCacheOptions(locale)), [locale]);
  const theme = useMemo(() => getLocalizedTheme(locale), [locale]);
  useLayoutEffect(() => {
    document.documentElement.lang = locale;
    document.documentElement.dir = Locales[locale].direction;
  }, [locale]);
  return (
    <NextIntlClientProvider
      locale={locale}
      timeZone="Asia/Jerusalem"
      messages={{ ...messages[locale], shared: shared[locale] }}
    >
      <CacheProvider value={cache}>
        <ThemeProvider theme={theme}>
          <CssBaseline />
          {children}
        </ThemeProvider>
      </CacheProvider>
    </NextIntlClientProvider>
  );
}

const preview: Preview = {
  globalTypes: {
    locale: {
      description: 'Portal language and direction',
      toolbar: {
        icon: 'globe',
        dynamicTitle: true,
        items: Object.values(Locales).map(({ id, displayName }) => ({
          value: id,
          title: displayName
        }))
      }
    }
  },
  initialGlobals: { locale: 'he' },
  parameters: {
    options: { storySort: { order: ['Foundations', 'Frame', 'Patterns'] } },
    a11y: { test: 'error' }
  },
  decorators: [
    (Story, context) => (
      <PortalPreview locale={context.globals.locale}>
        <Story />
      </PortalPreview>
    )
  ]
};

export default preview;
