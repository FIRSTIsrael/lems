'use client';

import { createContext, use, useLayoutEffect, useRef, type MouseEvent } from 'react';

export interface DirectoryReturn {
  from: string;
  slug: string;
  href: string;
  top: number;
}

export const DirectoryContext = createContext<{
  visit?: DirectoryReturn;
  remember: (visit: DirectoryReturn) => void;
} | null>(null);

export function useTeamDirectoryHref(teamSlug: string) {
  const visit = use(DirectoryContext)?.visit;
  if (!visit || visit.slug !== teamSlug) return '/teams';
  return '/teams' + new URL(visit.from).search;
}

function captureVisit(event: MouseEvent<HTMLDivElement>) {
  if (
    event.button !== 0 ||
    event.metaKey ||
    event.ctrlKey ||
    event.shiftKey ||
    event.altKey ||
    event.defaultPrevented ||
    !(event.target instanceof Element)
  )
    return;

  const link = event.target.closest<HTMLAnchorElement>('a[href]');
  const slug = link?.closest<HTMLElement>('li[data-team-slug]')?.dataset.teamSlug;
  if (
    !link ||
    !slug ||
    link.origin !== location.origin ||
    link.hasAttribute('download') ||
    (link.target && link.target !== '_self')
  )
    return;

  const directoryReturn: DirectoryReturn = {
    from: location.href,
    slug,
    href: link.href,
    top: link.getBoundingClientRect().top
  };
  // Update only this history entry, preserving the App Router's own state.
  history.replaceState({ ...history.state, directoryReturn }, '');
  return directoryReturn;
}

export function useDirectoryReturn(ready: boolean) {
  const context = use(DirectoryContext);
  // Back restores the original history entry. The profile link creates a new one.
  // Snapshot only on arrival so clicking a row doesn't restore it before navigation.
  const originRef = useRef(context?.visit);
  const ref = useRef<HTMLDivElement>(null);
  function onClickCapture(event: MouseEvent<HTMLDivElement>) {
    const visit = captureVisit(event);
    if (visit) context?.remember(visit);
  }

  useLayoutEffect(() => {
    const saved: DirectoryReturn | undefined = history.state?.directoryReturn ?? originRef.current;
    if (!saved || saved.from !== location.href) return;

    const controller = new AbortController();
    const consume = () => {
      controller.abort();
      const state = { ...history.state };
      const active = state.directoryReturn ?? originRef.current;
      if (active?.href !== saved.href || location.href !== saved.from) return false;
      originRef.current = undefined;
      if (state.directoryReturn) {
        delete state.directoryReturn;
        history.replaceState(state, '');
      }
      return true;
    };

    // If the visitor starts interacting while rows load, leave their new position alone.
    for (const type of ['pointerdown', 'keydown', 'wheel', 'touchstart']) {
      window.addEventListener(type, consume, { signal: controller.signal, passive: true });
    }
    const frame =
      ready &&
      requestAnimationFrame(() => {
        if (!consume() || !ref.current) return;
        const row = ref.current.querySelector(`li[data-team-slug="${CSS.escape(saved.slug)}"]`);
        const link = Array.from(row?.querySelectorAll<HTMLAnchorElement>('a[href]') ?? []).find(
          anchor => anchor.href === saved.href
        );
        if (!link) return;
        const details = link.closest('details');
        if (details) details.open = true;
        link.focus({ preventScroll: true });
        const { top, height } = link.getBoundingClientRect();
        const target = Math.max(0, Math.min(saved.top, window.innerHeight - height));
        window.scrollBy({ top: top - target, behavior: 'instant' });
      });

    return () => {
      controller.abort();
      if (frame !== false) cancelAnimationFrame(frame);
    };
  }, [ready]);
  return { ref, onClickCapture };
}
