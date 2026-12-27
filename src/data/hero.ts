import type { ImageMetadata } from 'astro';

// Home-page hero slideshow.
// Images live in src/assets/hero/. Name them so they sort in the order you want (01-…, 02-…).
// The hero runs edge to edge at 3:2 and shows every image whole, so cut photos to 3:2 before adding
// them (keep the logo in). Upright photos cut to 3:4 share a slide in twos: give both the same number
// with a letter (12a-…, 12b-…). Landscape photos sharing a number stack in a column beside them.
// Upright phones show one photo at a time in a 3:4 frame: put a 3:4 cut with the same filename in
// src/assets/hero/phone/. Without one, the wide photo is cropped to its centre.

export const heroSettings = {
  /** Seconds each slide stays on screen before the next one fades in. */
  intervalSeconds: 3,
  /** Length of the cross-fade between slides, in milliseconds. */
  fadeMs: 1000,
};

/** Per-image details, keyed by filename. Give every image real alt text (what the space is). */
export const heroDetails: Record<string, { alt: string }> = {
  '01-talurs-facade-screen.jpg': {
    alt: 'Upper floors of a multi-storey house with a perforated rust-coloured screen, glass balconies and terrace planting, seen through trees',
  },
  '02-summairi-entrance-pavilion.jpg': {
    alt: 'Exposed brick farmhouse with a deep entrance pavilion, a projecting brick screen and a tiled verandah roof, set among palms',
  },
  '03-puthenvelikkara-exterior.jpg': {
    alt: 'Visualisation of a contemporary Kerala house with a steep Mangalore-tiled roof, curved concrete canopies and a stone-walled sit-out',
  },
  '04-talurs-pool-deck.jpg': {
    alt: 'Covered timber deck with a hanging rattan chair beside a narrow pool and a water spout on a grey stone wall',
  },
  '05-malappuram-verandah.jpg': {
    alt: 'Visualisation of a laterite-toned house with a long verandah on white columns wrapping the corner under a tiled roof',
  },
  '06-thritha-street-elevation.jpg': {
    alt: 'Visualisation of a two-storey house seen from the street, with a terracotta jaali wall enclosing a courtyard beside the entrance path',
  },
  '07-talurs-prayer-room.jpg': {
    alt: 'Dining area looking towards an open timber staircase and a white carved prayer room with arched timber doors',
  },
  '08-talurs-front-elevation.jpg': {
    alt: 'Front elevation of a four-level house with cantilevered balconies, deep sunshades and exposed brick above a timber-slatted gate',
  },
  '09-talurs-staircase.jpg': {
    alt: 'Floating stone and timber staircase rising from an indoor planting bed beside a fluted white column',
  },
  '10-summairi-front-steps.jpg': {
    alt: 'Broad stone steps rising to the garlanded front door of an exposed brick house',
  },
  '11-thritha-staircase.jpg': {
    alt: 'Visualisation of a double-height living space with a floating staircase against a dark stone wall and planting beneath',
  },
  '12a-talurs-dusk.jpg': {
    alt: 'Four-level house lit from within at dusk, framed by dark foliage',
  },
  '12b-summairi-entrance-passage.jpg': {
    alt: 'Entrance passage between exposed brick walls and a glass-block wall, with stepping stones set in grass',
  },
};

export type HeroImage = {
  src: ImageMetadata;
  /** Tall cut for upright phones */
  phone?: ImageMetadata;
  alt: string;
  file: string;
  portrait: boolean;
};

/** One slide: columns side by side, each holding one image or a stack. `ratio` is the whole slide's width / height. */
export type HeroSlide = {
  ratio: number;
  columns: { ratio: number; images: HeroImage[] }[];
  /** Combined photos show together on wide screens and one by one on upright phones. */
  only?: 'wide' | 'phone';
};

const files = import.meta.glob<{ default: ImageMetadata }>('../assets/hero/*.{jpg,jpeg,png,webp,avif,JPG,JPEG,PNG}', {
  eager: true,
});

const phoneFiles = import.meta.glob<{ default: ImageMetadata }>('../assets/hero/phone/*.{jpg,jpeg,png,webp,avif,JPG,JPEG,PNG}', {
  eager: true,
});

export function getHeroImages(): HeroImage[] {
  return Object.entries(files)
    .map(([path, mod]) => {
      const file = path.split('/').pop()!;
      const details = heroDetails[file];
      return {
        src: mod.default,
        phone: phoneFiles[`../assets/hero/phone/${file}`]?.default,
        file,
        alt: details?.alt ?? `[TBC: describe ${file}]`,
        portrait: mod.default.height > mod.default.width,
      };
    })
    .sort((a, b) => a.file.localeCompare(b.file, undefined, { numeric: true }));
}

/** Group images into slides by the number at the start of the filename. */
export function toSlides(images: HeroImage[]): HeroSlide[] {
  const groups = new Map<string, HeroImage[]>();
  for (const image of images) {
    const key = image.file.match(/^\d+/)?.[0] ?? image.file;
    groups.set(key, [...(groups.get(key) ?? []), image]);
  }
  return [...groups.values()].flatMap((group): HeroSlide[] => {
    const landscapes = group.filter((image) => !image.portrait);
    const columns = [...group.filter((image) => image.portrait).map((image) => [image]), landscapes]
      .filter((column) => column.length > 0)
      // Images stacked at the same width: their heights (1 / ratio) add up
      .map((column) => ({ images: column, ratio: 1 / column.reduce((h, { src }) => h + src.height / src.width, 0) }));
    const slide: HeroSlide = { columns, ratio: columns.reduce((w, column) => w + column.ratio, 0) };
    if (group.length === 1) return [slide];
    const singles = group.map((image): HeroSlide => {
      const ratio = image.src.width / image.src.height;
      return { ratio, columns: [{ ratio, images: [image] }], only: 'phone' };
    });
    return [{ ...slide, only: 'wide' }, ...singles];
  });
}
