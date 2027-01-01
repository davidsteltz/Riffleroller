import React, { useState, useEffect } from 'react';
import { useImageRenderHints } from './ImageLoadingContext';
import { getCardThumbnailUrl } from '../engine/cardThumbnails';

export interface CardPlateImageProps extends React.ImgHTMLAttributes<HTMLImageElement> {
  src: string;
  alt?: string;
  fallbackSrc?: string;
  /** Explicit override for thumbnail mode */
  forceFullRes?: boolean;
}

/**
 * Optimized Card Plate Image Component
 *
 * Implements thumbnail-first loading in Gallery grids with safe full-res fallback,
 * native lazy loading, async decoding, and a subtle parchment placeholder background
 * to prevent layout shift while images decode.
 */
export const CardPlateImage: React.FC<CardPlateImageProps> = ({
  src: fullResSrc,
  alt = '',
  className = '',
  style,
  onError,
  loading: explicitLoading,
  decoding: explicitDecoding,
  fetchPriority: explicitPriority,
  forceFullRes = false,
  ...rest
}) => {
  const hints = useImageRenderHints();
  const shouldThumb = !forceFullRes && hints.quality === 'thumbnail';
  const targetThumb = shouldThumb ? getCardThumbnailUrl(fullResSrc) : fullResSrc;

  const [activeSrc, setActiveSrc] = useState<string>(targetThumb);
  const [hasFallenBack, setHasFallenBack] = useState<boolean>(false);
  const [isDecoded, setIsDecoded] = useState<boolean>(false);

  useEffect(() => {
    const nextTarget = (!forceFullRes && hints.quality === 'thumbnail')
      ? getCardThumbnailUrl(fullResSrc)
      : fullResSrc;
    setActiveSrc(nextTarget);
    setHasFallenBack(false);
    setIsDecoded(false);
  }, [fullResSrc, hints.quality, forceFullRes]);

  const handleError = (e: React.SyntheticEvent<HTMLImageElement, Event>) => {
    // If the thumbnail failed to load, gracefully fall back to full-resolution
    if (!hasFallenBack && activeSrc !== fullResSrc) {
      setHasFallenBack(true);
      setActiveSrc(fullResSrc);
    } else if (onError) {
      onError(e);
    }
  };

  const handleLoad = (e: React.SyntheticEvent<HTMLImageElement, Event>) => {
    setIsDecoded(true);
    if (rest.onLoad) {
      rest.onLoad(e);
    }
  };

  return (
    <img
      {...({
        src: activeSrc,
        alt: alt,
        loading: explicitLoading ?? hints.loading,
        decoding: explicitDecoding ?? hints.decoding,
        fetchPriority: explicitPriority ?? hints.fetchPriority,
        referrerPolicy: 'no-referrer',
        onError: handleError,
        onLoad: handleLoad,
        className: `transition-opacity duration-200 ${isDecoded ? 'opacity-100' : 'opacity-90'} ${className}`,
        style: {
          backgroundColor: '#F5EFE0',
          ...style,
        },
        ...rest,
      } as any)}
    />
  );
};
