'use client';

import { useId, useRef, useState } from 'react';
import { useTranslations } from 'next-intl';
import { Box, Button, Radio, RadioGroup, FormControlLabel, Typography } from '@mui/material';
import ChevronLeft from '@mui/icons-material/ChevronLeft';
import ChevronRight from '@mui/icons-material/ChevronRight';
import ExpandLess from '@mui/icons-material/ExpandLess';
import ExpandMore from '@mui/icons-material/ExpandMore';
import { DirectionalIcon } from '@lems/localization';
import type { EventDetails, EventSummary } from '@lems/types/api/portal';
import { Link } from '../../../../../../i18n/navigation';
import {
  eventHref,
  hasPitMap,
  isSchedule,
  type EventSection,
  type EventView
} from '../../event-view';
import { colors } from '../../../../../../lib/tokens';

interface EventNavigationProps {
  event: EventDetails;
  status: EventSummary['status'];
  published: boolean;
  view: EventView;
  onViewChange: (view: EventView) => void;
}

export function EventNavigation({
  event,
  status,
  published,
  view,
  onViewChange
}: EventNavigationProps) {
  const t = useTranslations('eventPage');
  const [expanded, setExpanded] = useState(false);
  const id = useId();
  const triggerRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLElement>(null);
  const sections: EventSection[] = ['teams', 'agenda'];
  if (status !== 'upcoming' || published) sections.push('results');
  if (hasPitMap(event.divisions, view.division)) sections.push('pitMap');

  // The schedules share a page, and so do the scoreboard and awards.
  const page = isSchedule(view.section)
    ? 'agenda'
    : view.section === 'awards'
      ? 'results'
      : view.section;

  const close = () => {
    if (expanded) {
      setExpanded(false);
      triggerRef.current?.focus({ preventScroll: true });
    }
  };
  function navigate() {
    close();
    const frame = menuRef.current?.parentElement;
    if (frame && frame.getBoundingClientRect().top < 0) frame.scrollIntoView({ block: 'start' });
  }
  function item(section: EventSection) {
    const active = section === page;
    return (
      <Box
        key={section}
        component={Link}
        href={eventHref(event.slug, { ...view, section })}
        aria-current={active ? 'page' : undefined}
        onClick={navigate}
        sx={{
          minHeight: 44,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 1,
          py: 0.75,
          paddingInlineStart: 1.5,
          paddingInlineEnd: 1,
          textDecoration: 'none',
          fontSize: '1.0625rem',
          fontWeight: 500,
          borderInlineStart: '4px solid',
          borderColor: active ? 'primary.main' : 'transparent',
          color: 'text.primary',
          bgcolor: active ? 'background.paper' : 'transparent',
          '&:hover:not([aria-current])': { bgcolor: 'rgba(255,255,255,0.55)' },
          '&:focus-visible': {
            outline: '2px solid currentColor',
            outlineOffset: -2
          }
        }}
      >
        {t(section === 'agenda' ? 'schedule' : section)}
        {!active && <DirectionalIcon ltr={ChevronRight} rtl={ChevronLeft} sx={{ fontSize: 19 }} />}
      </Box>
    );
  }

  return (
    <Box
      component="nav"
      ref={menuRef}
      aria-label={t('navigation')}
      onKeyDown={e => {
        if (e.key === 'Escape' && expanded) close();
      }}
      sx={{
        gridArea: 'nav',
        minWidth: 0,
        alignSelf: 'start',
        position: 'sticky',
        zIndex: 3,
        top: { xs: 0, md: 16 },
        maxHeight: { xs: '90dvh', md: 'calc(100dvh - 32px)' },
        overflowY: 'auto',
        bgcolor: colors.homeIntro,
        px: { xs: 1, md: 1.5 },
        py: { md: 1.5 }
      }}
    >
      <Button
        fullWidth
        ref={triggerRef}
        color="inherit"
        aria-controls={id}
        aria-expanded={expanded}
        onClick={() => setExpanded(!expanded)}
        endIcon={expanded ? <ExpandLess /> : <ExpandMore />}
        sx={{
          display: { md: 'none' },
          minHeight: 48,
          px: 1,
          justifyContent: 'space-between',
          fontSize: '1.0625rem',
          fontWeight: 600
        }}
      >
        {t('navigation')}
      </Button>
      <Typography
        component="h2"
        sx={{
          display: { xs: 'none', md: 'block' },
          px: 1.5,
          pt: 0.75,
          pb: 1.5,
          fontSize: '1.5rem',
          fontWeight: 600
        }}
      >
        {t('navigation')}
      </Typography>
      <Box
        id={id}
        sx={{ display: { xs: expanded ? 'block' : 'none', md: 'block' }, pb: { xs: 1, md: 0 } }}
      >
        <Box sx={{ borderBlockStart: '1px solid rgba(0,0,0,0.18)', py: 0.5 }}>
          {sections.map(item)}
        </Box>
        {event.divisions.length > 1 && (
          <Box sx={{ borderBlockStart: '1px solid rgba(0,0,0,0.18)', px: 1.5, pt: 1.5 }}>
            <Typography id={`${id}-division`} sx={{ fontWeight: 600 }}>
              {t('division')}
            </Typography>
            <RadioGroup
              row
              aria-labelledby={`${id}-division`}
              value={view.division ?? ''}
              onChange={(_, division) => {
                navigate();
                onViewChange({ ...view, division: division || undefined });
              }}
              sx={{
                columnGap: 1.5,
                '& .MuiFormControlLabel-root': {
                  m: 0,
                  minHeight: 44,
                  maxWidth: '100%',
                  overflowWrap: 'anywhere'
                },
                '& .MuiRadio-root': { p: 0.5, marginInlineStart: -0.5 },
                '& .MuiFormControlLabel-label': { fontSize: '0.9375rem' }
              }}
            >
              <FormControlLabel
                value=""
                label={t('allDivisions')}
                control={<Radio size="small" color="default" />}
              />
              {event.divisions.map(d => (
                <FormControlLabel
                  key={d.id}
                  value={d.id}
                  label={<bdi>{d.name}</bdi>}
                  control={<Radio size="small" color="default" />}
                />
              ))}
            </RadioGroup>
          </Box>
        )}
      </Box>
    </Box>
  );
}
