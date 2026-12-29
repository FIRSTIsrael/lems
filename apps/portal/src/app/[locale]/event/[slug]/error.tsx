'use client';

import { useTranslations } from 'next-intl';
import { EventOutlined } from '@mui/icons-material';
import { ErrorPage, isNotFound, type RouteErrorProps } from '../../components/layout/error-page';

export default function EventError({ error, retry }: RouteErrorProps) {
  const t = useTranslations('pages.event');
  const key = isNotFound(error) ? 'not-found' : 'server-error';

  return (
    <ErrorPage
      error={error}
      title={t(`${key}.title`)}
      message={t(`${key}.description`)}
      notFoundIcon={<EventOutlined />}
      retry={{ label: t('server-error.retry'), onClick: retry }}
      back={{ label: t(`${key}.back-to-events`), href: '/events' }}
    />
  );
}
