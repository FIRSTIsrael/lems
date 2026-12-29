'use client';

import { Fragment } from 'react';
import { useTranslations } from 'next-intl';
import {
  useAwardTranslations,
  useJudgingCategoryTranslations,
  useRubricsGeneralTranslations
} from '@lems/localization';
import { getRubricColors } from '@lems/shared/rubrics';
import type { JudgingCategory } from '@lems/types/judging';
import { Paper } from '../../../components/practice-print';
import { useToolEdition } from '../../../hooks/use-tool-edition';
import { feedbackFields } from '../rubric-context';
import { RubricCheckBox } from './rubric-check-box';
import { RubricPrintHeading } from './rubric-print-heading';
import { categories, feedbackOrder, type AnswerText } from './rubric-print-utils';
import styles from './rubric-print.module.css';

export function FeedbackSheet({ answer }: { answer: AnswerText }) {
  const t = useTranslations('pages.tools.rubrics.print');
  const edition = useToolEdition();
  const { getCategory } = useJudgingCategoryTranslations(edition);
  const { getFeedbackTitle } = useRubricsGeneralTranslations(edition);
  const { getName, getDescription } = useAwardTranslations(edition);
  const future = edition === 'future';
  const awards = future
    ? ['rising-all-star', 'inspiration']
    : ['impact', 'breakthrough', 'rising-all-star', 'motivate'];
  const order: readonly JudgingCategory[] = future ? [...categories, 'core-values'] : feedbackOrder;
  return (
    <Paper className={styles.sheet}>
      <RubricPrintHeading />
      <table className={styles.feedback}>
        <thead>
          <tr>
            {feedbackFields.map(field => (
              <th key={field}>{getFeedbackTitle(field)}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {order.map(category => (
            <Fragment key={category}>
              <tr>
                <th
                  colSpan={2}
                  className={styles.section}
                  style={{ backgroundColor: getRubricColors(edition, category).section }}
                >
                  <strong>{getCategory(category)}</strong>
                  {!future && <> · {t(`prompts.${category}`)}</>}
                </th>
              </tr>
              <tr>
                {feedbackFields.map(field => (
                  <td key={field}>
                    <div dir="auto">{answer(category, field)}</div>
                  </td>
                ))}
              </tr>
            </Fragment>
          ))}
        </tbody>
      </table>
      <div className={styles.awards}>
        <p>{t('optionalAwards')}</p>
        {awards.map(award => (
          <div key={award}>
            <RubricCheckBox />
            <strong>{getName(award)}</strong>
            <span>{getDescription(award)}</span>
          </div>
        ))}
      </div>
    </Paper>
  );
}
