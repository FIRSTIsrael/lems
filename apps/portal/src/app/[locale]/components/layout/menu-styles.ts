import { colors } from '../../../../lib/tokens';

export const menuItem = {
  color: 'text.primary',
  '&.Mui-selected': { fontWeight: 700, bgcolor: colors.surface },
  '&:hover, &.Mui-selected:hover': { bgcolor: 'action.focus' },
  '&.Mui-focusVisible, &.Mui-selected.Mui-focusVisible': {
    bgcolor: colors.surface,
    outline: '2px solid currentColor',
    outlineOffset: -2
  }
};
