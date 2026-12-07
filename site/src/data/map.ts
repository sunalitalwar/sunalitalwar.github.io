// Layout of the metro map. Coordinates are SVG units; ids refer to reels in content.json.
export type LineName = 'Beauty' | 'Fashion' | 'Lifestyle' | 'Café';

export const COLOR: Record<LineName, string> = {
  Beauty: '#d01865',
  Fashion: '#2457d6',
  Lifestyle: '#087a4c',
  'Café': '#f2a900',
};

/** Station labels that differ from the brand name (two reels from one brand). */
export const LABEL: Record<string, string> = { suratikart2: 'Surati Kart try-on', myntra2: 'Myntra ethnic', flipkart2: 'Flipkart dress' };

/** Desktop map: [reelId, x, y, labelDx, labelDy, textAnchor] */
export type DesktopStop = [string, number, number, number, number, 'start' | 'middle' | 'end'];
export const DESKTOP: { name: LineName; path: string; stops: DesktopStop[] }[] = [
  { name: 'Beauty', path: 'M40,80 H230 L390,240 H725', stops: [
    ['isntree', 90, 80, 0, -18, 'middle'], ['maybelline', 190, 80, 0, -18, 'middle'], ['sugar', 280, 130, -18, 5, 'end'], ['natures-essence', 340, 190, -18, 5, 'end'],
    ['facescanada', 500, 240, 0, 32, 'middle'], ['swissbeauty', 610, 240, 0, 32, 'middle'], ['bblunt', 705, 240, 0, -18, 'middle'] ] },
  { name: 'Fashion', path: 'M40,400 H230 L390,240 L550,80 H725', stops: [
    ['myntra', 90, 400, 0, 32, 'middle'], ['suratikart', 190, 400, 0, 32, 'middle'], ['myntra2', 265, 365, -18, 5, 'end'],
    ['louenhide', 330, 300, -18, 5, 'end'], ['flipkart2', 470, 160, 18, 5, 'start'], ['suratikart2', 590, 80, 0, -18, 'middle'],
    ['sparq', 700, 80, 0, -18, 'middle'] ] },
  { name: 'Lifestyle', path: 'M40,240 H390 L550,400 H725', stops: [
    ['seranatural', 90, 240, 0, -18, 'middle'], ['goodscity', 190, 240, 0, -18, 'middle'], ['agaro', 290, 240, 0, -18, 'middle'],
    ['philips', 450, 300, 18, 5, 'start'], ['zeiss', 490, 340, 18, 5, 'start'],
    ['amazon', 590, 400, 0, 32, 'middle'], ['flipkart', 690, 400, 0, 32, 'middle'] ] },
  { name: 'Café', path: 'M390,30 V480', stops: [
    ['drink-and-dine', 390, 38, 18, 5, 'start'], ['namaste-punjab', 390, 98, -18, 5, 'end'], ['punjabi-adda', 390, 365, 18, 5, 'start'],
    ['california-burrito', 390, 405, 18, 5, 'start'], ['kishan-lal-da-dhaba', 390, 440, 18, 5, 'start'], ['sardari-dhaba', 390, 475, -18, 5, 'end'] ] },
];
export const DESKTOP_HUB = { x: 390, y: 240 };

/**
 * Portrait map for phones: two pairs of lanes. Each pair shares one label column and
 * their stations alternate down the page, so every label gets its own row.
 */
export const MOBILE_ROW = 72;
const LANES: { name: LineName; x: number; side: 'start' | 'end'; y0: number; stops: string[] }[] = [
  { name: 'Beauty', x: 20, side: 'start', y0: 76,
    stops: ['isntree', 'natures-essence', 'maybelline', 'sugar', 'facescanada', 'swissbeauty', 'bblunt'] },
  { name: 'Fashion', x: 177, side: 'end', y0: 112,
    stops: ['myntra', 'suratikart', 'louenhide', 'sparq', 'myntra2', 'flipkart2', 'suratikart2'] },
  { name: 'Lifestyle', x: 213, side: 'start', y0: 76,
    stops: ['seranatural', 'goodscity', 'zeiss', 'amazon', 'flipkart', 'agaro', 'philips'] },
  { name: 'Café', x: 370, side: 'end', y0: 112,
    stops: ['drink-and-dine', 'namaste-punjab', 'california-burrito', 'punjabi-adda', 'kishan-lal-da-dhaba', 'sardari-dhaba'] },
];

// The outer lanes turn in at 45 degrees just below the lowest station and meet at the interchange.
const bend = Math.max(...LANES.map((l) => l.y0 + (l.stops.length - 1) * MOBILE_ROW)) + 30;
export const MOBILE_HUB = { x: 195, y: bend + 175, endY: bend + 270 };
export const MOBILE = LANES.map((l) => ({
  ...l,
  path: `M${l.x},44 V${MOBILE_HUB.y - Math.abs(MOBILE_HUB.x - l.x)} L${MOBILE_HUB.x},${MOBILE_HUB.y}`,
}));
