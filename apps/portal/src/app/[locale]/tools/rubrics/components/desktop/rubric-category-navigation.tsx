'use client';

import { TableRow, TableCell } from '@mui/material';
import { CategoryChoices } from '../category-choices';

export const RubricCategoryNavigation: React.FC = () => (
  <TableRow>
    <TableCell colSpan={4} sx={{ py: 1, px: 0, bgcolor: 'background.paper' }}>
      <CategoryChoices />
    </TableCell>
  </TableRow>
);
