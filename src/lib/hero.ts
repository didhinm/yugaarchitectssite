import type { ImageMetadata } from 'astro';
import { getImage } from 'astro:assets';

export const heroWidths = [640, 960, 1280, 1920, 2400];
export const heroSizes = '100vw';

/** Upright phones: the slideshow frame is 3:4. Keep in step with the media queries in HeroSlideshow.astro and index.astro. */
export const phoneMedia = '(max-width: 40rem) and (orientation: portrait)';
export const phoneWidths = [480, 720, 960, 1350];

export type Preload = { srcset: string; sizes: string; media?: string };

/** AVIF srcset for <link rel="preload">; must match the options Hero.astro passes to <Picture>. */
export async function heroPreload(src: ImageMetadata): Promise<Preload> {
  const img = await getImage({ src, widths: heroWidths, sizes: heroSizes, format: 'avif' });
  return { srcset: img.srcSet.attribute, sizes: heroSizes };
}

/** The slideshow's first photo: the tall cut on upright phones, the wide one everywhere else. */
export async function slideshowPreload(src: ImageMetadata, phone?: ImageMetadata): Promise<Preload[]> {
  const wide = await heroPreload(src);
  if (!phone) return [wide];
  const tall = await getImage({ src: phone, widths: phoneWidths, sizes: heroSizes, format: 'avif' });
  return [
    { ...wide, media: `not all and ${phoneMedia}` },
    { srcset: tall.srcSet.attribute, sizes: heroSizes, media: phoneMedia },
  ];
}
