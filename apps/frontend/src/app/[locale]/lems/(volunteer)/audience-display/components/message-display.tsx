'use client';

import { DISPLAY_COLORS, FitText, Panel, Scenery } from '@lems/presentations';
import { Minifigure } from './minifigure';
import { SupportersStrip } from './supporters-strip';

interface MessageDisplayProps {
  message: string;
}

export const MessageDisplay: React.FC<MessageDisplayProps> = ({ message }) => (
  <>
    <Scenery variant="tall" />
    <Panel
      name="message"
      width={1040}
      height={369}
      flipX
      sx={{ insetInlineStart: 565, top: 248 }}
    />
    <Minifigure pose="message" sx={{ insetInlineStart: 316, top: 40 }} />
    <FitText
      max={64}
      min={26}
      lines={8}
      sx={{
        position: 'absolute',
        insetInlineStart: 804,
        top: 300,
        width: 750,
        height: 290,
        color: DISPLAY_COLORS.text,
        lineHeight: 1.22,
        whiteSpace: 'pre-line'
      }}
    >
      <span dir="auto">{message}</span>
    </FitText>
    <SupportersStrip />
  </>
);
