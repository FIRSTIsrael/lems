'use client';

import { Suspense, type ReactNode } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Link, usePathname } from '../../../i18n/navigation';
import { localeCookie } from '../../../i18n/routing';
import { PortalHeader } from '../../../ui/portal-header';
import { competitionPath } from '../../../ui/portal-search-targets';
import { NavSearch } from './nav-search';

function Header({ pathname, fromTeam }: { pathname: string; fromTeam?: string }) {
  const router = useRouter();
  return (
    <PortalHeader
      key={pathname}
      pathname={pathname}
      fromTeam={fromTeam}
      linkComponent={Link}
      onLocaleChange={locale => {
        const { name, maxAge } = localeCookie;
        document.cookie = `${name}=${locale}; path=/; max-age=${maxAge}; SameSite=Lax`;
        router.refresh();
      }}
      renderSearch={close => <NavSearch onSelect={close} eventsFirst={pathname === '/events'} />}
    />
  );
}

function PracticeHeader({ pathname }: { pathname: string }) {
  const params = useSearchParams();
  return <Header pathname={pathname} fromTeam={competitionPath(params.get('from'))} />;
}

export function PortalAppBar({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const header = <Header pathname={pathname} />;
  return (
    <>
      {pathname.startsWith('/tools/') ? (
        <Suspense fallback={header}>
          <PracticeHeader pathname={pathname} />
        </Suspense>
      ) : (
        header
      )}
      <main id="portal-content" tabIndex={-1}>
        {children}
      </main>
    </>
  );
}
