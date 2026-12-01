/** Shared Elementor pixel stylesheets — load once, never tear down on route change. */

/** Must block first paint (layout / FOUC / chrome). */
export const CRITICAL_PIXEL_SHEETS = [
  '/css/pixel-veil.css',
  '/css/live-cascade.css',
  '/css/original-styles.css',
  '/cdn/google-fonts/DM_Sans_3A300_2C400_3B500_2C600_2C700_2C800_2C900_7CPT_Serif_3A400_3B500_2C600_2C700.css',
  '/css/master-pixel.css',
] as const;

/** Widget CSS — non-blocking after first paint. */
export const DEFERRED_PIXEL_SHEETS = [
  '/css/live-timeline.min.css',
  '/css/live-widget-posts.min.css',
  '/css/live-widget-spacer.min.css',
  '/css/live-widget-image-box.min.css',
  '/css/live-widget-advance-slider.css',
] as const;

/** Home layout CSS — must live in <head> SSR, not as client JSX <link>s. */
export const HOME_PIXEL_SHEETS = [
  '/css/page-home-inline.css',
  '/css/elementor-post-6033.css',
  '/css/elementor-post-1386.css',
] as const;

export const PIXEL_SHEETS = [
  ...CRITICAL_PIXEL_SHEETS,
  ...DEFERRED_PIXEL_SHEETS,
  ...HOME_PIXEL_SHEETS,
] as const;

export const SHEET_VERSION = 'pixel-cube-93';

function sheetUrl(href: string) {
  return `${href}${href.includes('?') ? '&' : '?'}v=${SHEET_VERSION}`;
}

function injectSheet(href: string, deferred = false) {
  const want = sheetUrl(href);
  const matches = Array.from(
    document.querySelectorAll(
      `link[data-pixel-href="${href}"], link[rel="stylesheet"][href*="${href}"]`
    )
  ) as HTMLLinkElement[];

  // Prefer SSR / React-owned tag. Never remove() head links during hydration.
  const existing =
    matches.find((l) => l.getAttribute('data-pixel-href') === href) || matches[0] || null;

  if (existing) {
    if (!existing.getAttribute('data-pixel-href')) {
      existing.setAttribute('data-pixel-href', href);
    }
    // Promote deferred print→all only; do not rewrite href on React-owned tags.
    if (deferred) {
      if (!(existing.media === 'print' && !existing.dataset.pixelLoaded)) {
        existing.media = 'all';
        existing.removeAttribute('data-pixel-defer');
      }
    } else if (existing.media === 'print') {
      existing.media = 'all';
    }
    return;
  }

  const link = document.createElement('link');
  link.rel = 'stylesheet';
  link.href = want;
  link.setAttribute('data-pixel-href', href);
  if (deferred) {
    link.media = 'print';
    link.setAttribute('data-pixel-defer', '1');
    link.onload = () => {
      link.media = 'all';
      link.dataset.pixelLoaded = '1';
      link.onload = null;
    };
  } else {
    link.media = 'all';
  }
  document.head.appendChild(link);
}

function promoteDeferredLinks() {
  document.querySelectorAll<HTMLLinkElement>('link[data-pixel-defer="1"]').forEach((link) => {
    if (link.dataset.pixelLoaded === '1' && link.media === 'all') return;
    const promote = () => {
      link.media = 'all';
      link.dataset.pixelLoaded = '1';
    };
    link.addEventListener('load', promote, { once: true });
    // SSR / cached: load may have already fired
    window.setTimeout(promote, 50);
  });
}

/** Critical sheets only — call on every pixel route for FOUC safety. */
export function ensureCriticalPixelSheets() {
  if (typeof document === 'undefined') return;
  document.documentElement.classList.add('pixel-exact');
  for (const href of CRITICAL_PIXEL_SHEETS) injectSheet(href, false);
}

/** Critical + deferred (deferred non-blocking). */
export function ensurePixelSheets() {
  if (typeof document === 'undefined') return;
  ensureCriticalPixelSheets();
  for (const href of HOME_PIXEL_SHEETS) injectSheet(href, false);
  for (const href of DEFERRED_PIXEL_SHEETS) injectSheet(href, true);
  promoteDeferredLinks();
}
