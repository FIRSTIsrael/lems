import { Box } from '@mui/material';
import { DISPLAY_ASSETS } from './tokens';

export const DisplayHeader: React.FC = () => (
  <Box
    sx={{
      position: 'absolute',
      insetInline: 0,
      top: 0,
      height: 96,
      px: '70px',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      bgcolor: '#fff',
      '& img': { display: 'block', height: 50, width: 'auto' }
    }}
  >
    <img src={`${DISPLAY_ASSETS}/fll-header.png`} alt="FIRST LEGO League" />
    <Box sx={{ display: 'flex', alignItems: 'center', gap: '40px' }}>
      <img src={`${DISPLAY_ASSETS}/sponsors/first-horizontal.svg`} alt="FIRST" />
      <img src={`${DISPLAY_ASSETS}/sponsors/lego-education.svg`} alt="LEGO Education" />
    </Box>
  </Box>
);
