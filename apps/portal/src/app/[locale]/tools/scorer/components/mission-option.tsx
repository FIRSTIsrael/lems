'use client';

import { Button } from '@mui/material';
import { CheckCircle, ErrorOutlined } from '@mui/icons-material';
import { useTranslations } from 'next-intl';
import { useScoresheetMissionTranslations } from '@lems/localization';
import { controlHeight } from '../../../../../lib/tokens';

export function jumpTo(id: string) {
  const section = document.getElementById(id);
  section?.scrollIntoView({ block: 'start' });
  section?.focus({ preventScroll: true });
}

interface MissionOptionProps {
  season: string;
  id: string;
  active: boolean;
  complete: boolean;
  invalid: boolean;
}

export function MissionOption({ season, id, active, complete, invalid }: MissionOptionProps) {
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
