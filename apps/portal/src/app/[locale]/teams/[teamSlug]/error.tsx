'use client';

import { useTranslations } from 'next-intl';
import { GroupsOutlined } from '@mui/icons-material';
import { ErrorPage, isNotFound, type RouteErrorProps } from '../../components/layout/error-page';

export default function TeamError({ error, retry }: RouteErrorProps) {
  const t = useTranslations('pages');
  const key = isNotFound(error) ? 'team.not-found' : 'team-in-event.server-error';

  return (
    <ErrorPage
      error={error}
      title={t(`${key}.title`)}
      message={t(`${key}.description`)}
      notFoundIcon={<GroupsOutlined />}
      retry={{ label: t('teams.retry'), onClick: retry }}
      back={{ label: t('team.not-found.back-to-teams'), href: '/teams' }}
    />
  );
}
