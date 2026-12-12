import type { ReactNode } from 'react';
import { Box, Button, LinearProgress, Paper, Stack, Typography } from '@mui/material';
import ErrorOutlineIcon from '@mui/icons-material/ErrorOutlineOutlined';

export interface FeedbackProps {
  kind: 'loading' | 'empty' | 'error';
  message: string;
  title?: string;
  icon?: ReactNode;
  action?: { label: string; onClick: () => void };
}

export function Feedback({ kind, message, title, icon, action }: FeedbackProps) {
  if (kind === 'loading') return <LinearProgress aria-label={message} />;

  const isError = kind === 'error';
  const indicator = icon ?? (isError ? <ErrorOutlineIcon /> : null);

  return (
    <Paper
      variant="outlined"
      sx={{ p: { xs: 2, sm: 3 }, borderColor: 'divider', boxShadow: 'none' }}
    >
      <Stack direction={{ xs: 'column', sm: 'row' }} sx={{ alignItems: { sm: 'center' }, gap: 2 }}>
        <Stack
          role={isError ? 'alert' : 'status'}
          direction="row"
          sx={{ alignItems: 'flex-start', gap: 1.5, flex: 1, minWidth: 0 }}
        >
          {indicator && (
            <Box
              aria-hidden
              sx={{ display: 'flex', color: isError ? 'error.main' : 'primary.main' }}
            >
              {indicator}
            </Box>
          )}
          <Box sx={{ overflowWrap: 'anywhere' }}>
            {title && (
              <Typography variant="subtitle1" component="h2" sx={{ fontWeight: 700, mb: 0.5 }}>
                {title}
              </Typography>
            )}
            <Typography color={title ? 'text.secondary' : 'text.primary'}>{message}</Typography>
          </Box>
        </Stack>
        {action && (
          <Button
            type="button"
            variant="outlined"
            onClick={action.onClick}
            sx={{
              minHeight: 44,
              '&:focus-visible': { outline: '2px solid currentColor', outlineOffset: 3 }
            }}
          >
            {action.label}
          </Button>
        )}
      </Stack>
    </Paper>
  );
}
