'use client';

import { useTranslations } from 'next-intl';
import { useParams } from 'next/navigation';
import { GroupsOutlined } from '@mui/icons-material';
import {
  ErrorPage,
  isNotFound,
  type RouteErrorProps
} from '../../../../components/layout/error-page';
import { eventPath } from '../../../../../../lib/links';

export default function TeamInEventError({ error, retry }: RouteErrorProps) {
  const t = useTranslations('pages.team-in-event');
  const { slug, teamSlug } = useParams<{ slug: string; teamSlug: string }>();
  const key = isNotFound(error) ? 'not-found' : 'server-error';

  return (
    <ErrorPage
      error={error}
      title={t(`${key}.title`, { number: teamSlug.split('-').at(-1) || teamSlug })}
      message={t(`${key}.description`)}
      notFoundIcon={<GroupsOutlined />}
      retry={{ label: t('server-error.retry'), onClick: retry }}
      back={{ label: t(`${key}.back-to-event`), href: eventPath(slug) }}
    />
  );
}
