import { CSSProperties } from 'react';
import { DISPLAY_ASSETS, DISPLAY_COLORS, SKY_GRADIENT } from './tokens';

interface ArtProps {
  name: string;
  style: CSSProperties;
}

const Art: React.FC<ArtProps> = ({ name, style }) => (
  <img
    src={`${DISPLAY_ASSETS}/scenery/${name}.svg`}
    alt=""
    style={{ position: 'absolute', display: 'block', maxWidth: 'none', ...style }}
  />
);

const Clip: React.FC<{ style: CSSProperties; children: React.ReactNode }> = ({
  style,
  children
}) => <div style={{ position: 'absolute', overflow: 'hidden', ...style }}>{children}</div>;

/** Trees and tall bushes. `offset` moves everything that stands on the ground. */
const Forest: React.FC<{ offset: number; endTrees: { left: number; top: number } }> = ({
  offset,
  endTrees
}) => (
  <>
    <div
      style={{
        position: 'absolute',
        left: 0,
        right: 0,
        top: 858 + offset,
        bottom: 0,
        background: DISPLAY_COLORS.grass
      }}
    />
    <Art
      name="hill-start"
      style={{ left: -140, top: 664 + offset, width: 480, height: 129, transform: 'scaleX(-1)' }}
    />
    <Art name="hill-end" style={{ left: 1468, top: 679 + offset, width: 480, height: 129 }} />
    <Clip style={{ left: endTrees.left, top: endTrees.top, width: 622, height: 888 }}>
      <Art name="tree-small" style={{ left: 320.2, top: 318.9, width: 301.9, height: 770.9 }} />
      <Art name="tree-large" style={{ left: 59.5, top: 0, width: 493.6, height: 1065.3 }} />
    </Clip>
    <Clip
      style={{
        left: -278,
        top: -93 + offset,
        width: 622,
        height: 888,
        transform: 'scaleX(-1)'
      }}
    >
      <Art name="tree-large" style={{ left: 35.4, top: 230, width: 493.6, height: 1065.3 }} />
    </Clip>
    <Clip style={{ left: 867, top: 668 + offset, width: 1094, height: 233 }}>
      <Art name="grass-end" style={{ left: 0, top: 35.3, width: 1094, height: 197.7 }} />
    </Clip>
    <Clip style={{ left: -58, top: 644 + offset, width: 1094, height: 233 }}>
      <Art name="grass-start" style={{ left: 0, top: 35.3, width: 1094, height: 205.2 }} />
    </Clip>
  </>
);

const Grass: React.FC = () => (
  <>
    <Clip
      style={{
        left: 869,
        top: 907.6,
        width: 1182.4,
        height: 251.8,
        transform: 'rotate(-0.53deg)'
      }}
    >
      <Art name="grass-end" style={{ left: 0, top: 38.2, width: 1182.4, height: 213.7 }} />
    </Clip>
    <Clip
      style={{
        left: -130.9,
        top: 890.9,
        width: 1182.4,
        height: 251.8,
        transform: 'rotate(-0.53deg)'
      }}
    >
      <Art name="grass-start" style={{ left: 0, top: 38.2, width: 1182.4, height: 221.8 }} />
    </Clip>
  </>
);

/**
 * The jungle behind every audience screen, drawn for a 1920x1080 parent.
 * It uses inline styles so the RTL plugin does not mirror it.
 */
export const Scenery: React.FC<{ variant: 'tall' | 'low' | 'grass' }> = ({ variant }) => (
  <div
    aria-hidden
    style={{
      position: 'absolute',
      inset: 0,
      direction: 'ltr',
      overflow: 'hidden',
      background: SKY_GRADIENT
    }}
  >
    {variant === 'tall' && <Forest offset={0} endTrees={{ left: 1438, top: 7 }} />}
    {variant === 'low' && <Forest offset={180} endTrees={{ left: 1458, top: 237 }} />}
    {variant === 'grass' && <Grass />}
  </div>
);
