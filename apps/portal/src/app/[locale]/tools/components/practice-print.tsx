import type { ReactNode } from 'react';
import styles from './practice-print.module.css';

type Orientation = 'portrait' | 'landscape';

/** Keep the page rule with the mounted tool. A cached route's CSS must not rotate other printouts. */
export function PracticePrint({
  orientation,
  children
}: {
  orientation: Orientation;
  children: ReactNode;
}) {
  return (
    <div className={styles.document} data-orientation={orientation}>
      <style media="print">{`@page { size: A4 ${orientation}; margin: 0; }`}</style>
      {children}
    </div>
  );
}

export function Paper({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={[styles.paper, className].filter(Boolean).join(' ')}>{children}</div>;
}
