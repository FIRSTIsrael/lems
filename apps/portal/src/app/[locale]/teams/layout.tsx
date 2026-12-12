'use client';

import { useState, type ReactNode } from 'react';
import { DirectoryContext, type DirectoryReturn } from './components/use-directory-return';

export default function TeamsLayout({ children }: { children: ReactNode }) {
  const [visit, setVisit] = useState<DirectoryReturn>();
  return <DirectoryContext value={{ visit, remember: setVisit }}>{children}</DirectoryContext>;
}
