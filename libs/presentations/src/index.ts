export { Deck } from './lib/components/deck';
export type { DeckProps, DeckRef } from './lib/components/deck';
export { Slide } from './lib/components/slide';
export type { SlideProps } from './lib/components/slide';
export { Appear, Stepper } from './lib/components/appear';
export { GOTO_FINAL_STEP } from './lib/hooks/use-deck-state';
export type { DeckView } from './lib/hooks/use-deck-state';
export {
  TitleSlide,
  AwardWinnerSlide,
  AdvancingTeamsSlide,
  ImageSlide,
  getTeamLine
} from './lib/components/slides';
export type {
  TeamWinner,
  PersonalWinner,
  AwardWinnerSlideAward,
  AdvancingTeamsAward
} from './lib/components/slides';
export * from './lib/components/display';
export { getNextView, getPreviousView } from './lib/utils/adjacent-view';
export { buildAwardsSlides } from './lib/utils/build-awards-slides';
export type {
  AwardWinnerSlideStyle,
  Award,
  BuildAwardsSlidesOptions
} from './lib/utils/build-awards-slides';
