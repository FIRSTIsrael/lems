'use client';

import { redirect, useParams } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { toast } from 'react-hot-toast';
import Loading from '../../../../../../../loading';
import { useUser } from '../../../../../components/user-context';
import { authorizeUserRole } from '../../../../../../lib/role-authorizer';
import { useEvent } from '../../../../../components/event-context';
import { usePageData } from '../../../../../hooks/use-page-data';
import { useTeam } from '../../components/team-context';
import { GET_TEAM_SESSION_QUERY } from './graphql';

interface RubricLayoutProps {
  children: React.ReactNode;
}

export default function RubricLayout({ children }: RubricLayoutProps) {
  const t = useTranslations('layouts.rubric');

  const user = useUser();
  const { currentDivision } = useEvent();
  const { category } = useParams();

  const { id } = useTeam();

  const { data, loading, error } = usePageData(GET_TEAM_SESSION_QUERY, {
    divisionId: currentDivision.id,
    teamId: id
  });

  const authorized = authorizeUserRole(user, ['judge', 'lead-judge', 'judge-advisor']);
  if (!authorized) return null;

  if (error && !data?.division) throw error;
  if (loading || !data) return <Loading />;

  const JudgingCategories = new Set(['core-values', 'robot-design', 'innovation-project']);
  if (!category || typeof category !== 'string' || !JudgingCategories.has(category)) {
    throw new Error('Invalid judging category');
  }

  const userCategory = user.roleInfo?.['category'];
  if (userCategory && userCategory !== category) {
    toast.error(t('error-not-authorized'));
    redirect(`/lems/${user.role}`);
  }

  const teamSession = data?.division?.judging?.sessions?.[0];
  const openRubricsDuringSession = data?.division?.judging?.openRubricsDuringSession ?? false;

  const canAccessRubric =
    teamSession?.status === 'completed' ||
    (openRubricsDuringSession && teamSession?.status !== 'not-started');

  if (!canAccessRubric) {
    toast.error(t('error-team-not-judged'));
    redirect(`/lems/${user.role}`);
  }

  const room = user.roleInfo?.['roomId'];
  if (room && room !== data?.division?.judging?.sessions?.[0]?.room.id) {
    toast.error(t('error-not-authorized'));
    redirect(`/lems/${user.role}/rooms/${room}`);
  }

  return <>{children}</>;
}
