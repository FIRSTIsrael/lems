'use client';

import { useTranslations } from 'next-intl';
import { useJudgingCategoryTranslations } from '@lems/localization';
import { JUDGING_CATEGORIES } from '@lems/types/judging';
import { ChoiceGroup } from '../../../components/filter-controls';
import { useToolEdition } from '../../hooks/use-tool-edition';
import { useRubricContext } from './rubric-context';

export function CategoryChoices() {
  const t = useTranslations('pages.tools.rubrics.navigation');
  const { getCategory } = useJudgingCategoryTranslations(useToolEdition());
  const { category, setCategory } = useRubricContext();

  return (
    <ChoiceGroup
      label={t('title')}
      value={category}
      options={JUDGING_CATEGORIES.map(value => ({ value, label: getCategory(value) }))}
      onChange={setCategory}
    />
  );
}
