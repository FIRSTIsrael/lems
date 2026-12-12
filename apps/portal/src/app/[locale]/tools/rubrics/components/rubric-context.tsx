'use client';

import React, { createContext, use, useState } from 'react';
import type { RubricCellValue } from '@lems/shared/rubrics/rubric-field-rows';
import { JudgingCategory } from '@lems/types/judging';
import { useRubric } from '../hooks/use-rubric';

interface RubricContextType extends ReturnType<typeof useRubric> {
  category: JudgingCategory;
  setCategory: (category: JudgingCategory) => void;
}

const RubricContext = createContext<RubricContextType | undefined>(undefined);

export const RubricProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [category, setCategory] = useState<JudgingCategory>('innovation-project');
  const state = useRubric(category);

  return <RubricContext value={{ category, setCategory, ...state }}>{children}</RubricContext>;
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
    updateRubric(current => ({
      ...current,
      fields: { ...current.fields, [fieldId]: { ...current.fields[fieldId], ...change } }
    }));

  return {
    currentValue: field?.value,
    notes: field?.notes ?? '',
    setRating: (value: RubricCellValue) => update({ value }),
    setNotes: (notes: string) => update({ notes })
  };
}

const feedbackFields = ['greatJob', 'thinkAbout'] as const;
const emptyFeedback = { greatJob: '', thinkAbout: '' };

export function useRubricFeedback() {
  const {
    rubric: { values },
    updateRubric
  } = useRubricContext();
  const feedback = values.feedback ?? emptyFeedback;
  const setFeedback = (field: keyof typeof feedback, value: string) =>
    updateRubric(current => ({
      ...current,
      feedback: { ...(current.feedback ?? emptyFeedback), [field]: value }
    }));
  return { feedback, feedbackFields, setFeedback };
}
