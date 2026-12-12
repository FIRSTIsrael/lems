'use client';

import type { ReactNode } from 'react';
import { useRouter } from 'next/navigation';
import { Link, usePathname } from '../../../i18n/navigation';
import { localeCookie } from '../../../i18n/routing';
import { PortalHeader } from '../../../ui/portal-header';
import { NavSearch } from './nav-search';

export function PortalAppBar({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  return (
    <>
      <PortalHeader
        key={pathname}
        pathname={pathname}
        linkComponent={Link}
        onLocaleChange={locale => {
          const { name, maxAge } = localeCookie;
          document.cookie = `${name}=${locale}; path=/; max-age=${maxAge}; SameSite=Lax`;
          router.refresh();
        }}
        renderSearch={close => <NavSearch onSelect={close} eventsFirst={pathname === '/events'} />}
      />
      <main id="portal-content" tabIndex={-1}>
        {children}
      </main>
    </>
  );
}
