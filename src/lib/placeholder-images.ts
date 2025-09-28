
import data from './placeholder-images.json';

export type ImagePlaceholder = {
  id: string;
  description: string;
  imageUrl: string;
  imageHint: string;
};

// This file is now deprecated as we are fetching images from firestore
export const PlaceHolderImages: ImagePlaceholder[] = data.placeholderImages;
