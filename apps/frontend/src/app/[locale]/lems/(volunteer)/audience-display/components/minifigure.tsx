'use client';

import { CSSProperties } from 'react';
import { Box, SxProps, Theme, useTheme } from '@mui/material';
import { DISPLAY_ASSETS } from '@lems/presentations';

const WIDTH = 471.25;
const BACKDROP = { width: 446.99, height: 427.05 };

const POSES = {
  welcome: { height: 724.29, headHeight: 499.27, backdropLeft: 0.87, backdropTop: 195.95 },
  message: { height: 682.31, headHeight: 469, backdropLeft: 1.48, backdropTop: 149.95 }
} as const;

interface MinifigureProps {
  pose: keyof typeof POSES;
  sx?: SxProps<Theme>;
}

const layer = (style: CSSProperties): CSSProperties => ({ position: 'absolute', ...style });

/** The explorer in front of a green shape. In RTL the shape mirrors and the figure does not. */
export const Minifigure: React.FC<MinifigureProps> = ({ pose, sx }) => {
  const isRtl = useTheme().direction === 'rtl';
  const { height, headHeight, backdropLeft, backdropTop } = POSES[pose];

  const mask = (left: number, top: number): CSSProperties => ({
    maskImage: `url(${DISPLAY_ASSETS}/panels/hero-mask.svg)`,
    maskRepeat: 'no-repeat',
    maskPosition: `${left}px ${top}px`,
    maskSize: `${BACKDROP.width}px ${BACKDROP.height}px`
  });

  const figure = (
    <img
      src={`${DISPLAY_ASSETS}/minifigure-${pose}.webp`}
      alt=""
      style={{
        display: 'block',
        width: WIDTH,
        height,
        maxWidth: 'none',
        objectFit: 'cover',
        transform: isRtl ? 'scaleX(-1)' : undefined
      }}
    />
  );

  return (
    <Box
      aria-hidden
      sx={[{ position: 'absolute', width: WIDTH, height }, ...(Array.isArray(sx) ? sx : [sx])]}
    >
      <div
        style={layer({
          inset: 0,
          direction: 'ltr',
          transform: isRtl ? 'scaleX(-1)' : undefined
        })}
      >
        <img
          src={`${DISPLAY_ASSETS}/panels/hero.svg`}
          alt=""
          style={layer({ left: backdropLeft, top: backdropTop, ...BACKDROP })}
        />
        <img
          src={`${DISPLAY_ASSETS}/panels/hero-skyline.svg`}
          alt=""
          style={layer({
            left: backdropLeft - 6.97,
            top: backdropTop + 241.46,
            width: 460.93,
            height: 194.74,
            ...mask(6.97, -241.46)
          })}
        />
        {/* The legs end at the edge of the shape, the head and arms may reach past it */}
        <div style={layer({ left: 0, top: 0, ...mask(backdropLeft, backdropTop) })}>{figure}</div>
        <div
          style={layer({ left: 0, top: 0, width: WIDTH, height: headHeight, overflow: 'hidden' })}
        >
          {figure}
        </div>
      </div>
    </Box>
  );
};
