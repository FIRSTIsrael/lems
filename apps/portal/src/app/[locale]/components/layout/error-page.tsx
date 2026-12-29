import { useEffect, type ReactNode } from 'react';
import { Button, Typography } from '@mui/material';
import { Link } from '../../../../i18n/navigation';
import { Feedback } from '../feedback';
import { PageContainer } from './page-container';
import { PageHeading } from './page-heading';

export interface RouteErrorProps {
  error: Error & { digest?: string; status?: number };
  retry: () => void;
}

interface ErrorPageProps {
  error: RouteErrorProps['error'];
  title: string;
  message: string;
  /** Shown when the resource does not exist, in place of a retry action. */
  notFoundIcon?: ReactNode;
  retry: { label: string; onClick: () => void };
  back: { label: string; href: string };
}

export function isNotFound({ status, message }: RouteErrorProps['error']) {
  return status === 404 || message?.includes('404') || message?.includes('not found');
}

export function ErrorPage({ error, title, message, notFoundIcon, retry, back }: ErrorPageProps) {
  const notFound = isNotFound(error);

  useEffect(() => {
    console.error('Page error:', error);
  }, [error]);

  return (
    <PageContainer maxWidth="md">
      <PageHeading title={title} />
      <Feedback
        kind={notFound ? 'empty' : 'error'}
        message={message}
        icon={notFound ? notFoundIcon : undefined}
        action={notFound ? undefined : retry}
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
      <Button component={Link} href={back.href} variant="outlined" sx={{ mt: 2 }}>
        {back.label}
      </Button>
    </PageContainer>
  );
}
