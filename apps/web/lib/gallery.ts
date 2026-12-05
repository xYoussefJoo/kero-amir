/** Slides of a project post: the cover first, then the gallery in its saved order, without repeats. */
export function postSlides(cover: string | null | undefined, gallery: readonly string[]): string[] {
  return [...new Set([cover, ...gallery].filter((url): url is string => !!url))];
}

/** The next slide index; stops at both ends (no wrap-around, like Instagram). */
export function step(index: number, count: number, by: 1 | -1): number {
  return Math.min(count - 1, Math.max(0, index + by));
}

/** Minimum horizontal travel, in CSS pixels, before a touch counts as a swipe. */
const SWIPE_PX = 40;

/** 1 = next, -1 = previous, 0 = not a swipe (too short, or mostly vertical, i.e. the visitor is scrolling). */
export function swipeDirection(dx: number, dy: number): 1 | -1 | 0 {
  if (Math.abs(dx) < SWIPE_PX || Math.abs(dy) > Math.abs(dx)) return 0;
  return dx < 0 ? 1 : -1;
}

/** Dashboard reorder: swaps the image at `index` with its neighbour; a new list, unchanged at the ends. */
export function move<T>(list: readonly T[], index: number, by: 1 | -1): T[] {
  const next = [...list];
  const to = index + by;
  if (to < 0 || to >= list.length) return next;
  [next[index], next[to]] = [next[to], next[index]];
  return next;
}

/** A post's own address, the link people share: /en/work/moonlight-tea. */
export function postPath(locale: string, slug: string): string {
  return `/${locale}/work/${slug}`;
}

/** The post a page address points at, or null (home page, other pages). */
export function slugFromPath(pathname: string): string | null {
  return /^\/[a-z]{2}\/work\/([a-z0-9-]+)\/?$/.exec(pathname)?.[1] ?? null;
}
