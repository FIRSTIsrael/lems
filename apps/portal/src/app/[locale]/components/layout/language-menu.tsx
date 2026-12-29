'use client';

import { useId, useState } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { Box, Button, Menu, MenuItem } from '@mui/material';
import Language from '@mui/icons-material/Language';
import { Locales, type Locale } from '@lems/localization';
import { controlHeight } from '../../../../lib/tokens';
import { menuItem } from './menu-styles';

export function LanguageMenu({ onChange }: { onChange: (locale: Locale) => void }) {
  const locale = useLocale() as Locale;
  const t = useTranslations('layouts.main.app-bar');
  const [anchor, setAnchor] = useState<HTMLElement | null>(null);
  const id = useId();
  return (
    <>
      <Button
        color="inherit"
        startIcon={<Language />}
        aria-label={`${t('language')} - ${Locales[locale].displayName}`}
        aria-haspopup="menu"
        aria-expanded={!!anchor}
        aria-controls={anchor ? id : undefined}
        onClick={e => setAnchor(e.currentTarget)}
        sx={{
          minWidth: controlHeight,
          fontWeight: 400,
          fontSize: '1rem',
          '& .MuiButton-startIcon': { m: 0 },
          gap: 0.75
        }}
      >
        <Box component="span" sx={{ display: { xs: 'none', sm: 'inline' } }}>
          {Locales[locale].displayName}
        </Box>
      </Button>
      <Menu
        anchorEl={anchor}
        open={!!anchor}
        onClose={() => setAnchor(null)}
        slotProps={{ list: { id, 'aria-label': t('language') } }}
      >
        {(Object.keys(Locales) as Locale[]).map(key => (
          <MenuItem
            key={key}
            selected={key === locale}
            role="menuitemradio"
            aria-checked={key === locale}
            sx={{ ...menuItem, minWidth: 144 }}
            onClick={() => {
              setAnchor(null);
              if (locale !== key) onChange(key);
            }}
          >
            <span lang={key} dir={Locales[key].direction}>
              {Locales[key].displayName}
            </span>
          </MenuItem>
        ))}
      </Menu>
    </>
  );
}
