/** Live site route mode — marketing paths use Elementor pixel scrapes; a few are native React. */

export function normalizePathname(pathname: string | null | undefined) {
  if (!pathname) return '/';
  return pathname.replace(/\/+$/, '') || '/';
}

const NATIVE_ROUTES = new Set(['/work']);

/** True for React-owned routes (no Elementor pixel chrome). */
export function isNativeRoute(pathname?: string | null) {
  const path = normalizePathname(pathname);
  // Project pages under /work are React too.
  return NATIVE_ROUTES.has(path) || path.startsWith('/work/');
}

/** True when this path should use Elementor scrape chrome + CSS/JS boots. */
export function isPixelRoute(pathname?: string | null) {
  return !isNativeRoute(pathname);
}
