'use client';

import { useEffect } from 'react';
import { useTranslations } from 'next-intl';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { Button, Typography } from '@mui/material';
import { GroupsOutlined } from '@mui/icons-material';
import { PageContainer } from '../../../../../../ui/page-container';
import { PageHeading } from '../../../../../../ui/page-heading';
import { Feedback } from '../../../../../../ui/feedback';

interface TeamInEventErrorProps {
  error: Error & { digest?: string };
  retry: () => void;
}

export default function TeamInEventError({ error, retry }: TeamInEventErrorProps) {
  const t = useTranslations('pages.team-in-event');
  const { slug: eventSlug, teamSlug } = useParams<{ slug: string; teamSlug: string }>();
  const number = teamSlug.split('-').at(-1);

  useEffect(() => {
    console.error('Team in event page error:', error);
  }, [error]);

  const isNotFound = error.message?.includes('404') || error.message?.includes('not found');
  const translationKey = isNotFound ? 'not-found' : 'server-error';
  return (
    <PageContainer maxWidth="md">
      <PageHeading
        title={
          isNotFound
            ? t('not-found.title', { number: number || teamSlug })
            : t('server-error.title')
        }
      />
      <Feedback
        kind={isNotFound ? 'empty' : 'error'}
        message={t(`${translationKey}.description`)}
        icon={isNotFound ? <GroupsOutlined /> : undefined}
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
      <Button component={Link} href={`/event/${eventSlug}`} variant="outlined" sx={{ mt: 2 }}>
        {t(`${translationKey}.back-to-event`)}
      </Button>
    </PageContainer>
  );
}
