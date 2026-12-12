import { PageContainer } from '../../../ui/page-container';
import { TeamList } from './components/team-list';
import { TeamsPageHeader } from './components/teams-page-header';

export default function TeamsPage() {
  return (
    <PageContainer>
      <TeamsPageHeader />
      <TeamList />
    </PageContainer>
  );
}
