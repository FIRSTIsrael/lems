'use client';

import { useEffect, useRef, useState } from 'react';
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
  section?.focus({ preventScroll: true });
  section?.scrollIntoView({ block: 'start' });
}

function useActiveMission(missions: MissionSchema[]) {
  const [active, setActive] = useState(missions[0]?.id);

  useEffect(() => {
    const sections = missions.map(({ id }) => document.getElementById(id)).filter(s => s !== null);
    if (!sections.length) return;
    // Match scrollIntoView's alignment even when a short mission fits above the next one.
    const margin = parseFloat(getComputedStyle(sections[0]).scrollMarginBlockStart) || 0;
    const pastTop = (section: HTMLElement) =>
      Math.round(section.getBoundingClientRect().bottom) > margin;
    const update = () => {
      const focused = sections.find(section => section.contains(document.activeElement));
      if (
        focused &&
        pastTop(focused) &&
        focused.getBoundingClientRect().top < window.innerHeight / 2
      ) {
        setActive(focused.id);
        return;
      }
      const atEnd =
        window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 1;
      const current = atEnd ? sections.at(-1) : sections.find(pastTop);
      setActive(current?.id ?? sections[0].id);
    };
    let frame = requestAnimationFrame(update);
    const scheduleUpdate = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(update);
    };
    window.addEventListener('scroll', scheduleUpdate, { passive: true });
    window.addEventListener('resize', scheduleUpdate);
    document.addEventListener('focusin', scheduleUpdate);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', scheduleUpdate);
      window.removeEventListener('resize', scheduleUpdate);
      document.removeEventListener('focusin', scheduleUpdate);
    };
  }, [missions]);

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

export function MissionPicker() {
  const { missions, season } = useToolScoresheet();
  const { missions: answers, missionErrors, validatorErrors } = useMissionContext();
  const t = useTranslations('practiceTools');
  const active = useActiveMission(missions);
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
