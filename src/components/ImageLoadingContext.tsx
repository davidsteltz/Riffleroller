import { createContext, useContext } from 'react';

export type ImageLoadingMode = 'eager' | 'lazy';
export type ImageFetchPriority = 'high' | 'low' | 'auto';
export type ImageDecodingMode = 'sync' | 'async';

export const ImageLoadingContext = createContext<ImageLoadingMode>('eager');
export const ImageFetchPriorityContext = createContext<ImageFetchPriority | undefined>(undefined);
export const ImageDecodingContext = createContext<ImageDecodingMode>('async');
export const CardFaceHiddenContext = createContext<boolean>(false);

export function useImageLoading(): ImageLoadingMode {
  return useContext(ImageLoadingContext);
}

export function useCardFaceHidden(): boolean {
  return useContext(CardFaceHiddenContext);
}

export function useImageRenderHints(): {
  loading: ImageLoadingMode;
  fetchPriority: ImageFetchPriority | undefined;
  decoding: ImageDecodingMode;
} {
  return {
    loading: useContext(ImageLoadingContext),
    fetchPriority: useContext(ImageFetchPriorityContext),
    decoding: useContext(ImageDecodingContext),
  };
}
