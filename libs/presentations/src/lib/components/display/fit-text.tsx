'use client';

import { useLayoutEffect, useRef } from 'react';
import { Box, SxProps, Theme } from '@mui/material';
import { DISPLAY_FONT } from './tokens';

interface FitTextProps {
  /** Font size from the design, in pixels */
  max: number;
  /** Smallest font size to shrink to before truncating */
  min: number;
  /** Most lines to show, 1 keeps the text on a single line */
  lines?: number;
  sx?: SxProps<Theme>;
  children: React.ReactNode;
}

/**
 * Text that shrinks until it fits the box given by `sx`, then truncates.
 * The box needs a definite width and height.
 */
export const FitText: React.FC<FitTextProps> = ({ max, min, lines = 1, sx, children }) => {
  const boxRef = useRef<HTMLDivElement>(null);
  const textRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const box = boxRef.current;
    const text = textRef.current;
    if (!box || !text) return;

    const fit = () => {
      // Hidden slides have no size, the observer runs again once they are shown
      if (box.clientWidth === 0) return;
      let size = max;
      text.style.fontSize = `${size}px`;
      while (
        size > min &&
        // Glyphs may reach slightly past their line, a hidden line is at least a full line high
        (text.scrollHeight > text.clientHeight + size / 2 ||
          text.offsetHeight > box.clientHeight + 1 ||
          text.scrollWidth > box.clientWidth + 1)
      ) {
        size -= 1;
        text.style.fontSize = `${size}px`;
      }
    };

    fit();
    const observer = new ResizeObserver(fit);
    observer.observe(box);
    let active = true;
    document.fonts.ready.then(() => active && fit());

    return () => {
      active = false;
      observer.disconnect();
    };
  }, [max, min, lines, children]);

  return (
    <Box
      ref={boxRef}
      sx={[
        { display: 'flex', flexDirection: 'column', justifyContent: 'center', overflow: 'hidden' },
        ...(Array.isArray(sx) ? sx : [sx])
      ]}
    >
      <div
        ref={textRef}
        style={{
          width: '100%',
          flexShrink: 0,
          fontFamily: DISPLAY_FONT,
          fontWeight: 700,
          fontSize: max,
          letterSpacing: '-0.02em',
          overflow: 'hidden',
          textOverflow: 'ellipsis',
          ...(lines === 1
            ? { whiteSpace: 'nowrap' }
            : {
                display: '-webkit-box',
                WebkitBoxOrient: 'vertical',
                WebkitLineClamp: lines,
                overflowWrap: 'break-word'
              })
        }}
      >
        {children}
      </div>
    </Box>
  );
};
