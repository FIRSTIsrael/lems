'use client';

import { Stack, Typography, TextField } from '@mui/material';
import { useRubricsGeneralTranslations } from '@lems/localization';
import { useTranslations } from 'next-intl';
import { useToolEdition } from '../../../hooks/use-tool-edition';
import { useRubricFeedback } from '../rubric-context';

interface MobileFeedbackProps {
  disabled?: boolean;
}

export const MobileFeedback: React.FC<MobileFeedbackProps> = ({ disabled = false }) => {
  const t = useTranslations('pages.tools.rubrics');
  const edition = useToolEdition();
  const { getFeedbackTitle } = useRubricsGeneralTranslations(edition);
  const { feedback, feedbackFields, setFeedback } = useRubricFeedback();

  return (
    <Stack component="section" sx={{ gap: 2 }}>
      <Typography variant="h6" component="h2" sx={{ fontWeight: 700 }}>
        {t('mobile-feedback')}
      </Typography>
      {feedbackFields.map(field => (
        <TextField
          key={field}
          label={getFeedbackTitle(field)}
          multiline
          rows={4}
          fullWidth
          disabled={disabled}
          value={feedback[field] ?? ''}
          onChange={e => setFeedback(field, e.target.value)}
          onBlur={e => setFeedback(field, e.target.value)}
          size="small"
        />
      ))}
    </Stack>
  );
};
