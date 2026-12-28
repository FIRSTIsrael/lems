'use client';

import React, { useMemo, useState } from 'react';
import { useTranslations } from 'next-intl';
import { Stack } from '@mui/material';
import { buildAwardsSlides, getNextView, getPreviousView } from '@lems/presentations';
import { useAwardsPresentationContext } from '@lems/shared/providers';
import { useAwardTranslations } from '@lems/localization';
import { useEdition } from '../../../../hooks/use-edition';
import { SlideDisplay } from './slide-display';
import { ControlsPanel } from './controls-panel';

interface AwardsPresentationDisplayProps {
  currentSlideLabel: string;
  nextSlideLabel: string;
}

export const AwardsPresentationDisplay: React.FC<AwardsPresentationDisplayProps> = ({
  currentSlideLabel,
  nextSlideLabel
}) => {
  const { awards, awardWinnerSlideStyle, presentationState } = useAwardsPresentationContext();
  const edition = useEdition();

  const { getName, getDescription } = useAwardTranslations(edition);
  const t = useTranslations('awards-presentation');
  // Reported by the current slide's deck once its slides have mounted
  const [finalStepIndices, setFinalStepIndices] = useState<number[] | null>(null);

  const awardSlides = useMemo(() => {
    const slides = buildAwardsSlides(awards, awardWinnerSlideStyle, {
      getAwardName: getName,
      getAwardDescription: getDescription,
      awardTranslation: (name: string) => t('prize', { name }),
      awardSectionTitle: t('title-slide')
    });
    return slides;
  }, [awards, awardWinnerSlideStyle, getName, getDescription, t]);

  // Calculate total slides
  const totalSlides = useMemo(() => {
    return awardSlides.length;
  }, [awardSlides]);

  // The preview and the navigation buttons share these views, so that the preview
  // always shows exactly what the next step button leads to
  const { previousView, nextView } = useMemo(
    () => ({
      previousView: finalStepIndices && getPreviousView(presentationState, finalStepIndices),
      nextView: finalStepIndices && getNextView(presentationState, finalStepIndices)
    }),
    [presentationState, finalStepIndices]
  );

  return (
    <Stack
      spacing={3}
      sx={{
        height: '100%'
      }}
    >
      {/* Display Area - Current and Next Slide */}
      <Stack
        direction="row"
        spacing={3}
        sx={{
          justifyContent: 'center',
          alignItems: 'center',
          px: 3,
          py: 2,
          flex: 1,
          minHeight: 0
        }}
      >
        {/* Current Slide */}
        <SlideDisplay
          label={currentSlideLabel}
          initialState={presentationState}
          awardSlides={awardSlides}
          onFinalStepsChange={setFinalStepIndices}
        />

        {/* Preview Slide - Result of the next step */}
        {nextView && (
          <SlideDisplay
            label={nextSlideLabel}
            initialState={nextView}
            skipDelays
            awardSlides={awardSlides}
          />
        )}
      </Stack>
      <ControlsPanel previousView={previousView} nextView={nextView} totalSlides={totalSlides} />
    </Stack>
  );
};
