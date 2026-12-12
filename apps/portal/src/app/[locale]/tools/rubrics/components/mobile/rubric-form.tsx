'use client';

import { Stack } from '@mui/material';
import { getRubrics } from '@lems/shared/rubrics';
import { useToolEdition } from '../../../hooks/use-tool-edition';
import { CategoryChoices } from '../category-choices';
import { useRubricContext } from '../rubric-context';
import { MobileSection } from './mobile-section';
import { MobileFeedback } from './mobile-feedback';

export const MobileRubricForm: React.FC = () => {
  const { category, loading } = useRubricContext();
  const schema = getRubrics(useToolEdition())[category];

  return (
    <Stack sx={{ gap: 3, '& :focus': { scrollMarginBlockEnd: '11rem' } }}>
      <CategoryChoices />
      {schema.sections.map(section => (
        <MobileSection
          key={section.id}
          category={category}
          sectionId={section.id}
          fields={section.fields}
          disabled={loading}
        />
      ))}
      {schema.feedback && <MobileFeedback disabled={loading} />}
    </Stack>
  );
};
