'use client';

import { Typography, Stack } from '@mui/material';
import { JudgingCategory } from '@lems/types/judging';
import { useRubricsTranslations } from '@lems/localization';
import { useToolEdition } from '../../../hooks/use-tool-edition';
import { MobileFieldSection } from './mobile-field-section';

interface MobileSectionProps {
  category: JudgingCategory;
  sectionId: string;
  fields: { id: string; coreValues?: boolean }[];
  disabled?: boolean;
}

export const MobileSection: React.FC<MobileSectionProps> = ({
  category,
  sectionId,
  fields,
  disabled = false
}) => {
  const { getSectionTitle } = useRubricsTranslations(category, useToolEdition());

  return (
    <Stack component="section">
      <Typography component="h2" variant="h6" sx={{ fontWeight: 700, mb: 0.5 }}>
        {getSectionTitle(sectionId)}
      </Typography>
      {fields.map(field => (
        <MobileFieldSection
          key={field.id}
          category={category}
          sectionId={sectionId}
          fieldId={field.id}
          coreValues={field.coreValues}
          disabled={disabled}
        />
      ))}
    </Stack>
  );
};
