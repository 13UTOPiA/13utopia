'use client';

import { ReactLenis, useLenis } from 'lenis/react';
import type { ReactNode } from 'react';
import { useEffect } from 'react';
import { usePathname } from 'next/navigation';
import { isNativeRoute } from '@/lib/routeMode';
import 'lenis/dist/lenis.css';

type Props = { children: ReactNode };

const LENIS_OPTS = {
  autoRaf: true,
  lerp: 0.14,
  duration: 0.85,
  smoothWheel: true,
  wheelMultiplier: 1.0,
  touchMultiplier: 1.0,
  syncTouch: false,
  anchors: false,
  autoResize: true,
} as const;

function LenisGuards() {
  const lenis = useLenis();
  const pathname = usePathname();

  useEffect(() => {
    if (!lenis) return;

    // Soften Lenis on touch / reduced-motion without remounting the tree
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
    const narrow = window.matchMedia('(max-width: 1024px)');
    const coarse = window.matchMedia('(pointer: coarse)');
    const syncLite = () => {
      // /work owns its own wheel/scroll for the WebGL carousel
      const nativeFullscreen = isNativeRoute(pathname);
      const soft = nativeFullscreen || reduce.matches || narrow.matches || coarse.matches;
      document.documentElement.classList.toggle('has-lenis', !soft);
      try {
        if (soft) {
          lenis.options.smoothWheel = false;
          lenis.options.lerp = 1;
          lenis.stop();
        } else {
          lenis.options.smoothWheel = true;
          lenis.options.lerp = 0.14;
          lenis.start();
        }
      } catch {
        /* ignore */
      }
    };
    syncLite();
    reduce.addEventListener('change', syncLite);
    narrow.addEventListener('change', syncLite);
    coarse.addEventListener('change', syncLite);

    const clearScrollTraps = () => {
      document
        .querySelectorAll(
          '.swiper-cube, .advance_slider_wrapper, .swiper-poster, .arolax_testimonial_slider, .arolax__testimonial-4 .swiper'
        )
        .forEach((el) => el.removeAttribute('data-lenis-prevent'));
      try {
        if (document.documentElement.classList.contains('has-lenis')) lenis.start();
      } catch {
        /* ignore */
      }
    };
    clearScrollTraps();
    const t1 = window.setTimeout(clearScrollTraps, 900);
    window.addEventListener('pixel-live-js-ready', clearScrollTraps);

    let activeTrap: Element | null = null;
    const onPointerDown = (e: Event) => {
      const t = e.target as Element | null;
      const trap = t?.closest?.(
        '.swiper-cube, .arolax_testimonial_slider, .arolax__testimonial-4 .swiper'
      );
      if (trap) {
        trap.setAttribute('data-lenis-prevent', '');
        activeTrap = trap;
      }
    };
    const clearPointerPrevent = () => {
      if (!activeTrap) return;
      activeTrap.removeAttribute('data-lenis-prevent');
      activeTrap = null;
      try {
        if (document.documentElement.classList.contains('has-lenis')) lenis.start();
      } catch {
        /* ignore */
      }
    };
    document.addEventListener('pointerdown', onPointerDown, { passive: true, capture: true });
    document.addEventListener('pointerup', clearPointerPrevent, { passive: true, capture: true });
    document.addEventListener('pointercancel', clearPointerPrevent, { passive: true, capture: true });

    return () => {
      window.clearTimeout(t1);
      window.removeEventListener('pixel-live-js-ready', clearScrollTraps);
      reduce.removeEventListener('change', syncLite);
      narrow.removeEventListener('change', syncLite);
      coarse.removeEventListener('change', syncLite);
      document.removeEventListener('pointerdown', onPointerDown, true);
      document.removeEventListener('pointerup', clearPointerPrevent, true);
      document.removeEventListener('pointercancel', clearPointerPrevent, true);
      document.documentElement.classList.remove('has-lenis');
    };
  }, [lenis, pathname]);

  return null;
}

/**
 * Stable Lenis tree (no conditional remounts → no hydration remount storms).
 * Touch / reduced-motion softens via effect after mount.
 */
export default function SmoothScroll({ children }: Props) {
  return (
    <ReactLenis root options={LENIS_OPTS}>
      <LenisGuards />
      <LenisExpose />
      {children}
    </ReactLenis>
  );
}

function LenisExpose() {
  const lenis = useLenis();
  useEffect(() => {
    if (!lenis) return;
    (window as Window & { __lenis?: typeof lenis }).__lenis = lenis;
    return () => {
      delete (window as Window & { __lenis?: typeof lenis }).__lenis;
    };
  }, [lenis]);
  return null;
}
