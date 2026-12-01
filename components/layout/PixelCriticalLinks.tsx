import {
  CRITICAL_PIXEL_SHEETS,
  DEFERRED_PIXEL_SHEETS,
  HOME_PIXEL_SHEETS,
  SHEET_VERSION,
} from '@/lib/ensurePixelSheets';

function sheetUrl(href: string) {
  return `${href}${href.includes('?') ? '&' : '?'}v=${SHEET_VERSION}`;
}

/**
 * Critical sheets block first paint; deferred widget CSS uses media=print
 * and is promoted to media=all by ensurePixelSheets() on the client.
 * Home layout CSS is SSR'd here so the client page tree never emits <link>s
 * (avoids Next 16 MetadataOutlet Suspense hydration mismatches).
 */
export default function PixelCriticalLinks() {
  return (
    <>
      {CRITICAL_PIXEL_SHEETS.map((href) => (
        <link key={href} rel="stylesheet" href={sheetUrl(href)} data-pixel-href={href} />
      ))}
      {HOME_PIXEL_SHEETS.map((href) => (
        <link
          key={href}
          rel="stylesheet"
          href={sheetUrl(href)}
          data-pixel-href={href}
          data-pixel-page-css={
            href.includes('page-home')
              ? 'home'
              : href.split('/').pop()?.replace('.css', '')
          }
        />
      ))}
      {DEFERRED_PIXEL_SHEETS.map((href) => (
        <link
          key={href}
          rel="stylesheet"
          href={sheetUrl(href)}
          data-pixel-href={href}
          data-pixel-defer="1"
          media="print"
        />
      ))}
    </>
  );
}
