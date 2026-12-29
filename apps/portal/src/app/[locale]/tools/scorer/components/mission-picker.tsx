'use client';

import { type RefObject, useEffect, useRef, useState } from 'react';
import { Button, Stack } from '@mui/material';
import { CheckCircle, ErrorOutlined } from '@mui/icons-material';
import { useTranslations } from 'next-intl';
import { useScoresheetMissionTranslations } from '@lems/localization';
import type { MissionSchema } from '@lems/shared/scoresheet';
import { controlHeight } from '../../../../../ui/tokens';
import { useToolScoresheet } from '../hooks/use-tool-scoresheet';
import { useMissionContext } from './mission-context';

function jumpTo(id: string) {
  const section = document.getElementById(id);
  section?.scrollIntoView({ block: 'start' });
  section?.focus({ preventScroll: true });
}

type BarRef = RefObject<HTMLDivElement | null>;

function useActiveMission(missions: MissionSchema[], barRef: BarRef) {
  const [active, setActive] = useState(missions[0]?.id);

  useEffect(() => {
    const bar = barRef.current;
    const sections = missions.map(({ id }) => document.getElementById(id)).filter(s => s !== null);
    if (!bar || !sections.length) return;

    // Keep an explicit jump or focused answer selected until the user scrolls.
    let focusY: number | undefined;
    const update = () => {
      if (focusY === window.scrollY) {
        const focused = sections.find(section => section.contains(document.activeElement));
        if (focused) return setActive(focused.id);
      }
      focusY = undefined;
      if (window.scrollY <= 0) return setActive(sections[0].id);

      const midpoint = bar.getBoundingClientRect().top / 2;
      const atEnd =
        window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 1;
      const current =
        !atEnd && sections.find(section => section.getBoundingClientRect().bottom > midpoint);
      setActive(current ? current.id : sections[sections.length - 1].id);
    };
    let frame = requestAnimationFrame(update);
    const scheduleUpdate = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(update);
    };
    const onFocus = () => {
      focusY = window.scrollY;
      scheduleUpdate();
    };
    const observer = new ResizeObserver(scheduleUpdate);
    observer.observe(bar);
    sections.forEach(section => observer.observe(section));
    window.addEventListener('scroll', scheduleUpdate, { passive: true });
    window.addEventListener('resize', scheduleUpdate);
    document.addEventListener('focusin', onFocus);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', scheduleUpdate);
      window.removeEventListener('resize', scheduleUpdate);
      document.removeEventListener('focusin', onFocus);
    };
  }, [missions, barRef]);

  return active;
}

interface MissionOptionProps {
  season: string;
  id: string;
  active: boolean;
  complete: boolean;
  invalid: boolean;
}

function MissionOption({ season, id, active, complete, invalid }: MissionOptionProps) {
  const t = useTranslations('practiceTools');
  const { title } = useScoresheetMissionTranslations(season, id);
  const state = invalid ? t('errors') : complete ? t('answered') : '';
  const label = [id.toUpperCase(), title, state].filter(Boolean).join(' · ');

  return (
    <Button
      aria-current={active ? 'location' : undefined}
      aria-controls={id}
      aria-label={label}
      title={label}
      color={invalid ? 'error' : 'primary'}
      variant={active ? 'contained' : 'text'}
      onClick={() => jumpTo(id)}
      sx={{
        minWidth: controlHeight,
        flexShrink: 0,
        gap: 0.25,
        px: 0.5,
        fontWeight: active ? 700 : 500,
        '&:focus-visible': { outlineOffset: -3, outlineColor: 'currentColor' }
      }}
    >
      <bdi dir="ltr">{id.toUpperCase()}</bdi>
      {invalid ? (
        <ErrorOutlined sx={{ fontSize: 16 }} />
      ) : (
        complete && <CheckCircle sx={{ fontSize: 16 }} />
      )}
    </Button>
  );
}

export function MissionPicker({ barRef }: { barRef: BarRef }) {
  const { missions, season } = useToolScoresheet();
  const { missions: answers, missionErrors, validatorErrors } = useMissionContext();
  const t = useTranslations('practiceTools');
  const active = useActiveMission(missions, barRef);
  const stripRef = useRef<HTMLDivElement>(null);
  const count = missionErrors.length + validatorErrors.length;
  const flagged = new Set(missionErrors.map(error => error.mission));
  const firstError = missions.find(mission => flagged.has(mission.id))?.id ?? 'score-validation';

  useEffect(() => {
    // Scroll only the shortcuts, keeping the vertical position of the form.
    const strip = stripRef.current;
    const item = strip?.querySelector('[aria-current="location"]');
    if (!strip || !item) return;
    const rect = item.getBoundingClientRect();
    const viewport = strip.getBoundingClientRect();
    if (rect.left < viewport.left || rect.right > viewport.right) {
      strip.scrollBy({ left: rect.left + rect.width / 2 - viewport.left - viewport.width / 2 });
    }
  }, [active, season]);

  return (
    <Stack
      component="nav"
      aria-label={t('jump')}
      direction="row"
      sx={{
        width: '100%',
        minWidth: 0,
        gap: 0.5,
        pb: 0.5,
        mb: 0.5,
        borderBottom: '1px solid',
        borderColor: 'divider'
      }}
    >
      {count > 0 && (
        <Button
          color="error"
          aria-label={t('errors') + ' (' + count + ')'}
          title={t('errors')}
          onClick={() => jumpTo(firstError)}
          sx={{ minWidth: controlHeight, flexShrink: 0, gap: 0.5, px: 0.5 }}
        >
          <ErrorOutlined fontSize="small" />
          <span role="status">{count}</span>
        </Button>
      )}
      <Stack
        ref={stripRef}
        direction="row"
        sx={{ overflowX: 'auto', scrollbarWidth: 'thin', gap: 0.25 }}
      >
        {missions.map(({ id }, index) => (
          <MissionOption
            key={id}
            season={season}
            id={id}
            active={id === active}
            complete={answers[index]?.clauses.every(clause => clause.value != null) ?? false}
            invalid={flagged.has(id)}
          />
        ))}
      </Stack>
    </Stack>
  );
}
