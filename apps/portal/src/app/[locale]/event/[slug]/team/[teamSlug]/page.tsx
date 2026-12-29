'use client';

import { useParams } from 'next/navigation';
import { TeamDayData } from './components/team-day-data';

export default function TeamAtEventPage() {
  const { slug, teamSlug } = useParams<{ slug: string; teamSlug: string }>();
  const path = `/portal/events/${encodeURIComponent(slug)}/teams/${encodeURIComponent(teamSlug)}`;
  return <TeamDayData key={path} path={path} />;
}
