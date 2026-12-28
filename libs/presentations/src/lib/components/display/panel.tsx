'use client';

import { Box, SxProps, Theme, useTheme } from '@mui/material';
import { DISPLAY_ASSETS } from './tokens';

type PanelName =
  | 'award-back'
  | 'award-front'
  | 'card-narrow'
  | 'card-wide'
  | 'chroma-back'
  | 'chroma-front'
  | 'message'
  | 'qr'
  | 'timer';

interface PanelProps {
  name: PanelName;
  width: number;
  height: number;
  flipX?: boolean;
  flipY?: boolean;
  sx?: SxProps<Theme>;
  children?: React.ReactNode;
}

/** A slanted green shape with content on top. The slant mirrors in RTL; the content does not. */
export const Panel: React.FC<PanelProps> = ({
  name,
  width,
  height,
  flipX = false,
  flipY = false,
  sx,
  children
}) => {
  const isRtl = useTheme().direction === 'rtl';
  const mirrored = flipX !== isRtl;

  return (
    <Box sx={[{ position: 'absolute', width, height }, ...(Array.isArray(sx) ? sx : [sx])]}>
      <img
        src={`${DISPLAY_ASSETS}/panels/${name}.svg`}
        alt=""
        style={{
          position: 'absolute',
          inset: 0,
          width: '100%',
          height: '100%',
          transform: `scale(${mirrored ? -1 : 1}, ${flipY ? -1 : 1})`
        }}
      />
      {children}
    </Box>
  );
};
