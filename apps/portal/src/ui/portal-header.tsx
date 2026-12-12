'use client';

import { useId, useState, type ElementType, type ReactNode } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import {
  Box,
  Button,
  Container,
  Dialog,
  DialogContent,
  DialogTitle,
  IconButton,
  Menu,
  MenuItem,
  Stack,
  Tooltip
} from '@mui/material';
import ExpandMore from '@mui/icons-material/ExpandMore';
import ListSubheader from '@mui/material/ListSubheader';
import Language from '@mui/icons-material/Language';
import MenuRounded from '@mui/icons-material/MenuRounded';
import Search from '@mui/icons-material/Search';
import Close from '@mui/icons-material/Close';
import { Locales, type Locale } from '@lems/localization';
import { competitionPath } from './portal-search-targets';
import { colors, controlHeight, headerHeight } from './tokens';

const destinations = [
  { key: 'events', href: '/events' },
  { key: 'teams', href: '/teams' }
] as const;
const practiceLinks = [
  { key: 'scorer', href: '/tools/scorer' },
  { key: 'rubrics', href: '/tools/rubrics' }
] as const;

const iconButton = { width: controlHeight, height: controlHeight, color: 'text.primary' };

function LanguageMenu({ onChange }: { onChange: (locale: Locale) => void }) {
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
            sx={{ minWidth: 144 }}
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

export interface PortalHeaderProps {
  pathname: string;
  fromTeam?: string;
  linkComponent?: ElementType;
  onLocaleChange: (locale: Locale) => void;
  renderSearch: (close: () => void) => ReactNode;
}

export function PortalHeader({
  pathname,
  fromTeam,
  linkComponent: Link = 'a',
  onLocaleChange,
  renderSearch
}: PortalHeaderProps) {
  const t = useTranslations('layouts.main.app-bar');
  const tReturn = useTranslations('teamDay');
  const toolsTitle = tReturn('tools');
  const searchTitle = useTranslations('pages.index.search')('title');
  const [menu, setMenu] = useState<HTMLElement | null>(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const [toolsAnchor, setToolsAnchor] = useState<HTMLElement | null>(null);
  const toolsId = useId();
  const menuId = useId();
  const origin = competitionPath(pathname) ?? competitionPath(fromTeam ?? null);
  function links(items: readonly { key: string; href: string }[], close: () => void) {
    return items.map(({ key, href }) => (
      <MenuItem
        key={key}
        component={Link}
        href={
          origin && href.startsWith('/tools/') ? href + '?from=' + encodeURIComponent(origin) : href
        }
        sx={{ minWidth: 230, color: 'text.primary' }}
        aria-current={section.startsWith(href) ? 'page' : undefined}
        selected={section.startsWith(href)}
        onClick={close}
      >
        {t(key)}
      </MenuItem>
    ));
  }
  const closeSearch = () => setSearchOpen(false);
  const section = pathname.startsWith('/event/') ? '/events' : pathname;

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
        <Stack
          direction="row"
          sx={{ minHeight: headerHeight, alignItems: 'center', gap: { xs: 0.5, md: 4 } }}
        >
          <Box
            component={Link}
            href="/"
            aria-current={pathname === '/' ? 'page' : undefined}
            sx={{ display: 'flex', flexShrink: 0 }}
          >
            <Box
              component="img"
              src="/assets/first-horizontal.svg"
              alt={t('home')}
              sx={{ width: { xs: 112, sm: 134 }, height: 'auto' }}
            />
          </Box>
          <Stack
            component="nav"
            aria-label={t('navigation')}
            direction="row"
            sx={{ display: { xs: 'none', md: 'flex' }, alignSelf: 'stretch', gap: 3 }}
          >
            {destinations.map(({ key, href }) => (
              <Box
                component={Link}
                key={key}
                href={href}
                aria-current={section.startsWith(href) ? 'page' : undefined}
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  color: 'text.primary',
                  fontWeight: 400,
                  fontSize: '1.0625rem',
                  textDecoration: 'none',
                  whiteSpace: 'nowrap',
                  position: 'relative',
                  '&:hover, &[aria-current]': { color: 'primary.main' },
                  '&[aria-current]::after': {
                    content: '""',
                    position: 'absolute',
                    insetInline: 0,
                    bottom: 0,
                    height: 3,
                    bgcolor: 'primary.main'
                  },
                  '&:focus-visible': { outlineOffset: -1 }
                }}
              >
                {t(key)}
              </Box>
            ))}
            <Button
              color="inherit"
              endIcon={<ExpandMore />}
              aria-haspopup="menu"
              aria-expanded={!!toolsAnchor}
              aria-controls={toolsAnchor ? toolsId : undefined}
              onClick={event => setToolsAnchor(event.currentTarget)}
              sx={{
                fontSize: '1.0625rem',
                fontWeight: 400,
                px: 0,
                color: section.startsWith('/tools/') ? 'primary.main' : 'text.primary'
              }}
            >
              {toolsTitle}
            </Button>
            <Menu
              anchorEl={toolsAnchor}
              open={!!toolsAnchor}
              onClose={() => setToolsAnchor(null)}
              slotProps={{ list: { id: toolsId, 'aria-label': toolsTitle } }}
            >
              {links(practiceLinks, () => setToolsAnchor(null))}
            </Menu>
          </Stack>
          <Stack
            direction="row"
            sx={{ flex: 1, justifyContent: 'flex-end', alignItems: 'center', gap: { sm: 1 } }}
          >
            {pathname !== '/' && pathname !== '/teams' && !/^\/event\/[^/]+\/?$/.test(pathname) && (
              <Tooltip title={searchTitle}>
                <IconButton
                  sx={iconButton}
                  aria-label={searchTitle}
                  aria-haspopup="dialog"
                  onClick={() => setSearchOpen(true)}
                >
                  <Search />
                </IconButton>
              </Tooltip>
            )}
            <LanguageMenu onChange={onLocaleChange} />
            <IconButton
              sx={{ ...iconButton, display: { md: 'none' }, marginInlineEnd: -1 }}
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
              {links(destinations, () => setMenu(null))}
              <ListSubheader sx={{ borderTop: 1, borderColor: 'divider', color: 'text.secondary' }}>
                {toolsTitle}
              </ListSubheader>
              {links(practiceLinks, () => setMenu(null))}
            </Menu>
          </Stack>
        </Stack>
      </Container>
      {fromTeam && origin && pathname.startsWith('/tools/') && (
        <Container maxWidth="md">
          <Button component={Link} href={origin}>
            {tReturn('backToTeam')}
          </Button>
        </Container>
      )}
      <PortalSearchDialog open={searchOpen} onClose={closeSearch}>
        {renderSearch(closeSearch)}
      </PortalSearchDialog>
    </Box>
  );
}

export function PortalSearchDialog({
  open,
  onClose,
  children
}: {
  open: boolean;
  onClose: () => void;
  children: ReactNode;
}) {
  const titleId = useId();
  const searchTitle = useTranslations('pages.index.search')('title');
  const t = useTranslations('layouts.main.app-bar');
  return (
    <Dialog
      open={open}
      onClose={onClose}
      fullWidth
      maxWidth="sm"
      aria-labelledby={titleId}
      slotProps={{
        container: { sx: { alignItems: 'flex-start' } },
        paper: { sx: { m: { xs: 1, sm: 4 }, width: '100%' } }
      }}
    >
      <DialogTitle
        sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 1 }}
      >
        <span id={titleId}>{searchTitle}</span>
        <IconButton aria-label={t('close')} sx={iconButton} onClick={onClose}>
          <Close />
        </IconButton>
      </DialogTitle>
      <DialogContent>{children}</DialogContent>
    </Dialog>
  );
}
