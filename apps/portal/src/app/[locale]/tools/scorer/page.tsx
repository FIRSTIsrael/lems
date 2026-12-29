import { getTranslations } from 'next-intl/server';
import { PageContainer } from '../../components/layout/page-container';
import { PageHeading } from '../../components/layout/page-heading';
import { MissionProvider } from './components/mission-context';
import { ScoresheetPrint } from './components/print/scoresheet-print';
import { ScoreFloater } from './components/score-floater';
import { ScoresheetForm } from './components/scoresheet-form';
import { ScorerOptions } from './components/scorer-options';

export default async function ScorerPage() {
  const t = await getTranslations('pages.tools.scorer');

  return (
    <MissionProvider>
      <PageContainer maxWidth="md">
        <PageHeading title={t('title')} actions={<ScorerOptions />} />
        <ScoresheetForm />
      </PageContainer>
      <ScoreFloater />
      <ScoresheetPrint />
    </MissionProvider>
  );
}
