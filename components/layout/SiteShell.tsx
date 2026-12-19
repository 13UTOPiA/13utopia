'use client';

import { useEffect, useLayoutEffect } from 'react';
import { usePathname } from 'next/navigation';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import WhatsAppButton from '@/components/layout/WhatsAppButton';
import SmoothScroll from '@/components/motion/SmoothScroll';
import TransitionProvider from '@/components/motion/TransitionProvider';
import { ensurePixelSheets } from '@/lib/ensurePixelSheets';
import { isNativeRoute, isPixelRoute } from '@/lib/routeMode';

const SERVICE_SLIDER_ROUTES = new Set([
  '/digital-marketing',
  '/search-engine-optimization',
  '/web-development',
  '/email-marketing',
  '/cgi-videos',
  '/online-reputation-management',
]);

/** Load once — never remove/re-exec an already-present script (stops SPA thrash). */
function loadScriptOnce(
  src: string,
  datasetKey: string,
  legacyAttrs: string[] = [],
  opts: { async?: boolean; forceSrc?: boolean } = {}
) {
  if (typeof document === 'undefined') return;
  const attr = `data-${datasetKey}`;
  if (document.querySelector(`script[${attr}]`)) return;
  const file = src.split('?')[0];
  const existingByFile = document.querySelector(
    `script[src*="${file}"]`
  ) as HTMLScriptElement | null;
  if (existingByFile) {
    // Same file, different ?v= — swap so boot updates without full SPA remount
    if (opts.forceSrc && existingByFile.getAttribute('src') !== src) {
      existingByFile.remove();
    } else {
      return;
    }
  }
  for (const a of legacyAttrs) {
    const legacy = document.querySelector(`script[${a}]`) as HTMLScriptElement | null;
    if (!legacy) continue;
    if (opts.forceSrc && legacy.getAttribute('src') !== src) {
      legacy.remove();
    } else {
      return;
    }
  }
  const s = document.createElement('script');
  s.src = src;
  s.async = opts.async ?? false;
  s.setAttribute(attr, '1');
  legacyAttrs.forEach((a) => s.setAttribute(a, '1'));
  document.head.appendChild(s);
}

function whenIdle(run: () => void, timeoutMs = 1800) {
  const w = window as Window & {
    requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
  };
  if (w.requestIdleCallback) return w.requestIdleCallback(run, { timeout: timeoutMs });
  return window.setTimeout(run, Math.min(1200, timeoutMs));
}

export default function SiteShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname() || '/';
  const usePixelChrome = isPixelRoute(pathname);
  const useFullscreenNative = isNativeRoute(pathname);

  // Run before child page useEffects so boots aren't double-injected/re-executed
  useLayoutEffect(() => {
    if (!usePixelChrome) return;
    ensurePixelSheets();

    loadScriptOnce('/js/pixel-lazy-boot.js?v=lazy-5', 'pixel-lazy-boot-v5', [
      'data-pixel-lazy-boot',
    ]);
    loadScriptOnce('/js/pixel-sticky-boot.js?v=sticky-pin-16', 'pixel-sticky-boot-v16', [
      'data-pixel-sticky-boot',
    ]);
    loadScriptOnce('/js/pixel-menu-boot.js?v=menu-5', 'pixel-menu-boot-v5', [
      'data-pixel-menu-boot',
    ]);
    // Swiper first so brand boot can init the original Elementor reel
    loadScriptOnce('/js/live-cascade/016-swiper.min.js', 'pixel-swiper-lib', [], {
      async: false,
    });
    loadScriptOnce(
      '/js/pixel-swiper-boot.js?v=swiper-16',
      'pixel-swiper-boot-v16',
      ['data-pixel-swiper-boot'],
      { forceSrc: true }
    );
  }, [usePixelChrome]);

  useEffect(() => {
    if (!usePixelChrome) return;

    const rebindAll = () => {
      const w = window as Window & {
        __PIXEL_MENU_REBIND?: () => void;
        __PIXEL_SWIPER_RUN?: () => void;
        __PIXEL_LAZY_RUN?: () => void;
      };
      w.__PIXEL_MENU_REBIND?.();
      w.__PIXEL_SWIPER_RUN?.();
      w.__PIXEL_LAZY_RUN?.();
    };

    requestAnimationFrame(rebindAll);
    const rebindTimer = window.setTimeout(rebindAll, 280);
    const brandTimers = [600, 1200, 2400].map((ms) => window.setTimeout(rebindAll, ms));

    if (SERVICE_SLIDER_ROUTES.has(pathname)) {
      loadScriptOnce('/js/pixel-advance-slider-boot.js?v=poster-orch-25', 'pixel-advance-slider-boot-v25', [
        'data-pixel-advance-slider-boot',
      ]);
    }

    const idleId = whenIdle(() => {
      rebindAll();
      loadScriptOnce('/js/live-js-loader.js?v=live-js-13', 'pixel-live-loader-v13', [
        'data-pixel-live-loader',
      ], { async: true });
      loadScriptOnce('/js/pixel-ctc-boot.js?v=ctc-pin-7', 'pixel-ctc-boot-v7', ['data-pixel-ctc-boot'], {
        async: true,
      });
      loadScriptOnce('/js/pixel-counter-boot.js?v=counter-4', 'pixel-counter-boot-v4', [
        'data-pixel-counter-boot',
      ], { async: true });
      loadScriptOnce('/js/pixel-progress-boot.js?v=progress-3', 'pixel-progress-boot-v3', [
        'data-pixel-progress-boot',
      ], { async: true });
      if (pathname === '/blog' || pathname.startsWith('/blog/')) {
        loadScriptOnce('/js/pixel-posts-boot.js', 'pixel-posts-boot', [], { async: true });
      }
      if (pathname === '/contact-us') {
        loadScriptOnce('/js/pixel-hcaptcha-boot.js', 'pixel-hcaptcha-boot', [], { async: true });
      }
    }, 1400);

    return () => {
      window.clearTimeout(rebindTimer);
      brandTimers.forEach((id) => window.clearTimeout(id));
      const cancel = (window as Window & { cancelIdleCallback?: (id: number) => void })
        .cancelIdleCallback;
      if (cancel) cancel(idleId as number);
      else window.clearTimeout(idleId as number);
    };
  }, [usePixelChrome, pathname]);

  useEffect(() => {
    const nav = navigator as Navigator & {
      connection?: { saveData?: boolean; effectiveType?: string };
    };
    if (nav.connection?.saveData) return;
    if (nav.connection?.effectiveType && /2g/.test(nav.connection.effectiveType)) return;

    // Prefetch only the next most likely route — heavy pixel shells thrash on multi-prefetch
    const routes = ['/contact-us', '/digital-marketing'];
    let cancelled = false;
    const run = () => {
      if (cancelled) return;
      routes.forEach((r) => {
        if (r === pathname) return;
        try {
          if (document.querySelector(`link[rel="prefetch"][href="${r}"]`)) return;
          const link = document.createElement('link');
          link.rel = 'prefetch';
          link.href = r;
          link.as = 'document';
          document.head.appendChild(link);
        } catch {
          /* ignore */
        }
      });
    };
    const id = whenIdle(run, 4000);
    return () => {
      cancelled = true;
      const cancel = (window as Window & { cancelIdleCallback?: (id: number) => void })
        .cancelIdleCallback;
      if (cancel) cancel(id as number);
      else window.clearTimeout(id as number);
    };
  }, [pathname]);

  // Mobile footer newsletter is an Elementor form; without WordPress it had no handler
  useEffect(() => {
    const onSubmit = async (e: SubmitEvent) => {
      const form = e.target as HTMLFormElement | null;
      if (!form?.matches?.('form.elementor-form')) return;
      e.preventDefault();
      e.stopPropagation();
      const email = form.querySelector<HTMLInputElement>('input[type="email"]')?.value.trim();
      const label = form.querySelector<HTMLElement>('.elementor-button-text');
      if (!email || !label || form.dataset.sending) return;
      form.dataset.sending = '1';
      label.textContent = 'Sending…';
      let ok = false;
      try {
        const res = await fetch('/api/newsletter', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email }),
        });
        ok = res.ok;
      } catch {
        /* shown as "Try again" below */
      }
      if (ok) form.reset();
      label.textContent = ok ? 'Subscribed' : 'Try again';
      delete form.dataset.sending;
    };
    document.addEventListener('submit', onSubmit, true);
    return () => document.removeEventListener('submit', onSubmit, true);
  }, []);

  // /work owns its own fullscreen chrome (BrandLogo + WebGL) — no site header/footer
  const shell = useFullscreenNative ? (
    <main id="content" className="flex-grow">{children}</main>
  ) : usePixelChrome ? (
    <main id="content" className="flex-grow pixel-main">{children}</main>
  ) : (
    <>
      <Navbar />
      <main id="content" className="flex-grow">{children}</main>
      <Footer />
      <WhatsAppButton />
    </>
  );

  return (
    <SmoothScroll>
      <TransitionProvider>{shell}</TransitionProvider>
    </SmoothScroll>
  );
}
