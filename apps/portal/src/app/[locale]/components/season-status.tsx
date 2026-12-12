'use client';

import { useTranslations } from 'next-intl';
import { Feedback } from '../../../ui/feedback';

interface SeasonStatusProps {
  empty: boolean;
  failed: boolean;
  onRetry: () => void;
}

export function SeasonStatus({ empty, failed, onRetry }: SeasonStatusProps) {
  const t = useTranslations('pages.season');
  if (failed) {
    return (
      <Feedback
        kind="error"
        message={t('error')}
        action={{ label: t('retry'), onClick: onRetry }}
      />
    );
  }

  return empty ? (
    <Feedback kind="empty" message={t('empty')} />
  ) : (
    <Feedback kind="loading" message={t('loading')} />
  );
}
