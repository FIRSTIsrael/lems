'use client';

import { type PointerEvent, useEffect, useRef, useState } from 'react';

interface Position {
  left: number;
  top: number;
}

function constrain(panel: HTMLElement, { left, top }: Position) {
  const bounds = panel.parentElement;
  if (!bounds) return { left, top };
  return {
    left: Math.max(0, Math.min(left, bounds.clientWidth - panel.offsetWidth)),
    top: Math.max(0, Math.min(top, bounds.clientHeight - panel.offsetHeight))
  };
}

// Preserve the desktop position across minimize and restore. Phones always use the dock.
export function useTimerDrag(enabled: boolean) {
  const panelRef = useRef<HTMLDivElement>(null);
  const offsetRef = useRef<Position | null>(null);
  const [position, setPosition] = useState<Position | null>(null);

  useEffect(() => {
    const panel = panelRef.current;
    if (!enabled || !panel?.parentElement) return;
    const resize = new ResizeObserver(() => {
      setPosition(previous => previous && constrain(panel, previous));
    });
    resize.observe(panel);
    resize.observe(panel.parentElement);
    return () => resize.disconnect();
  }, [enabled]);

  function onPointerDown(event: PointerEvent<HTMLDivElement>) {
    const panel = panelRef.current;
    if (!enabled || !panel || event.button !== 0 || !event.isPrimary) return;
    offsetRef.current = {
      left: event.clientX - panel.offsetLeft,
      top: event.clientY - panel.offsetTop
    };
    event.currentTarget.setPointerCapture(event.pointerId);
  }

  function onPointerMove(event: PointerEvent<HTMLDivElement>) {
    const panel = panelRef.current;
    if (!panel || !offsetRef.current || !event.currentTarget.hasPointerCapture(event.pointerId))
      return;
    setPosition(
      constrain(panel, {
        left: event.clientX - offsetRef.current.left,
        top: event.clientY - offsetRef.current.top
      })
    );
  }

  function onLostPointerCapture() {
    offsetRef.current = null;
  }

  return {
    panelRef,
    position: enabled ? position : null,
    handle: { onPointerDown, onPointerMove, onLostPointerCapture }
  };
}
