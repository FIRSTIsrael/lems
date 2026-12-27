'use client';

import { TextField } from '@mui/material';
import { useRubricsGeneralTranslations } from '@lems/localization';
import { useTranslations } from 'next-intl';
import { useToolEdition } from '../../../hooks/use-tool-edition';
import { useRubricFeedback } from '../rubric-context';
import styles from './rubric-form.module.css';

export const MobileFeedback = ({ disabled }: { disabled?: boolean }) => {
  const t = useTranslations('pages.tools.rubrics');
  const { getFeedbackTitle } = useRubricsGeneralTranslations(useToolEdition());
  const { feedback, feedbackFields, setFeedback } = useRubricFeedback();

  return (
    <table className={styles.sheet} aria-label={t('mobile-feedback')}>
      <thead>
        <tr>
          {feedbackFields.map(field => (
            <th scope="col" key={field} className={styles.section}>
              {getFeedbackTitle(field)}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        <tr>
          {feedbackFields.map(field => (
            <td key={field} className={styles.feedback}>
              <TextField
                multiline
                fullWidth
                minRows={5}
                disabled={disabled}
                variant="standard"
                slotProps={{
                  input: { disableUnderline: true },
                  htmlInput: { 'aria-label': getFeedbackTitle(field) }
                }}
                value={feedback[field] ?? ''}
                onChange={e => setFeedback(field, e.target.value)}
              />
            </td>
          ))}
        </tr>
      </tbody>
    </table>
  );
};
