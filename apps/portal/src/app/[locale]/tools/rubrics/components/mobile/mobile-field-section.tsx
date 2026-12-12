'use client';

import { useId } from 'react';
import { useTranslations } from 'next-intl';
import {
  Accordion,
  AccordionDetails,
  AccordionSummary,
  RadioGroup,
  FormControlLabel,
  Radio,
  TextField,
  Typography,
  Stack
} from '@mui/material';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import { JudgingCategory } from '@lems/types/judging';
import { rubricColumns } from '@lems/shared/rubrics';
import { useRubricLabel } from '../../hooks/use-rubric-label';
import { RubricRadioIcon } from '../desktop/rubric-radio-icon';
import { useRubricField } from '../rubric-context';

interface MobileFieldSectionProps {
  category: JudgingCategory;
  sectionId: string;
  fieldId: string;
  coreValues?: boolean;
  disabled?: boolean;
}

export const MobileFieldSection: React.FC<MobileFieldSectionProps> = ({
  category,
  sectionId,
  fieldId,
  coreValues = false,
  disabled = false
}) => {
  const t = useTranslations('pages.tools.rubrics');
  const titleId = useId();
  const contentId = useId();
  const { title, isCriteria, getColumnTitle, getFieldLevel } = useRubricLabel(
    category,
    sectionId,
    fieldId
  );
  const { currentValue, setRating, notes, setNotes } = useRubricField(fieldId);

  return (
    <Accordion
      disableGutters
      square
      elevation={0}
      sx={{ borderTop: '1px solid', borderColor: 'divider', '&::before': { display: 'none' } }}
    >
      <AccordionSummary
        id={titleId}
        aria-controls={contentId}
        expandIcon={<ExpandMoreIcon />}
        sx={{ px: 0, minHeight: 56, gap: 1, '& .MuiAccordionSummary-content': { my: 1 } }}
      >
        <Stack component="span" sx={{ gap: 0.25 }}>
          <Typography component="span" sx={{ fontWeight: 600 }}>
            {title}
          </Typography>
          <Typography
            component="span"
            variant="body2"
            color={currentValue ? 'primary.dark' : 'text.secondary'}
          >
            {currentValue
              ? getColumnTitle(rubricColumns[currentValue - 1])
              : t('mobile-placeholder')}
          </Typography>
        </Stack>
      </AccordionSummary>
      <AccordionDetails sx={{ px: 0, pt: 0 }}>
        <RadioGroup
          aria-label={title}
          value={currentValue ?? ''}
          onChange={event => setRating(Number(event.target.value) as 1 | 2 | 3 | 4)}
        >
          {rubricColumns.map((level, index) => {
            const cellValue = index + 1;
            return (
              <FormControlLabel
                key={level}
                value={cellValue}
                sx={{ m: 0, minHeight: 44, py: 0.5, gap: 0.75, alignItems: 'center' }}
                control={
                  <Radio
                    disabled={disabled}
                    icon={<RubricRadioIcon checked={false} isCoreValues={coreValues} />}
                    checkedIcon={<RubricRadioIcon checked isCoreValues={coreValues} />}
                  />
                }
                label={
                  <Stack component="span">
                    <Typography component="span" sx={{ fontWeight: 600 }}>
                      {getColumnTitle(level)}
                    </Typography>
                    {!isCriteria && level !== 'exceeds' && (
                      <Typography component="span" variant="body2">
                        {getFieldLevel(sectionId, fieldId, level)}
                      </Typography>
                    )}
                  </Stack>
                }
              />
            );
          })}
        </RadioGroup>
        {currentValue === 4 && (
          <TextField
            multiline
            rows={4}
            label={t('field-notes-label')}
            placeholder={t('field-notes-placeholder')}
            fullWidth
            disabled={disabled}
            value={notes}
            onChange={e => setNotes(e.target.value)}
            onBlur={e => setNotes(e.target.value)}
            size="small"
            sx={{ mt: 2 }}
          />
        )}
      </AccordionDetails>
    </Accordion>
  );
};
