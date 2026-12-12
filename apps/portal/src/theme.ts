import { createTheme, Shadows } from '@mui/material/styles';
import { Locales, Locale } from '@lems/localization';
import { colors, controlHeight, radius, unit, pageWidth } from './ui/tokens';

declare module '@mui/material/styles' {
  interface Palette {
    award: {
      first: string;
      second: string;
      third: string;
      other: string;
    };
  }

  interface PaletteOptions {
    award?: {
      first?: string;
      second?: string;
      third?: string;
      other?: string;
    };
  }
}

const softShadows = Array.from({ length: 25 }, (_, level) => {
  if (level === 0) return 'none';
  if (level < 4) return `0 0 0 1px ${colors.divider}`;
  return '0 4px 20px rgb(24 45 70 / 12%), 0 1px 4px rgb(24 45 70 / 8%)';
}) as Shadows;

const mainTheme = createTheme({
  spacing: unit,
  shape: { borderRadius: radius },
  palette: {
    primary: { main: colors.blue, dark: colors.darkBlue, contrastText: colors.canvas },
    secondary: { main: colors.muted },
    background: { default: colors.canvas, paper: colors.canvas },
    text: { primary: colors.ink, secondary: colors.muted },
    error: { main: colors.error },
    divider: colors.divider,
    action: { hover: colors.hover, selected: colors.selected },
    award: { first: '#fecb4d', second: '#A7AB99', third: '#b08053', other: '#5ebad9' }
  },
  typography: {
    fontFamily: 'var(--font-heebo), var(--font-roboto), sans-serif',
    h1: {
      fontWeight: 500,
      fontSize: '1.75rem',
      lineHeight: 1.2,
      '@media (min-width:600px)': { fontSize: '2.5rem' }
    },
    h2: { fontSize: '1.75rem', fontWeight: 500, lineHeight: 1.25 },
    h3: { fontSize: '1.5rem', fontWeight: 500, lineHeight: 1.3 },
    h4: { fontSize: '1.375rem', fontWeight: 500, lineHeight: 1.35 },
    h5: { fontSize: '1.25rem', fontWeight: 500, lineHeight: 1.4 },
    h6: { fontSize: '1.125rem', fontWeight: 500, lineHeight: 1.4 },
    button: { textTransform: 'none', fontWeight: 500, letterSpacing: 0 }
  },
  components: {
    MuiCssBaseline: {
      styleOverrides: {
        'a:focus-visible, button:focus-visible, [role="button"]:focus-visible': {
          outline: `3px solid ${colors.blue}`,
          outlineOffset: 3
        }
      }
    },
    MuiContainer: {
      styleOverrides: {
        maxWidthLg: ({ theme }) => ({ [theme.breakpoints.up('lg')]: { maxWidth: pageWidth + 48 } })
      }
    },
    MuiButton: {
      defaultProps: { disableElevation: true },
      styleOverrides: { sizeMedium: { minHeight: controlHeight } }
    },
    MuiMenuItem: { styleOverrides: { root: { minHeight: controlHeight } } },
    MuiOutlinedInput: { styleOverrides: { sizeSmall: { minHeight: controlHeight } } }
  },
  shadows: softShadows
});

export const getLocalizedTheme = (locale: Locale = 'he') => {
  const { direction, muiLocale, xDataGridLocale, xDatePickersLocale } = Locales[locale];
  return createTheme(mainTheme, { direction }, muiLocale, xDataGridLocale, xDatePickersLocale);
};
