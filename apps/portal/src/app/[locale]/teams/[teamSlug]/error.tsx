'use client';

import Link from 'next/link';
import { Button } from '@mui/material';
import { GroupsOutlined } from '@mui/icons-material';
import { useTranslations } from 'next-intl';
import { Feedback } from '../../../../ui/feedback';
import { PageContainer } from '../../../../ui/page-container';
import { PageHeading } from '../../../../ui/page-heading';

export default function TeamError({
  error,
  retry
}: {
  error: Error & { status?: number };
  retry: () => void;
}) {
  const t = useTranslations('pages');
  const notFound = error.status === 404 || error.message?.includes('404');

  return (
    <PageContainer maxWidth="md">
      <PageHeading
        title={notFound ? t('team.not-found.title') : t('team-in-event.server-error.title')}
      />
      <Feedback
        kind={notFound ? 'empty' : 'error'}
        message={
          notFound ? t('team.not-found.description') : t('team-in-event.server-error.description')
        }
        icon={notFound ? <GroupsOutlined /> : undefined}
        action={notFound ? undefined : { label: t('teams.retry'), onClick: retry }}
      />
      <Button component={Link} href="/teams" variant="outlined" sx={{ mt: 2 }}>
        {t('team.not-found.back-to-teams')}
      </Button>
    </PageContainer>
  );
}
