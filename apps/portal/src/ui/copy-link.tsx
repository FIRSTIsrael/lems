'use client';

import { useState } from 'react';
import { Button, type ButtonProps } from '@mui/material';
import LinkIcon from '@mui/icons-material/Link';
import { useTranslations } from 'next-intl';

export function CopyLink({ color }: Pick<ButtonProps, 'color'>) {
  const [status, setStatus] = useState<'share' | 'copied' | 'copyFailed'>('share');
  const t = useTranslations('teamDay');
  return (
    <Button
      color={color}
      aria-label={t(status)}
      startIcon={<LinkIcon />}
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(window.location.href);
          setStatus('copied');
        } catch {
          setStatus('copyFailed');
        }
      }}
    >
      <span role="status">{t(status)}</span>
    </Button>
  );
}
