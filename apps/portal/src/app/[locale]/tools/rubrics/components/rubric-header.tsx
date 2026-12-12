'use client';

import { useTranslations } from 'next-intl';
import { Stack } from '@mui/material';
import { PageHeading } from '../../../../../ui/page-heading';
import { EditionToggle } from '../../components/edition-toggle';
import { PracticeNote } from '../../components/practice-note';
import { ResetPractice } from '../../components/reset-practice';
import { useRubricContext } from './rubric-context';

export const RubricHeader = () => {
  const t = useTranslations('pages.tools.rubrics');
  const { resetRubric, loading } = useRubricContext();

  return (
    <PageHeading
      title={t('title')}
      actions={
        <Stack
          direction="row"
          sx={{ alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 1 }}
        >
          <EditionToggle />
          <ResetPractice tool="rubrics" onReset={resetRubric} disabled={loading} />
        </Stack>
      }
    >
      <PracticeNote />
    </PageHeading>
  );
};
