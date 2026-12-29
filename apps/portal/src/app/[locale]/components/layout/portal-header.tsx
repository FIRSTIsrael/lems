'use client';

import { useId, useState, type ReactNode } from 'react';
import { useTranslations } from 'next-intl';
import { Box, Button, Container, IconButton, Menu, MenuItem, Stack } from '@mui/material';
import MenuRounded from '@mui/icons-material/MenuRounded';
import type { Locale } from '@lems/localization';
import { Link } from '../../../../i18n/navigation';
import { colors, controlHeight, headerHeight } from '../../../../lib/tokens';
import { LanguageMenu } from './language-menu';
import { menuItem } from './menu-styles';

const destinations = [
  { key: 'events', href: '/events' },
  { key: 'teams', href: '/teams' },
  { key: 'scorer', href: '/tools/scorer' },
  { key: 'rubrics', href: '/tools/rubrics' }
] as const;

const desktopNav = '@media (min-width:1100px)';

export interface PortalHeaderProps {
  pathname: string;
  onLocaleChange: (locale: Locale) => void;
  search?: ReactNode;
}

export function PortalHeader({ pathname, onLocaleChange, search }: PortalHeaderProps) {
  const t = useTranslations('layouts.main.app-bar');
  const [menu, setMenu] = useState<HTMLElement | null>(null);
  const menuId = useId();
  const section = pathname.startsWith('/event/') ? '/events' : pathname;
  const links = destinations.map(({ key, href }) => ({
    key,
    href,
    active: section === href || section.startsWith(`${href}/`)
  }));

  return (
    <Box
      component="header"
      sx={{
        bgcolor: colors.surface
      }}
    >
      <Button
        href="#portal-content"
        variant="contained"
        sx={{
          position: 'absolute',
          top: 8,
          insetInlineStart: 16,
          zIndex: 'appBar',
          '&:not(:focus)': { transform: 'translateY(-150%)' }
        }}
      >
        {t('skip')}
      </Button>
      <Container maxWidth="lg">
        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: 'auto 1fr auto',
            gridTemplateRows: { xs: `${headerHeight.xs}px`, md: `${headerHeight.md}px` },
            alignItems: 'center',
            columnGap: { xs: 1, sm: 2, lg: 3 },
            [desktopNav]: { gridTemplateColumns: 'auto auto 1fr auto' }
          }}
        >
          <Box
            component={Link}
            href="/"
            aria-current={pathname === '/' ? 'page' : undefined}
            sx={{ display: 'flex', alignItems: 'center', minHeight: controlHeight }}
          >
            <Box
              component="img"
              src="/assets/fll-horizontal.svg"
              alt={t('home')}
              sx={{ width: { xs: 162, sm: 188, lg: 210 }, height: 'auto' }}
            />
          </Box>
          <Stack
            component="nav"
            aria-label={t('navigation')}
            direction="row"
            sx={{
              display: 'none',
              [desktopNav]: { display: 'flex' },
              alignSelf: 'stretch',
              gap: { md: 2, lg: 3 }
            }}
          >
            {links.map(({ key, href, active }) => (
              <Box
                component={Link}
                key={key}
                href={href}
                aria-current={active ? 'page' : undefined}
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  color: 'text.primary',
                  fontWeight: active ? 700 : 400,
                  fontSize: '1.0625rem',
                  textDecoration: 'none',
                  whiteSpace: 'nowrap',
                  '&:hover:not([aria-current])': { color: 'text.secondary' },
                  '&:focus-visible': { outline: '2px solid currentColor', outlineOffset: -2 }
                }}
              >
                {t(key)}
              </Box>
            ))}
          </Stack>
          {search && (
            <Box
              role="search"
              sx={{
                minWidth: 0,
                '@media (max-width:699px)': { gridColumn: '1 / -1', gridRow: 2, pb: 1.5 },
                width: '100%',
                '@media (min-width:700px)': { maxWidth: 400 },
                [desktopNav]: { maxWidth: 350 },
                justifySelf: 'end'
              }}
            >
              {search}
            </Box>
          )}
          <Stack
            direction="row"
            sx={{ gridColumn: '-2 / -1', alignItems: 'center', gap: { sm: 1 } }}
          >
            <LanguageMenu onChange={onLocaleChange} />
            <IconButton
              sx={{
                width: controlHeight,
                height: controlHeight,
                color: 'text.primary',
                [desktopNav]: { display: 'none' },
                marginInlineEnd: -1
              }}
              aria-label={t('menu')}
              aria-haspopup="menu"
              aria-controls={menu ? menuId : undefined}
              aria-expanded={!!menu}
              onClick={e => setMenu(e.currentTarget)}
            >
              <MenuRounded />
            </IconButton>
            <Menu
              anchorEl={menu}
              open={!!menu}
              onClose={() => setMenu(null)}
              slotProps={{ list: { id: menuId, 'aria-label': t('navigation') } }}
            >
              {links.map(({ key, href, active }) => (
                <MenuItem
                  key={key}
                  component={Link}
                  href={href}
                  aria-current={active ? 'page' : undefined}
                  selected={active}
                  onClick={() => setMenu(null)}
                  sx={{ ...menuItem, minWidth: 230, minHeight: controlHeight }}
                >
                  {t(key)}
                </MenuItem>
              ))}
            </Menu>
          </Stack>
        </Box>
      </Container>
    </Box>
  );
}
