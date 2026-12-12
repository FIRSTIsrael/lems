'use client';

import { useEffect } from 'react';
import { useTranslations } from 'next-intl';
import Link from 'next/link';
import { Button, Typography } from '@mui/material';
import { EventOutlined } from '@mui/icons-material';
import { PageContainer } from '../../../../ui/page-container';
import { PageHeading } from '../../../../ui/page-heading';
import { Feedback } from '../../../../ui/feedback';

interface EventErrorProps {
  error: Error & { digest?: string };
  retry: () => void;
}

export default function EventError({ error, retry }: EventErrorProps) {
  const t = useTranslations('pages.event');

  useEffect(() => {
    console.error('Event page error:', error);
  }, [error]);

  const isNotFound = error.message?.includes('404') || error.message?.includes('not found');
  const translationKey = isNotFound ? 'not-found' : 'server-error';
  return (
    <PageContainer maxWidth="md">
      <PageHeading title={t(`${translationKey}.title`)} />
      <Feedback
        kind={isNotFound ? 'empty' : 'error'}
        message={t(`${translationKey}.description`)}
        icon={isNotFound ? <EventOutlined /> : undefined}
        action={isNotFound ? undefined : { label: t('server-error.retry'), onClick: retry }}
      />
      {process.env.NODE_ENV === 'development' && error.message && (
        <Typography
          component="pre"
          dir="ltr"
          variant="caption"
          sx={{ whiteSpace: 'pre-wrap', overflowWrap: 'anywhere', mt: 2, color: 'text.secondary' }}
        >
          {error.message}
          {error.digest && ` (Digest: ${error.digest})`}
        </Typography>
      )}
      <Button component={Link} href="/events" variant="outlined" sx={{ mt: 2 }}>
        {t(`${translationKey}.back-to-events`)}
      </Button>
    </PageContainer>
  );
}
