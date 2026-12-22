import { createContext, useContext } from 'react';

export type ImageLoadingMode = 'eager' | 'lazy';

export const ImageLoadingContext = createContext<ImageLoadingMode>('eager');

export function useImageLoading(): ImageLoadingMode {
  return useContext(ImageLoadingContext);
}
