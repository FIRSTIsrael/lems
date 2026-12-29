import type { JudgingCategory } from '@lems/types/judging';

export const categories = ['innovation-project', 'robot-design'] as const;
export type Category = (typeof categories)[number];
export const feedbackOrder = ['core-values', ...categories] as const;
export type AnswerText = (category: JudgingCategory, field: string) => string | undefined;
