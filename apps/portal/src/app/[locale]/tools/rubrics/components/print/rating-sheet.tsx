'use client';

import { Fragment } from 'react';
import { useTranslations } from 'next-intl';
import { useRubricsGeneralTranslations, useRubricsTranslations } from '@lems/localization';
import { getRubricColors, getRubrics, rubricColumns } from '@lems/shared/rubrics';
import { RubricFieldRows } from '@lems/shared/rubrics/rubric-field-rows';
import { Paper } from '../../../components/practice-print';
import { useToolEdition } from '../../../hooks/use-tool-edition';
import { useRubricContext } from '../rubric-context';
import { RubricCheckBox } from './rubric-check-box';
import { RubricPrintHeading } from './rubric-print-heading';
import type { AnswerText, Category } from './rubric-print-utils';
import styles from './rubric-print.module.css';

export function RatingSheet({ category, answer }: { category: Category; answer: AnswerText }) {
  const t = useTranslations('pages.tools.rubrics');
  const edition = useToolEdition();
  const { drafts } = useRubricContext();
  const { getColumnTitle, coreValuesExplanation } = useRubricsGeneralTranslations(edition);
  const { getSectionTitle, getSectionDescription, getFieldCriterion, getFieldLevel } =
    useRubricsTranslations(category, edition);
  const { sections, layout } = getRubrics(edition)[category];
  const colors = getRubricColors(edition, category);
  const criteria = layout === 'criteria';
  return (
    <Paper className={styles.sheet}>
      <RubricPrintHeading category={category} />
      <table className={criteria ? styles.criteria : styles.levels}>
        <thead>
          <tr>
            {criteria && <th className={styles.criterion}>{t('print.criterion')}</th>}
            {rubricColumns.map((level, index) => (
              <th key={level} style={{ backgroundColor: colors.columns[index] }}>
                {getColumnTitle(level)}
                <br />
                {index + 1}
                {level === 'exceeds' && <small>{t('field-notes-placeholder')}</small>}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {sections.map(section => (
            <Fragment key={section.id}>
              <tr>
                <th
                  colSpan={criteria ? 5 : 4}
                  className={styles.section}
                  style={{ backgroundColor: colors.section }}
                >
                  <strong>{getSectionTitle(section.id)}</strong> ·{' '}
                  {getSectionDescription(section.id)}
                </th>
              </tr>
              {section.fields.map(field => {
                const rating = drafts[category].values.fields[field.id]?.value;
                const control = (value: number) => (
                  <>
                    <RubricCheckBox checked={value === rating} coreValues={field.coreValues} />
                    {value === 4 && rating === 4 && (
                      <span dir="auto" className={styles.cellNote}>
                        {answer(category, field.id)}
                      </span>
                    )}
                  </>
                );
                // Future has a dedicated criterion column. Founders describes each level separately.
                return criteria ? (
                  <tr key={field.id}>
                    <td>{getFieldCriterion(section.id, field.id)}</td>
                    {rubricColumns.map((level, index) => (
                      <td key={level}>
                        <div>{control(index + 1)}</div>
                      </td>
                    ))}
                  </tr>
                ) : (
                  <RubricFieldRows
                    key={field.id}
                    getLevelLabel={level => getFieldLevel(section.id, field.id, level)}
                    renderControl={control}
                  />
                );
              })}
            </Fragment>
          ))}
        </tbody>
      </table>
      <div className={styles.legend}>
        <RubricCheckBox coreValues />
        {coreValuesExplanation}
      </div>
    </Paper>
  );
}
