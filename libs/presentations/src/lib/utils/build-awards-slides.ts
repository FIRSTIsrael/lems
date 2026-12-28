'use client';

import React from 'react';
import { CO_WINNER_AWARDS } from '@lems/shared/awards';
import { TitleSlide } from '../components/slides/title-slide';
import { ImageSlide } from '../components/slides/image-slide';
import { AwardWinnerSlide } from '../components/slides/award-winner-slide';
import type { AwardWinnerSlideAward } from '../components/slides/types';
import {
  AdvancingTeamsSlide,
  type AdvancingTeamsAward
} from '../components/slides/advancing-teams-slide';
import AwardWinnerChromaSlide from '../components/slides/award-winner-chroma-slide';

export type AwardWinnerSlideStyle = 'chroma' | 'full' | 'both';

export interface Award {
  id: string;
  name: string;
  index: number;
  place: number;
  winner?: unknown;
}

export interface BuildAwardsSlidesOptions {
  getAwardName?: (awardId: string) => string;
  getAwardDescription?: (awardId: string) => React.ReactNode;
  awardTranslation: (name: string) => string;
  awardSectionTitle?: string;
}

/**
 * Builds an array of slide components for awards presentation.
 * Components are automatically imported from the presentations library.
 * @param awards - Array of award objects to present
 * @param style - Style of award winner slides: 'chroma', 'full', or 'both'
 * @param options - Optional configuration including award name/description getters
 * @returns Array of React elements representing presentation slides
 */
export function buildAwardsSlides(
  awards: Award[],
  style: AwardWinnerSlideStyle = 'both',
  options?: BuildAwardsSlidesOptions
): React.ReactNode[] {
  if (!awards || awards.length === 0) {
    return [];
  }

  const slides: React.ReactNode[] = [];

  // Add season logo slide at the beginning
  slides.push(
    React.createElement(ImageSlide, {
      key: 'season-logo',
      src: '/assets/audience-display/season_logo.svg',
      alt: 'Season Logo'
    })
  );

  const { getAwardName, getAwardDescription, awardTranslation, awardSectionTitle } = options || {};

  // Add title slide after logo
  slides.push(
    React.createElement(TitleSlide, {
      key: 'awards-title',
      primary: awardSectionTitle || 'Awards Presentation'
    })
  );

  const awardsByName = new Map<string, Award[]>();
  const advancingAwards: Award[] = [];

  awards.forEach(award => {
    if (award.name === 'advancement') {
      advancingAwards.push(award);
    } else if (award.index >= 0) {
      // Co-winner awards can stay partly or fully unassigned; there is nothing to reveal for those places
      if ((CO_WINNER_AWARDS as readonly string[]).includes(award.name) && !award.winner) return;
      if (!awardsByName.has(award.name)) {
        awardsByName.set(award.name, []);
      }
      awardsByName.get(award.name)!.push(award);
    }
  });

  // Sort awards within each group by index, then sort groups by their minimum index
  awardsByName.forEach(group => {
    group.sort((a, b) => a.index - b.index);
  });

  const sortedNames = Array.from(awardsByName.entries())
    .sort((a, b) => {
      const minIndexA = a[1][0].index;
      const minIndexB = b[1][0].index;
      return minIndexA - minIndexB;
    })
    .map(entry => entry[0]);

  let advancingTeamsAdded = false;

  // Build slides for each award group
  sortedNames.forEach(awardName => {
    const awardGroup = awardsByName.get(awardName)!;
    if (awardGroup.length === 0) return;

    const firstAward = awardGroup[0];
    const showPlace = new Set(awardGroup.map(a => a.place)).size > 1;

    // Get award display name
    const awardDisplayName = getAwardName ? getAwardName(firstAward.name) : firstAward.name;
    const awardDescription = getAwardDescription ? getAwardDescription(firstAward.name) : undefined;
    const awardTitle = awardTranslation ? awardTranslation(awardDisplayName) : awardDisplayName;

    // Add advancing teams slide immediately before champions (only once)
    if (!advancingTeamsAdded && advancingAwards.length > 0 && firstAward.name === 'champions') {
      slides.push(
        React.createElement(AdvancingTeamsSlide, {
          key: 'advancing-teams',
          awards: advancingAwards as AdvancingTeamsAward[]
        })
      );
      advancingTeamsAdded = true;
    }

    // The description appears on the same slide, shortly after the title
    slides.push(
      React.createElement(TitleSlide, {
        key: `title-${awardName}`,
        primary: awardTitle,
        secondary: awardDescription
      })
    );

    // Add winner slides based on style
    // Rows sharing a place (co-winners) are revealed together on one slide
    const placeEntries: {
      award: (typeof awardGroup)[number];
      coAward?: (typeof awardGroup)[number];
    }[] = [];
    [...awardGroup]
      .sort((a, b) => b.place - a.place)
      .forEach(award => {
        const existing = placeEntries.find(entry => entry.award.place === award.place);
        const isTeam = (w: unknown) => !!w && typeof w === 'object' && 'number' in w;
        if (
          existing &&
          !existing.coAward &&
          isTeam(existing.award.winner) &&
          isTeam(award.winner)
        ) {
          existing.coAward = award;
        } else {
          placeEntries.push({ award });
        }
      });

    placeEntries.forEach(({ award, coAward }) => {
      const awardWithPlace: AwardWinnerSlideAward = {
        id: award.id,
        name: award.name,
        title: awardTitle,
        place: showPlace ? award.place : undefined,
        winner: award.winner as AwardWinnerSlideAward['winner'],
        coWinner: coAward?.winner as AwardWinnerSlideAward['coWinner']
      };

      if (['chroma', 'both'].includes(style)) {
        slides.push(
          React.createElement(AwardWinnerChromaSlide, {
            key: `chroma-${award.id}`,
            award: awardWithPlace
          })
        );
      }

      if (['full', 'both'].includes(style)) {
        slides.push(
          React.createElement(AwardWinnerSlide, {
            key: `full-${award.id}`,
            award: awardWithPlace
          })
        );
      }
    });
  });

  return slides;
}
