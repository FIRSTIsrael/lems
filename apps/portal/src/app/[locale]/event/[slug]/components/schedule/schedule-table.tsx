import type { ReactNode } from 'react';
import { useTranslations } from 'next-intl';
import SwapHoriz from '@mui/icons-material/SwapHoriz';
import { Box, Table, Typography } from '@mui/material';
import type { SystemStyleObject } from '@mui/system';
import type { Theme } from '@mui/material/styles';
import { colors } from '../../../../../../lib/tokens';

export const rowColor = (index: number) => (index % 2 ? colors.stripe : colors.canvas);

// The time column stays visible. The header also does, unless the table is too wide for the page:
// then it scrolls inside its own box, where a sticky offset would push the header over the rows.
export function ScheduleTable({
  label,
  minWidth,
  sx,
  children
}: {
  label: string;
  minWidth: string;
  sx?: SystemStyleObject<Theme>;
  children: ReactNode;
}) {
  const t = useTranslations('eventSchedule');
  return (
    <Box sx={{ containerType: 'inline-size' }}>
      <Typography
        variant="body2"
        color="text.secondary"
        sx={{
          display: 'flex',
          alignItems: 'center',
          gap: 0.5,
          mb: 0.75,
          [`@container (min-width: ${minWidth})`]: { display: 'none' }
        }}
      >
        <SwapHoriz fontSize="small" />
        {t('scrollHint')}
      </Typography>
      <Box
        sx={{
          overflowX: 'auto',
          [`@container (min-width: ${minWidth})`]: { overflow: 'visible' }
        }}
      >
        <Table
          size="small"
          aria-label={label}
          sx={{
            minWidth,
            tableLayout: 'fixed',
            borderCollapse: 'separate',
            borderSpacing: 0,
            fontVariantNumeric: 'tabular-nums',
            '& th, & td': { p: 0, textAlign: 'center', borderColor: 'divider' },
            [`@container (min-width: ${minWidth})`]: {
              '& thead': { position: 'sticky', top: 'var(--event-menu-height, 0px)', zIndex: 2 },
              '& .repeated-header': { display: 'none' }
            },
            '& thead th': { height: 32, fontWeight: 600, bgcolor: colors.surface },
            '& thead tr:first-of-type th:first-of-type, & tbody th[scope="row"]': {
              position: 'sticky',
              insetInlineStart: 0,
              zIndex: 1
            },
            '& tbody th[scope="row"]': { bgcolor: 'inherit', fontWeight: 600 },
            '& tbody tr:hover': { bgcolor: 'action.hover' },
            '& tbody a': {
              scrollMarginBlockStart: 'calc(var(--event-menu-height, 0px) + 4.5rem)',
              textDecoration: 'none',
              '&:hover': { textDecoration: 'underline' },
              '&:focus-visible': { outlineOffset: -3 }
            },
            ...sx
          }}
        >
          {children}
        </Table>
      </Box>
    </Box>
  );
}
