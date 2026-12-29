'use client';

import { ResponsiveComponent } from '@lems/shared';
import { PageContainer } from '../../components/layout/page-container';
import { RubricTable } from './components/desktop/rubric-table';
import { MobileRubricForm } from './components/mobile/rubric-form';
import { RubricProvider } from './components/rubric-context';
import { JudgingTimer } from './components/judging-timer';
import { RubricHeader } from './components/rubric-header';
import { RubricPrint } from './components/print/rubric-print';

export default function RubricsPage() {
  return (
    <RubricProvider>
      <PageContainer>
        <RubricHeader />
        <ResponsiveComponent desktop={<RubricTable />} mobile={<MobileRubricForm />} />
      </PageContainer>
      <JudgingTimer />
      <RubricPrint />
    </RubricProvider>
  );
}
