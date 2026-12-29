'use client';

import { Stack, useMediaQuery } from '@mui/material';
import { useTranslations } from 'next-intl';
import { useRubricsGeneralTranslations, useRubricsTranslations } from '@lems/localization';
import { getRubricColors, getRubrics, rubricColumns } from '@lems/shared/rubrics';
import { useToolEdition } from '../../../hooks/use-tool-edition';
import { CategoryChoices } from '../category-choices';
import { useRubricContext } from '../rubric-context';
import { MobileFieldSection } from './mobile-field-section';
import { MobileFeedback } from './mobile-feedback';
import styles from './rubric-form.module.css';

export const MobileRubricForm = () => {
  const { category, loading } = useRubricContext();
  const edition = useToolEdition();
  const schema = getRubrics(edition)[category];
  const { getColumnTitle } = useRubricsGeneralTranslations(edition);
  const { getSectionTitle, getSectionDescription } = useRubricsTranslations(category, edition);
  const colors = getRubricColors(edition, category);
  const t = useTranslations('pages.tools.rubrics');
  const wide = useMediaQuery(theme => theme.breakpoints.up('sm'));
  const criterionColumn = schema.layout === 'criteria' && wide;
  const columns = criterionColumn ? rubricColumns.length + 1 : rubricColumns.length;

  return (
    <Stack
      sx={theme => ({
        '--rubric-section': colors.section,
        '--rubric-accent': theme.palette.primary.dark,
        '--rubric-selected': theme.palette.action.selected,
        gap: 2,
        pb: 8,
        '& :focus': { scrollMarginBlock: '6rem' }
      })}
    >
      <CategoryChoices />
      {schema.sections.length > 0 && (
        <table className={styles.sheet} aria-label={t('title')}>
          <thead>
            <tr>
              {criterionColumn && (
                <th scope="col" className={styles.criterion}>
                  {t('print.criterion')}
                </th>
              )}
              {rubricColumns.map((level, index) => (
                <th key={level} scope="col" style={{ backgroundColor: colors.columns[index] }}>
                  {getColumnTitle(level)}
                  <strong>{index + 1}</strong>
                </th>
              ))}
            </tr>
          </thead>
          {schema.sections.map(section => (
            <tbody key={section.id}>
              <tr>
                <th scope="rowgroup" colSpan={columns} className={styles.section}>
                  <strong>{getSectionTitle(section.id)}</strong> ·{' '}
                  {getSectionDescription(section.id)}
                </th>
              </tr>
              {section.fields.map(field => (
                <MobileFieldSection
                  key={field.id}
                  sectionId={section.id}
                  fieldId={field.id}
                  columns={columns}
                  coreValues={field.coreValues}
                />
              ))}
            </tbody>
          ))}
        </table>
      )}
      {schema.feedback && <MobileFeedback disabled={loading} />}
    </Stack>
  );
};
