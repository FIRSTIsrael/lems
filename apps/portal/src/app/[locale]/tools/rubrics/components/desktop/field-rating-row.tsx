'use client';

import { IconButton } from '@mui/material';
import { JudgingCategory } from '@lems/types/judging';
import { RubricFieldRows } from '@lems/shared/rubrics/rubric-field-rows';
import { useRubricLabel } from '../../hooks/use-rubric-label';
import { useRubricField } from '../rubric-context';
import { RubricRadioIcon } from './rubric-radio-icon';

interface FieldRatingRowProps {
  category: JudgingCategory;
  fieldId: string;
  sectionId: string;
  coreValues?: boolean;
  disabled?: boolean;
}

export const FieldRatingRow: React.FC<FieldRatingRowProps> = ({
  category,
  fieldId,
  sectionId,
  coreValues = false,
  disabled = false
}) => {
  const { title, isCriteria, getColumnTitle, getFieldLevel } = useRubricLabel(
    category,
    sectionId,
    fieldId
  );
  const { currentValue, setRating } = useRubricField(fieldId);

  return (
    <RubricFieldRows
      criterion={isCriteria ? title : undefined}
      getLevelLabel={level => getFieldLevel(sectionId, fieldId, level)}
      cellSx={{ '@media print': { fontSize: '0.875em', p: '0.5em' } }}
      renderControl={(cellValue, level) => (
        <IconButton
          disabled={disabled}
          aria-label={[title, getColumnTitle(level)].join(' - ')}
          aria-pressed={currentValue === cellValue}
          size="small"
          onClick={() => setRating(cellValue)}
          sx={{ width: 44, height: 44, flexShrink: 0 }}
        >
          <RubricRadioIcon
            checked={currentValue === cellValue}
            isCoreValues={coreValues}
            sx={{ fontSize: '1.5em' }}
          />
        </IconButton>
      )}
    />
  );
};
