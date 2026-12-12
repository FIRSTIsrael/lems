'use client';

import { Stack, Typography } from '@mui/material';
import { useTranslations } from 'next-intl';
import { useJudgingCategoryTranslations } from '@lems/localization';
import { JUDGING_CATEGORIES } from '@lems/types/judging';
import { ChoiceGroup } from '../../../../../ui/filter-controls';
import { useToolEdition } from '../../hooks/use-tool-edition';
import { useRubricContext } from './rubric-context';

export function CategoryChoices() {
  const t = useTranslations('pages.tools.rubrics.navigation');
  const { getCategory } = useJudgingCategoryTranslations(useToolEdition());
  const { category, setCategory, loading, rubric } = useRubricContext();
  const labels = useTranslations('practiceTools');
  const fields = Object.values(rubric.values.fields);
  const done = fields.filter(field => field.value != null).length;

  return (
    <Stack sx={{ gap: 1 }}>
      <ChoiceGroup
        label={t('title')}
        value={category}
        options={JUDGING_CATEGORIES.map(value => ({ value, label: getCategory(value) }))}
        onChange={setCategory}
      />
      {!loading && fields.length > 0 && (
        <Typography role="status" variant="body2" color="text.secondary">
          {labels('progress', { done, total: fields.length })}
        </Typography>
      )}
    </Stack>
  );
}
