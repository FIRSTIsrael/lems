import { useTranslations } from 'next-intl';
import { getRubrics } from '@lems/shared/rubrics';
import { useRubricsGeneralTranslations, useRubricsTranslations } from '@lems/localization';
import { JudgingCategory } from '@lems/types/judging';
import { useToolEdition } from '../../hooks/use-tool-edition';

export function useRubricLabel(category: JudgingCategory, sectionId: string, fieldId: string) {
  const edition = useToolEdition();
  const { getFieldCriterion, getFieldLevel } = useRubricsTranslations(category, edition);
  const { getColumnTitle } = useRubricsGeneralTranslations(edition);
  const t = useTranslations('practiceTools.fields');
  const isCriteria = getRubrics(edition)[category].layout === 'criteria';

  // Founders provides per-level descriptions only. Two shared IDs describe different skills.
  let key = fieldId;
  if (category === 'robot-design') {
    if (fieldId === 'improve') key = 'robotImprove';
    if (fieldId === 'explanation') key = 'robotExplanation';
  }
  const title = isCriteria
    ? getFieldCriterion(sectionId, fieldId)
    : t.has(key)
      ? t(key)
      : getFieldLevel(sectionId, fieldId, 'accomplished');

  return { title, isCriteria, getColumnTitle, getFieldLevel };
}
