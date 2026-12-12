import type { ReactNode } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { useLocale, useTranslations } from 'next-intl';
import { Box, Button, Divider, Stack, Typography, useTheme } from '@mui/material';
import type { Locale } from '@lems/localization';
import { PageContainer } from './page-container';
import { colors, controlHeight, radius, unit } from './tokens';

const labels = {
  he: {
    title: 'מערכת העיצוב של הפורטל',
    palette: 'צבעים לפי שימוש',
    roles: [
      'פעולה',
      'הדגשת מותג',
      'טקסט',
      'מידע משני',
      'קו מפריד',
      'משטח',
      'פתיח דף הבית',
      'רקע ניווט',
      'פעולה ראשית'
    ],
    type: 'טיפוגרפיה',
    scale: ['כותרת עמוד', 'כותרת אזור', 'שם ברשימה', 'טקסט רגיל', 'פרטים נוספים'],
    layout: 'מידות וריווח',
    sizes: ['בסיס', 'שולי מסך צר', 'בין אזורים', 'שולי עמוד עליונים'],
    corner: 'רדיוס פינה',
    height: 'גובה פקד מזערי',
    buttons: 'פעולות'
  },
  en: {
    title: 'Portal design system',
    palette: 'Color roles',
    roles: [
      'Action',
      'Brand accent',
      'Text',
      'Secondary text',
      'Divider',
      'Surface',
      'Home introduction',
      'Navigation',
      'Primary control'
    ],
    type: 'Typography',
    scale: ['Page title', 'Section title', 'List title', 'Body', 'Metadata'],
    layout: 'Spacing and dimensions',
    sizes: ['Base unit', 'Mobile gutter', 'Section gap', 'Desktop top padding'],
    corner: 'Corner radius',
    height: 'Minimum control height',
    buttons: 'Actions'
  },
  pl: {
    title: 'System projektowy portalu',
    palette: 'Zastosowanie kolorów',
    roles: [
      'Akcja',
      'Akcent marki',
      'Tekst',
      'Tekst pomocniczy',
      'Separator',
      'Tło',
      'Tło nagłówka strony głównej',
      'Nawigacja',
      'Główna akcja'
    ],
    type: 'Typografia',
    scale: ['Tytuł strony', 'Tytuł sekcji', 'Nazwa na liście', 'Tekst', 'Szczegóły'],
    layout: 'Odstępy i wymiary',
    sizes: ['Jednostka', 'Margines mobilny', 'Odstęp sekcji', 'Górny margines'],
    corner: 'Promień narożników',
    height: 'Min. wysokość kontrolki',
    buttons: 'Akcje'
  }
};

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <Stack component="section" sx={{ gap: 2, minWidth: 0 }}>
      <Typography variant="h5" component="h2">
        {title}
      </Typography>
      {children}
    </Stack>
  );
}

function Overview() {
  const theme = useTheme();
  const locale = useLocale() as Locale;
  const copy = labels[locale];
  const t = useTranslations('pages.index.events');
  const swatches = [
    theme.palette.primary.main,
    colors.red,
    theme.palette.text.primary,
    theme.palette.text.secondary,
    theme.palette.divider,
    theme.palette.background.paper,
    colors.homeIntro,
    colors.surface,
    colors.action
  ];
  const typeScale = ['h1', 'h2', 'h6', 'body1', 'body2'] as const;
  const samples = [
    useTranslations('layouts.main.app-bar')('events'),
    useTranslations('layouts.main.app-bar')('teams'),
    'FIRST LEGO League Challenge',
    useTranslations('pages.index.search')('title'),
    t('teams-registered', { count: 8 })
  ];
  return (
    <PageContainer>
      <Stack sx={{ gap: { xs: 3, sm: 4 } }}>
        <Stack
          direction="row"
          useFlexGap
          sx={{ gap: 2, flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between' }}
        >
          <Typography variant="h1">{copy.title}</Typography>
          <Box component="img" src="/assets/first-horizontal.svg" alt="FIRST" sx={{ width: 134 }} />
        </Stack>
        <Divider />
        <Section title={copy.palette}>
          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: {
                xs: 'repeat(2,1fr)',
                sm: 'repeat(3,1fr)',
                md: 'repeat(5,1fr)'
              },
              gap: 2
            }}
          >
            {swatches.map((color, i) => (
              <Box key={color}>
                <Box
                  sx={{
                    height: 72,
                    bgcolor: color,
                    borderRadius: 1,
                    mb: 1,
                    border: '1px solid',
                    borderColor: color === colors.canvas ? 'divider' : 'transparent'
                  }}
                />
                <Typography sx={{ fontWeight: 600 }}>{copy.roles[i]}</Typography>
                <Typography variant="body2" color="text.secondary">
                  <bdi dir="ltr">{color}</bdi>
                </Typography>
              </Box>
            ))}
          </Box>
        </Section>
        <Divider />
        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: { xs: '1fr', md: '1.3fr 1fr' },
            gap: { xs: 3, md: 7 }
          }}
        >
          <Section title={copy.type}>
            {typeScale.map((variant, i) => (
              <Box
                key={variant}
                sx={{
                  display: 'grid',
                  gridTemplateColumns: 'minmax(92px,30%) 1fr',
                  gap: 1,
                  alignItems: 'center'
                }}
              >
                <Typography variant="body2" color="text.secondary">
                  {copy.scale[i]}
                  <br />
                  <bdi dir="ltr">{variant}</bdi>
                </Typography>
                <Typography
                  component="span"
                  variant={variant}
                  color={variant === 'body2' ? 'text.secondary' : 'text.primary'}
                >
                  <bdi>{samples[i]}</bdi>
                </Typography>
              </Box>
            ))}
          </Section>
          <Stack sx={{ gap: 3 }}>
            <Section title={copy.layout}>
              {[1, 2, 3, 4].map((step, i) => (
                <Stack key={step} direction="row" sx={{ alignItems: 'center', gap: 2 }}>
                  <Box sx={{ width: 5 * unit }}>
                    <Box sx={{ height: unit, width: step * unit, bgcolor: 'primary.main' }} />
                  </Box>
                  <Typography variant="body2" color="text.secondary">
                    <bdi dir="ltr">{theme.spacing(step)}</bdi>
                  </Typography>
                  <Typography>{copy.sizes[i]}</Typography>
                </Stack>
              ))}
              <Typography variant="body2" color="text.secondary">
                {copy.corner} <bdi>{radius}px</bdi> · {copy.height} <bdi>{controlHeight}px</bdi>
              </Typography>
            </Section>
            <Section title={copy.buttons}>
              <Stack direction="row" sx={{ gap: 1, flexWrap: 'wrap' }}>
                <Button variant="contained">{t('view-event')}</Button>
                <Button variant="outlined">{t('view-results')}</Button>
                <Button variant="text">{t('view-details')}</Button>
              </Stack>
            </Section>
          </Stack>
        </Box>
      </Stack>
    </PageContainer>
  );
}

export default {
  title: 'Foundations/Guidelines',
  parameters: { layout: 'fullscreen' }
} satisfies Meta;
export const OverviewStory: StoryObj = { name: 'Overview', render: () => <Overview /> };
