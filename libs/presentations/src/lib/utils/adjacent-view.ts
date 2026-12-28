import type { DeckView } from '../hooks/use-deck-state';

/**
 * Returns the view reached by stepping forward once, or null at the end of the deck.
 * @param finalStepIndices - Index of the last step of each slide, in slide order
 */
export function getNextView(view: DeckView, finalStepIndices: number[]): DeckView | null {
  const { slideIndex, stepIndex } = view;

  if (stepIndex < (finalStepIndices[slideIndex] ?? 0)) {
    return { slideIndex, stepIndex: Math.max(stepIndex, 0) + 1 };
  }
  if (slideIndex + 1 < finalStepIndices.length) {
    return { slideIndex: slideIndex + 1, stepIndex: 0 };
  }
  return null;
}

/**
 * Returns the view reached by stepping backward once, or null at the start of the deck.
 * @param finalStepIndices - Index of the last step of each slide, in slide order
 */
export function getPreviousView(view: DeckView, finalStepIndices: number[]): DeckView | null {
  const { slideIndex } = view;
  const stepIndex = Math.min(view.stepIndex, finalStepIndices[slideIndex] ?? 0);

  if (stepIndex > 0) {
    return { slideIndex, stepIndex: stepIndex - 1 };
  }
  if (slideIndex > 0) {
    return { slideIndex: slideIndex - 1, stepIndex: finalStepIndices[slideIndex - 1] ?? 0 };
  }
  return null;
}
