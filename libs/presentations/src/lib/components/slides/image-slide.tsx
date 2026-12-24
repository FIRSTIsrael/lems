'use client';

import React from 'react';
import { Slide } from '../slide';

interface ImageSlideProps {
  src: string;
  alt?: string;
}

export const ImageSlide: React.FC<ImageSlideProps> = ({ src, alt = 'Image' }) => (
  <Slide>
    <img
      src={src}
      alt={alt}
      style={{
        position: 'absolute',
        left: 460,
        top: 340,
        width: 1000,
        height: 320,
        objectFit: 'contain'
      }}
    />
  </Slide>
);
