import { Box } from '@mui/material';
import { useTranslations } from 'next-intl';

/** Keep the entire program name together and use the short navigation label on narrow screens. */
export function DirectoryTitle({ page }: { page: 'events' | 'teams' }) {
  const t = useTranslations();
  return (
    <>
      <Box component="span" sx={{ display: { md: 'none' } }}>
        {t(`layouts.main.app-bar.${page}`)}
      </Box>
      <Box component="span" sx={{ display: { xs: 'none', md: 'inline' } }}>
        {t.rich(`pages.${page}.title`, { i: text => <i>{text}</i> })}
      </Box>
    </>
  );
}
