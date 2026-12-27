'use client';

import { useId } from 'react';
import { useTranslations } from 'next-intl';
import { TextField } from '@mui/material';
import { CheckBoxOutlined, CheckBoxOutlineBlank } from '@mui/icons-material';
import { rubricColumns } from '@lems/shared/rubrics';
import type { RubricCellValue } from '@lems/shared/rubrics/rubric-field-rows';
import { useRubricLabel } from '../../hooks/use-rubric-label';
import { RubricRadioIcon } from '../desktop/rubric-radio-icon';
import { useRubricContext, useRubricField } from '../rubric-context';
import styles from './rubric-form.module.css';

interface MobileFieldSectionProps {
  sectionId: string;
  fieldId: string;
  coreValues?: boolean;
  columns: number;
}

export const MobileFieldSection: React.FC<MobileFieldSectionProps> = ({
  sectionId,
  fieldId,
  coreValues,
  columns
}) => {
  const { category, loading } = useRubricContext();
  const criterionColumn = columns > rubricColumns.length;
  const t = useTranslations('pages.tools.rubrics');
  const groupId = useId();
  const { title, isCriteria, getColumnTitle, getFieldLevel } = useRubricLabel(
    category,
    sectionId,
    fieldId
  );
  const { currentValue, setRating, notes, setNotes } = useRubricField(fieldId);

  return (
    <>
      {isCriteria && !criterionColumn && (
        <tr>
          <th scope="row" colSpan={columns}>
            {title}
          </th>
        </tr>
      )}
      <tr>
        {criterionColumn && (
          <th scope="row" className={styles.criterion}>
            {title}
          </th>
        )}
        {rubricColumns.map((level, index) => {
          const rating = (index + 1) as RubricCellValue;
          const checked = currentValue === rating;
          const Mark = checked ? CheckBoxOutlined : CheckBoxOutlineBlank;
          const description =
            !isCriteria && level !== 'exceeds'
              ? getFieldLevel(sectionId, fieldId, level)
              : undefined;
          return (
            <td key={level} className={styles.level}>
              <label>
                <input
                  type="radio"
                  name={groupId}
                  value={rating}
                  checked={checked}
                  aria-label={[title, getColumnTitle(level), description]
                    .filter(Boolean)
                    .join(' · ')}
                  disabled={loading}
                  onChange={() => setRating(rating)}
                />
                {coreValues ? <RubricRadioIcon checked={checked} isCoreValues /> : <Mark />}
                {description}
              </label>
            </td>
          );
        })}
      </tr>
      {currentValue === 4 && (
        <tr>
          <td className={styles.notes} colSpan={columns}>
            <TextField
              multiline
              minRows={2}
              label={t('field-notes-placeholder')}
              fullWidth
              disabled={loading}
              value={notes}
              onChange={e => setNotes(e.target.value)}
              size="small"
            />
          </td>
        </tr>
      )}
    </>
  );
};
