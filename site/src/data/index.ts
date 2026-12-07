import raw from './content.json';

export interface Reel { id: string; brand: string; cat: string; src: string; ig: string; format: string; featured?: boolean }
export interface Stat { value: string; label: string }

export const reels: Reel[] = raw.reels;
export const storeReels: Reel[] = raw.storeReels;
export const brands: string[] = raw.brands;
export const contact = raw.contact as { email: string; formEndpoint: string };

/**
 * The audience figures in content.json are outdated, so they are not shown anywhere.
 * Put her current Instagram Insights numbers in `stats`, then set this to true.
 */
export const statsConfirmed: boolean = false;
export const stats: Stat[] = raw.stats;
/** Shown until then. Counted from the content itself, so it cannot go stale. */
export const facts: Stat[] = [
  { value: String(raw.reels.length + raw.storeReels.length), label: 'Reels in the portfolio' },
  { value: String(raw.brands.length), label: 'Brands worked with' },
  { value: '4', label: 'Beauty, fashion, lifestyle, café' },
  { value: '24 hrs', label: 'Reply to your brief' },
];

export const INSTAGRAM = 'https://www.instagram.com/sunalitalwar';

const all = [...reels, ...storeReels];
export const reelById = (id: string): Reel => {
  const r = all.find((x) => x.id === id);
  if (!r) throw new Error(`Unknown reel id: ${id}`);
  return r;
};
export const posterOf = (r: Reel): string => '/' + r.src.replace(/\.mp4$/, '.webp');
export const srcOf = (r: Reel): string => '/' + r.src;

export const services: [string, string][] = [
  ['Concept & scripting', 'Hooks, storyboards and scripts written around your brief and your audience.'],
  ['Unboxing & ASMR', 'First-impression and sensory content that shows texture, packaging and feel.'],
  ['Testimonials & reviews', 'Honest, on-camera reviews that read as recommendations, not ads.'],
  ['UGC photos & videos', 'Native-feeling assets for your ads, product pages and brand channels.'],
  ['Store & café visits', 'On-location shoots at your store, salon, café or pop-up across Delhi NCR.'],
  ['Usage rights', 'License the content for your ads, site and channels for 1, 3 or 6 months.'],
];
export const visit: [string, string][] = [
  ['Walkthrough reel', 'The space, the shelves, the menu board and the mood, in one flowing Reel.'],
  ['Live try-ons & swatches', 'Products tested on camera at the counter, so viewers see the real result.'],
  ['Location-tagged stories', 'Same-day stories with your address and timings that point followers to your door.'],
  ['Café menu & tasting reel', 'Signature dishes, drinks and the ambience, filmed the way a guest would see them.'],
  ['Edited photo set', 'Stills for your Instagram, Google Business listing, menu and website.'],
];
export const cities = ['Delhi', 'Gurugram', 'Noida', 'Faridabad', 'Ghaziabad'];
export const formats = ['Instagram Reels', 'Static posts', 'Carousels', 'Stories', 'UGC for paid ads', 'Store visits', 'Café visits', 'Usage rights (1–6 months)'];
export const bio =
  'I make beauty, fashion and lifestyle content that feels honest and lived-in: real routines, real wardrobes, real places. I handle concept, scripting, shooting, editing and delivery myself, so the work stays consistent and the turnaround quick.';
