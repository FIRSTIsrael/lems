'use client';

import React, { createContext, use, useState } from 'react';
import type { RubricCellValue } from '@lems/shared/rubrics/rubric-field-rows';
import { JudgingCategory } from '@lems/types/judging';
import { useRubric, RubricData } from '../hooks/use-rubric';
import { RubricFormValues } from '../rubric-types';

interface RubricContextType {
  category: JudgingCategory;
  setCategory: (category: JudgingCategory) => void;
  rubric: RubricData;
  updateRubric: (values: RubricFormValues) => Promise<void>;
  resetRubric: () => Promise<void>;
  loading: boolean;
}

const RubricContext = createContext<RubricContextType | undefined>(undefined);

export const RubricProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [category, setCategory] = useState<JudgingCategory>('innovation-project');
  const { rubric, updateRubric, resetRubric, loading } = useRubric(category);

  return (
    <RubricContext value={{ category, setCategory, rubric, updateRubric, resetRubric, loading }}>
      {children}
    </RubricContext>
  );
};

export const useRubricContext = () => {
  const context = use(RubricContext);
  if (!context) {
    throw new Error('useRubricContext must be used within RubricProvider');
  }
  return context;
};

export function useRubricField(fieldId: string) {
  const {
    rubric: { values },
    updateRubric
  } = useRubricContext();
  const field = values.fields[fieldId];
  const update = (change: { value: RubricCellValue } | { notes: string }) =>
    updateRubric({
      ...values,
      fields: { ...values.fields, [fieldId]: { ...field, ...change } }
    });

  return {
    currentValue: field?.value,
    notes: field?.notes ?? '',
    setRating: (value: RubricCellValue) => update({ value }),
    setNotes: (notes: string) => update({ notes })
  };
}

const feedbackFields = ['greatJob', 'thinkAbout'] as const;

export function useRubricFeedback() {
  const {
    rubric: { values },
    updateRubric
  } = useRubricContext();
  const feedback = values.feedback ?? { greatJob: '', thinkAbout: '' };
  const setFeedback = (field: keyof typeof feedback, value: string) =>
    updateRubric({ ...values, feedback: { ...feedback, [field]: value } });
  return { feedback, feedbackFields, setFeedback };
}
