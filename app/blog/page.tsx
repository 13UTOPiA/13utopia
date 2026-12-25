'use client';

import React, { useEffect } from 'react';
import '@/app/pixel.css';
import { ensurePixelSheets } from '@/lib/ensurePixelSheets';

export default function Page() {

  useEffect(() => {
    const classes = "wp-singular page-template page-template-elementor_header_footer page page-id-19887 wp-theme-arolax wp-child-theme-arolax-child theme-arolax woocommerce-no-js ehf-header ehf-template-arolax ehf-stylesheet-arolax-child joya-gl-blog arolax-base elementor-default elementor-template-full-width elementor-kit-3 elementor-page elementor-page-19887".split(' ').filter(Boolean);
    classes.forEach((c) => document.body.classList.add(c));
    document.documentElement.classList.add('pixel-exact');

    ensurePixelSheets();


    return () => {
      classes.forEach((c) => document.body.classList.remove(c));
      // Keep shared pixel CSS + html.pixel-exact across client navigations (avoids FOUC).
    };
  }, []);

  useEffect(() => {
    const t = window.setTimeout(() => { 
    // Unlock scroll — WP WCF leaves wcf-preloader-active which sets overflow:hidden
    document.body.classList.remove('wcf-preloader-active');
    document.documentElement.classList.remove('wcf-preloader-active');
    document.body.style.overflow = '';
    document.body.style.overflowY = 'auto';
    document.documentElement.style.overflowY = 'auto';

    // Light fallback — pixel-lazy-boot owns full hydration; only fix unmarked airlift paths
    const imgRoot = document.querySelector('.pixel-main') || document;
    imgRoot.querySelectorAll<HTMLImageElement>('img:not([data-pixel-localized="1"])').forEach((img) => {
      const real =
        img.getAttribute('bv-data-large-src') ||
        img.getAttribute('bv-data-src') ||
        img.getAttribute('data-src') ||
        img.getAttribute('data-lazy-src');
      const cur = img.getAttribute('src') || '';
      if (real && !real.startsWith('data:')) {
        let u = real.replace(/^https?:\/\/(www\.)?13utopia\.com/i, '');
        const al = u.match(/\/wp-content\/uploads\/al_opt_content\/IMAGE\/[^/]+\/wp-content\/uploads\/(.+?)(?:\?.*)?$/i);
        if (al) u = '/wp-content/uploads/' + al[1];
        u = u.replace(/\.bv\.webp$/i, '.webp').split('?')[0];
        img.src = u;
        img.removeAttribute('bv-data-src');
        img.removeAttribute('bv-data-large-src');
        img.removeAttribute('data-src');
        img.removeAttribute('data-lazy-src');
        img.dataset.pixelLocalized = '1';
      } else if (cur.startsWith('data:') || !cur) {
        // leave alone
      } else if (cur.includes('al_opt_content')) {
        const al = cur.match(/\/wp-content\/uploads\/al_opt_content\/IMAGE\/[^/]+\/wp-content\/uploads\/(.+?)(?:\?.*)?$/i);
        if (al) {
          img.src = '/wp-content/uploads/' + al[1].split('?')[0];
          img.dataset.pixelLocalized = '1';
        }
      }
    });

    // Force brand slider slides visible if Swiper never inits (don't touch transform — Swiper owns it)
    document.querySelectorAll<HTMLElement>('.wcf--brand-slider-wrapper .swiper-slide').forEach((el) => {
      el.style.opacity = '1';
      el.style.visibility = 'visible';
    });

    // Ensure Who We Are Zeus matches live on desktop (object-fit:fill @ ~505×729)
    if (window.matchMedia('(min-width: 1025px)').matches) {
      document.querySelectorAll<HTMLImageElement>('[data-id="da7f073"] img').forEach((img) => {
        img.removeAttribute('srcset');
        img.removeAttribute('sizes');
        img.loading = 'eager';
        img.src = '/wp-content/uploads/2024/09/zEUS-1-1.webp';
        img.style.objectFit = 'fill';
        img.style.width = '100%';
        img.style.height = '729px';
        img.style.maxWidth = '100%';
      });
    } else {
      document.querySelectorAll<HTMLImageElement>('[data-id="da7f073"] img').forEach((img) => {
        img.style.height = '';
        img.style.objectFit = '';
      });
    }
    // Ensure site logo
    document.querySelectorAll<HTMLImageElement>('img.wp-image-8655').forEach((img) => {
      img.src = '/wp-content/uploads/2024/06/13-utopia-logo-012-768x305.png';
      img.setAttribute('sizes', '(max-width: 768px) 48vw, 220px');
    });

    // Let Elementor animate; late safety only for stuck in-view nodes
    const revealStuck = () => {
      document.querySelectorAll<HTMLElement>('.elementor-invisible').forEach((el) => {
        const r = el.getBoundingClientRect();
        if (r.top >= window.innerHeight || r.bottom <= 0) return;
        el.classList.remove('elementor-invisible');
        el.style.opacity = '1';
        el.style.visibility = 'visible';
      });
    };
    window.setTimeout(revealStuck, 6000);
    window.setTimeout(revealStuck, 12000);

    const serviceLabel = (v: string) => {
      const map: Record<string, string> = {
        '1': 'SEO',
        '2': 'Digital Marketing',
        '3': 'Web Development',
        '4': 'CGI Videos',
        '6': 'Online Reputation Management',
        '7': 'Email Marketing',
      };
      return map[String(v)] || String(v || '');
    };

    // Contact WPForms (id 16813) → secure Next API (capture before any wpforms handlers)
    document.querySelectorAll<HTMLFormElement>('form#wpforms-form-16813, form[data-formid="16813"]').forEach((form) => {
      form.addEventListener('submit', async (e) => {
        e.preventDefault();
        e.stopPropagation();
        const val = (id: string) => {
          const el = form.querySelector<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>('#' + id);
          return el && 'value' in el ? String(el.value).trim() : '';
        };
        const name = val('wpforms-16813-field_1');
        const email = val('wpforms-16813-field_2');
        const phone = val('wpforms-16813-field_5');
        const honeypot = val('wpforms-16813-field_8');
        const company = val('wpforms-16813-field_4');
        const websiteUrl = val('wpforms-16813-field_6');
        const serviceRaw = val('wpforms-16813-field_7');
        const message = val('wpforms-16813-field_3');
        const btn = form.querySelector<HTMLElement>('[type="submit"]');
        const prev = btn ? btn.textContent : '';
        if (btn) btn.textContent = 'Sending…';
        try {
          const res = await fetch('/api/contact', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              name,
              email,
              phone,
              company,
              websiteUrl,
              service: serviceLabel(serviceRaw),
              message: message || 'Contact form submission',
              website: honeypot,
            }),
          });
          if (btn) btn.textContent = res.ok ? 'Sent' : 'Try again';
          if (res.ok) form.reset();
          setTimeout(() => { if (btn) btn.textContent = prev || 'Submit'; }, 2500);
        } catch (_) {
          if (btn) btn.textContent = 'Try again';
        }
      }, true);
    });

    // Newsletter WPForms (non-contact) → /api/newsletter
    document.querySelectorAll<HTMLFormElement>('form.wpforms-form, form[id^="wpforms-form"]').forEach((form) => {
      const fid = form.getAttribute('data-formid') || '';
      const id = form.id || '';
      if (fid === '16813' || id.includes('16813')) return;
      form.addEventListener('submit', async (e) => {
        e.preventDefault();
        e.stopPropagation();
        const emailInput = form.querySelector<HTMLInputElement>('input[type="email"], input.wpforms-field-required');
        const email = emailInput && emailInput.value ? emailInput.value.trim() : '';
        const honey = form.querySelector<HTMLInputElement>('input[name="wpforms[fields][1]"]');
        if (!email) return;
        try {
          const res = await fetch('/api/newsletter', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              email,
              website: honey && honey.value ? honey.value : '',
            }),
          });
          const btn = form.querySelector<HTMLElement>('[type="submit"]');
          if (btn) btn.textContent = res.ok ? 'Subscribed' : 'Try again';
        } catch (_) {}
      }, true);
    });

    // Fallback nav until / if WCF nav JS does not attach
    const syncWcfNav = () => {
      const desktop = window.matchMedia('(min-width: 768px)').matches;
      document.querySelectorAll<HTMLElement>('.wcf__nav-menu').forEach((nav) => {
        if (desktop) {
          nav.classList.add('desktop-menu-active');
          nav.classList.remove('mobile-menu-active', 'wcf-nav-is-toggled');
        } else {
          nav.classList.add('mobile-menu-active');
          nav.classList.remove('desktop-menu-active');
        }
      });
    };
    syncWcfNav();
    window.addEventListener('resize', syncWcfNav);
    document.querySelectorAll<HTMLElement>('.wcf__nav-menu').forEach((nav) => {
      if (nav.dataset.pixelNavBound === '1') return;
      nav.dataset.pixelNavBound = '1';
      const burger = nav.querySelector('.wcf-menu-hamburger');
      const closeBtn = nav.querySelector('.wcf-menu-close');
      if (burger) {
        burger.addEventListener('click', (e) => {
          e.preventDefault();
          nav.classList.toggle('wcf-nav-is-toggled');
        });
      }
      if (closeBtn) {
        closeBtn.addEventListener('click', (e) => {
          e.preventDefault();
          nav.classList.remove('wcf-nav-is-toggled');
        });
      }
      const overlay = nav.querySelector('.wcf-menu-overlay');
      if (overlay) overlay.addEventListener('click', () => nav.classList.remove('wcf-nav-is-toggled'));
    });

    // Boots are owned by SiteShell. Fallback only if shell missed them.
    const ensureBoot = (src: string, dataAttr: string) => {
      const file = src.split('?')[0];
      if (document.querySelector(`script[${dataAttr}]`) || document.querySelector(`script[src*="${file}"]`)) return;
      const s = document.createElement('script');
      s.src = src;
      s.async = true;
      s.setAttribute(dataAttr, '1');
      document.head.appendChild(s);
    };
    const loadLiveJs = () => {
      ensureBoot('/js/live-js-loader.js?v=live-js-11', 'data-pixel-live-loader');
    };
    if (typeof requestIdleCallback === 'function') {
      requestIdleCallback(loadLiveJs, { timeout: 2500 });
    } else {
      window.setTimeout(loadLiveJs, 1600);
    }
    ensureBoot('/js/pixel-swiper-boot.js?v=swiper-7', 'data-pixel-swiper-boot');

// After live JS: disable CSS marquee if Swiper initialized; keep brand logos visible
    const afterLive = () => {
      document.querySelectorAll<HTMLElement>('.wcf--brand-slider-wrapper .swiper-initialized .swiper-wrapper, .swiper.swiper-initialized .swiper-wrapper').forEach((el) => {
        // Keep CSS marquee on brand logos (pixel-brand-css); only clear leftover Swiper wrappers
        if (el.closest('.pixel-brand-css') || el.classList.contains('pixel-brand-css')) return;
        el.style.animation = 'none';
      });
      document.querySelectorAll<HTMLElement>('.wcf--brand-slider-wrapper .swiper-slide').forEach((el) => {
        // Brand logos only — never force cube/cards/poster slides (breaks Swiper visibility).
        el.style.opacity = '1';
        el.style.visibility = 'visible';
      });
      syncWcfNav();
    };
    window.addEventListener('pixel-live-js-ready', afterLive);
    window.setTimeout(afterLive, 2500);
 }, 0);
    return () => window.clearTimeout(t);
  }, []);

  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: `
img:is([sizes=auto i],[sizes^="auto," i]){contain-intrinsic-size:3000px 1500px}
/*# sourceURL=wp-img-auto-sizes-contain-inline-css */




	img.wp-smiley, img.emoji {
		display: inline !important;
		border: none !important;
		box-shadow: none !important;
		height: 1em !important;
		width: 1em !important;
		margin: 0 0.07em !important;
		vertical-align: -0.1em !important;
		background: none !important;
		padding: 0 !important;
	}
/*# sourceURL=wp-emoji-styles-inline-css */



:root{--wp--preset--aspect-ratio--square: 1;--wp--preset--aspect-ratio--4-3: 4/3;--wp--preset--aspect-ratio--3-4: 3/4;--wp--preset--aspect-ratio--3-2: 3/2;--wp--preset--aspect-ratio--2-3: 2/3;--wp--preset--aspect-ratio--16-9: 16/9;--wp--preset--aspect-ratio--9-16: 9/16;--wp--preset--color--black: #000000;--wp--preset--color--cyan-bluish-gray: #abb8c3;--wp--preset--color--white: #ffffff;--wp--preset--color--pale-pink: #f78da7;--wp--preset--color--vivid-red: #cf2e2e;--wp--preset--color--luminous-vivid-orange: #ff6900;--wp--preset--color--luminous-vivid-amber: #fcb900;--wp--preset--color--light-green-cyan: #7bdcb5;--wp--preset--color--vivid-green-cyan: #00d084;--wp--preset--color--pale-cyan-blue: #8ed1fc;--wp--preset--color--vivid-cyan-blue: #0693e3;--wp--preset--color--vivid-purple: #9b51e0;--wp--preset--gradient--vivid-cyan-blue-to-vivid-purple: linear-gradient(135deg,rgb(6,147,227) 0%,rgb(155,81,224) 100%);--wp--preset--gradient--light-green-cyan-to-vivid-green-cyan: linear-gradient(135deg,rgb(122,220,180) 0%,rgb(0,208,130) 100%);--wp--preset--gradient--luminous-vivid-amber-to-luminous-vivid-orange: linear-gradient(135deg,rgb(252,185,0) 0%,rgb(255,105,0) 100%);--wp--preset--gradient--luminous-vivid-orange-to-vivid-red: linear-gradient(135deg,rgb(255,105,0) 0%,rgb(207,46,46) 100%);--wp--preset--gradient--very-light-gray-to-cyan-bluish-gray: linear-gradient(135deg,rgb(238,238,238) 0%,rgb(169,184,195) 100%);--wp--preset--gradient--cool-to-warm-spectrum: linear-gradient(135deg,rgb(74,234,220) 0%,rgb(151,120,209) 20%,rgb(207,42,186) 40%,rgb(238,44,130) 60%,rgb(251,105,98) 80%,rgb(254,248,76) 100%);--wp--preset--gradient--blush-light-purple: linear-gradient(135deg,rgb(255,206,236) 0%,rgb(152,150,240) 100%);--wp--preset--gradient--blush-bordeaux: linear-gradient(135deg,rgb(254,205,165) 0%,rgb(254,45,45) 50%,rgb(107,0,62) 100%);--wp--preset--gradient--luminous-dusk: linear-gradient(135deg,rgb(255,203,112) 0%,rgb(199,81,192) 50%,rgb(65,88,208) 100%);--wp--preset--gradient--pale-ocean: linear-gradient(135deg,rgb(255,245,203) 0%,rgb(182,227,212) 50%,rgb(51,167,181) 100%);--wp--preset--gradient--electric-grass: linear-gradient(135deg,rgb(202,248,128) 0%,rgb(113,206,126) 100%);--wp--preset--gradient--midnight: linear-gradient(135deg,rgb(2,3,129) 0%,rgb(40,116,252) 100%);--wp--preset--font-size--small: 13px;--wp--preset--font-size--medium: 20px;--wp--preset--font-size--large: 36px;--wp--preset--font-size--x-large: 42px;--wp--preset--font-family--teko: Teko;--wp--preset--font-family--titan: titan;--wp--preset--spacing--20: 0.44rem;--wp--preset--spacing--30: 0.67rem;--wp--preset--spacing--40: 1rem;--wp--preset--spacing--50: 1.5rem;--wp--preset--spacing--60: 2.25rem;--wp--preset--spacing--70: 3.38rem;--wp--preset--spacing--80: 5.06rem;--wp--preset--shadow--natural: 6px 6px 9px rgba(0, 0, 0, 0.2);--wp--preset--shadow--deep: 12px 12px 50px rgba(0, 0, 0, 0.4);--wp--preset--shadow--sharp: 6px 6px 0px rgba(0, 0, 0, 0.2);--wp--preset--shadow--outlined: 6px 6px 0px -3px rgb(255, 255, 255), 6px 6px rgb(0, 0, 0);--wp--preset--shadow--crisp: 6px 6px 0px rgb(0, 0, 0);}.wp-block-button{--wp--preset--dimension--25: 25%;--wp--preset--dimension--50: 50%;--wp--preset--dimension--75: 75%;--wp--preset--dimension--100: 100%;}:where(body) { margin: 0; }.wp-site-blocks > .alignleft { float: left; margin-right: 2em; }.wp-site-blocks > .alignright { float: right; margin-left: 2em; }.wp-site-blocks > .aligncenter { justify-content: center; margin-left: auto; margin-right: auto; }:where(.is-layout-flex){gap: 0.5em;}:where(.is-layout-grid){gap: 0.5em;}.is-layout-flow > .alignleft{float: left;margin-inline-start: 0;margin-inline-end: 2em;}.is-layout-flow > .alignright{float: right;margin-inline-start: 2em;margin-inline-end: 0;}.is-layout-flow > .aligncenter{margin-left: auto !important;margin-right: auto !important;}.is-layout-constrained > .alignleft{float: left;margin-inline-start: 0;margin-inline-end: 2em;}.is-layout-constrained > .alignright{float: right;margin-inline-start: 2em;margin-inline-end: 0;}.is-layout-constrained > .aligncenter{margin-left: auto !important;margin-right: auto !important;}.is-layout-constrained > :where(:not(.alignleft):not(.alignright):not(.alignfull)){margin-left: auto !important;margin-right: auto !important;}body .is-layout-flex{display: flex;}.is-layout-flex{flex-wrap: wrap;align-items: center;}.is-layout-flex > :is(*, div){margin: 0;}body .is-layout-grid{display: grid;}.is-layout-grid > :is(*, div){margin: 0;}body{padding-top: 0px;padding-right: 0px;padding-bottom: 0px;padding-left: 0px;}:root :where(.wp-element-button, .wp-block-button__link){background-color: #32373c;border-width: 0;color: #fff;font-family: inherit;font-size: inherit;font-style: inherit;font-weight: inherit;letter-spacing: inherit;line-height: inherit;padding-top: calc(0.667em + 2px);padding-right: calc(1.333em + 2px);padding-bottom: calc(0.667em + 2px);padding-left: calc(1.333em + 2px);text-decoration: none;text-transform: inherit;}.has-black-color{color: var(--wp--preset--color--black) !important;}.has-cyan-bluish-gray-color{color: var(--wp--preset--color--cyan-bluish-gray) !important;}.has-white-color{color: var(--wp--preset--color--white) !important;}.has-pale-pink-color{color: var(--wp--preset--color--pale-pink) !important;}.has-vivid-red-color{color: var(--wp--preset--color--vivid-red) !important;}.has-luminous-vivid-orange-color{color: var(--wp--preset--color--luminous-vivid-orange) !important;}.has-luminous-vivid-amber-color{color: var(--wp--preset--color--luminous-vivid-amber) !important;}.has-light-green-cyan-color{color: var(--wp--preset--color--light-green-cyan) !important;}.has-vivid-green-cyan-color{color: var(--wp--preset--color--vivid-green-cyan) !important;}.has-pale-cyan-blue-color{color: var(--wp--preset--color--pale-cyan-blue) !important;}.has-vivid-cyan-blue-color{color: var(--wp--preset--color--vivid-cyan-blue) !important;}.has-vivid-purple-color{color: var(--wp--preset--color--vivid-purple) !important;}.has-black-background-color{background-color: var(--wp--preset--color--black) !important;}.has-cyan-bluish-gray-background-color{background-color: var(--wp--preset--color--cyan-bluish-gray) !important;}.has-white-background-color{background-color: var(--wp--preset--color--white) !important;}.has-pale-pink-background-color{background-color: var(--wp--preset--color--pale-pink) !important;}.has-vivid-red-background-color{background-color: var(--wp--preset--color--vivid-red) !important;}.has-luminous-vivid-orange-background-color{background-color: var(--wp--preset--color--luminous-vivid-orange) !important;}.has-luminous-vivid-amber-background-color{background-color: var(--wp--preset--color--luminous-vivid-amber) !important;}.has-light-green-cyan-background-color{background-color: var(--wp--preset--color--light-green-cyan) !important;}.has-vivid-green-cyan-background-color{background-color: var(--wp--preset--color--vivid-green-cyan) !important;}.has-pale-cyan-blue-background-color{background-color: var(--wp--preset--color--pale-cyan-blue) !important;}.has-vivid-cyan-blue-background-color{background-color: var(--wp--preset--color--vivid-cyan-blue) !important;}.has-vivid-purple-background-color{background-color: var(--wp--preset--color--vivid-purple) !important;}.has-black-border-color{border-color: var(--wp--preset--color--black) !important;}.has-cyan-bluish-gray-border-color{border-color: var(--wp--preset--color--cyan-bluish-gray) !important;}.has-white-border-color{border-color: var(--wp--preset--color--white) !important;}.has-pale-pink-border-color{border-color: var(--wp--preset--color--pale-pink) !important;}.has-vivid-red-border-color{border-color: var(--wp--preset--color--vivid-red) !important;}.has-luminous-vivid-orange-border-color{border-color: var(--wp--preset--color--luminous-vivid-orange) !important;}.has-luminous-vivid-amber-border-color{border-color: var(--wp--preset--color--luminous-vivid-amber) !important;}.has-light-green-cyan-border-color{border-color: var(--wp--preset--color--light-green-cyan) !important;}.has-vivid-green-cyan-border-color{border-color: var(--wp--preset--color--vivid-green-cyan) !important;}.has-pale-cyan-blue-border-color{border-color: var(--wp--preset--color--pale-cyan-blue) !important;}.has-vivid-cyan-blue-border-color{border-color: var(--wp--preset--color--vivid-cyan-blue) !important;}.has-vivid-purple-border-color{border-color: var(--wp--preset--color--vivid-purple) !important;}.has-vivid-cyan-blue-to-vivid-purple-gradient-background{background: var(--wp--preset--gradient--vivid-cyan-blue-to-vivid-purple) !important;}.has-light-green-cyan-to-vivid-green-cyan-gradient-background{background: var(--wp--preset--gradient--light-green-cyan-to-vivid-green-cyan) !important;}.has-luminous-vivid-amber-to-luminous-vivid-orange-gradient-background{background: var(--wp--preset--gradient--luminous-vivid-amber-to-luminous-vivid-orange) !important;}.has-luminous-vivid-orange-to-vivid-red-gradient-background{background: var(--wp--preset--gradient--luminous-vivid-orange-to-vivid-red) !important;}.has-very-light-gray-to-cyan-bluish-gray-gradient-background{background: var(--wp--preset--gradient--very-light-gray-to-cyan-bluish-gray) !important;}.has-cool-to-warm-spectrum-gradient-background{background: var(--wp--preset--gradient--cool-to-warm-spectrum) !important;}.has-blush-light-purple-gradient-background{background: var(--wp--preset--gradient--blush-light-purple) !important;}.has-blush-bordeaux-gradient-background{background: var(--wp--preset--gradient--blush-bordeaux) !important;}.has-luminous-dusk-gradient-background{background: var(--wp--preset--gradient--luminous-dusk) !important;}.has-pale-ocean-gradient-background{background: var(--wp--preset--gradient--pale-ocean) !important;}.has-electric-grass-gradient-background{background: var(--wp--preset--gradient--electric-grass) !important;}.has-midnight-gradient-background{background: var(--wp--preset--gradient--midnight) !important;}.has-small-font-size{font-size: var(--wp--preset--font-size--small) !important;}.has-medium-font-size{font-size: var(--wp--preset--font-size--medium) !important;}.has-large-font-size{font-size: var(--wp--preset--font-size--large) !important;}.has-x-large-font-size{font-size: var(--wp--preset--font-size--x-large) !important;}.has-teko-font-family{font-family: var(--wp--preset--font-family--teko) !important;}.has-titan-font-family{font-family: var(--wp--preset--font-family--titan) !important;}
:root :where(.wp-block-icon svg){width: 24px;}
:where(.wp-block-gallery.is-layout-flex){gap: var( --wp--style--gallery-gap-default, var( --gallery-block--gutter-size, var( --wp--style--block-gap, 0.5em ) ) );}:where(.wp-block-gallery.is-layout-grid){gap: var( --wp--style--gallery-gap-default, var( --gallery-block--gutter-size, var( --wp--style--block-gap, 0.5em ) ) );}
:where(.wp-block-latest-posts.is-layout-flex){gap: 1.25em;}:where(.wp-block-latest-posts.is-layout-grid){gap: 1.25em;}
:where(.wp-block-post-template.is-layout-flex){gap: 1.25em;}:where(.wp-block-post-template.is-layout-grid){gap: 1.25em;}
:where(.wp-block-term-template.is-layout-flex){gap: 1.25em;}:where(.wp-block-term-template.is-layout-grid){gap: 1.25em;}
:where(.wp-block-columns.is-layout-flex){gap: 2em;}:where(.wp-block-columns.is-layout-grid){gap: 2em;}
:root :where(.wp-block-pullquote){font-size: 1.5em;line-height: 1.6;}
/*# sourceURL=global-styles-inline-css */




	.infinite-scroll .woocommerce-pagination {
		display: none;
	}
/*# sourceURL=woocommerce-layout-inline-css */



.woocommerce form .form-row .required { visibility: visible; }
/*# sourceURL=woocommerce-inline-inline-css */



.elementor-kit-3{--e-global-color-primary:#000000;--e-global-color-secondary:#54595F;--e-global-color-text:#7A7A7A;--e-global-color-accent:#000000;--e-global-color-c48dc4f:#A09F9F;--e-global-typography-primary-font-family:"Roboto";--e-global-typography-primary-font-weight:600;--e-global-typography-secondary-font-family:"Roboto Slab";--e-global-typography-secondary-font-weight:400;--e-global-typography-text-font-family:"Roboto";--e-global-typography-text-font-weight:400;--e-global-typography-accent-font-family:"Roboto";--e-global-typography-accent-font-weight:500;}.elementor-kit-3 e-page-transition{background-color:#000000;}.elementor-section.elementor-section-boxed > .elementor-container{max-width:1140px;}.e-con{--container-max-width:1140px;}.elementor-widget:not(:last-child){margin-block-end:20px;}.elementor-element{--widgets-spacing:20px 20px;--widgets-spacing-row:20px;--widgets-spacing-column:20px;}{}h1.entry-title{display:var(--page-title-display);}.wcf-scroll-to-top{font-size:18px;width:46px;bottom:30px;right:15px;z-index:9999;color:#FFFFFF;fill:#FFFFFF;background-color:#121212;mix-blend-mode:normal;}.wcf-scroll-to-top.scroll-to-circle{width:46px;height:46px;}.wcf-scroll-to-top.scroll-to-circle svg.progress-circle path{stroke:#C8F31D;}@media(max-width:1024px){.elementor-section.elementor-section-boxed > .elementor-container{max-width:1024px;}.e-con{--container-max-width:1024px;}}@media(max-width:767px){.elementor-section.elementor-section-boxed > .elementor-container{max-width:767px;}.e-con{--container-max-width:767px;}}
.elementor-19887 .elementor-element.elementor-element-ab1941a{--display:flex;--flex-direction:column;--container-widget-width:calc( ( 1 - var( --container-widget-flex-grow ) ) * 100% );--container-widget-height:initial;--container-widget-flex-grow:0;--container-widget-align-self:initial;--flex-wrap-mobile:wrap;--justify-content:center;--align-items:center;--margin-top:0px;--margin-bottom:0px;--margin-left:0px;--margin-right:0px;--padding-top:4%;--padding-bottom:3%;--padding-left:0%;--padding-right:0%;}.elementor-19887 .elementor-element.elementor-element-ab1941a .wcf-image-hover{background-image:none;}.elementor-19887 .elementor-element.elementor-element-5830986{--display:flex;--margin-top:0px;--margin-bottom:0px;--margin-left:0px;--margin-right:0px;--padding-top:0px;--padding-bottom:0px;--padding-left:0px;--padding-right:0px;}.elementor-19887 .elementor-element.elementor-element-5830986 .wcf-image-hover{background-image:none;}.elementor-widget-heading .elementor-heading-title{font-family:var( --e-global-typography-primary-font-family ), Sans-serif;font-weight:var( --e-global-typography-primary-font-weight );color:var( --e-global-color-primary );}.elementor-19887 .elementor-element.elementor-element-275bba3{--wcf-duration:1000ms;--wcf-delay:0ms;--wcf-ease:ease;}.elementor-19887 .elementor-element.elementor-element-275bba3 .elementor-heading-title{font-family:"Teko", Sans-serif;font-size:5.5vw;font-weight:600;color:#FFFFFF;}.elementor-19887 .elementor-element.elementor-element-250cf32{--display:flex;--flex-direction:column;--container-widget-width:calc( ( 1 - var( --container-widget-flex-grow ) ) * 100% );--container-widget-height:initial;--container-widget-flex-grow:0;--container-widget-align-self:initial;--flex-wrap-mobile:wrap;--justify-content:center;--align-items:center;--gap:0px 0px;--row-gap:0px;--column-gap:0px;--margin-top:2%;--margin-bottom:6%;--margin-left:0%;--margin-right:0%;--padding-top:0px;--padding-bottom:0px;--padding-left:0px;--padding-right:0px;}.elementor-19887 .elementor-element.elementor-element-250cf32 .wcf-image-hover{background-image:none;}.elementor-19887 .elementor-element.elementor-element-b169145{--display:flex;--margin-top:0px;--margin-bottom:0px;--margin-left:0px;--margin-right:0px;--padding-top:0px;--padding-bottom:0px;--padding-left:0px;--padding-right:0px;}.elementor-19887 .elementor-element.elementor-element-b169145 .wcf-image-hover{background-image:none;}.elementor-widget-posts .elementor-button{background-color:var( --e-global-color-accent );font-family:var( --e-global-typography-accent-font-family ), Sans-serif;font-weight:var( --e-global-typography-accent-font-weight );}.elementor-widget-posts .elementor-post__title, .elementor-widget-posts .elementor-post__title a{color:var( --e-global-color-secondary );font-family:var( --e-global-typography-primary-font-family ), Sans-serif;font-weight:var( --e-global-typography-primary-font-weight );}.elementor-widget-posts .elementor-post__meta-data{font-family:var( --e-global-typography-secondary-font-family ), Sans-serif;font-weight:var( --e-global-typography-secondary-font-weight );}.elementor-widget-posts .elementor-post__excerpt p{font-family:var( --e-global-typography-text-font-family ), Sans-serif;font-weight:var( --e-global-typography-text-font-weight );}.elementor-widget-posts .elementor-post__read-more{color:var( --e-global-color-accent );}.elementor-widget-posts a.elementor-post__read-more{font-family:var( --e-global-typography-accent-font-family ), Sans-serif;font-weight:var( --e-global-typography-accent-font-weight );}.elementor-widget-posts .elementor-post__card .elementor-post__badge{background-color:var( --e-global-color-accent );font-family:var( --e-global-typography-accent-font-family ), Sans-serif;font-weight:var( --e-global-typography-accent-font-weight );}.elementor-widget-posts .elementor-pagination{font-family:var( --e-global-typography-secondary-font-family ), Sans-serif;font-weight:var( --e-global-typography-secondary-font-weight );}.elementor-widget-posts .e-load-more-message{font-family:var( --e-global-typography-secondary-font-family ), Sans-serif;font-weight:var( --e-global-typography-secondary-font-weight );}.elementor-19887 .elementor-element.elementor-element-ec49215{--grid-row-gap:7.7em;--grid-column-gap:4.7em;}.elementor-19887 .elementor-element.elementor-element-ec49215 .elementor-posts-container .elementor-post__thumbnail{padding-bottom:calc( 0.66 * 100% );}.elementor-19887 .elementor-element.elementor-element-ec49215:after{content:"0.66";}.elementor-19887 .elementor-element.elementor-element-ec49215 .elementor-post__thumbnail__link{width:84%;}.elementor-19887 .elementor-element.elementor-element-ec49215 .elementor-post{border-radius:0px;}.elementor-19887 .elementor-element.elementor-element-ec49215 .elementor-post__thumbnail{border-radius:24px 24px 24px 24px;}.elementor-19887 .elementor-element.elementor-element-ec49215.elementor-posts--thumbnail-left .elementor-post__thumbnail__link{margin-right:1.5em;}.elementor-19887 .elementor-element.elementor-element-ec49215.elementor-posts--thumbnail-right .elementor-post__thumbnail__link{margin-left:1.5em;}.elementor-19887 .elementor-element.elementor-element-ec49215.elementor-posts--thumbnail-top .elementor-post__thumbnail__link{margin-bottom:1.5em;}.elementor-19887 .elementor-element.elementor-element-ec49215 .elementor-post__title, .elementor-19887 .elementor-element.elementor-element-ec49215 .elementor-post__title a{color:#FFFFFF;font-family:"Teko", Sans-serif;font-size:2.6vw;font-weight:500;line-height:1.3em;letter-spacing:0.3px;}.elementor-19887 .elementor-element.elementor-element-ec49215 .elementor-post__title{margin-bottom:0.4em;}.elementor-19887 .elementor-element.elementor-element-ec49215 .elementor-post__meta-data{color:#CFCFCF;font-family:"Roboto", Sans-serif;font-size:1.1vw;font-weight:400;margin-bottom:12px;}.elementor-19887 .elementor-element.elementor-element-ec49215 .elementor-post__excerpt p{font-family:"Roboto", Sans-serif;font-size:0.9vw;font-weight:400;}.elementor-19887 .elementor-element.elementor-element-ec49215 .elementor-post__excerpt{margin-bottom:0px;}.elementor-19887 .elementor-element.elementor-element-ec49215 a.elementor-post__read-more{font-family:"Roboto", Sans-serif;font-size:1.5vw;font-weight:500;}.elementor-19887 .elementor-element.elementor-element-2d123fa{--display:flex;--flex-direction:column;--container-widget-width:100%;--container-widget-height:initial;--container-widget-flex-grow:0;--container-widget-align-self:initial;--flex-wrap-mobile:wrap;}.elementor-19887 .elementor-element.elementor-element-2d123fa .wcf-image-hover{background-image:none;}.elementor-19887 .elementor-element.elementor-element-04bd2a1{--display:flex;}.elementor-19887 .elementor-element.elementor-element-04bd2a1 .wcf-image-hover{background-image:none;}.elementor-19887 .elementor-element.elementor-element-89fa042{--grid-row-gap:35px;--grid-column-gap:30px;}.elementor-19887 .elementor-element.elementor-element-89fa042 .elementor-posts-container .elementor-post__thumbnail{padding-bottom:calc( 0.66 * 100% );}.elementor-19887 .elementor-element.elementor-element-89fa042:after{content:"0.66";}.elementor-19887 .elementor-element.elementor-element-89fa042 .elementor-post__thumbnail__link{width:100%;}.elementor-19887 .elementor-element.elementor-element-89fa042.elementor-posts--thumbnail-left .elementor-post__thumbnail__link{margin-right:20px;}.elementor-19887 .elementor-element.elementor-element-89fa042.elementor-posts--thumbnail-right .elementor-post__thumbnail__link{margin-left:20px;}.elementor-19887 .elementor-element.elementor-element-89fa042.elementor-posts--thumbnail-top .elementor-post__thumbnail__link{margin-bottom:20px;}.elementor-19887 .elementor-element.elementor-element-89fa042 .elementor-post__title, .elementor-19887 .elementor-element.elementor-element-89fa042 .elementor-post__title a{color:#FFFFFF;font-family:"Teko", Sans-serif;font-weight:600;}.elementor-19887 .elementor-element.elementor-element-89fa042 .elementor-post__meta-data{font-family:"Roboto Slab", Sans-serif;font-size:0.8vw;font-weight:400;margin-bottom:0px;}.elementor-19887 .elementor-element.elementor-element-89fa042 .elementor-post__read-more{color:#FFFFFF;}body.elementor-page-19887:not(.elementor-motion-effects-element-type-background), body.elementor-page-19887 > .elementor-motion-effects-container > .elementor-motion-effects-layer{background-color:#121212;}body.elementor-page-19887{margin:0px 0px 0px 0px;padding:0px 0px 0px 0px;}@media(min-width:768px){.elementor-19887 .elementor-element.elementor-element-5830986{--width:85%;}.elementor-19887 .elementor-element.elementor-element-b169145{--width:85%;}}@media(max-width:767px){.elementor-19887 .elementor-element.elementor-element-ab1941a{--margin-top:0px;--margin-bottom:0px;--margin-left:0px;--margin-right:0px;--padding-top:9%;--padding-bottom:4%;--padding-left:0%;--padding-right:0%;}.elementor-19887 .elementor-element.elementor-element-5830986{--width:94%;--margin-top:0px;--margin-bottom:0px;--margin-left:0px;--margin-right:0px;--padding-top:0px;--padding-bottom:0px;--padding-left:0px;--padding-right:0px;}.elementor-19887 .elementor-element.elementor-element-275bba3 .elementor-heading-title{font-size:9.7vw;}.elementor-19887 .elementor-element.elementor-element-ec49215 .elementor-posts-container .elementor-post__thumbnail{padding-bottom:calc( 0.5 * 100% );}.elementor-19887 .elementor-element.elementor-element-ec49215:after{content:"0.5";}.elementor-19887 .elementor-element.elementor-element-ec49215 .elementor-post__thumbnail__link{width:100%;}.elementor-19887 .elementor-element.elementor-element-2d123fa{--justify-content:center;--align-items:center;--container-widget-width:calc( ( 1 - var( --container-widget-flex-grow ) ) * 100% );--margin-top:8%;--margin-bottom:8%;--margin-left:0%;--margin-right:0%;--padding-top:0%;--padding-bottom:0%;--padding-left:0%;--padding-right:0%;}.elementor-19887 .elementor-element.elementor-element-04bd2a1{--width:94%;--justify-content:center;--align-items:center;--container-widget-width:calc( ( 1 - var( --container-widget-flex-grow ) ) * 100% );--margin-top:0px;--margin-bottom:0px;--margin-left:0px;--margin-right:0px;--padding-top:0px;--padding-bottom:0px;--padding-left:0px;--padding-right:0px;}.elementor-19887 .elementor-element.elementor-element-89fa042{--grid-row-gap:4em;width:var( --container-widget-width, 95% );max-width:95%;--container-widget-width:95%;--container-widget-flex-grow:0;--grid-column-gap:2.4em;}.elementor-19887 .elementor-element.elementor-element-89fa042 > .elementor-widget-container{margin:0px 0px 0px 0px;padding:0px 0px 0px 0px;}.elementor-19887 .elementor-element.elementor-element-89fa042 .elementor-posts-container .elementor-post__thumbnail{padding-bottom:calc( 0.65 * 100% );}.elementor-19887 .elementor-element.elementor-element-89fa042:after{content:"0.65";}.elementor-19887 .elementor-element.elementor-element-89fa042 .elementor-post__thumbnail__link{width:100%;}.elementor-19887 .elementor-element.elementor-element-89fa042 .elementor-post__thumbnail{border-radius:25px 25px 25px 25px;}.elementor-19887 .elementor-element.elementor-element-89fa042.elementor-posts--thumbnail-left .elementor-post__thumbnail__link{margin-right:18px;}.elementor-19887 .elementor-element.elementor-element-89fa042.elementor-posts--thumbnail-right .elementor-post__thumbnail__link{margin-left:18px;}.elementor-19887 .elementor-element.elementor-element-89fa042.elementor-posts--thumbnail-top .elementor-post__thumbnail__link{margin-bottom:18px;}.elementor-19887 .elementor-element.elementor-element-89fa042 .elementor-post__title, .elementor-19887 .elementor-element.elementor-element-89fa042 .elementor-post__title a{font-size:6.1vw;line-height:1.2em;}.elementor-19887 .elementor-element.elementor-element-89fa042 .elementor-post__title{margin-bottom:10px;}.elementor-19887 .elementor-element.elementor-element-89fa042 .elementor-post__meta-data{margin-bottom:13px;}.elementor-19887 .elementor-element.elementor-element-89fa042 .elementor-post__excerpt{margin-bottom:2.2em;}.elementor-19887 .elementor-element.elementor-element-89fa042 .elementor-post__text{margin-bottom:0.1em;}}
.elementor-17959 .elementor-element.elementor-element-01ec82b{--display:flex;--flex-direction:row;--container-widget-width:initial;--container-widget-height:100%;--container-widget-flex-grow:1;--container-widget-align-self:stretch;--flex-wrap-mobile:wrap;--gap:0px 0px;--row-gap:0px;--column-gap:0px;--margin-top:0px;--margin-bottom:0px;--margin-left:0px;--margin-right:0px;--padding-top:1.5vw;--padding-bottom:1.5vw;--padding-left:0vw;--padding-right:0vw;--z-index:10000;}.elementor-17959 .elementor-element.elementor-element-01ec82b:not(.elementor-motion-effects-element-type-background), .elementor-17959 .elementor-element.elementor-element-01ec82b > .elementor-motion-effects-container > .elementor-motion-effects-layer{background-color:transparent;background-image:linear-gradient(180deg, #00000099 48%, #00000000 100%);}.elementor-17959 .elementor-element.elementor-element-01ec82b .wcf-image-hover{background-image:none;}.elementor-17959 .elementor-element.elementor-element-11563fa{--display:flex;--flex-direction:column;--container-widget-width:calc( ( 1 - var( --container-widget-flex-grow ) ) * 100% );--container-widget-height:initial;--container-widget-flex-grow:0;--container-widget-align-self:initial;--flex-wrap-mobile:wrap;--justify-content:center;--align-items:flex-end;--margin-top:0px;--margin-bottom:0px;--margin-left:0px;--margin-right:0px;--padding-top:0px;--padding-bottom:0px;--padding-left:0px;--padding-right:0px;}.elementor-17959 .elementor-element.elementor-element-11563fa .wcf-image-hover{background-image:none;}.elementor-widget-wcf--site-logo .widget-image-caption{color:var( --e-global-color-text );font-family:var( --e-global-typography-text-font-family ), Sans-serif;font-weight:var( --e-global-typography-text-font-weight );}.elementor-17959 .elementor-element.elementor-element-6b5a46f > .elementor-widget-container{margin:0vw -3vw 0vw 4vw;padding:0vw 0vw 0vw 0vw;}.elementor-17959 .elementor-element.elementor-element-6b5a46f{text-align:right;}.elementor-17959 .elementor-element.elementor-element-6b5a46f img{width:73%;}.elementor-17959 .elementor-element.elementor-element-143806d{--display:flex;--flex-direction:column;--container-widget-width:calc( ( 1 - var( --container-widget-flex-grow ) ) * 100% );--container-widget-height:initial;--container-widget-flex-grow:0;--container-widget-align-self:initial;--flex-wrap-mobile:wrap;--justify-content:center;--align-items:center;}.elementor-17959 .elementor-element.elementor-element-143806d.e-con{--flex-grow:0;--flex-shrink:0;}.elementor-17959 .elementor-element.elementor-element-143806d .wcf-image-hover{background-image:none;}.elementor-17959 .elementor-element.elementor-element-df73bd8 .desktop-menu-active .sub-menu{background-color:#000000;padding:10px 0px 10px 0px;}.elementor-17959 .elementor-element.elementor-element-df73bd8 .desktop-menu-active .sub-menu .menu-item a{background-color:#000000;font-size:1.1vw;border-style:none;padding:10px 10px 10px 15px;fill:#FFFFFF;color:#FFFFFF;}.elementor-17959 .elementor-element.elementor-element-df73bd8 .desktop-menu-active .sub-menu .menu-item a:hover, .elementor-17959 .elementor-element.elementor-element-df73bd8 .desktop-menu-active .sub-menu .menu-item a:focus{background-color:#FFFFFF;color:#000000;fill:#000000;}.elementor-17959 .elementor-element.elementor-element-df73bd8 .desktop-menu-active .menu-item a{font-family:"Roboto", Sans-serif;font-size:1.1vw;font-weight:600;text-transform:uppercase;fill:#FFFFFF;color:#FFFFFF;}.elementor-17959 .elementor-element.elementor-element-df73bd8 .nav-back-link{gap:50px;}.elementor-17959 .elementor-element.elementor-element-c54568d{--display:flex;--flex-direction:column;--container-widget-width:100%;--container-widget-height:initial;--container-widget-flex-grow:0;--container-widget-align-self:initial;--flex-wrap-mobile:wrap;--margin-top:0px;--margin-bottom:0px;--margin-left:0px;--margin-right:0px;--padding-top:0px;--padding-bottom:0px;--padding-left:0px;--padding-right:0px;}.elementor-17959 .elementor-element.elementor-element-c54568d.e-con{--flex-grow:0;--flex-shrink:0;}.elementor-17959 .elementor-element.elementor-element-c54568d .wcf-image-hover{background-image:none;}.elementor-17959 .elementor-element.elementor-element-3c09be8{--grid-template-columns:repeat(0, auto);width:var( --container-widget-width, 100% );max-width:100%;--container-widget-width:100%;--container-widget-flex-grow:0;--icon-size:1.5vw;--grid-column-gap:5px;--grid-row-gap:0px;}.elementor-17959 .elementor-element.elementor-element-3c09be8 .elementor-widget-container{text-align:right;}.elementor-17959 .elementor-element.elementor-element-3c09be8 .elementor-social-icon{background-color:#000000;--icon-padding:0.5em;}.elementor-17959 .elementor-element.elementor-element-3c09be8 .elementor-social-icon i{color:#FFFFFF;}.elementor-17959 .elementor-element.elementor-element-3c09be8 .elementor-social-icon svg{fill:#FFFFFF;}.elementor-17959 .elementor-element.elementor-element-3c09be8 .elementor-social-icon:hover{background-color:#1F1F1F;}@media(max-width:1366px){.elementor-17959 .elementor-element.elementor-element-3c09be8 > .elementor-widget-container{margin:0px 0px 0px 0px;padding:0px 0px 0px 0px;}}@media(max-width:1200px){.elementor-17959 .elementor-element.elementor-element-01ec82b{--justify-content:center;--align-items:center;--container-widget-width:calc( ( 1 - var( --container-widget-flex-grow ) ) * 100% );}.elementor-17959 .elementor-element.elementor-element-11563fa{--margin-top:0px;--margin-bottom:0px;--margin-left:0px;--margin-right:0px;--padding-top:0px;--padding-bottom:0px;--padding-left:0px;--padding-right:0px;}.elementor-17959 .elementor-element.elementor-element-6b5a46f > .elementor-widget-container{margin:0vw 0vw 0vw 0vw;padding:0vw 0vw 0vw 0vw;}.elementor-17959 .elementor-element.elementor-element-6b5a46f{text-align:right;}.elementor-17959 .elementor-element.elementor-element-143806d{--justify-content:center;--margin-top:0px;--margin-bottom:0px;--margin-left:0px;--margin-right:0px;--padding-top:0px;--padding-bottom:0px;--padding-left:0px;--padding-right:0px;}.elementor-17959 .elementor-element.elementor-element-df73bd8 > .elementor-widget-container{margin:0px 0px 0px 0px;padding:0px 0px 0px 0px;}.elementor-17959 .elementor-element.elementor-element-c54568d{--justify-content:center;--align-items:center;--container-widget-width:calc( ( 1 - var( --container-widget-flex-grow ) ) * 100% );}}@media(max-width:1024px){.elementor-17959 .elementor-element.elementor-element-11563fa{--margin-top:0px;--margin-bottom:0px;--margin-left:0px;--margin-right:0px;--padding-top:0px;--padding-bottom:0px;--padding-left:0px;--padding-right:0px;}.elementor-17959 .elementor-element.elementor-element-6b5a46f > .elementor-widget-container{margin:0px 0px 0px 0px;padding:0px 0px 0px 0px;}.elementor-17959 .elementor-element.elementor-element-6b5a46f img{width:82%;}.elementor-17959 .elementor-element.elementor-element-143806d{--justify-content:center;--align-items:flex-end;--container-widget-width:calc( ( 1 - var( --container-widget-flex-grow ) ) * 100% );--margin-top:0px;--margin-bottom:0px;--margin-left:0px;--margin-right:0px;--padding-top:0vw;--padding-bottom:0vw;--padding-left:0vw;--padding-right:0vw;}.elementor-17959 .elementor-element.elementor-element-143806d.e-con{--align-self:flex-end;}.elementor-17959 .elementor-element.elementor-element-df73bd8{width:var( --container-widget-width, 3.5% );max-width:3.5%;--container-widget-width:3.5%;--container-widget-flex-grow:0;z-index:4;}.elementor-17959 .elementor-element.elementor-element-df73bd8 > .elementor-widget-container{margin:0.5vw 0vw 0vw 0vw;padding:0vw 0vw 0vw 0vw;}}@media(max-width:767px){.elementor-17959 .elementor-element.elementor-element-143806d{--width:67.2%;}.elementor-17959 .elementor-element.elementor-element-df73bd8{z-index:999;}.elementor-17959 .elementor-element.elementor-element-c54568d{--width:179.2%;}.elementor-17959 .elementor-element.elementor-element-3c09be8{--grid-template-columns:repeat(0, auto);--icon-size:6px;--grid-column-gap:5px;}.elementor-17959 .elementor-element.elementor-element-3c09be8 .elementor-widget-container{text-align:right;}.elementor-17959 .elementor-element.elementor-element-3c09be8 .elementor-social-icon{--icon-padding:0em;}}@media(min-width:768px){.elementor-17959 .elementor-element.elementor-element-11563fa{--width:14%;}.elementor-17959 .elementor-element.elementor-element-143806d{--width:70%;}.elementor-17959 .elementor-element.elementor-element-c54568d{--width:15%;}}@media(max-width:1366px) and (min-width:768px){.elementor-17959 .elementor-element.elementor-element-01ec82b{--width:100%;}}@media(max-width:1200px) and (min-width:768px){.elementor-17959 .elementor-element.elementor-element-143806d{--width:67%;}}@media(max-width:1024px) and (min-width:768px){.elementor-17959 .elementor-element.elementor-element-11563fa{--width:24%;}.elementor-17959 .elementor-element.elementor-element-143806d{--width:70%;}}/* Start custom CSS for wcf--nav-menu, class: .elementor-element-df73bd8 */.elementor-17959 .elementor-element.elementor-element-df73bd8{
    position: static;
}
.wcf__nav-menu.desktop-menu-active .menu-item-has-children .sub-menu{
    box-shadow: none;
}


.wcf__nav-menu.desktop-menu-active .menu-item-has-children .sub-menu .sub-menu{
    left: 110% !important;
}

.nav-back-link {
    gap: 10px;
}/* End custom CSS */
/*# sourceURL=elementor-frontend-inline-css */




            .progress-wrap svg path{
                  fill: #0a0a0a;
              }
          
            .progress-wrap svg.progress-circle path{
                stroke: #ffffff;
              }
          
/*# sourceURL=arolax-style-inline-css */



      @media (max-width: 767.98px) {.element{ color: #ffbc00; }}   

img#wpstats{display:none}

.woocommerce-product-gallery{ opacity: 1 !important; }


				.e-con.e-parent:nth-of-type(n+4):not(.e-lazyloaded):not(.e-no-lazyload),
				.e-con.e-parent:nth-of-type(n+4):not(.e-lazyloaded):not(.e-no-lazyload) * {
					background-image: none !important;
				}
				@media screen and (max-height: 1024px) {
					.e-con.e-parent:nth-of-type(n+3):not(.e-lazyloaded):not(.e-no-lazyload),
					.e-con.e-parent:nth-of-type(n+3):not(.e-lazyloaded):not(.e-no-lazyload) * {
						background-image: none !important;
					}
				}
				@media screen and (max-height: 640px) {
					.e-con.e-parent:nth-of-type(n+2):not(.e-lazyloaded):not(.e-no-lazyload),
					.e-con.e-parent:nth-of-type(n+2):not(.e-lazyloaded):not(.e-no-lazyload) * {
						background-image: none !important;
					}
				}
			

.single-product.woocommerce span.onsale {
    color: #ffffff;
    background-color: rgb(0 0 0);
}
.woocommerce ul.products li.product .onsale {
    color: #ffffff;
    background-color: rgb(0 0 0);
}
.woocommerce-checkout .checkout.woocommerce-checkout .wcf--checkout {
    padding: 0px 50px;
}
.woocommerce form .form-row {
    padding: 3px;
    margin: 0 0 20px;
}

.single-product.woocommerce span.onsale {
    color: #ffffff;
    background-color: rgb(0 0 0);
}


@font-face{font-family:titan;font-style:normal;font-weight:400;font-display:fallback;src:url('/wp-content/uploads/useanyfont/6945Titan.woff2') format('woff2');}



.wcf-scroll-to-top svg.progress-circle{
	visibility: hidden
}
.wcf-scroll-to-top.scroll-to-circle{
		visibility: hidden
}
.elementor-10403 .elementor-element.elementor-element-ace20ed .single__menu__nav .wcf__menu li a{
	 border-bottom: 1px solid;
	border-top: 1px solid;
	padding-top: 7px;
	padding-bottom: 7px;
}
.single-product div.product form.cart .button {
    background-color: hsl(0deg 0% 0%);
	color: #ffffff;}
.single-product div.product form.cart .button:hover {
    background-color: grey;
	border-color:grey;
}
.woocommerce .woocommerce-message .button, 
.woocommerce-cart .woocommerce .cart .button {
    background: #000000;
    color: #ffffff;
}

.woocommerce .woocommerce-message .button:hover, 
.woocommerce-cart .woocommerce .cart .button:hover {
    background-color: grey;
	color: white;
	border-color: grey;
	
}
.woocommerce-message {
    border-top-color: #000000;
}
.woocommerce-checkout .place-order .button {
    background-color: #000000 !important;
    color: #ffffff !important;
}
.woocommerce-checkout .place-order .button:hover {
    background-color: grey!important;
		border-color: grey!important;
	color: white!important; 
}
.woocommerce-cart .checkout-button {
    color: #ffffff !important;
    background-color: #000000 !important;
}
.woocommerce-cart .checkout-button:hover {
    background-color: grey !important;
	border-color:grey!important;
	color:white!important;
}
.woocommerce:where(body:not(.woocommerce-block-theme-has-button-styles)) #respond input#submit.disabled, .woocommerce:where(body:not(.woocommerce-block-theme-has-button-styles)) #respond input#submit:disabled, .woocommerce:where(body:not(.woocommerce-block-theme-has-button-styles)) #respond input#submit:disabled[disabled], .woocommerce:where(body:not(.woocommerce-block-theme-has-button-styles)) a.button.disabled, .woocommerce:where(body:not(.woocommerce-block-theme-has-button-styles)) a.button:disabled, .woocommerce:where(body:not(.woocommerce-block-theme-has-button-styles)) a.button:disabled[disabled], .woocommerce:where(body:not(.woocommerce-block-theme-has-button-styles)) button.button.disabled, .woocommerce:where(body:not(.woocommerce-block-theme-has-button-styles)) button.button:disabled, .woocommerce:where(body:not(.woocommerce-block-theme-has-button-styles)) button.button:disabled[disabled], .woocommerce:where(body:not(.woocommerce-block-theme-has-button-styles)) input.button.disabled, .woocommerce:where(body:not(.woocommerce-block-theme-has-button-styles)) input.button:disabled, .woocommerce:where(body:not(.woocommerce-block-theme-has-button-styles)) input.button:disabled[disabled], :where(body:not(.woocommerce-block-theme-has-button-styles)):where(:not(.edit-post-visual-editor)) .woocommerce #respond input#submit.disabled, :where(body:not(.woocommerce-block-theme-has-button-styles)):where(:not(.edit-post-visual-editor)) .woocommerce #respond input#submit:disabled, :where(body:not(.woocommerce-block-theme-has-button-styles)):where(:not(.edit-post-visual-editor)) .woocommerce #respond input#submit:disabled[disabled], :where(body:not(.woocommerce-block-theme-has-button-styles)):where(:not(.edit-post-visual-editor)) .woocommerce a.button.disabled, :where(body:not(.woocommerce-block-theme-has-button-styles)):where(:not(.edit-post-visual-editor)) .woocommerce a.button:disabled, :where(body:not(.woocommerce-block-theme-has-button-styles)):where(:not(.edit-post-visual-editor)) .woocommerce a.button:disabled[disabled], :where(body:not(.woocommerce-block-theme-has-button-styles)):where(:not(.edit-post-visual-editor)) .woocommerce button.button.disabled, :where(body:not(.woocommerce-block-theme-has-button-styles)):where(:not(.edit-post-visual-editor)) .woocommerce button.button:disabled, :where(body:not(.woocommerce-block-theme-has-button-styles)):where(:not(.edit-post-visual-editor)) .woocommerce button.button:disabled[disabled], :where(body:not(.woocommerce-block-theme-has-button-styles)):where(:not(.edit-post-visual-editor)) .woocommerce input.button.disabled, :where(body:not(.woocommerce-block-theme-has-button-styles)):where(:not(.edit-post-visual-editor)) .woocommerce input.button:disabled, :where(body:not(.woocommerce-block-theme-has-button-styles)):where(:not(.edit-post-visual-editor)) .woocommerce input.button:disabled[disabled] {
    color: inherit;
    cursor: not-allowed;
    opacity: .5;
    padding: .618em 1em;
    color: white;
}
input.button-next.action-next {
    padding: 05px 15px;
    background-color: black;
    color: white;
    border: none;
}
input.button-next.action-next:hover{
    padding: 05px 15px;
    background-color: grey;
    color: white;
    border: none;
}
input.button-prev.action-prev {
    padding: 5px 15px;
    background-color: black;
    border: none;
    color: white;
}
input.button-prev.action-prev:hover {
    background-color: grey;
	  color: white;
    border: none;
}
.woocommerce:where(body:not(.woocommerce-block-theme-has-button-styles)) #respond input#submit, .woocommerce:where(body:not(.woocommerce-block-theme-has-button-styles)) a.button, .woocommerce:where(body:not(.woocommerce-block-theme-has-button-styles)) button.button, .woocommerce:where(body:not(.woocommerce-block-theme-has-button-styles)) input.button, :where(body:not(.woocommerce-block-theme-has-button-styles)):where(:not(.edit-post-visual-editor)) .woocommerce #respond input#submit, :where(body:not(.woocommerce-block-theme-has-button-styles)):where(:not(.edit-post-visual-editor)) .woocommerce a.button, :where(body:not(.woocommerce-block-theme-has-button-styles)):where(:not(.edit-post-visual-editor)) .woocommerce button.button, :where(body:not(.woocommerce-block-theme-has-button-styles)):where(:not(.edit-post-visual-editor)) .woocommerce input.button {
    font-size: 100%;
    margin: 0;
    line-height: 1;
    cursor: pointer;
    position: relative;
    text-decoration: none;
    overflow: visible;
    padding: .618em 1em;
    font-weight: 700;
    border-radius: 3px;
    left: auto;
    color: #ffffff;
	background-color: #000000;
}
.woocommerce:where(body:not(.woocommerce-block-theme-has-button-styles)) #respond input#submit:hover, 
.woocommerce:where(body:not(.woocommerce-block-theme-has-button-styles)) a.button:hover, 
.woocommerce:where(body:not(.woocommerce-block-theme-has-button-styles)) button.button:hover, 
.woocommerce:where(body:not(.woocommerce-block-theme-has-button-styles)) input.button:hover, 
:where(body:not(.woocommerce-block-theme-has-button-styles)):where(:not(.edit-post-visual-editor)) .woocommerce #respond input#submit:hover, 
:where(body:not(.woocommerce-block-theme-has-button-styles)):where(:not(.edit-post-visual-editor)) .woocommerce a.button:hover, 
:where(body:not(.woocommerce-block-theme-has-button-styles)):where(:not(.edit-post-visual-editor)) .woocommerce button.button:hover, 
:where(body:not(.woocommerce-block-theme-has-button-styles)):where(:not(.edit-post-visual-editor)) .woocommerce input.button:hover {
    background-color: grey;
	  color: white;
}
.woocommerce form.login .button:hover, .woocommerce form.register .button:hover {
    background-color: grey;
    color: white;
	      border-color: grey;
}

.woocommerce form.login .button, .woocommerce form.register .button{
	background-color: black;
	color: white;
}
.woocommerce-info {
    border-top-color: #000000;
}
.woocommerce-info::before {
    color: #000000;
}
.elementor a{
   
    color: #000000;
    font-weight: bold;
}


.wpforms-field-phone select {
    display: none !important;
}
.wpforms-field-phone input {
    padding-right: 10px; /* Adjust padding if necessary */
}
.wcf-preloader {
    display: none;
}





/*...................*/




.hero-button {
  font-size: 1.1vw !important;
  padding: 0.8em 2.2em !important;
}


   



		/* Cached: September 7, 2026 at 2:09pm */
/* devanagari */
@font-face {
  font-family: 'Teko';
  font-style: normal;
  font-weight: 300;
  font-display: swap;
  src: url(https://fonts.gstatic.com/s/teko/v23/LYjNdG7kmE0gfaJ9pQlEpVsHVefe.woff2) format('woff2');
  unicode-range: U+0900-097F, U+1CD0-1CF9, U+200C-200D, U+20A8, U+20B9, U+20F0, U+25CC, U+A830-A839, U+A8E0-A8FF, U+11B00-11B09;
}
/* latin-ext */
@font-face {
  font-family: 'Teko';
  font-style: normal;
  font-weight: 300;
  font-display: swap;
  src: url(https://fonts.gstatic.com/s/teko/v23/LYjNdG7kmE0gfa19pQlEpVsHVefe.woff2) format('woff2');
  unicode-range: U+0100-02BA, U+02BD-02C5, U+02C7-02CC, U+02CE-02D7, U+02DD-02FF, U+0304, U+0308, U+0329, U+1D00-1DBF, U+1E00-1E9F, U+1EF2-1EFF, U+2020, U+20A0-20AB, U+20AD-20C0, U+2113, U+2C60-2C7F, U+A720-A7FF;
}
/* latin */
@font-face {
  font-family: 'Teko';
  font-style: normal;
  font-weight: 300;
  font-display: swap;
  src: url(https://fonts.gstatic.com/s/teko/v23/LYjNdG7kmE0gfaN9pQlEpVsHVQ.woff2) format('woff2');
  unicode-range: U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD;
}
/* devanagari */
@font-face {
  font-family: 'Teko';
  font-style: normal;
  font-weight: 400;
  font-display: swap;
  src: url(https://fonts.gstatic.com/s/teko/v23/LYjNdG7kmE0gfaJ9pQlEpVsHVefe.woff2) format('woff2');
  unicode-range: U+0900-097F, U+1CD0-1CF9, U+200C-200D, U+20A8, U+20B9, U+20F0, U+25CC, U+A830-A839, U+A8E0-A8FF, U+11B00-11B09;
}
/* latin-ext */
@font-face {
  font-family: 'Teko';
  font-style: normal;
  font-weight: 400;
  font-display: swap;
  src: url(https://fonts.gstatic.com/s/teko/v23/LYjNdG7kmE0gfa19pQlEpVsHVefe.woff2) format('woff2');
  unicode-range: U+0100-02BA, U+02BD-02C5, U+02C7-02CC, U+02CE-02D7, U+02DD-02FF, U+0304, U+0308, U+0329, U+1D00-1DBF, U+1E00-1E9F, U+1EF2-1EFF, U+2020, U+20A0-20AB, U+20AD-20C0, U+2113, U+2C60-2C7F, U+A720-A7FF;
}
/* latin */
@font-face {
  font-family: 'Teko';
  font-style: normal;
  font-weight: 400;
  font-display: swap;
  src: url(https://fonts.gstatic.com/s/teko/v23/LYjNdG7kmE0gfaN9pQlEpVsHVQ.woff2) format('woff2');
  unicode-range: U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD;
}
/* devanagari */
@font-face {
  font-family: 'Teko';
  font-style: normal;
  font-weight: 500;
  font-display: swap;
  src: url(https://fonts.gstatic.com/s/teko/v23/LYjNdG7kmE0gfaJ9pQlEpVsHVefe.woff2) format('woff2');
  unicode-range: U+0900-097F, U+1CD0-1CF9, U+200C-200D, U+20A8, U+20B9, U+20F0, U+25CC, U+A830-A839, U+A8E0-A8FF, U+11B00-11B09;
}
/* latin-ext */
@font-face {
  font-family: 'Teko';
  font-style: normal;
  font-weight: 500;
  font-display: swap;
  src: url(https://fonts.gstatic.com/s/teko/v23/LYjNdG7kmE0gfa19pQlEpVsHVefe.woff2) format('woff2');
  unicode-range: U+0100-02BA, U+02BD-02C5, U+02C7-02CC, U+02CE-02D7, U+02DD-02FF, U+0304, U+0308, U+0329, U+1D00-1DBF, U+1E00-1E9F, U+1EF2-1EFF, U+2020, U+20A0-20AB, U+20AD-20C0, U+2113, U+2C60-2C7F, U+A720-A7FF;
}
/* latin */
@font-face {
  font-family: 'Teko';
  font-style: normal;
  font-weight: 500;
  font-display: swap;
  src: url(https://fonts.gstatic.com/s/teko/v23/LYjNdG7kmE0gfaN9pQlEpVsHVQ.woff2) format('woff2');
  unicode-range: U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD;
}
/* devanagari */
@font-face {
  font-family: 'Teko';
  font-style: normal;
  font-weight: 600;
  font-display: swap;
  src: url(https://fonts.gstatic.com/s/teko/v23/LYjNdG7kmE0gfaJ9pQlEpVsHVefe.woff2) format('woff2');
  unicode-range: U+0900-097F, U+1CD0-1CF9, U+200C-200D, U+20A8, U+20B9, U+20F0, U+25CC, U+A830-A839, U+A8E0-A8FF, U+11B00-11B09;
}
/* latin-ext */
@font-face {
  font-family: 'Teko';
  font-style: normal;
  font-weight: 600;
  font-display: swap;
  src: url(https://fonts.gstatic.com/s/teko/v23/LYjNdG7kmE0gfa19pQlEpVsHVefe.woff2) format('woff2');
  unicode-range: U+0100-02BA, U+02BD-02C5, U+02C7-02CC, U+02CE-02D7, U+02DD-02FF, U+0304, U+0308, U+0329, U+1D00-1DBF, U+1E00-1E9F, U+1EF2-1EFF, U+2020, U+20A0-20AB, U+20AD-20C0, U+2113, U+2C60-2C7F, U+A720-A7FF;
}
/* latin */
@font-face {
  font-family: 'Teko';
  font-style: normal;
  font-weight: 600;
  font-display: swap;
  src: url(https://fonts.gstatic.com/s/teko/v23/LYjNdG7kmE0gfaN9pQlEpVsHVQ.woff2) format('woff2');
  unicode-range: U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD;
}
/* devanagari */
@font-face {
  font-family: 'Teko';
  font-style: normal;
  font-weight: 700;
  font-display: swap;
  src: url(https://fonts.gstatic.com/s/teko/v23/LYjNdG7kmE0gfaJ9pQlEpVsHVefe.woff2) format('woff2');
  unicode-range: U+0900-097F, U+1CD0-1CF9, U+200C-200D, U+20A8, U+20B9, U+20F0, U+25CC, U+A830-A839, U+A8E0-A8FF, U+11B00-11B09;
}
/* latin-ext */
@font-face {
  font-family: 'Teko';
  font-style: normal;
  font-weight: 700;
  font-display: swap;
  src: url(https://fonts.gstatic.com/s/teko/v23/LYjNdG7kmE0gfa19pQlEpVsHVefe.woff2) format('woff2');
  unicode-range: U+0100-02BA, U+02BD-02C5, U+02C7-02CC, U+02CE-02D7, U+02DD-02FF, U+0304, U+0308, U+0329, U+1D00-1DBF, U+1E00-1E9F, U+1EF2-1EFF, U+2020, U+20A0-20AB, U+20AD-20C0, U+2113, U+2C60-2C7F, U+A720-A7FF;
}
/* latin */
@font-face {
  font-family: 'Teko';
  font-style: normal;
  font-weight: 700;
  font-display: swap;
  src: url(https://fonts.gstatic.com/s/teko/v23/LYjNdG7kmE0gfaN9pQlEpVsHVQ.woff2) format('woff2');
  unicode-range: U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD;
}

.elementor-page .elementor-heading-title {
font-family: "Teko";
 }
	

.elementor-6033 .elementor-element.elementor-element-9e2c1c7{--display:flex;--flex-direction:column;--container-widget-width:100%;--container-widget-height:initial;--container-widget-flex-grow:0;--container-widget-align-self:initial;--flex-wrap-mobile:wrap;}.elementor-6033 .elementor-element.elementor-element-9e2c1c7:not(.elementor-motion-effects-element-type-background), .elementor-6033 .elementor-element.elementor-element-9e2c1c7 > .elementor-motion-effects-container > .elementor-motion-effects-layer{background-color:#000000;}.elementor-6033 .elementor-element.elementor-element-9e2c1c7 .wcf-image-hover{background-image:none;}.elementor-6033 .elementor-element.elementor-element-7b46e1c{--display:flex;}.elementor-6033 .elementor-element.elementor-element-7b46e1c .wcf-image-hover{background-image:none;}.elementor-widget-nav-menu .elementor-nav-menu .elementor-item{font-family:var( --e-global-typography-primary-font-family ), Sans-serif;font-weight:var( --e-global-typography-primary-font-weight );}.elementor-widget-nav-menu .elementor-nav-menu--main .elementor-item{color:var( --e-global-color-text );fill:var( --e-global-color-text );}.elementor-widget-nav-menu .elementor-nav-menu--main .elementor-item:hover,
					.elementor-widget-nav-menu .elementor-nav-menu--main .elementor-item.elementor-item-active,
					.elementor-widget-nav-menu .elementor-nav-menu--main .elementor-item.highlighted,
					.elementor-widget-nav-menu .elementor-nav-menu--main .elementor-item:focus{color:var( --e-global-color-accent );fill:var( --e-global-color-accent );}.elementor-widget-nav-menu .elementor-nav-menu--main:not(.e--pointer-framed) .elementor-item:before,
					.elementor-widget-nav-menu .elementor-nav-menu--main:not(.e--pointer-framed) .elementor-item:after{background-color:var( --e-global-color-accent );}.elementor-widget-nav-menu .e--pointer-framed .elementor-item:before,
					.elementor-widget-nav-menu .e--pointer-framed .elementor-item:after{border-color:var( --e-global-color-accent );}.elementor-widget-nav-menu{--e-nav-menu-divider-color:var( --e-global-color-text );}.elementor-widget-nav-menu .elementor-nav-menu--dropdown .elementor-item, .elementor-widget-nav-menu .elementor-nav-menu--dropdown  .elementor-sub-item{font-family:var( --e-global-typography-accent-font-family ), Sans-serif;font-weight:var( --e-global-typography-accent-font-weight );}.elementor-6033 .elementor-element.elementor-element-481a75a .elementor-menu-toggle{margin-right:auto;}.elementor-6033 .elementor-element.elementor-element-481a75a .elementor-nav-menu .elementor-item{font-family:"Roboto", Sans-serif;font-weight:600;}.elementor-6033 .elementor-element.elementor-element-481a75a .elementor-nav-menu--dropdown a:hover,
					.elementor-6033 .elementor-element.elementor-element-481a75a .elementor-nav-menu--dropdown a:focus,
					.elementor-6033 .elementor-element.elementor-element-481a75a .elementor-nav-menu--dropdown a.elementor-item-active,
					.elementor-6033 .elementor-element.elementor-element-481a75a .elementor-nav-menu--dropdown a.highlighted{background-color:#000000;}.elementor-6033 .elementor-element.elementor-element-481a75a .elementor-nav-menu--dropdown a.elementor-item-active{background-color:#000000;}.elementor-6033 .elementor-element.elementor-element-481a75a .elementor-nav-menu--dropdown .elementor-item, .elementor-6033 .elementor-element.elementor-element-481a75a .elementor-nav-menu--dropdown  .elementor-sub-item{font-family:"Roboto", Sans-serif;font-weight:500;}.elementor-6033 .elementor-element.elementor-element-481a75a .elementor-nav-menu--dropdown li:not(:last-child){border-style:solid;border-color:#979797;border-bottom-width:0.5px;}.elementor-6033 .elementor-element.elementor-element-481a75a div.elementor-menu-toggle{color:#FFFFFF;}.elementor-6033 .elementor-element.elementor-element-481a75a div.elementor-menu-toggle svg{fill:#FFFFFF;}.elementor-widget-image .widget-image-caption{color:var( --e-global-color-text );font-family:var( --e-global-typography-text-font-family ), Sans-serif;font-weight:var( --e-global-typography-text-font-weight );}.elementor-6033 .elementor-element.elementor-element-c0803bd{--wcf-duration:1000ms;--wcf-delay:0ms;--wcf-ease:ease;}.elementor-6033 .elementor-element.elementor-element-ba91d1b{--display:flex;}.elementor-6033 .elementor-element.elementor-element-ba91d1b .wcf-image-hover{background-image:none;}.elementor-6033 .elementor-element.elementor-element-d592489{--display:flex;--flex-direction:column;--container-widget-width:100%;--container-widget-height:initial;--container-widget-flex-grow:0;--container-widget-align-self:initial;--flex-wrap-mobile:wrap;}.elementor-6033 .elementor-element.elementor-element-d592489:not(.elementor-motion-effects-element-type-background), .elementor-6033 .elementor-element.elementor-element-d592489 > .elementor-motion-effects-container > .elementor-motion-effects-layer{background-color:#000000;}.elementor-6033 .elementor-element.elementor-element-d592489 .wcf-image-hover{background-image:none;}.elementor-6033 .elementor-element.elementor-element-be6d2cc{--display:flex;}.elementor-6033 .elementor-element.elementor-element-be6d2cc .wcf-image-hover{background-image:none;}.elementor-6033 .elementor-element.elementor-element-a587e79 .elementor-menu-toggle{margin-right:auto;}.elementor-6033 .elementor-element.elementor-element-a587e79 .elementor-nav-menu .elementor-item{font-family:"Roboto", Sans-serif;font-weight:600;}.elementor-6033 .elementor-element.elementor-element-a587e79 .elementor-nav-menu--dropdown a:hover,
					.elementor-6033 .elementor-element.elementor-element-a587e79 .elementor-nav-menu--dropdown a:focus,
					.elementor-6033 .elementor-element.elementor-element-a587e79 .elementor-nav-menu--dropdown a.elementor-item-active,
					.elementor-6033 .elementor-element.elementor-element-a587e79 .elementor-nav-menu--dropdown a.highlighted{background-color:#000000;}.elementor-6033 .elementor-element.elementor-element-a587e79 .elementor-nav-menu--dropdown a.elementor-item-active{background-color:#000000;}.elementor-6033 .elementor-element.elementor-element-a587e79 .elementor-nav-menu--dropdown .elementor-item, .elementor-6033 .elementor-element.elementor-element-a587e79 .elementor-nav-menu--dropdown  .elementor-sub-item{font-family:"Roboto", Sans-serif;font-weight:500;}.elementor-6033 .elementor-element.elementor-element-a587e79 .elementor-nav-menu--dropdown li:not(:last-child){border-style:solid;border-color:#979797;border-bottom-width:0.5px;}.elementor-6033 .elementor-element.elementor-element-a587e79 div.elementor-menu-toggle{color:#FFFFFF;}.elementor-6033 .elementor-element.elementor-element-a587e79 div.elementor-menu-toggle svg{fill:#FFFFFF;}.elementor-6033 .elementor-element.elementor-element-003b0ba{--display:flex;}.elementor-6033 .elementor-element.elementor-element-003b0ba .wcf-image-hover{background-image:none;}.elementor-6033 .elementor-element.elementor-element-4428926{--wcf-duration:1000ms;--wcf-delay:0ms;--wcf-ease:ease;}@media(max-width:1024px) and (min-width:768px){.elementor-6033 .elementor-element.elementor-element-9e2c1c7{--width:100%;}.elementor-6033 .elementor-element.elementor-element-7b46e1c{--width:9%;}.elementor-6033 .elementor-element.elementor-element-ba91d1b{--width:55%;}.elementor-6033 .elementor-element.elementor-element-d592489{--width:100%;}.elementor-6033 .elementor-element.elementor-element-be6d2cc{--width:9%;}.elementor-6033 .elementor-element.elementor-element-003b0ba{--width:55%;}}@media(max-width:880px) and (min-width:768px){.elementor-6033 .elementor-element.elementor-element-7b46e1c{--width:42%;}.elementor-6033 .elementor-element.elementor-element-be6d2cc{--width:42%;}.elementor-6033 .elementor-element.elementor-element-003b0ba{--width:49%;}}@media(max-width:1024px){.elementor-6033 .elementor-element.elementor-element-9e2c1c7{--flex-direction:row;--container-widget-width:initial;--container-widget-height:100%;--container-widget-flex-grow:1;--container-widget-align-self:stretch;--flex-wrap-mobile:wrap;--margin-top:0px;--margin-bottom:0px;--margin-left:0px;--margin-right:0px;--padding-top:0px;--padding-bottom:0px;--padding-left:0px;--padding-right:0px;}.elementor-6033 .elementor-element.elementor-element-7b46e1c{--justify-content:center;--align-items:center;--container-widget-width:calc( ( 1 - var( --container-widget-flex-grow ) ) * 100% );--margin-top:0px;--margin-bottom:0px;--margin-left:0px;--margin-right:0px;--padding-top:0px;--padding-bottom:0px;--padding-left:0px;--padding-right:0px;}.elementor-6033 .elementor-element.elementor-element-481a75a.elementor-element{--align-self:center;}.elementor-6033 .elementor-element.elementor-element-481a75a{--nav-menu-icon-size:1.5em;}.elementor-6033 .elementor-element.elementor-element-c0803bd img{width:40%;}.elementor-6033 .elementor-element.elementor-element-ba91d1b{--justify-content:center;--align-items:center;--container-widget-width:calc( ( 1 - var( --container-widget-flex-grow ) ) * 100% );--margin-top:0px;--margin-bottom:0px;--margin-left:0px;--margin-right:0px;--padding-top:0px;--padding-bottom:0px;--padding-left:0px;--padding-right:0px;}.elementor-6033 .elementor-element.elementor-element-d592489{--flex-direction:row;--container-widget-width:initial;--container-widget-height:100%;--container-widget-flex-grow:1;--container-widget-align-self:stretch;--flex-wrap-mobile:wrap;--margin-top:0px;--margin-bottom:0px;--margin-left:0px;--margin-right:0px;--padding-top:0px;--padding-bottom:0px;--padding-left:0px;--padding-right:0px;}.elementor-6033 .elementor-element.elementor-element-be6d2cc{--justify-content:center;--align-items:center;--container-widget-width:calc( ( 1 - var( --container-widget-flex-grow ) ) * 100% );--margin-top:0px;--margin-bottom:0px;--margin-left:0px;--margin-right:0px;--padding-top:0px;--padding-bottom:0px;--padding-left:0px;--padding-right:0px;}.elementor-6033 .elementor-element.elementor-element-a587e79.elementor-element{--align-self:center;}.elementor-6033 .elementor-element.elementor-element-a587e79{--nav-menu-icon-size:1.5em;}.elementor-6033 .elementor-element.elementor-element-003b0ba{--justify-content:center;--align-items:center;--container-widget-width:calc( ( 1 - var( --container-widget-flex-grow ) ) * 100% );--margin-top:0px;--margin-bottom:0px;--margin-left:0px;--margin-right:0px;--padding-top:0px;--padding-bottom:0px;--padding-left:0px;--padding-right:0px;}.elementor-6033 .elementor-element.elementor-element-4428926 img{width:40%;}}@media(max-width:880px){.elementor-6033 .elementor-element.elementor-element-7b46e1c{--margin-top:0px;--margin-bottom:0px;--margin-left:0px;--margin-right:0px;--padding-top:0px;--padding-bottom:0px;--padding-left:0px;--padding-right:0px;}.elementor-6033 .elementor-element.elementor-element-d592489{--margin-top:0px;--margin-bottom:0px;--margin-left:0px;--margin-right:0px;--padding-top:2vw;--padding-bottom:2vw;--padding-left:0vw;--padding-right:0vw;}.elementor-6033 .elementor-element.elementor-element-be6d2cc{--margin-top:0px;--margin-bottom:0px;--margin-left:0px;--margin-right:0px;--padding-top:0px;--padding-bottom:0px;--padding-left:0px;--padding-right:0px;}.elementor-6033 .elementor-element.elementor-element-a587e79{width:var( --container-widget-width, 92% );max-width:92%;--container-widget-width:92%;--container-widget-flex-grow:0;}.elementor-6033 .elementor-element.elementor-element-a587e79 > .elementor-widget-container{margin:0px 0px 0px 0px;padding:0vw 0vw 0vw 8vw;}.elementor-6033 .elementor-element.elementor-element-a587e79.elementor-element{--align-self:flex-start;}.elementor-6033 .elementor-element.elementor-element-003b0ba{--align-items:flex-end;--container-widget-width:calc( ( 1 - var( --container-widget-flex-grow ) ) * 100% );}.elementor-6033 .elementor-element.elementor-element-4428926 > .elementor-widget-container{margin:0px 0px 0px 0px;padding:0px 0px 0px 0px;}.elementor-6033 .elementor-element.elementor-element-4428926.elementor-element{--align-self:flex-end;}.elementor-6033 .elementor-element.elementor-element-4428926{text-align:end;}.elementor-6033 .elementor-element.elementor-element-4428926 img{width:32%;}}@media(max-width:767px){.elementor-6033 .elementor-element.elementor-element-9e2c1c7{--margin-top:0vw;--margin-bottom:0vw;--margin-left:0vw;--margin-right:0vw;--padding-top:5.2vw;--padding-bottom:0vw;--padding-left:0vw;--padding-right:0vw;}.elementor-6033 .elementor-element.elementor-element-7b46e1c{--width:100%;--flex-direction:row;--container-widget-width:calc( ( 1 - var( --container-widget-flex-grow ) ) * 100% );--container-widget-height:100%;--container-widget-flex-grow:1;--container-widget-align-self:stretch;--flex-wrap-mobile:wrap;--justify-content:flex-start;--align-items:flex-start;--gap:0px 0px;--row-gap:0px;--column-gap:0px;--margin-top:0vw;--margin-bottom:0vw;--margin-left:0vw;--margin-right:0vw;--padding-top:0vw;--padding-bottom:0vw;--padding-left:0vw;--padding-right:0vw;}.elementor-6033 .elementor-element.elementor-element-7b46e1c.e-con{--align-self:flex-start;}.elementor-6033 .elementor-element.elementor-element-481a75a{width:var( --container-widget-width, 66% );max-width:66%;--container-widget-width:66%;--container-widget-flex-grow:0;z-index:1000;}.elementor-6033 .elementor-element.elementor-element-481a75a > .elementor-widget-container{margin:0px 0px 0px 0px;padding:0vw 0vw 0vw 3vw;}.elementor-6033 .elementor-element.elementor-element-481a75a.elementor-element{--align-self:flex-start;}.elementor-6033 .elementor-element.elementor-element-481a75a .elementor-nav-menu .elementor-item{font-size:1.3vw;}.elementor-6033 .elementor-element.elementor-element-481a75a .elementor-nav-menu--main .elementor-item{padding-left:0px;padding-right:0px;padding-top:0px;padding-bottom:0px;}.elementor-6033 .elementor-element.elementor-element-481a75a .elementor-nav-menu--dropdown .elementor-item, .elementor-6033 .elementor-element.elementor-element-481a75a .elementor-nav-menu--dropdown  .elementor-sub-item{font-size:4.2vw;}.elementor-6033 .elementor-element.elementor-element-481a75a .elementor-nav-menu--dropdown a{padding-left:3vw;padding-right:3vw;padding-top:1vh;padding-bottom:1vh;}.elementor-6033 .elementor-element.elementor-element-481a75a .elementor-nav-menu--main > .elementor-nav-menu > li > .elementor-nav-menu--dropdown, .elementor-6033 .elementor-element.elementor-element-481a75a .elementor-nav-menu__container.elementor-nav-menu--dropdown{margin-top:5px !important;}.elementor-6033 .elementor-element.elementor-element-c0803bd{width:var( --container-widget-width, 30% );max-width:30%;--container-widget-width:30%;--container-widget-flex-grow:0;}.elementor-6033 .elementor-element.elementor-element-c0803bd > .elementor-widget-container{margin:1vw 0vw 0vw 0vw;padding:0vw 0vw 0vw 0vw;}.elementor-6033 .elementor-element.elementor-element-c0803bd img{width:83%;}.elementor-6033 .elementor-element.elementor-element-ba91d1b{--width:100%;--justify-content:center;--align-items:center;--container-widget-width:calc( ( 1 - var( --container-widget-flex-grow ) ) * 100% );--margin-top:-23vw;--margin-bottom:-5vw;--margin-left:0vw;--margin-right:0vw;--padding-top:0px;--padding-bottom:0px;--padding-left:0px;--padding-right:0px;}.elementor-6033 .elementor-element.elementor-element-d592489{--margin-top:0vw;--margin-bottom:0vw;--margin-left:0vw;--margin-right:0vw;--padding-top:5.2vw;--padding-bottom:0vw;--padding-left:0vw;--padding-right:0vw;}.elementor-6033 .elementor-element.elementor-element-be6d2cc{--width:100%;--flex-direction:row;--container-widget-width:calc( ( 1 - var( --container-widget-flex-grow ) ) * 100% );--container-widget-height:100%;--container-widget-flex-grow:1;--container-widget-align-self:stretch;--flex-wrap-mobile:wrap;--justify-content:flex-start;--align-items:flex-start;--margin-top:0vw;--margin-bottom:0vw;--margin-left:0vw;--margin-right:0vw;--padding-top:0vw;--padding-bottom:0vw;--padding-left:0vw;--padding-right:0vw;}.elementor-6033 .elementor-element.elementor-element-be6d2cc.e-con{--align-self:flex-start;}.elementor-6033 .elementor-element.elementor-element-a587e79{width:var( --container-widget-width, 63% );max-width:63%;--container-widget-width:63%;--container-widget-flex-grow:0;z-index:1000;}.elementor-6033 .elementor-element.elementor-element-a587e79 > .elementor-widget-container{margin:0px 0px 0px 0px;padding:0vw 0vw 0vw 3vw;}.elementor-6033 .elementor-element.elementor-element-a587e79.elementor-element{--align-self:flex-start;}.elementor-6033 .elementor-element.elementor-element-a587e79 .elementor-nav-menu .elementor-item{font-size:1.3vw;}.elementor-6033 .elementor-element.elementor-element-a587e79 .elementor-nav-menu--main .elementor-item{padding-left:0px;padding-right:0px;padding-top:0px;padding-bottom:0px;}.elementor-6033 .elementor-element.elementor-element-a587e79 .elementor-nav-menu--dropdown .elementor-item, .elementor-6033 .elementor-element.elementor-element-a587e79 .elementor-nav-menu--dropdown  .elementor-sub-item{font-size:4.2vw;}.elementor-6033 .elementor-element.elementor-element-a587e79 .elementor-nav-menu--dropdown a{padding-left:3vw;padding-right:3vw;padding-top:1vh;padding-bottom:1vh;}.elementor-6033 .elementor-element.elementor-element-a587e79 .elementor-nav-menu--main > .elementor-nav-menu > li > .elementor-nav-menu--dropdown, .elementor-6033 .elementor-element.elementor-element-a587e79 .elementor-nav-menu__container.elementor-nav-menu--dropdown{margin-top:5px !important;}.elementor-6033 .elementor-element.elementor-element-003b0ba{--width:100%;--justify-content:center;--align-items:center;--container-widget-width:calc( ( 1 - var( --container-widget-flex-grow ) ) * 100% );--margin-top:-23vw;--margin-bottom:-5vw;--margin-left:0vw;--margin-right:0vw;--padding-top:0px;--padding-bottom:0px;--padding-left:0px;--padding-right:0px;}.elementor-6033 .elementor-element.elementor-element-4428926{width:var( --container-widget-width, 30% );max-width:30%;--container-widget-width:30%;--container-widget-flex-grow:0;}.elementor-6033 .elementor-element.elementor-element-4428926 > .elementor-widget-container{margin:1vw 34vw 0vw -30vw;padding:0vw 0vw 0vw 0vw;}.elementor-6033 .elementor-element.elementor-element-4428926 img{width:97%;}}

.elementor-6033 .elementor-element.elementor-element-9e2c1c7{--display:flex;--flex-direction:column;--container-widget-width:100%;--container-widget-height:initial;--container-widget-flex-grow:0;--container-widget-align-self:initial;--flex-wrap-mobile:wrap;}.elementor-6033 .elementor-element.elementor-element-9e2c1c7:not(.elementor-motion-effects-element-type-background), .elementor-6033 .elementor-element.elementor-element-9e2c1c7 > .elementor-motion-effects-container > .elementor-motion-effects-layer{background-color:#000000;}.elementor-6033 .elementor-element.elementor-element-9e2c1c7 .wcf-image-hover{background-image:none;}.elementor-6033 .elementor-element.elementor-element-7b46e1c{--display:flex;}.elementor-6033 .elementor-element.elementor-element-7b46e1c .wcf-image-hover{background-image:none;}.elementor-widget-nav-menu .elementor-nav-menu .elementor-item{font-family:var( --e-global-typography-primary-font-family ), Sans-serif;font-weight:var( --e-global-typography-primary-font-weight );}.elementor-widget-nav-menu .elementor-nav-menu--main .elementor-item{color:var( --e-global-color-text );fill:var( --e-global-color-text );}.elementor-widget-nav-menu .elementor-nav-menu--main .elementor-item:hover,
					.elementor-widget-nav-menu .elementor-nav-menu--main .elementor-item.elementor-item-active,
					.elementor-widget-nav-menu .elementor-nav-menu--main .elementor-item.highlighted,
					.elementor-widget-nav-menu .elementor-nav-menu--main .elementor-item:focus{color:var( --e-global-color-accent );fill:var( --e-global-color-accent );}.elementor-widget-nav-menu .elementor-nav-menu--main:not(.e--pointer-framed) .elementor-item:before,
					.elementor-widget-nav-menu .elementor-nav-menu--main:not(.e--pointer-framed) .elementor-item:after{background-color:var( --e-global-color-accent );}.elementor-widget-nav-menu .e--pointer-framed .elementor-item:before,
					.elementor-widget-nav-menu .e--pointer-framed .elementor-item:after{border-color:var( --e-global-color-accent );}.elementor-widget-nav-menu{--e-nav-menu-divider-color:var( --e-global-color-text );}.elementor-widget-nav-menu .elementor-nav-menu--dropdown .elementor-item, .elementor-widget-nav-menu .elementor-nav-menu--dropdown  .elementor-sub-item{font-family:var( --e-global-typography-accent-font-family ), Sans-serif;font-weight:var( --e-global-typography-accent-font-weight );}.elementor-6033 .elementor-element.elementor-element-481a75a .elementor-menu-toggle{margin-right:auto;}.elementor-6033 .elementor-element.elementor-element-481a75a .elementor-nav-menu .elementor-item{font-family:"Roboto", Sans-serif;font-weight:600;}.elementor-6033 .elementor-element.elementor-element-481a75a .elementor-nav-menu--dropdown a:hover,
					.elementor-6033 .elementor-element.elementor-element-481a75a .elementor-nav-menu--dropdown a:focus,
					.elementor-6033 .elementor-element.elementor-element-481a75a .elementor-nav-menu--dropdown a.elementor-item-active,
					.elementor-6033 .elementor-element.elementor-element-481a75a .elementor-nav-menu--dropdown a.highlighted{background-color:#000000;}.elementor-6033 .elementor-element.elementor-element-481a75a .elementor-nav-menu--dropdown a.elementor-item-active{background-color:#000000;}.elementor-6033 .elementor-element.elementor-element-481a75a .elementor-nav-menu--dropdown .elementor-item, .elementor-6033 .elementor-element.elementor-element-481a75a .elementor-nav-menu--dropdown  .elementor-sub-item{font-family:"Roboto", Sans-serif;font-weight:500;}.elementor-6033 .elementor-element.elementor-element-481a75a .elementor-nav-menu--dropdown li:not(:last-child){border-style:solid;border-color:#979797;border-bottom-width:0.5px;}.elementor-6033 .elementor-element.elementor-element-481a75a div.elementor-menu-toggle{color:#FFFFFF;}.elementor-6033 .elementor-element.elementor-element-481a75a div.elementor-menu-toggle svg{fill:#FFFFFF;}.elementor-widget-image .widget-image-caption{color:var( --e-global-color-text );font-family:var( --e-global-typography-text-font-family ), Sans-serif;font-weight:var( --e-global-typography-text-font-weight );}.elementor-6033 .elementor-element.elementor-element-c0803bd{--wcf-duration:1000ms;--wcf-delay:0ms;--wcf-ease:ease;}.elementor-6033 .elementor-element.elementor-element-ba91d1b{--display:flex;}.elementor-6033 .elementor-element.elementor-element-ba91d1b .wcf-image-hover{background-image:none;}.elementor-6033 .elementor-element.elementor-element-d592489{--display:flex;--flex-direction:column;--container-widget-width:100%;--container-widget-height:initial;--container-widget-flex-grow:0;--container-widget-align-self:initial;--flex-wrap-mobile:wrap;}.elementor-6033 .elementor-element.elementor-element-d592489:not(.elementor-motion-effects-element-type-background), .elementor-6033 .elementor-element.elementor-element-d592489 > .elementor-motion-effects-container > .elementor-motion-effects-layer{background-color:#000000;}.elementor-6033 .elementor-element.elementor-element-d592489 .wcf-image-hover{background-image:none;}.elementor-6033 .elementor-element.elementor-element-be6d2cc{--display:flex;}.elementor-6033 .elementor-element.elementor-element-be6d2cc .wcf-image-hover{background-image:none;}.elementor-6033 .elementor-element.elementor-element-a587e79 .elementor-menu-toggle{margin-right:auto;}.elementor-6033 .elementor-element.elementor-element-a587e79 .elementor-nav-menu .elementor-item{font-family:"Roboto", Sans-serif;font-weight:600;}.elementor-6033 .elementor-element.elementor-element-a587e79 .elementor-nav-menu--dropdown a:hover,
					.elementor-6033 .elementor-element.elementor-element-a587e79 .elementor-nav-menu--dropdown a:focus,
					.elementor-6033 .elementor-element.elementor-element-a587e79 .elementor-nav-menu--dropdown a.elementor-item-active,
					.elementor-6033 .elementor-element.elementor-element-a587e79 .elementor-nav-menu--dropdown a.highlighted{background-color:#000000;}.elementor-6033 .elementor-element.elementor-element-a587e79 .elementor-nav-menu--dropdown a.elementor-item-active{background-color:#000000;}.elementor-6033 .elementor-element.elementor-element-a587e79 .elementor-nav-menu--dropdown .elementor-item, .elementor-6033 .elementor-element.elementor-element-a587e79 .elementor-nav-menu--dropdown  .elementor-sub-item{font-family:"Roboto", Sans-serif;font-weight:500;}.elementor-6033 .elementor-element.elementor-element-a587e79 .elementor-nav-menu--dropdown li:not(:last-child){border-style:solid;border-color:#979797;border-bottom-width:0.5px;}.elementor-6033 .elementor-element.elementor-element-a587e79 div.elementor-menu-toggle{color:#FFFFFF;}.elementor-6033 .elementor-element.elementor-element-a587e79 div.elementor-menu-toggle svg{fill:#FFFFFF;}.elementor-6033 .elementor-element.elementor-element-003b0ba{--display:flex;}.elementor-6033 .elementor-element.elementor-element-003b0ba .wcf-image-hover{background-image:none;}.elementor-6033 .elementor-element.elementor-element-4428926{--wcf-duration:1000ms;--wcf-delay:0ms;--wcf-ease:ease;}@media(max-width:1024px) and (min-width:768px){.elementor-6033 .elementor-element.elementor-element-9e2c1c7{--width:100%;}.elementor-6033 .elementor-element.elementor-element-7b46e1c{--width:9%;}.elementor-6033 .elementor-element.elementor-element-ba91d1b{--width:55%;}.elementor-6033 .elementor-element.elementor-element-d592489{--width:100%;}.elementor-6033 .elementor-element.elementor-element-be6d2cc{--width:9%;}.elementor-6033 .elementor-element.elementor-element-003b0ba{--width:55%;}}@media(max-width:880px) and (min-width:768px){.elementor-6033 .elementor-element.elementor-element-7b46e1c{--width:42%;}.elementor-6033 .elementor-element.elementor-element-be6d2cc{--width:42%;}.elementor-6033 .elementor-element.elementor-element-003b0ba{--width:49%;}}@media(max-width:1024px){.elementor-6033 .elementor-element.elementor-element-9e2c1c7{--flex-direction:row;--container-widget-width:initial;--container-widget-height:100%;--container-widget-flex-grow:1;--container-widget-align-self:stretch;--flex-wrap-mobile:wrap;--margin-top:0px;--margin-bottom:0px;--margin-left:0px;--margin-right:0px;--padding-top:0px;--padding-bottom:0px;--padding-left:0px;--padding-right:0px;}.elementor-6033 .elementor-element.elementor-element-7b46e1c{--justify-content:center;--align-items:center;--container-widget-width:calc( ( 1 - var( --container-widget-flex-grow ) ) * 100% );--margin-top:0px;--margin-bottom:0px;--margin-left:0px;--margin-right:0px;--padding-top:0px;--padding-bottom:0px;--padding-left:0px;--padding-right:0px;}.elementor-6033 .elementor-element.elementor-element-481a75a.elementor-element{--align-self:center;}.elementor-6033 .elementor-element.elementor-element-481a75a{--nav-menu-icon-size:1.5em;}.elementor-6033 .elementor-element.elementor-element-c0803bd img{width:40%;}.elementor-6033 .elementor-element.elementor-element-ba91d1b{--justify-content:center;--align-items:center;--container-widget-width:calc( ( 1 - var( --container-widget-flex-grow ) ) * 100% );--margin-top:0px;--margin-bottom:0px;--margin-left:0px;--margin-right:0px;--padding-top:0px;--padding-bottom:0px;--padding-left:0px;--padding-right:0px;}.elementor-6033 .elementor-element.elementor-element-d592489{--flex-direction:row;--container-widget-width:initial;--container-widget-height:100%;--container-widget-flex-grow:1;--container-widget-align-self:stretch;--flex-wrap-mobile:wrap;--margin-top:0px;--margin-bottom:0px;--margin-left:0px;--margin-right:0px;--padding-top:0px;--padding-bottom:0px;--padding-left:0px;--padding-right:0px;}.elementor-6033 .elementor-element.elementor-element-be6d2cc{--justify-content:center;--align-items:center;--container-widget-width:calc( ( 1 - var( --container-widget-flex-grow ) ) * 100% );--margin-top:0px;--margin-bottom:0px;--margin-left:0px;--margin-right:0px;--padding-top:0px;--padding-bottom:0px;--padding-left:0px;--padding-right:0px;}.elementor-6033 .elementor-element.elementor-element-a587e79.elementor-element{--align-self:center;}.elementor-6033 .elementor-element.elementor-element-a587e79{--nav-menu-icon-size:1.5em;}.elementor-6033 .elementor-element.elementor-element-003b0ba{--justify-content:center;--align-items:center;--container-widget-width:calc( ( 1 - var( --container-widget-flex-grow ) ) * 100% );--margin-top:0px;--margin-bottom:0px;--margin-left:0px;--margin-right:0px;--padding-top:0px;--padding-bottom:0px;--padding-left:0px;--padding-right:0px;}.elementor-6033 .elementor-element.elementor-element-4428926 img{width:40%;}}@media(max-width:880px){.elementor-6033 .elementor-element.elementor-element-7b46e1c{--margin-top:0px;--margin-bottom:0px;--margin-left:0px;--margin-right:0px;--padding-top:0px;--padding-bottom:0px;--padding-left:0px;--padding-right:0px;}.elementor-6033 .elementor-element.elementor-element-d592489{--margin-top:0px;--margin-bottom:0px;--margin-left:0px;--margin-right:0px;--padding-top:2vw;--padding-bottom:2vw;--padding-left:0vw;--padding-right:0vw;}.elementor-6033 .elementor-element.elementor-element-be6d2cc{--margin-top:0px;--margin-bottom:0px;--margin-left:0px;--margin-right:0px;--padding-top:0px;--padding-bottom:0px;--padding-left:0px;--padding-right:0px;}.elementor-6033 .elementor-element.elementor-element-a587e79{width:var( --container-widget-width, 92% );max-width:92%;--container-widget-width:92%;--container-widget-flex-grow:0;}.elementor-6033 .elementor-element.elementor-element-a587e79 > .elementor-widget-container{margin:0px 0px 0px 0px;padding:0vw 0vw 0vw 8vw;}.elementor-6033 .elementor-element.elementor-element-a587e79.elementor-element{--align-self:flex-start;}.elementor-6033 .elementor-element.elementor-element-003b0ba{--align-items:flex-end;--container-widget-width:calc( ( 1 - var( --container-widget-flex-grow ) ) * 100% );}.elementor-6033 .elementor-element.elementor-element-4428926 > .elementor-widget-container{margin:0px 0px 0px 0px;padding:0px 0px 0px 0px;}.elementor-6033 .elementor-element.elementor-element-4428926.elementor-element{--align-self:flex-end;}.elementor-6033 .elementor-element.elementor-element-4428926{text-align:end;}.elementor-6033 .elementor-element.elementor-element-4428926 img{width:32%;}}@media(max-width:767px){.elementor-6033 .elementor-element.elementor-element-9e2c1c7{--margin-top:0vw;--margin-bottom:0vw;--margin-left:0vw;--margin-right:0vw;--padding-top:5.2vw;--padding-bottom:0vw;--padding-left:0vw;--padding-right:0vw;}.elementor-6033 .elementor-element.elementor-element-7b46e1c{--width:100%;--flex-direction:row;--container-widget-width:calc( ( 1 - var( --container-widget-flex-grow ) ) * 100% );--container-widget-height:100%;--container-widget-flex-grow:1;--container-widget-align-self:stretch;--flex-wrap-mobile:wrap;--justify-content:flex-start;--align-items:flex-start;--gap:0px 0px;--row-gap:0px;--column-gap:0px;--margin-top:0vw;--margin-bottom:0vw;--margin-left:0vw;--margin-right:0vw;--padding-top:0vw;--padding-bottom:0vw;--padding-left:0vw;--padding-right:0vw;}.elementor-6033 .elementor-element.elementor-element-7b46e1c.e-con{--align-self:flex-start;}.elementor-6033 .elementor-element.elementor-element-481a75a{width:var( --container-widget-width, 66% );max-width:66%;--container-widget-width:66%;--container-widget-flex-grow:0;z-index:1000;}.elementor-6033 .elementor-element.elementor-element-481a75a > .elementor-widget-container{margin:0px 0px 0px 0px;padding:0vw 0vw 0vw 3vw;}.elementor-6033 .elementor-element.elementor-element-481a75a.elementor-element{--align-self:flex-start;}.elementor-6033 .elementor-element.elementor-element-481a75a .elementor-nav-menu .elementor-item{font-size:1.3vw;}.elementor-6033 .elementor-element.elementor-element-481a75a .elementor-nav-menu--main .elementor-item{padding-left:0px;padding-right:0px;padding-top:0px;padding-bottom:0px;}.elementor-6033 .elementor-element.elementor-element-481a75a .elementor-nav-menu--dropdown .elementor-item, .elementor-6033 .elementor-element.elementor-element-481a75a .elementor-nav-menu--dropdown  .elementor-sub-item{font-size:4.2vw;}.elementor-6033 .elementor-element.elementor-element-481a75a .elementor-nav-menu--dropdown a{padding-left:3vw;padding-right:3vw;padding-top:1vh;padding-bottom:1vh;}.elementor-6033 .elementor-element.elementor-element-481a75a .elementor-nav-menu--main > .elementor-nav-menu > li > .elementor-nav-menu--dropdown, .elementor-6033 .elementor-element.elementor-element-481a75a .elementor-nav-menu__container.elementor-nav-menu--dropdown{margin-top:5px !important;}.elementor-6033 .elementor-element.elementor-element-c0803bd{width:var( --container-widget-width, 30% );max-width:30%;--container-widget-width:30%;--container-widget-flex-grow:0;}.elementor-6033 .elementor-element.elementor-element-c0803bd > .elementor-widget-container{margin:1vw 0vw 0vw 0vw;padding:0vw 0vw 0vw 0vw;}.elementor-6033 .elementor-element.elementor-element-c0803bd img{width:83%;}.elementor-6033 .elementor-element.elementor-element-ba91d1b{--width:100%;--justify-content:center;--align-items:center;--container-widget-width:calc( ( 1 - var( --container-widget-flex-grow ) ) * 100% );--margin-top:-23vw;--margin-bottom:-5vw;--margin-left:0vw;--margin-right:0vw;--padding-top:0px;--padding-bottom:0px;--padding-left:0px;--padding-right:0px;}.elementor-6033 .elementor-element.elementor-element-d592489{--margin-top:0vw;--margin-bottom:0vw;--margin-left:0vw;--margin-right:0vw;--padding-top:5.2vw;--padding-bottom:0vw;--padding-left:0vw;--padding-right:0vw;}.elementor-6033 .elementor-element.elementor-element-be6d2cc{--width:100%;--flex-direction:row;--container-widget-width:calc( ( 1 - var( --container-widget-flex-grow ) ) * 100% );--container-widget-height:100%;--container-widget-flex-grow:1;--container-widget-align-self:stretch;--flex-wrap-mobile:wrap;--justify-content:flex-start;--align-items:flex-start;--margin-top:0vw;--margin-bottom:0vw;--margin-left:0vw;--margin-right:0vw;--padding-top:0vw;--padding-bottom:0vw;--padding-left:0vw;--padding-right:0vw;}.elementor-6033 .elementor-element.elementor-element-be6d2cc.e-con{--align-self:flex-start;}.elementor-6033 .elementor-element.elementor-element-a587e79{width:var( --container-widget-width, 63% );max-width:63%;--container-widget-width:63%;--container-widget-flex-grow:0;z-index:1000;}.elementor-6033 .elementor-element.elementor-element-a587e79 > .elementor-widget-container{margin:0px 0px 0px 0px;padding:0vw 0vw 0vw 3vw;}.elementor-6033 .elementor-element.elementor-element-a587e79.elementor-element{--align-self:flex-start;}.elementor-6033 .elementor-element.elementor-element-a587e79 .elementor-nav-menu .elementor-item{font-size:1.3vw;}.elementor-6033 .elementor-element.elementor-element-a587e79 .elementor-nav-menu--main .elementor-item{padding-left:0px;padding-right:0px;padding-top:0px;padding-bottom:0px;}.elementor-6033 .elementor-element.elementor-element-a587e79 .elementor-nav-menu--dropdown .elementor-item, .elementor-6033 .elementor-element.elementor-element-a587e79 .elementor-nav-menu--dropdown  .elementor-sub-item{font-size:4.2vw;}.elementor-6033 .elementor-element.elementor-element-a587e79 .elementor-nav-menu--dropdown a{padding-left:3vw;padding-right:3vw;padding-top:1vh;padding-bottom:1vh;}.elementor-6033 .elementor-element.elementor-element-a587e79 .elementor-nav-menu--main > .elementor-nav-menu > li > .elementor-nav-menu--dropdown, .elementor-6033 .elementor-element.elementor-element-a587e79 .elementor-nav-menu__container.elementor-nav-menu--dropdown{margin-top:5px !important;}.elementor-6033 .elementor-element.elementor-element-003b0ba{--width:100%;--justify-content:center;--align-items:center;--container-widget-width:calc( ( 1 - var( --container-widget-flex-grow ) ) * 100% );--margin-top:-23vw;--margin-bottom:-5vw;--margin-left:0vw;--margin-right:0vw;--padding-top:0px;--padding-bottom:0px;--padding-left:0px;--padding-right:0px;}.elementor-6033 .elementor-element.elementor-element-4428926{width:var( --container-widget-width, 30% );max-width:30%;--container-widget-width:30%;--container-widget-flex-grow:0;}.elementor-6033 .elementor-element.elementor-element-4428926 > .elementor-widget-container{margin:1vw 34vw 0vw -30vw;padding:0vw 0vw 0vw 0vw;}.elementor-6033 .elementor-element.elementor-element-4428926 img{width:97%;}}


		.hfe-skip-link{position:absolute;width:1px;height:1px;margin:-1px;padding:0;border:0;overflow:hidden;clip:rect(0,0,0,0);clip-path:inset(50%);white-space:nowrap;}
		.hfe-skip-link:focus{position:fixed;top:0;inset-inline-start:0;width:auto;height:auto;margin:0;padding:0.75em 1.5em;overflow:visible;clip:auto;clip-path:none;white-space:normal;z-index:100000;background:#fff;color:#0073aa;font-size:14px;text-decoration:underline;border-radius:0 0 3px 0;outline:2px solid #0073aa;outline-offset:-2px;}
	

.elementor-17959 .elementor-element.elementor-element-01ec82b{--display:flex;--flex-direction:row;--container-widget-width:initial;--container-widget-height:100%;--container-widget-flex-grow:1;--container-widget-align-self:stretch;--flex-wrap-mobile:wrap;--gap:0px 0px;--row-gap:0px;--column-gap:0px;--margin-top:0px;--margin-bottom:0px;--margin-left:0px;--margin-right:0px;--padding-top:1.5vw;--padding-bottom:1.5vw;--padding-left:0vw;--padding-right:0vw;--z-index:10000;}.elementor-17959 .elementor-element.elementor-element-01ec82b:not(.elementor-motion-effects-element-type-background), .elementor-17959 .elementor-element.elementor-element-01ec82b > .elementor-motion-effects-container > .elementor-motion-effects-layer{background-color:transparent;background-image:linear-gradient(180deg, #00000099 48%, #00000000 100%);}.elementor-17959 .elementor-element.elementor-element-01ec82b .wcf-image-hover{background-image:none;}.elementor-17959 .elementor-element.elementor-element-11563fa{--display:flex;--flex-direction:column;--container-widget-width:calc( ( 1 - var( --container-widget-flex-grow ) ) * 100% );--container-widget-height:initial;--container-widget-flex-grow:0;--container-widget-align-self:initial;--flex-wrap-mobile:wrap;--justify-content:center;--align-items:flex-end;--margin-top:0px;--margin-bottom:0px;--margin-left:0px;--margin-right:0px;--padding-top:0px;--padding-bottom:0px;--padding-left:0px;--padding-right:0px;}.elementor-17959 .elementor-element.elementor-element-11563fa .wcf-image-hover{background-image:none;}.elementor-widget-wcf--site-logo .widget-image-caption{color:var( --e-global-color-text );font-family:var( --e-global-typography-text-font-family ), Sans-serif;font-weight:var( --e-global-typography-text-font-weight );}.elementor-17959 .elementor-element.elementor-element-6b5a46f > .elementor-widget-container{margin:0vw -3vw 0vw 4vw;padding:0vw 0vw 0vw 0vw;}.elementor-17959 .elementor-element.elementor-element-6b5a46f{text-align:right;}.elementor-17959 .elementor-element.elementor-element-6b5a46f img{width:73%;}.elementor-17959 .elementor-element.elementor-element-143806d{--display:flex;--flex-direction:column;--container-widget-width:calc( ( 1 - var( --container-widget-flex-grow ) ) * 100% );--container-widget-height:initial;--container-widget-flex-grow:0;--container-widget-align-self:initial;--flex-wrap-mobile:wrap;--justify-content:center;--align-items:center;}.elementor-17959 .elementor-element.elementor-element-143806d.e-con{--flex-grow:0;--flex-shrink:0;}.elementor-17959 .elementor-element.elementor-element-143806d .wcf-image-hover{background-image:none;}.elementor-17959 .elementor-element.elementor-element-df73bd8 .desktop-menu-active .sub-menu{background-color:#000000;padding:10px 0px 10px 0px;}.elementor-17959 .elementor-element.elementor-element-df73bd8 .desktop-menu-active .sub-menu .menu-item a{background-color:#000000;font-size:1.1vw;border-style:none;padding:10px 10px 10px 15px;fill:#FFFFFF;color:#FFFFFF;}.elementor-17959 .elementor-element.elementor-element-df73bd8 .desktop-menu-active .sub-menu .menu-item a:hover, .elementor-17959 .elementor-element.elementor-element-df73bd8 .desktop-menu-active .sub-menu .menu-item a:focus{background-color:#FFFFFF;color:#000000;fill:#000000;}.elementor-17959 .elementor-element.elementor-element-df73bd8 .desktop-menu-active .menu-item a{font-family:"Roboto", Sans-serif;font-size:1.1vw;font-weight:600;text-transform:uppercase;fill:#FFFFFF;color:#FFFFFF;}.elementor-17959 .elementor-element.elementor-element-df73bd8 .nav-back-link{gap:50px;}.elementor-17959 .elementor-element.elementor-element-c54568d{--display:flex;--flex-direction:column;--container-widget-width:100%;--container-widget-height:initial;--container-widget-flex-grow:0;--container-widget-align-self:initial;--flex-wrap-mobile:wrap;--margin-top:0px;--margin-bottom:0px;--margin-left:0px;--margin-right:0px;--padding-top:0px;--padding-bottom:0px;--padding-left:0px;--padding-right:0px;}.elementor-17959 .elementor-element.elementor-element-c54568d.e-con{--flex-grow:0;--flex-shrink:0;}.elementor-17959 .elementor-element.elementor-element-c54568d .wcf-image-hover{background-image:none;}.elementor-17959 .elementor-element.elementor-element-3c09be8{--grid-template-columns:repeat(0, auto);width:var( --container-widget-width, 100% );max-width:100%;--container-widget-width:100%;--container-widget-flex-grow:0;--icon-size:1.5vw;--grid-column-gap:5px;--grid-row-gap:0px;}.elementor-17959 .elementor-element.elementor-element-3c09be8 .elementor-widget-container{text-align:right;}.elementor-17959 .elementor-element.elementor-element-3c09be8 .elementor-social-icon{background-color:#000000;--icon-padding:0.5em;}.elementor-17959 .elementor-element.elementor-element-3c09be8 .elementor-social-icon i{color:#FFFFFF;}.elementor-17959 .elementor-element.elementor-element-3c09be8 .elementor-social-icon svg{fill:#FFFFFF;}.elementor-17959 .elementor-element.elementor-element-3c09be8 .elementor-social-icon:hover{background-color:#1F1F1F;}@media(max-width:1366px){.elementor-17959 .elementor-element.elementor-element-3c09be8 > .elementor-widget-container{margin:0px 0px 0px 0px;padding:0px 0px 0px 0px;}}@media(max-width:1200px){.elementor-17959 .elementor-element.elementor-element-01ec82b{--justify-content:center;--align-items:center;--container-widget-width:calc( ( 1 - var( --container-widget-flex-grow ) ) * 100% );}.elementor-17959 .elementor-element.elementor-element-11563fa{--margin-top:0px;--margin-bottom:0px;--margin-left:0px;--margin-right:0px;--padding-top:0px;--padding-bottom:0px;--padding-left:0px;--padding-right:0px;}.elementor-17959 .elementor-element.elementor-element-6b5a46f > .elementor-widget-container{margin:0vw 0vw 0vw 0vw;padding:0vw 0vw 0vw 0vw;}.elementor-17959 .elementor-element.elementor-element-6b5a46f{text-align:right;}.elementor-17959 .elementor-element.elementor-element-143806d{--justify-content:center;--margin-top:0px;--margin-bottom:0px;--margin-left:0px;--margin-right:0px;--padding-top:0px;--padding-bottom:0px;--padding-left:0px;--padding-right:0px;}.elementor-17959 .elementor-element.elementor-element-df73bd8 > .elementor-widget-container{margin:0px 0px 0px 0px;padding:0px 0px 0px 0px;}.elementor-17959 .elementor-element.elementor-element-c54568d{--justify-content:center;--align-items:center;--container-widget-width:calc( ( 1 - var( --container-widget-flex-grow ) ) * 100% );}}@media(max-width:1024px){.elementor-17959 .elementor-element.elementor-element-11563fa{--margin-top:0px;--margin-bottom:0px;--margin-left:0px;--margin-right:0px;--padding-top:0px;--padding-bottom:0px;--padding-left:0px;--padding-right:0px;}.elementor-17959 .elementor-element.elementor-element-6b5a46f > .elementor-widget-container{margin:0px 0px 0px 0px;padding:0px 0px 0px 0px;}.elementor-17959 .elementor-element.elementor-element-6b5a46f img{width:82%;}.elementor-17959 .elementor-element.elementor-element-143806d{--justify-content:center;--align-items:flex-end;--container-widget-width:calc( ( 1 - var( --container-widget-flex-grow ) ) * 100% );--margin-top:0px;--margin-bottom:0px;--margin-left:0px;--margin-right:0px;--padding-top:0vw;--padding-bottom:0vw;--padding-left:0vw;--padding-right:0vw;}.elementor-17959 .elementor-element.elementor-element-143806d.e-con{--align-self:flex-end;}.elementor-17959 .elementor-element.elementor-element-df73bd8{width:var( --container-widget-width, 3.5% );max-width:3.5%;--container-widget-width:3.5%;--container-widget-flex-grow:0;z-index:4;}.elementor-17959 .elementor-element.elementor-element-df73bd8 > .elementor-widget-container{margin:0.5vw 0vw 0vw 0vw;padding:0vw 0vw 0vw 0vw;}}@media(max-width:767px){.elementor-17959 .elementor-element.elementor-element-143806d{--width:67.2%;}.elementor-17959 .elementor-element.elementor-element-df73bd8{z-index:999;}.elementor-17959 .elementor-element.elementor-element-c54568d{--width:179.2%;}.elementor-17959 .elementor-element.elementor-element-3c09be8{--grid-template-columns:repeat(0, auto);--icon-size:6px;--grid-column-gap:5px;}.elementor-17959 .elementor-element.elementor-element-3c09be8 .elementor-widget-container{text-align:right;}.elementor-17959 .elementor-element.elementor-element-3c09be8 .elementor-social-icon{--icon-padding:0em;}}@media(min-width:768px){.elementor-17959 .elementor-element.elementor-element-11563fa{--width:14%;}.elementor-17959 .elementor-element.elementor-element-143806d{--width:70%;}.elementor-17959 .elementor-element.elementor-element-c54568d{--width:15%;}}@media(max-width:1366px) and (min-width:768px){.elementor-17959 .elementor-element.elementor-element-01ec82b{--width:100%;}}@media(max-width:1200px) and (min-width:768px){.elementor-17959 .elementor-element.elementor-element-143806d{--width:67%;}}@media(max-width:1024px) and (min-width:768px){.elementor-17959 .elementor-element.elementor-element-11563fa{--width:24%;}.elementor-17959 .elementor-element.elementor-element-143806d{--width:70%;}}/* Start custom CSS for wcf--nav-menu, class: .elementor-element-df73bd8 */.elementor-17959 .elementor-element.elementor-element-df73bd8{
    position: static;
}
.wcf__nav-menu.desktop-menu-active .menu-item-has-children .sub-menu{
    box-shadow: none;
}


.wcf__nav-menu.desktop-menu-active .menu-item-has-children .sub-menu .sub-menu{
    left: 110% !important;
}

.nav-back-link {
    gap: 10px;
}/* End custom CSS */


				.wcf__nav-menu {
					display: none;
				}
				.wcf__nav-menu svg {
					width: 1em;
					height: 1em;
				}
				.wcf__nav-menu .wcf-submenu-indicator {
					display: inline-flex;
					justify-content: center;
					align-items: center;
					margin-left: auto;
					padding-left: 5px;
				}
				.wcf__nav-menu .wcf-menu-badge {
					display: none;
					font-size: 12px;
					font-weight: 500;
					line-height: 1;
					position: absolute;
					right: 15px;
					padding: 5px 10px;
					border-radius: 5px;
					background-color: var(--badge-bg);
					box-shadow: 0 2px 5px 2px rgba(0, 0, 0, 0.1);
					margin-top: -22px;
				}
				.wcf__nav-menu .wcf-menu-badge:after {
					content: "";
					position: absolute;
					top: 100%;
					left: 50%;
					transform: translateX(-50%);
					border: 5px solid var(--badge-bg);
					border-bottom-color: transparent !important;
					border-inline-end-color: transparent !important;
					border-inline-end-width: 7px;
					border-inline-start-width: 0;
				}
				.wcf__nav-menu .wcf-menu-hamburger {
					margin-left: auto;
					cursor: pointer;
					font-size: 25px;
					padding: 4px 8px;
					border: 1px solid #dee1e7;
					outline: 0;
					background: 0 0;
					line-height: 1;
					display: inline-flex;
					align-items: center;
					justify-content: center;
				}
				.wcf__nav-menu.mobile-menu-active {
					display: block;
				}
				.wcf__nav-menu.mobile-menu-active .wcf-submenu-indicator {
					padding: 8px 10px;
					margin: -8px -10px -8px auto;
				}
				.wcf__nav-menu.mobile-menu-active .wcf-menu-hamburger {
					display: inline-block;
				}
				.wcf__nav-menu.mobile-menu-active .wcf-menu-close {
					align-self: flex-end;
					margin: 10px 10px 10px auto;
					padding: 8px 10px;
					border: 1px solid #555;
					outline: 0;
					background: 0 0;
					font-size: 15px;
					line-height: 1;
					cursor: pointer;
					display: inline-flex;
					align-items: center;
					justify-content: center;
					border-radius: 50%;
					min-width: 40px;
					min-height: 40px;
				}
				.wcf__nav-menu.mobile-menu-active .wcf-menu-overlay {
					position: fixed;
					top: 0;
					left: 0;
					z-index: 1000;
					background-color: rgba(0, 0, 0, 0.5);
					height: 100%;
					width: 100%;
					transition: 0.4s;
					opacity: 0;
					visibility: hidden;
					pointer-events: none; 
				}
				.wcf__nav-menu.mobile-menu-active.wcf-nav-is-toggled .wcf-nav-menu-container {
					transform: translateX(0);
					opacity: 1;            
					visibility: visible;   
					pointer-events: auto;  
				}
				.wcf__nav-menu.mobile-menu-active.wcf-nav-is-toggled .wcf-menu-overlay {
					opacity: 1;
					visibility: visible;
					pointer-events: auto;  
				}
				.wcf__nav-menu.mobile-menu-active .wcf-nav-menu-container {
					display: flex;
					flex-direction: column;
					position: fixed;
					z-index: 1001;
					top: 0;
					bottom: 0;
					width: 250px;
					background-color: #fff;
					overflow-y: auto;
					overflow-x: hidden;
					-webkit-overflow-scrolling: touch;
					transition: 0.45s;              
					height: 100dvh;             
					max-height: 100dvh;          
					opacity: 0;                  
					visibility: hidden;          
					pointer-events: none;
					transform: translateX(-100%);
					left: 0;       
				}
				.wcf__nav-menu.mobile-menu-active .wcf-nav-menu-container .wcf-nav-menu-nav {
					flex: 0 0 100%;
					padding: 0;
					margin: 0;
					order: 1;
				}
				.wcf__nav-menu.mobile-menu-active .menu-item {
					list-style: none;
				}
				.wcf__nav-menu.mobile-menu-active .menu-item:not(:last-child) a {
					border-bottom: solid 1px #dee1e7;
				}
				.wcf__nav-menu.mobile-menu-active .menu-item a {
					text-decoration: none;
					display: flex;
					padding: 0.5em 1em;
					font-size: 1rem;
					line-height: 1.5em;
					transition: 0.4s;
				}
				.wcf__nav-menu.mobile-menu-active .menu-item-has-children .sub-menu {
					position: absolute;
					top: 0;
					left: 0;
					width: 100%;
					height: 100%;
					background: #fff;
					transform: translateX(100%);
					transition: 0.3s;
					visibility: hidden;
					padding: 0;
					margin: 0;
					flex: 0 0 100%;
				}
				.wcf__nav-menu.mobile-menu-active .menu-item-has-children .sub-menu .nav-back-link {
					display: flex;
					align-items: center;
					background-color: #064af3;
					color: #fff;
					border: none !important;
				}
				.wcf__nav-menu.mobile-menu-active .menu-item-has-children.active > .sub-menu {
					transform: translateX(0);
					visibility: visible;
				}
				.wcf__nav-menu.mobile-menu-active .wcf-mega-menu .sub-menu {
					display: none;
				}
				.wcf__nav-menu.mobile-menu-active .wcf-mega-menu .wcf-mega-menu-panel {
					display: none;
					max-width: 100% !important;
					transition: 0.3s;
					opacity: 0;
					visibility: hidden;
				}
				.wcf__nav-menu.mobile-menu-active .wcf-mega-menu.active > .wcf-mega-menu-panel {
					display: block;
					opacity: 1;
					visibility: visible;
				}
				.wcf__nav-menu.mobile-menu-active .wcf-mega-menu.mobile-wp-submenu .wcf-mega-menu-panel {
					display: none !important;
				}
				.wcf__nav-menu.mobile-menu-active .wcf-mega-menu.mobile-wp-submenu .sub-menu {
					display: block;
				}
				.wcf__nav-menu.mobile-menu-active.mobile-menu-right .wcf-nav-menu-container {
					// transform: translateX(100%);
					right: 0;
					left: auto; 
					transform: translateX(0);
				}
				.wcf__nav-menu.mobile-menu-active.mobile-menu-left .wcf-nav-menu-container {
					// transform: translateX(-100%);
					left: 0; 
					transform: translateX(0);
				}
				.wcf__nav-menu.desktop-menu-active {
					display: block;
				}
				.wcf__nav-menu.desktop-menu-active .wcf-menu-close,
				.wcf__nav-menu.desktop-menu-active .wcf-menu-hamburger {
					display: none;
				}
				.wcf__nav-menu.desktop-menu-active .wcf-menu-badge {
					display: block;
				}
				.wcf__nav-menu.desktop-menu-active .wcf-nav-menu-nav {
					display: flex;
					flex-wrap: wrap;
					margin: 0;
					padding: 0;
				}
				.wcf__nav-menu.desktop-menu-active .wcf-nav-menu-nav.menu-layout-vertical {
					flex-direction: column;
				}
				.wcf__nav-menu.desktop-menu-active .wcf-nav-menu-nav.menu-layout-vertical .menu-item-has-children .sub-menu,
				.wcf__nav-menu.desktop-menu-active .wcf-nav-menu-nav.menu-layout-vertical .wcf-mega-menu .wcf-mega-menu-panel {
					left: 100%;
					top: auto;
				}
				.wcf__nav-menu.desktop-menu-active .menu-item {
					list-style: none;
					position: relative;
					white-space: nowrap;
				}
				.wcf__nav-menu.desktop-menu-active .menu-item a {
					position: relative;
					text-decoration: none;
					display: flex;
					padding: 0.5em 1em;
					transition: 0.4s;
					color: #1c1d20;
					fill: #1c1d20;
				}
				.wcf__nav-menu.desktop-menu-active .menu-item a:after {
					content: "";
					position: absolute;
					left: 0;
					transition: transform 0.25s ease-out;
					transform: scaleX(0);
					transform-origin: bottom right;
					height: 2px;
					width: 100%;
					background-color: #3f444b;
					z-index: 2;
				}
				.wcf__nav-menu.desktop-menu-active .menu-item-has-children .sub-menu {
					position: absolute;
					top: 100%;
					left: 0;
					transform: translateY(-10px);
					background: #fff;
					transition: 0.3s;
					padding: 0;
					margin: 0;
					box-shadow: 2px 2px 6px rgba(0, 0, 0, 0.2);
					min-width: 12em;
					z-index: 99;
					opacity: 0;
					visibility: hidden;
				}
				.wcf__nav-menu.desktop-menu-active .menu-item-has-children .sub-menu a {
					border-top: solid 1px #dee1e7;
				}
				.wcf__nav-menu.desktop-menu-active .menu-item-has-children .sub-menu .sub-menu {
					top: 0;
					left: 100%;
				}
				.wcf__nav-menu.desktop-menu-active .menu-item-has-children:not(.wcf-mega-menu):hover > .sub-menu {
					transform: translateY(0);
					opacity: 1;
					visibility: visible;
				}
				.wcf__nav-menu.desktop-menu-active .wcf-mega-menu.mega-position-static {
					position: static !important;
				}
				.wcf__nav-menu.desktop-menu-active .wcf-mega-menu .wcf-mega-menu-panel {
					position: absolute;
					top: 100%;
					left: 0;
					transform: translateY(-10px);
					transition: 0.3s;
					padding: 0;
					margin: 0;
					min-width: 12em;
					z-index: 99;
					opacity: 0;
					visibility: hidden;
				}
				.wcf__nav-menu.desktop-menu-active .wcf-mega-menu:hover > .wcf-mega-menu-panel {
					transform: translateY(0);
					opacity: 1;
					visibility: visible;
				}
				.wcf__nav-menu.desktop-menu-active.hover-pointer-dot a:after {
					width: 6px;
					height: 6px;
					border-radius: 100px;
					bottom: 0;
					left: 50%;
					transform: translateX(-50%) scale(0);
					transform-origin: center;
				}
				.wcf__nav-menu.desktop-menu-active.hover-pointer-dot a:hover:after {
					transform: translateX(-50%) scale(1);
				}
				.wcf__nav-menu.desktop-menu-active.hover-pointer-underline a:after {
					bottom: 0;
				}
				.wcf__nav-menu.desktop-menu-active.hover-pointer-underline a:hover:after {
					transform: scaleX(1);
					transform-origin: bottom left;
				}
				.wcf__nav-menu.desktop-menu-active.hover-pointer-overline a:after {
					top: 0;
				}
				.wcf__nav-menu.desktop-menu-active.hover-pointer-overline a:hover:after {
					transform: scaleX(1);
					transform-origin: bottom left;
				}
				.wcf__nav-menu.desktop-menu-active.hover-pointer-line-through a:after {
					top: 50%;
					transform: translateY(-50%) scaleX(0);
				}
				.wcf__nav-menu.desktop-menu-active.hover-pointer-line-through a:hover:after {
					transform: translateY(-50%) scaleX(1);
					transform-origin: bottom left;
				}
				.wcf__nav-menu.desktop-menu-active.hover-pointer-flip a .menu-text {
					position: relative;
					transition: transform 0.3s;
					transform-origin: 50% 0;
					transform-style: preserve-3d;
				}
				.wcf__nav-menu.desktop-menu-active.hover-pointer-flip a .menu-text:before {
					position: absolute;
					top: 100%;
					left: 0;
					width: 100%;
					height: 100%;
					content: attr(data-text);
					transform: rotateX(-90deg);
					transform-origin: 50% 0;
					text-align: center;
				}
				.wcf__nav-menu.desktop-menu-active.hover-pointer-flip a:hover .menu-text {
					transform: rotateX(90deg) translateY(-12px);
				}

			

.elementor-1386 .elementor-element.elementor-element-13729f5{--display:flex;--flex-direction:column;--container-widget-width:calc( ( 1 - var( --container-widget-flex-grow ) ) * 100% );--container-widget-height:initial;--container-widget-flex-grow:0;--container-widget-align-self:initial;--flex-wrap-mobile:wrap;--justify-content:center;--align-items:center;--margin-top:0px;--margin-bottom:0px;--margin-left:0px;--margin-right:0px;--padding-top:5vw;--padding-bottom:5vw;--padding-left:0vw;--padding-right:0vw;}.elementor-1386 .elementor-element.elementor-element-13729f5:not(.elementor-motion-effects-element-type-background), .elementor-1386 .elementor-element.elementor-element-13729f5 > .elementor-motion-effects-container > .elementor-motion-effects-layer{background-color:#121212;}.elementor-1386 .elementor-element.elementor-element-13729f5 .wcf-image-hover{background-image:none;}.elementor-1386 .elementor-element.elementor-element-708a3cc{--display:flex;--flex-direction:row;--container-widget-width:initial;--container-widget-height:100%;--container-widget-flex-grow:1;--container-widget-align-self:stretch;--flex-wrap-mobile:wrap;--margin-top:0px;--margin-bottom:0px;--margin-left:0px;--margin-right:0px;--padding-top:0px;--padding-bottom:0px;--padding-left:0px;--padding-right:0px;}.elementor-1386 .elementor-element.elementor-element-708a3cc .wcf-image-hover{background-image:none;}.elementor-1386 .elementor-element.elementor-element-7addd77d{--display:flex;--gap:2vw 2vw;--row-gap:2vw;--column-gap:2vw;--margin-top:0px;--margin-bottom:0px;--margin-left:0px;--margin-right:0px;--padding-top:0px;--padding-bottom:0px;--padding-left:0px;--padding-right:0px;}.elementor-1386 .elementor-element.elementor-element-7addd77d .wcf-image-hover{background-image:none;}.elementor-widget-wcf--site-logo .widget-image-caption{color:var( --e-global-color-text );font-family:var( --e-global-typography-text-font-family ), Sans-serif;font-weight:var( --e-global-typography-text-font-weight );}.elementor-1386 .elementor-element.elementor-element-1d8cd9d5 > .elementor-widget-container{margin:0px 0px 0px 0px;padding:0px 0px 0px 0px;}.elementor-1386 .elementor-element.elementor-element-1d8cd9d5 img{width:42%;}.elementor-1386 .elementor-element.elementor-element-6c579561 > .elementor-widget-container{margin:0px 0px 0px 0px;padding:0px 0px 0px 0px;}.elementor-1386 .elementor-element.elementor-element-6c579561 .wcf--social-icons ul{display:flex;flex-direction:row;gap:15px;}.elementor-1386 .elementor-element.elementor-element-6c579561 .wcf-social-icon{color:#9A9A9A;fill:#9A9A9A;--icon-size:18px;}.elementor-1386 .elementor-element.elementor-element-6c579561 .wcf-social-icon:hover, .elementor-1386 .elementor-element.elementor-element-6c579561 .wcf-social-icon:focus{color:#FFFFFF;fill:#FFFFFF;}.elementor-widget-icon-list .elementor-icon-list-item:not(:last-child):after{border-color:var( --e-global-color-text );}.elementor-widget-icon-list .elementor-icon-list-icon i{color:var( --e-global-color-primary );}.elementor-widget-icon-list .elementor-icon-list-icon svg{fill:var( --e-global-color-primary );}.elementor-widget-icon-list .elementor-icon-list-item > .elementor-icon-list-text, .elementor-widget-icon-list .elementor-icon-list-item > a{font-family:var( --e-global-typography-text-font-family ), Sans-serif;font-weight:var( --e-global-typography-text-font-weight );}.elementor-widget-icon-list .elementor-icon-list-text{color:var( --e-global-color-secondary );}.elementor-1386 .elementor-element.elementor-element-45808f0 > .elementor-widget-container{margin:0px 0px 0px 1px;padding:0px 0px 0px 0px;}.elementor-1386 .elementor-element.elementor-element-45808f0{z-index:999;--e-icon-list-icon-size:14px;--icon-vertical-offset:-2px;}.elementor-1386 .elementor-element.elementor-element-45808f0 .elementor-icon-list-icon i{transition:color 0.3s;}.elementor-1386 .elementor-element.elementor-element-45808f0 .elementor-icon-list-icon svg{transition:fill 0.3s;}.elementor-1386 .elementor-element.elementor-element-45808f0 .elementor-icon-list-icon{padding-inline-end:0px;}.elementor-1386 .elementor-element.elementor-element-45808f0 .elementor-icon-list-item > .elementor-icon-list-text, .elementor-1386 .elementor-element.elementor-element-45808f0 .elementor-icon-list-item > a{font-family:"Kanit", Sans-serif;font-size:1.3vw;font-weight:400;line-height:1.4em;}.elementor-1386 .elementor-element.elementor-element-45808f0 .elementor-icon-list-text{color:#BBBBBB;transition:color 0.3s;}.elementor-1386 .elementor-element.elementor-element-45808f0 .elementor-icon-list-item:hover .elementor-icon-list-text{color:#FFFFFF;}.elementor-1386 .elementor-element.elementor-element-3d0bc2db{--display:flex;--margin-top:0px;--margin-bottom:0px;--margin-left:0px;--margin-right:0px;--padding-top:0px;--padding-bottom:0px;--padding-left:0px;--padding-right:0px;}.elementor-1386 .elementor-element.elementor-element-3d0bc2db .wcf-image-hover{background-image:none;}.elementor-1386 .elementor-element.elementor-element-2b63802b{--wcf-duration:1000ms;--wcf-delay:0ms;--wcf-ease:ease;}.elementor-1386 .elementor-element.elementor-element-2b63802b .wcf--title{color:#FFFFFF;font-family:"Teko", Sans-serif;font-size:1.9vw;font-weight:600;text-transform:uppercase;line-height:28.5px;}.elementor-1386 .elementor-element.elementor-element-2b63802b .wcf--title .highlight{color:#f00000;}.elementor-1386 .elementor-element.elementor-element-8a68bcc{--wcf-duration:1000ms;--wcf-delay:0ms;--wcf-ease:ease;width:var( --container-widget-width, 94% );max-width:94%;--container-widget-width:94%;--container-widget-flex-grow:0;}.elementor-1386 .elementor-element.elementor-element-8a68bcc .wcf--text{color:#999999;}.elementor-1386 .elementor-element.elementor-element-8a68bcc .wcf--text, .elementor-1386 .elementor-element.elementor-element-8a68bcc .wcf--text *{font-family:"Kanit", Sans-serif;font-size:1.2vw;font-weight:500;line-height:1.5em;}.elementor-1386 .elementor-element.elementor-element-13ef23df{--display:flex;--flex-direction:column;--container-widget-width:calc( ( 1 - var( --container-widget-flex-grow ) ) * 100% );--container-widget-height:initial;--container-widget-flex-grow:0;--container-widget-align-self:initial;--flex-wrap-mobile:wrap;--align-items:flex-start;--padding-top:0vw;--padding-bottom:0vw;--padding-left:3vw;--padding-right:0vw;}.elementor-1386 .elementor-element.elementor-element-13ef23df .wcf-image-hover{background-image:none;}.elementor-1386 .elementor-element.elementor-element-234e1291{--wcf-duration:1000ms;--wcf-delay:0ms;--wcf-ease:ease;}.elementor-1386 .elementor-element.elementor-element-234e1291 .wcf--title{color:#FFFFFF;font-family:"Teko", Sans-serif;font-size:1.9vw;font-weight:600;line-height:28.5px;}.elementor-1386 .elementor-element.elementor-element-234e1291 .wcf--title .highlight{color:#f00000;}.elementor-1386 .elementor-element.elementor-element-17fab581 .elementor-icon-list-items:not(.elementor-inline-items) .elementor-icon-list-item:not(:last-child){padding-block-end:calc(0.5em/2);}.elementor-1386 .elementor-element.elementor-element-17fab581 .elementor-icon-list-items:not(.elementor-inline-items) .elementor-icon-list-item:not(:first-child){margin-block-start:calc(0.5em/2);}.elementor-1386 .elementor-element.elementor-element-17fab581 .elementor-icon-list-items.elementor-inline-items .elementor-icon-list-item{margin-inline:calc(0.5em/2);}.elementor-1386 .elementor-element.elementor-element-17fab581 .elementor-icon-list-items.elementor-inline-items{margin-inline:calc(-0.5em/2);}.elementor-1386 .elementor-element.elementor-element-17fab581 .elementor-icon-list-items.elementor-inline-items .elementor-icon-list-item:after{inset-inline-end:calc(-0.5em/2);}.elementor-1386 .elementor-element.elementor-element-17fab581 .elementor-icon-list-icon i{transition:color 0.3s;}.elementor-1386 .elementor-element.elementor-element-17fab581 .elementor-icon-list-icon svg{transition:fill 0.3s;}.elementor-1386 .elementor-element.elementor-element-17fab581{--icon-vertical-offset:0px;}.elementor-1386 .elementor-element.elementor-element-17fab581 .elementor-icon-list-item > .elementor-icon-list-text, .elementor-1386 .elementor-element.elementor-element-17fab581 .elementor-icon-list-item > a{font-family:"Kanit", Sans-serif;font-size:1.2vw;text-transform:capitalize;}.elementor-1386 .elementor-element.elementor-element-17fab581 .elementor-icon-list-text{color:#666666;transition:color 0.3s;}.elementor-1386 .elementor-element.elementor-element-17fab581 .elementor-icon-list-item:hover .elementor-icon-list-text{color:#FFFFFF;}.elementor-1386 .elementor-element.elementor-element-20d1018e{--display:flex;--gap:0px 0px;--row-gap:0px;--column-gap:0px;--margin-top:0px;--margin-bottom:0px;--margin-left:0px;--margin-right:0px;--padding-top:0px;--padding-bottom:0px;--padding-left:0px;--padding-right:0px;}.elementor-1386 .elementor-element.elementor-element-20d1018e .wcf-image-hover{background-image:none;}.elementor-1386 .elementor-element.elementor-element-5ff57893{--wcf-duration:1000ms;--wcf-delay:0ms;--wcf-ease:ease;}.elementor-1386 .elementor-element.elementor-element-5ff57893 .wcf--title{color:#FFFFFF;font-family:"Teko", Sans-serif;font-size:1.9vw;font-weight:600;text-transform:uppercase;line-height:28.5px;}.elementor-1386 .elementor-element.elementor-element-5ff57893 .wcf--title .highlight{color:#f00000;}.elementor-1386 .elementor-element.elementor-element-ef3e567{--wcf-duration:1000ms;--wcf-delay:0ms;--wcf-ease:ease;width:var( --container-widget-width, 97% );max-width:97%;--container-widget-width:97%;--container-widget-flex-grow:0;}.elementor-1386 .elementor-element.elementor-element-ef3e567 > .elementor-widget-container{margin:0px 0px 0px 0px;padding:1vw 0vw 0vw 0vw;}.elementor-1386 .elementor-element.elementor-element-ef3e567 .wcf--text{color:#666666;text-shadow:0px 0px 10px rgba(0,0,0,0.3);}.elementor-1386 .elementor-element.elementor-element-ef3e567 .wcf--text, .elementor-1386 .elementor-element.elementor-element-ef3e567 .wcf--text *{font-family:"Kanit", Sans-serif;font-size:1.2vw;font-weight:400;line-height:1.6em;}.elementor-1386 .elementor-element.elementor-element-ef3e567 .wcf--text a:hover,.elementor-1386 .elementor-element.elementor-element-ef3e567 .wcf--text a:focus{color:#FFFFFF !important;}.elementor-1386 .elementor-element.elementor-element-4f0c2c9e > .elementor-widget-container{margin:0px 0px 0px 0px;padding:0vw 0vw 0.7vw 0vw;}.elementor-1386 .elementor-element.elementor-element-4f0c2c9e .elementor-icon-list-icon i{transition:color 0.3s;}.elementor-1386 .elementor-element.elementor-element-4f0c2c9e .elementor-icon-list-icon svg{transition:fill 0.3s;}.elementor-1386 .elementor-element.elementor-element-4f0c2c9e{--e-icon-list-icon-size:14px;--icon-vertical-offset:0px;}.elementor-1386 .elementor-element.elementor-element-4f0c2c9e .elementor-icon-list-item > .elementor-icon-list-text, .elementor-1386 .elementor-element.elementor-element-4f0c2c9e .elementor-icon-list-item > a{font-family:"Kanit", Sans-serif;font-size:1.3vw;font-weight:400;line-height:23.5px;}.elementor-1386 .elementor-element.elementor-element-4f0c2c9e .elementor-icon-list-text{color:#666666;transition:color 0.3s;}.elementor-1386 .elementor-element.elementor-element-4f0c2c9e .elementor-icon-list-item:hover .elementor-icon-list-text{color:#FFFFFF;}.elementor-1386 .elementor-element.elementor-element-4858f99f > .elementor-widget-container{margin:0px 0px 0px 0px;}.elementor-1386 .elementor-element.elementor-element-4858f99f .elementor-icon-list-icon i{transition:color 0.3s;}.elementor-1386 .elementor-element.elementor-element-4858f99f .elementor-icon-list-icon svg{transition:fill 0.3s;}.elementor-1386 .elementor-element.elementor-element-4858f99f{--e-icon-list-icon-size:14px;--icon-vertical-offset:0px;}.elementor-1386 .elementor-element.elementor-element-4858f99f .elementor-icon-list-item > .elementor-icon-list-text, .elementor-1386 .elementor-element.elementor-element-4858f99f .elementor-icon-list-item > a{font-family:"Kanit", Sans-serif;font-size:1.3vw;font-weight:400;line-height:23.5px;}.elementor-1386 .elementor-element.elementor-element-4858f99f .elementor-icon-list-text{color:#666666;transition:color 0.3s;}.elementor-1386 .elementor-element.elementor-element-4858f99f .elementor-icon-list-item:hover .elementor-icon-list-text{color:#FFFFFF;}.elementor-1386 .elementor-element.elementor-element-49f74ea{--display:flex;--flex-direction:column;--container-widget-width:calc( ( 1 - var( --container-widget-flex-grow ) ) * 100% );--container-widget-height:initial;--container-widget-flex-grow:0;--container-widget-align-self:initial;--flex-wrap-mobile:wrap;--justify-content:center;--align-items:center;--margin-top:0px;--margin-bottom:0px;--margin-left:0px;--margin-right:0px;--padding-top:5vw;--padding-bottom:5vw;--padding-left:0vw;--padding-right:0vw;}.elementor-1386 .elementor-element.elementor-element-49f74ea:not(.elementor-motion-effects-element-type-background), .elementor-1386 .elementor-element.elementor-element-49f74ea > .elementor-motion-effects-container > .elementor-motion-effects-layer{background-color:#121212;}.elementor-1386 .elementor-element.elementor-element-49f74ea .wcf-image-hover{background-image:none;}.elementor-1386 .elementor-element.elementor-element-be5d338{--display:flex;--flex-direction:row;--container-widget-width:initial;--container-widget-height:100%;--container-widget-flex-grow:1;--container-widget-align-self:stretch;--flex-wrap-mobile:wrap;--margin-top:0px;--margin-bottom:0px;--margin-left:0px;--margin-right:0px;--padding-top:0px;--padding-bottom:0px;--padding-left:0px;--padding-right:0px;}.elementor-1386 .elementor-element.elementor-element-be5d338 .wcf-image-hover{background-image:none;}.elementor-1386 .elementor-element.elementor-element-7b03cf1{--display:flex;--gap:2vw 2vw;--row-gap:2vw;--column-gap:2vw;--margin-top:0px;--margin-bottom:0px;--margin-left:0px;--margin-right:0px;--padding-top:0px;--padding-bottom:0px;--padding-left:0px;--padding-right:0px;}.elementor-1386 .elementor-element.elementor-element-7b03cf1 .wcf-image-hover{background-image:none;}.elementor-1386 .elementor-element.elementor-element-117b99a > .elementor-widget-container{margin:0px 0px 0px 0px;padding:0px 0px 0px 0px;}.elementor-1386 .elementor-element.elementor-element-117b99a img{width:42%;}.elementor-1386 .elementor-element.elementor-element-e34a3a5{--display:flex;--margin-top:0px;--margin-bottom:0px;--margin-left:0px;--margin-right:0px;--padding-top:0px;--padding-bottom:0px;--padding-left:0px;--padding-right:0px;}.elementor-1386 .elementor-element.elementor-element-e34a3a5 .wcf-image-hover{background-image:none;}.elementor-1386 .elementor-element.elementor-element-9adfccc{--wcf-duration:1000ms;--wcf-delay:0ms;--wcf-ease:ease;width:var( --container-widget-width, 310px );max-width:310px;--container-widget-width:310px;--container-widget-flex-grow:0;}.elementor-1386 .elementor-element.elementor-element-9adfccc .wcf--text{color:#999999;}.elementor-1386 .elementor-element.elementor-element-9adfccc .wcf--text, .elementor-1386 .elementor-element.elementor-element-9adfccc .wcf--text *{font-family:"Kanit", Sans-serif;font-size:1.2vw;font-weight:500;line-height:23.5px;}.elementor-widget-form .elementor-field-group > label, .elementor-widget-form .elementor-field-subgroup label{color:var( --e-global-color-text );}.elementor-widget-form .elementor-field-group > label{font-family:var( --e-global-typography-text-font-family ), Sans-serif;font-weight:var( --e-global-typography-text-font-weight );}.elementor-widget-form .elementor-field-type-html{color:var( --e-global-color-text );font-family:var( --e-global-typography-text-font-family ), Sans-serif;font-weight:var( --e-global-typography-text-font-weight );}.elementor-widget-form .elementor-field-group .elementor-field{color:var( --e-global-color-text );}.elementor-widget-form .elementor-field-group .elementor-field, .elementor-widget-form .elementor-field-subgroup label{font-family:var( --e-global-typography-text-font-family ), Sans-serif;font-weight:var( --e-global-typography-text-font-weight );}.elementor-widget-form .elementor-button{font-family:var( --e-global-typography-accent-font-family ), Sans-serif;font-weight:var( --e-global-typography-accent-font-weight );}.elementor-widget-form .e-form__buttons__wrapper__button-next{background-color:var( --e-global-color-accent );}.elementor-widget-form .elementor-button[type="submit"]{background-color:var( --e-global-color-accent );}.elementor-widget-form .e-form__buttons__wrapper__button-previous{background-color:var( --e-global-color-accent );}.elementor-widget-form .elementor-message{font-family:var( --e-global-typography-text-font-family ), Sans-serif;font-weight:var( --e-global-typography-text-font-weight );}.elementor-widget-form .e-form__indicators__indicator, .elementor-widget-form .e-form__indicators__indicator__label{font-family:var( --e-global-typography-accent-font-family ), Sans-serif;font-weight:var( --e-global-typography-accent-font-weight );}.elementor-widget-form{--e-form-steps-indicator-inactive-primary-color:var( --e-global-color-text );--e-form-steps-indicator-active-primary-color:var( --e-global-color-accent );--e-form-steps-indicator-completed-primary-color:var( --e-global-color-accent );--e-form-steps-indicator-progress-color:var( --e-global-color-accent );--e-form-steps-indicator-progress-background-color:var( --e-global-color-text );--e-form-steps-indicator-progress-meter-color:var( --e-global-color-text );}.elementor-widget-form .e-form__indicators__indicator__progress__meter{font-family:var( --e-global-typography-accent-font-family ), Sans-serif;font-weight:var( --e-global-typography-accent-font-weight );}.elementor-1386 .elementor-element.elementor-element-449b258 .elementor-field-group{padding-right:calc( 0.6em/2 );padding-left:calc( 0.6em/2 );margin-bottom:0.2em;}.elementor-1386 .elementor-element.elementor-element-449b258 .elementor-form-fields-wrapper{margin-left:calc( -0.6em/2 );margin-right:calc( -0.6em/2 );margin-bottom:-0.2em;}.elementor-1386 .elementor-element.elementor-element-449b258 .elementor-field-group.recaptcha_v3-bottomleft, .elementor-1386 .elementor-element.elementor-element-449b258 .elementor-field-group.recaptcha_v3-bottomright{margin-bottom:0;}body.rtl .elementor-1386 .elementor-element.elementor-element-449b258 .elementor-labels-inline .elementor-field-group > label{padding-left:0px;}body:not(.rtl) .elementor-1386 .elementor-element.elementor-element-449b258 .elementor-labels-inline .elementor-field-group > label{padding-right:0px;}body .elementor-1386 .elementor-element.elementor-element-449b258 .elementor-labels-above .elementor-field-group > label{padding-bottom:0px;}.elementor-1386 .elementor-element.elementor-element-449b258 .elementor-field-group > label{font-family:"Roboto", Sans-serif;font-weight:400;}.elementor-1386 .elementor-element.elementor-element-449b258 .elementor-field-type-html{padding-bottom:0px;font-family:"Roboto", Sans-serif;font-weight:400;}.elementor-1386 .elementor-element.elementor-element-449b258 .elementor-field-group .elementor-field, .elementor-1386 .elementor-element.elementor-element-449b258 .elementor-field-subgroup label{font-family:"Roboto", Sans-serif;font-size:1.1vw;font-weight:400;}.elementor-1386 .elementor-element.elementor-element-449b258 .elementor-field-group .elementor-field:not(.elementor-select-wrapper){background-color:#ffffff;}.elementor-1386 .elementor-element.elementor-element-449b258 .elementor-field-group .elementor-select-wrapper select{background-color:#ffffff;}.elementor-1386 .elementor-element.elementor-element-449b258 .elementor-button{font-family:"Roboto", Sans-serif;font-size:1.3vw;font-weight:500;}.elementor-1386 .elementor-element.elementor-element-449b258 .e-form__buttons__wrapper__button-next{color:#ffffff;}.elementor-1386 .elementor-element.elementor-element-449b258 .elementor-button[type="submit"]{color:#ffffff;}.elementor-1386 .elementor-element.elementor-element-449b258 .elementor-button[type="submit"] svg *{fill:#ffffff;}.elementor-1386 .elementor-element.elementor-element-449b258 .e-form__buttons__wrapper__button-previous{color:#ffffff;}.elementor-1386 .elementor-element.elementor-element-449b258 .e-form__buttons__wrapper__button-next:hover{background-color:#393939;color:#ffffff;}.elementor-1386 .elementor-element.elementor-element-449b258 .elementor-button[type="submit"]:hover{background-color:#393939;color:#ffffff;}.elementor-1386 .elementor-element.elementor-element-449b258 .elementor-button[type="submit"]:hover svg *{fill:#ffffff;}.elementor-1386 .elementor-element.elementor-element-449b258 .e-form__buttons__wrapper__button-previous:hover{color:#ffffff;}.elementor-1386 .elementor-element.elementor-element-449b258 .elementor-message{font-family:"Roboto", Sans-serif;font-size:1.1vw;font-weight:400;}.elementor-1386 .elementor-element.elementor-element-449b258 .e-form__indicators__indicator, .elementor-1386 .elementor-element.elementor-element-449b258 .e-form__indicators__indicator__label{font-family:"Roboto", Sans-serif;font-size:1.1vw;font-weight:500;}.elementor-1386 .elementor-element.elementor-element-449b258{--e-form-steps-indicators-spacing:20px;--e-form-steps-indicator-padding:30px;--e-form-steps-indicator-inactive-secondary-color:#ffffff;--e-form-steps-indicator-active-secondary-color:#ffffff;--e-form-steps-indicator-completed-secondary-color:#ffffff;--e-form-steps-divider-width:1px;--e-form-steps-divider-gap:10px;}.elementor-1386 .elementor-element.elementor-element-bb475ec{--display:flex;--flex-direction:column;--container-widget-width:calc( ( 1 - var( --container-widget-flex-grow ) ) * 100% );--container-widget-height:initial;--container-widget-flex-grow:0;--container-widget-align-self:initial;--flex-wrap-mobile:wrap;--align-items:flex-start;--padding-top:0vw;--padding-bottom:0vw;--padding-left:3vw;--padding-right:0vw;}.elementor-1386 .elementor-element.elementor-element-bb475ec .wcf-image-hover{background-image:none;}.elementor-1386 .elementor-element.elementor-element-cbbe166{--wcf-duration:1000ms;--wcf-delay:0ms;--wcf-ease:ease;}.elementor-1386 .elementor-element.elementor-element-cbbe166 .wcf--title{color:#FFFFFF;font-family:"Teko", Sans-serif;font-size:1.9vw;font-weight:600;line-height:28.5px;}.elementor-1386 .elementor-element.elementor-element-cbbe166 .wcf--title .highlight{color:#f00000;}.elementor-1386 .elementor-element.elementor-element-de20c35 .elementor-icon-list-items:not(.elementor-inline-items) .elementor-icon-list-item:not(:last-child){padding-block-end:calc(0.5em/2);}.elementor-1386 .elementor-element.elementor-element-de20c35 .elementor-icon-list-items:not(.elementor-inline-items) .elementor-icon-list-item:not(:first-child){margin-block-start:calc(0.5em/2);}.elementor-1386 .elementor-element.elementor-element-de20c35 .elementor-icon-list-items.elementor-inline-items .elementor-icon-list-item{margin-inline:calc(0.5em/2);}.elementor-1386 .elementor-element.elementor-element-de20c35 .elementor-icon-list-items.elementor-inline-items{margin-inline:calc(-0.5em/2);}.elementor-1386 .elementor-element.elementor-element-de20c35 .elementor-icon-list-items.elementor-inline-items .elementor-icon-list-item:after{inset-inline-end:calc(-0.5em/2);}.elementor-1386 .elementor-element.elementor-element-de20c35 .elementor-icon-list-icon i{transition:color 0.3s;}.elementor-1386 .elementor-element.elementor-element-de20c35 .elementor-icon-list-icon svg{transition:fill 0.3s;}.elementor-1386 .elementor-element.elementor-element-de20c35{--icon-vertical-offset:0px;}.elementor-1386 .elementor-element.elementor-element-de20c35 .elementor-icon-list-item > .elementor-icon-list-text, .elementor-1386 .elementor-element.elementor-element-de20c35 .elementor-icon-list-item > a{font-family:"Kanit", Sans-serif;font-size:1.2vw;text-transform:capitalize;}.elementor-1386 .elementor-element.elementor-element-de20c35 .elementor-icon-list-text{color:#8D8D8D;transition:color 0.3s;}.elementor-1386 .elementor-element.elementor-element-de20c35 .elementor-icon-list-item:hover .elementor-icon-list-text{color:#FFFFFF;}.elementor-1386 .elementor-element.elementor-element-dbff959{--display:flex;--gap:0px 0px;--row-gap:0px;--column-gap:0px;--margin-top:0px;--margin-bottom:0px;--margin-left:0px;--margin-right:0px;--padding-top:0px;--padding-bottom:0px;--padding-left:0px;--padding-right:0px;}.elementor-1386 .elementor-element.elementor-element-dbff959 .wcf-image-hover{background-image:none;}.elementor-1386 .elementor-element.elementor-element-a4b8994{--wcf-duration:1000ms;--wcf-delay:0ms;--wcf-ease:ease;}.elementor-1386 .elementor-element.elementor-element-a4b8994 .wcf--title{color:#FFFFFF;font-family:"Teko", Sans-serif;font-size:1.9vw;font-weight:600;text-transform:uppercase;line-height:28.5px;}.elementor-1386 .elementor-element.elementor-element-a4b8994 .wcf--title .highlight{color:#f00000;}.elementor-1386 .elementor-element.elementor-element-53ba325{--wcf-duration:1000ms;--wcf-delay:0ms;--wcf-ease:ease;width:var( --container-widget-width, 72% );max-width:72%;--container-widget-width:72%;--container-widget-flex-grow:0;}.elementor-1386 .elementor-element.elementor-element-53ba325 > .elementor-widget-container{margin:0px 0px 0px 0px;padding:1vw 0vw 0vw 0vw;}.elementor-1386 .elementor-element.elementor-element-53ba325 .wcf--text{color:#9B9B9B;}.elementor-1386 .elementor-element.elementor-element-53ba325 .wcf--text, .elementor-1386 .elementor-element.elementor-element-53ba325 .wcf--text *{font-family:"Kanit", Sans-serif;font-size:1.2vw;font-weight:400;line-height:23.5px;}.elementor-1386 .elementor-element.elementor-element-53ba325 .wcf--text a:hover,.elementor-1386 .elementor-element.elementor-element-53ba325 .wcf--text a:focus{color:#FFFFFF !important;}.elementor-1386 .elementor-element.elementor-element-687b393 > .elementor-widget-container{margin:0px 0px 0px 0px;padding:0vw 0vw 0.7vw 0vw;}.elementor-1386 .elementor-element.elementor-element-687b393 .elementor-icon-list-icon i{transition:color 0.3s;}.elementor-1386 .elementor-element.elementor-element-687b393 .elementor-icon-list-icon svg{transition:fill 0.3s;}.elementor-1386 .elementor-element.elementor-element-687b393{--e-icon-list-icon-size:14px;--icon-vertical-offset:0px;}.elementor-1386 .elementor-element.elementor-element-687b393 .elementor-icon-list-item > .elementor-icon-list-text, .elementor-1386 .elementor-element.elementor-element-687b393 .elementor-icon-list-item > a{font-family:"Kanit", Sans-serif;font-size:1.3vw;font-weight:400;line-height:23.5px;}.elementor-1386 .elementor-element.elementor-element-687b393 .elementor-icon-list-text{color:#9B9B9B;transition:color 0.3s;}.elementor-1386 .elementor-element.elementor-element-687b393 .elementor-icon-list-item:hover .elementor-icon-list-text{color:#FFFFFF;}.elementor-1386 .elementor-element.elementor-element-0bea3e6 > .elementor-widget-container{margin:0px 0px 0px 0px;}.elementor-1386 .elementor-element.elementor-element-0bea3e6 .elementor-icon-list-icon i{transition:color 0.3s;}.elementor-1386 .elementor-element.elementor-element-0bea3e6 .elementor-icon-list-icon svg{transition:fill 0.3s;}.elementor-1386 .elementor-element.elementor-element-0bea3e6{--e-icon-list-icon-size:14px;--icon-vertical-offset:0px;}.elementor-1386 .elementor-element.elementor-element-0bea3e6 .elementor-icon-list-item > .elementor-icon-list-text, .elementor-1386 .elementor-element.elementor-element-0bea3e6 .elementor-icon-list-item > a{font-family:"Kanit", Sans-serif;font-size:16px;font-weight:400;line-height:23.5px;}.elementor-1386 .elementor-element.elementor-element-0bea3e6 .elementor-icon-list-text{color:#9B9B9B;transition:color 0.3s;}.elementor-1386 .elementor-element.elementor-element-0bea3e6 .elementor-icon-list-item:hover .elementor-icon-list-text{color:#FFFFFF;}.elementor-1386 .elementor-element.elementor-element-827339d{--display:flex;}.elementor-1386 .elementor-element.elementor-element-827339d .wcf-image-hover{background-image:none;}.elementor-1386 .elementor-element.elementor-element-18bfa81{--wcf-duration:1000ms;--wcf-delay:0ms;--wcf-ease:ease;}.elementor-1386 .elementor-element.elementor-element-18bfa81 .wcf--title{color:#FFFFFF;font-family:"Teko", Sans-serif;font-size:1.9vw;font-weight:600;text-transform:uppercase;line-height:28.5px;}.elementor-1386 .elementor-element.elementor-element-18bfa81 .wcf--title .highlight{color:#f00000;}.elementor-1386 .elementor-element.elementor-element-f301f1b > .elementor-widget-container{margin:0px 0px 0px 1px;padding:0px 0px 0px 0px;}.elementor-1386 .elementor-element.elementor-element-f301f1b{z-index:999;--e-icon-list-icon-size:14px;--icon-vertical-offset:-2px;}.elementor-1386 .elementor-element.elementor-element-f301f1b .elementor-icon-list-icon i{transition:color 0.3s;}.elementor-1386 .elementor-element.elementor-element-f301f1b .elementor-icon-list-icon svg{transition:fill 0.3s;}.elementor-1386 .elementor-element.elementor-element-f301f1b .elementor-icon-list-icon{padding-inline-end:0px;}.elementor-1386 .elementor-element.elementor-element-f301f1b .elementor-icon-list-item > .elementor-icon-list-text, .elementor-1386 .elementor-element.elementor-element-f301f1b .elementor-icon-list-item > a{font-family:"Kanit", Sans-serif;font-size:1.3vw;font-weight:400;line-height:1.4em;}.elementor-1386 .elementor-element.elementor-element-f301f1b .elementor-icon-list-text{color:#BBBBBB;transition:color 0.3s;}.elementor-1386 .elementor-element.elementor-element-f301f1b .elementor-icon-list-item:hover .elementor-icon-list-text{color:#FFFFFF;}.elementor-1386 .elementor-element.elementor-element-38c77ca > .elementor-widget-container{margin:0px 0px 0px 0px;padding:0px 0px 0px 0px;}.elementor-1386 .elementor-element.elementor-element-38c77ca .wcf--social-icons ul{display:flex;flex-direction:row;gap:15px;}.elementor-1386 .elementor-element.elementor-element-38c77ca .wcf-social-icon{color:#9A9A9A;fill:#9A9A9A;--icon-size:18px;}.elementor-1386 .elementor-element.elementor-element-38c77ca .wcf-social-icon:hover, .elementor-1386 .elementor-element.elementor-element-38c77ca .wcf-social-icon:focus{color:#FFFFFF;fill:#FFFFFF;}.elementor-1386 .elementor-element.elementor-element-23b11d2{--display:flex;--flex-direction:column;--container-widget-width:100%;--container-widget-height:initial;--container-widget-flex-grow:0;--container-widget-align-self:initial;--flex-wrap-mobile:wrap;--margin-top:0px;--margin-bottom:0px;--margin-left:0px;--margin-right:0px;--padding-top:0px;--padding-bottom:0px;--padding-left:0px;--padding-right:0px;}.elementor-1386 .elementor-element.elementor-element-23b11d2:not(.elementor-motion-effects-element-type-background), .elementor-1386 .elementor-element.elementor-element-23b11d2 > .elementor-motion-effects-container > .elementor-motion-effects-layer{background-color:#000000;}.elementor-1386 .elementor-element.elementor-element-23b11d2 .wcf-image-hover{background-image:none;}.elementor-1386 .elementor-element.elementor-element-44fb7d3{--display:flex;--margin-top:0px;--margin-bottom:0px;--margin-left:0px;--margin-right:0px;--padding-top:2vw;--padding-bottom:1vw;--padding-left:0vw;--padding-right:0vw;}.elementor-1386 .elementor-element.elementor-element-44fb7d3 .wcf-image-hover{background-image:none;}.elementor-widget-text-editor{font-family:var( --e-global-typography-text-font-family ), Sans-serif;font-weight:var( --e-global-typography-text-font-weight );color:var( --e-global-color-text );}.elementor-widget-text-editor.elementor-drop-cap-view-stacked .elementor-drop-cap{background-color:var( --e-global-color-primary );}.elementor-widget-text-editor.elementor-drop-cap-view-framed .elementor-drop-cap, .elementor-widget-text-editor.elementor-drop-cap-view-default .elementor-drop-cap{color:var( --e-global-color-primary );border-color:var( --e-global-color-primary );}.elementor-1386 .elementor-element.elementor-element-a4cd6b5{--wcf-duration:1000ms;--wcf-delay:0ms;--wcf-ease:ease;text-align:center;font-family:"Roboto", Sans-serif;font-size:1.3vw;font-weight:400;color:#FFFFFF;}.elementor-1386 .elementor-element.elementor-element-a4cd6b5 > .elementor-widget-container{margin:0px 0px 0px 0px;padding:0px 0px 0px 0px;}@media(max-width:1366px){.elementor-1386 .elementor-element.elementor-element-13729f5{--margin-top:0px;--margin-bottom:0px;--margin-left:0px;--margin-right:0px;--padding-top:5vw;--padding-bottom:5vw;--padding-left:0vw;--padding-right:0vw;}.elementor-1386 .elementor-element.elementor-element-7addd77d{--margin-top:0px;--margin-bottom:0px;--margin-left:0px;--margin-right:0px;--padding-top:0px;--padding-bottom:0px;--padding-left:0px;--padding-right:0px;}.elementor-1386 .elementor-element.elementor-element-45808f0 > .elementor-widget-container{margin:0px 0px 0px 0px;padding:0px 0px 0px 0px;}.elementor-1386 .elementor-element.elementor-element-45808f0 .elementor-icon-list-item > .elementor-icon-list-text, .elementor-1386 .elementor-element.elementor-element-45808f0 .elementor-icon-list-item > a{font-size:1.1vw;line-height:1.7em;}.elementor-1386 .elementor-element.elementor-element-13ef23df{--padding-top:0vw;--padding-bottom:0vw;--padding-left:1.5vw;--padding-right:0vw;}.elementor-1386 .elementor-element.elementor-element-17fab581 > .elementor-widget-container{margin:0px 0px 0px 0px;padding:0px 0px 0px 0px;}.elementor-1386 .elementor-element.elementor-element-4f0c2c9e > .elementor-widget-container{padding:0vw 0vw 1vw 0vw;}.elementor-1386 .elementor-element.elementor-element-4858f99f > .elementor-widget-container{padding:0px 0px 0px 0px;}.elementor-1386 .elementor-element.elementor-element-4858f99f .elementor-icon-list-item > .elementor-icon-list-text, .elementor-1386 .elementor-element.elementor-element-4858f99f .elementor-icon-list-item > a{font-size:1.3vw;}.elementor-1386 .elementor-element.elementor-element-49f74ea{--margin-top:0px;--margin-bottom:0px;--margin-left:0px;--margin-right:0px;--padding-top:5vw;--padding-bottom:5vw;--padding-left:0vw;--padding-right:0vw;}.elementor-1386 .elementor-element.elementor-element-7b03cf1{--margin-top:0px;--margin-bottom:0px;--margin-left:0px;--margin-right:0px;--padding-top:0px;--padding-bottom:0px;--padding-left:0px;--padding-right:0px;}.elementor-1386 .elementor-element.elementor-element-bb475ec{--padding-top:0vw;--padding-bottom:0vw;--padding-left:1.5vw;--padding-right:0vw;}.elementor-1386 .elementor-element.elementor-element-de20c35 > .elementor-widget-container{margin:0px 0px 0px 0px;padding:0px 0px 0px 0px;}.elementor-1386 .elementor-element.elementor-element-f301f1b > .elementor-widget-container{margin:0px 0px 0px 0px;padding:0px 0px 0px 0px;}.elementor-1386 .elementor-element.elementor-element-f301f1b .elementor-icon-list-item > .elementor-icon-list-text, .elementor-1386 .elementor-element.elementor-element-f301f1b .elementor-icon-list-item > a{font-size:1.1vw;line-height:1.7em;}}@media(max-width:1200px){.elementor-1386 .elementor-element.elementor-element-45808f0 > .elementor-widget-container{margin:0px 0px 0px 0px;padding:0px 0px 0px 0px;}.elementor-1386 .elementor-element.elementor-element-45808f0 .elementor-icon-list-item > .elementor-icon-list-text, .elementor-1386 .elementor-element.elementor-element-45808f0 .elementor-icon-list-item > a{line-height:1.9em;}.elementor-1386 .elementor-element.elementor-element-2b63802b .wcf--title{font-size:2vw;}.elementor-1386 .elementor-element.elementor-element-8a68bcc .wcf--text, .elementor-1386 .elementor-element.elementor-element-8a68bcc .wcf--text *{font-size:1.3vw;}.elementor-1386 .elementor-element.elementor-element-13ef23df{--align-items:flex-start;--container-widget-width:calc( ( 1 - var( --container-widget-flex-grow ) ) * 100% );--padding-top:0px;--padding-bottom:0px;--padding-left:20px;--padding-right:0px;}.elementor-1386 .elementor-element.elementor-element-234e1291 .wcf--title{font-size:2vw;}.elementor-1386 .elementor-element.elementor-element-17fab581 > .elementor-widget-container{margin:0px 0px 0px 0px;padding:0px 0px 0px 0px;}.elementor-1386 .elementor-element.elementor-element-17fab581 .elementor-icon-list-item > .elementor-icon-list-text, .elementor-1386 .elementor-element.elementor-element-17fab581 .elementor-icon-list-item > a{font-size:1.3vw;}.elementor-1386 .elementor-element.elementor-element-5ff57893 .wcf--title{font-size:2vw;}.elementor-1386 .elementor-element.elementor-element-ef3e567 > .elementor-widget-container{margin:0px 0px 0px 0px;padding:2vw 0vw 0vw 0vw;}.elementor-1386 .elementor-element.elementor-element-ef3e567 .wcf--text, .elementor-1386 .elementor-element.elementor-element-ef3e567 .wcf--text *{font-size:1.3vw;line-height:1.3em;}.elementor-1386 .elementor-element.elementor-element-4f0c2c9e .elementor-icon-list-item > .elementor-icon-list-text, .elementor-1386 .elementor-element.elementor-element-4f0c2c9e .elementor-icon-list-item > a{font-size:1.3vw;}.elementor-1386 .elementor-element.elementor-element-4858f99f .elementor-icon-list-item > .elementor-icon-list-text, .elementor-1386 .elementor-element.elementor-element-4858f99f .elementor-icon-list-item > a{font-size:1.3vw;}.elementor-1386 .elementor-element.elementor-element-9adfccc .wcf--text, .elementor-1386 .elementor-element.elementor-element-9adfccc .wcf--text *{font-size:1.3vw;}.elementor-1386 .elementor-element.elementor-element-bb475ec{--align-items:flex-start;--container-widget-width:calc( ( 1 - var( --container-widget-flex-grow ) ) * 100% );--padding-top:0px;--padding-bottom:0px;--padding-left:20px;--padding-right:0px;}.elementor-1386 .elementor-element.elementor-element-cbbe166 .wcf--title{font-size:2vw;}.elementor-1386 .elementor-element.elementor-element-de20c35 > .elementor-widget-container{margin:0px 0px 0px 0px;padding:0px 0px 0px 0px;}.elementor-1386 .elementor-element.elementor-element-de20c35 .elementor-icon-list-item > .elementor-icon-list-text, .elementor-1386 .elementor-element.elementor-element-de20c35 .elementor-icon-list-item > a{font-size:1.3vw;}.elementor-1386 .elementor-element.elementor-element-a4b8994 .wcf--title{font-size:2vw;}.elementor-1386 .elementor-element.elementor-element-53ba325 > .elementor-widget-container{margin:0px 0px 0px 0px;padding:2vw 0vw 0vw 0vw;}.elementor-1386 .elementor-element.elementor-element-53ba325 .wcf--text, .elementor-1386 .elementor-element.elementor-element-53ba325 .wcf--text *{font-size:1.3vw;line-height:1.3em;}.elementor-1386 .elementor-element.elementor-element-687b393 .elementor-icon-list-item > .elementor-icon-list-text, .elementor-1386 .elementor-element.elementor-element-687b393 .elementor-icon-list-item > a{font-size:1.3vw;}.elementor-1386 .elementor-element.elementor-element-0bea3e6 .elementor-icon-list-item > .elementor-icon-list-text, .elementor-1386 .elementor-element.elementor-element-0bea3e6 .elementor-icon-list-item > a{font-size:1.3vw;}.elementor-1386 .elementor-element.elementor-element-18bfa81 .wcf--title{font-size:2vw;}.elementor-1386 .elementor-element.elementor-element-f301f1b > .elementor-widget-container{margin:0px 0px 0px 0px;padding:0px 0px 0px 0px;}.elementor-1386 .elementor-element.elementor-element-f301f1b .elementor-icon-list-item > .elementor-icon-list-text, .elementor-1386 .elementor-element.elementor-element-f301f1b .elementor-icon-list-item > a{line-height:1.9em;}}@media(max-width:1024px){.elementor-1386 .elementor-element.elementor-element-13729f5{--padding-top:5vw;--padding-bottom:5vw;--padding-left:0vw;--padding-right:0vw;}.elementor-1386 .elementor-element.elementor-element-708a3cc{--margin-top:0px;--margin-bottom:0px;--margin-left:0px;--margin-right:0px;--padding-top:0px;--padding-bottom:0px;--padding-left:0px;--padding-right:0px;}.elementor-1386 .elementor-element.elementor-element-7addd77d{--margin-top:0px;--margin-bottom:0px;--margin-left:0px;--margin-right:0px;--padding-top:0px;--padding-bottom:0px;--padding-left:0px;--padding-right:0px;}.elementor-1386 .elementor-element.elementor-element-1d8cd9d5 img{width:46%;}.elementor-1386 .elementor-element.elementor-element-2b63802b .wcf--title{font-size:2.4vw;}.elementor-1386 .elementor-element.elementor-element-13ef23df{--padding-top:0px;--padding-bottom:0px;--padding-left:10px;--padding-right:0px;}.elementor-1386 .elementor-element.elementor-element-234e1291 .wcf--title{font-size:2.4vw;}.elementor-1386 .elementor-element.elementor-element-17fab581 .elementor-icon-list-item > .elementor-icon-list-text, .elementor-1386 .elementor-element.elementor-element-17fab581 .elementor-icon-list-item > a{font-size:1.5vw;}.elementor-1386 .elementor-element.elementor-element-5ff57893 .wcf--title{font-size:2.4vw;}.elementor-1386 .elementor-element.elementor-element-ef3e567 > .elementor-widget-container{padding:2vw 0vw 0vw 0vw;}.elementor-1386 .elementor-element.elementor-element-ef3e567{--container-widget-width:85%;--container-widget-flex-grow:0;width:var( --container-widget-width, 85% );max-width:85%;}.elementor-1386 .elementor-element.elementor-element-ef3e567 .wcf--text, .elementor-1386 .elementor-element.elementor-element-ef3e567 .wcf--text *{font-size:1.5vw;}.elementor-1386 .elementor-element.elementor-element-4f0c2c9e .elementor-icon-list-item > .elementor-icon-list-text, .elementor-1386 .elementor-element.elementor-element-4f0c2c9e .elementor-icon-list-item > a{font-size:1.5vw;}.elementor-1386 .elementor-element.elementor-element-4858f99f .elementor-icon-list-item > .elementor-icon-list-text, .elementor-1386 .elementor-element.elementor-element-4858f99f .elementor-icon-list-item > a{font-size:1.5vw;}.elementor-1386 .elementor-element.elementor-element-49f74ea{--padding-top:5vw;--padding-bottom:5vw;--padding-left:0vw;--padding-right:0vw;}.elementor-1386 .elementor-element.elementor-element-be5d338{--margin-top:0px;--margin-bottom:0px;--margin-left:0px;--margin-right:0px;--padding-top:0px;--padding-bottom:0px;--padding-left:0px;--padding-right:0px;}.elementor-1386 .elementor-element.elementor-element-7b03cf1{--margin-top:0px;--margin-bottom:0px;--margin-left:0px;--margin-right:0px;--padding-top:0px;--padding-bottom:0px;--padding-left:0px;--padding-right:0px;}.elementor-1386 .elementor-element.elementor-element-117b99a img{width:46%;}.elementor-1386 .elementor-element.elementor-element-bb475ec{--padding-top:0px;--padding-bottom:0px;--padding-left:10px;--padding-right:0px;}.elementor-1386 .elementor-element.elementor-element-cbbe166 .wcf--title{font-size:2.4vw;}.elementor-1386 .elementor-element.elementor-element-de20c35 .elementor-icon-list-item > .elementor-icon-list-text, .elementor-1386 .elementor-element.elementor-element-de20c35 .elementor-icon-list-item > a{font-size:1.5vw;}.elementor-1386 .elementor-element.elementor-element-a4b8994 .wcf--title{font-size:2.4vw;}.elementor-1386 .elementor-element.elementor-element-53ba325 > .elementor-widget-container{padding:2vw 0vw 0vw 0vw;}.elementor-1386 .elementor-element.elementor-element-53ba325{--container-widget-width:85%;--container-widget-flex-grow:0;width:var( --container-widget-width, 85% );max-width:85%;}.elementor-1386 .elementor-element.elementor-element-53ba325 .wcf--text, .elementor-1386 .elementor-element.elementor-element-53ba325 .wcf--text *{font-size:1.5vw;}.elementor-1386 .elementor-element.elementor-element-687b393 .elementor-icon-list-item > .elementor-icon-list-text, .elementor-1386 .elementor-element.elementor-element-687b393 .elementor-icon-list-item > a{font-size:1.5vw;}.elementor-1386 .elementor-element.elementor-element-0bea3e6 .elementor-icon-list-item > .elementor-icon-list-text, .elementor-1386 .elementor-element.elementor-element-0bea3e6 .elementor-icon-list-item > a{font-size:1.5vw;}.elementor-1386 .elementor-element.elementor-element-18bfa81 .wcf--title{font-size:2.4vw;}}@media(max-width:880px){.elementor-1386 .elementor-element.elementor-element-13ef23df{--padding-top:0px;--padding-bottom:0px;--padding-left:0px;--padding-right:0px;}.elementor-1386 .elementor-element.elementor-element-bb475ec{--padding-top:0px;--padding-bottom:0px;--padding-left:0px;--padding-right:0px;}}@media(max-width:767px){.elementor-1386 .elementor-element.elementor-element-7addd77d{--padding-top:0px;--padding-bottom:15px;--padding-left:0px;--padding-right:0px;}.elementor-1386 .elementor-element.elementor-element-13ef23df{--gap:10px 10px;--row-gap:10px;--column-gap:10px;}.elementor-1386 .elementor-element.elementor-element-17fab581 .elementor-icon-list-items:not(.elementor-inline-items) .elementor-icon-list-item:not(:last-child){padding-block-end:calc(8px/2);}.elementor-1386 .elementor-element.elementor-element-17fab581 .elementor-icon-list-items:not(.elementor-inline-items) .elementor-icon-list-item:not(:first-child){margin-block-start:calc(8px/2);}.elementor-1386 .elementor-element.elementor-element-17fab581 .elementor-icon-list-items.elementor-inline-items .elementor-icon-list-item{margin-inline:calc(8px/2);}.elementor-1386 .elementor-element.elementor-element-17fab581 .elementor-icon-list-items.elementor-inline-items{margin-inline:calc(-8px/2);}.elementor-1386 .elementor-element.elementor-element-17fab581 .elementor-icon-list-items.elementor-inline-items .elementor-icon-list-item:after{inset-inline-end:calc(-8px/2);}.elementor-1386 .elementor-element.elementor-element-20d1018e{--gap:10px 10px;--row-gap:10px;--column-gap:10px;--padding-top:0px;--padding-bottom:10px;--padding-left:0px;--padding-right:0px;}.elementor-1386 .elementor-element.elementor-element-49f74ea{--margin-top:0px;--margin-bottom:0px;--margin-left:0px;--margin-right:0px;--padding-top:3vw;--padding-bottom:3vw;--padding-left:0vw;--padding-right:0vw;}.elementor-1386 .elementor-element.elementor-element-be5d338{--margin-top:0px;--margin-bottom:0px;--margin-left:0px;--margin-right:0px;--padding-top:0px;--padding-bottom:0px;--padding-left:0px;--padding-right:0px;}.elementor-1386 .elementor-element.elementor-element-7b03cf1{--gap:6vw 6vw;--row-gap:6vw;--column-gap:6vw;--margin-top:0px;--margin-bottom:0px;--margin-left:0px;--margin-right:0px;--padding-top:0px;--padding-bottom:0px;--padding-left:0px;--padding-right:0px;}.elementor-1386 .elementor-element.elementor-element-117b99a > .elementor-widget-container{margin:0px 0px 0px 0px;padding:0px 0px 0px 0px;}.elementor-1386 .elementor-element.elementor-element-117b99a{text-align:center;}.elementor-1386 .elementor-element.elementor-element-117b99a img{width:41%;}.elementor-1386 .elementor-element.elementor-element-e34a3a5{--justify-content:center;--align-items:center;--container-widget-width:calc( ( 1 - var( --container-widget-flex-grow ) ) * 100% );--gap:0px 0px;--row-gap:0px;--column-gap:0px;--margin-top:0px;--margin-bottom:0px;--margin-left:0px;--margin-right:0px;--padding-top:5vw;--padding-bottom:5vw;--padding-left:0vw;--padding-right:0vw;}.elementor-1386 .elementor-element.elementor-element-e34a3a5.e-con{--align-self:center;}.elementor-1386 .elementor-element.elementor-element-9adfccc > .elementor-widget-container{margin:0px 0px 0px 0px;padding:0vw 0vw 2vw 0vw;}.elementor-1386 .elementor-element.elementor-element-9adfccc{--container-widget-width:88%;--container-widget-flex-grow:0;width:var( --container-widget-width, 88% );max-width:88%;}.elementor-1386 .elementor-element.elementor-element-9adfccc.elementor-element{--align-self:center;}.elementor-1386 .elementor-element.elementor-element-9adfccc .wcf--text, .elementor-1386 .elementor-element.elementor-element-9adfccc .wcf--text *{font-size:3.2vw;}.elementor-1386 .elementor-element.elementor-element-449b258{width:var( --container-widget-width, 75% );max-width:75%;--container-widget-width:75%;--container-widget-flex-grow:0;}.elementor-1386 .elementor-element.elementor-element-449b258 > .elementor-widget-container{margin:0px 0px 0px 0px;padding:0px 0px 0px 0px;}.elementor-1386 .elementor-element.elementor-element-449b258 .elementor-field-group > label{font-size:2.1vw;}.elementor-1386 .elementor-element.elementor-element-449b258 .elementor-field-type-html{font-size:2.2vw;}.elementor-1386 .elementor-element.elementor-element-449b258 .elementor-field-group .elementor-field, .elementor-1386 .elementor-element.elementor-element-449b258 .elementor-field-subgroup label{font-size:3.5vw;}.elementor-1386 .elementor-element.elementor-element-449b258 .elementor-button{font-size:3.8vw;}.elementor-1386 .elementor-element.elementor-element-449b258 .elementor-message{font-size:1.9vw;}.elementor-1386 .elementor-element.elementor-element-bb475ec{--width:45%;--gap:10px 10px;--row-gap:10px;--column-gap:10px;--margin-top:0px;--margin-bottom:0px;--margin-left:0px;--margin-right:0px;--padding-top:0vw;--padding-bottom:5vw;--padding-left:7vw;--padding-right:0vw;}.elementor-1386 .elementor-element.elementor-element-cbbe166 > .elementor-widget-container{margin:0px 0px 0px 0px;padding:0px 0px 0px 0px;}.elementor-1386 .elementor-element.elementor-element-cbbe166 .wcf--title{font-size:4.8vw;}.elementor-1386 .elementor-element.elementor-element-de20c35 .elementor-icon-list-items:not(.elementor-inline-items) .elementor-icon-list-item:not(:last-child){padding-block-end:calc(8px/2);}.elementor-1386 .elementor-element.elementor-element-de20c35 .elementor-icon-list-items:not(.elementor-inline-items) .elementor-icon-list-item:not(:first-child){margin-block-start:calc(8px/2);}.elementor-1386 .elementor-element.elementor-element-de20c35 .elementor-icon-list-items.elementor-inline-items .elementor-icon-list-item{margin-inline:calc(8px/2);}.elementor-1386 .elementor-element.elementor-element-de20c35 .elementor-icon-list-items.elementor-inline-items{margin-inline:calc(-8px/2);}.elementor-1386 .elementor-element.elementor-element-de20c35 .elementor-icon-list-items.elementor-inline-items .elementor-icon-list-item:after{inset-inline-end:calc(-8px/2);}.elementor-1386 .elementor-element.elementor-element-de20c35 .elementor-icon-list-item > .elementor-icon-list-text, .elementor-1386 .elementor-element.elementor-element-de20c35 .elementor-icon-list-item > a{font-size:3.7vw;}.elementor-1386 .elementor-element.elementor-element-dbff959{--width:46%;--gap:10px 10px;--row-gap:10px;--column-gap:10px;--padding-top:2vw;--padding-bottom:0vw;--padding-left:6vw;--padding-right:0vw;}.elementor-1386 .elementor-element.elementor-element-a4b8994 > .elementor-widget-container{margin:0px 0px 0px 0px;padding:0px 0px 0px 0px;}.elementor-1386 .elementor-element.elementor-element-a4b8994 .wcf--title{font-size:4.7vw;}.elementor-1386 .elementor-element.elementor-element-53ba325 > .elementor-widget-container{margin:0px 0px 0px 0px;padding:0vw 0vw 0vw 0vw;}.elementor-1386 .elementor-element.elementor-element-53ba325 .wcf--text, .elementor-1386 .elementor-element.elementor-element-53ba325 .wcf--text *{font-size:3vw;}.elementor-1386 .elementor-element.elementor-element-687b393 > .elementor-widget-container{margin:-3vw 0vw 0vw 0vw;padding:0vw 0vw 0vw 0vw;}.elementor-1386 .elementor-element.elementor-element-687b393 .elementor-icon-list-item > .elementor-icon-list-text, .elementor-1386 .elementor-element.elementor-element-687b393 .elementor-icon-list-item > a{font-size:2.8vw;}.elementor-1386 .elementor-element.elementor-element-0bea3e6 .elementor-icon-list-item > .elementor-icon-list-text, .elementor-1386 .elementor-element.elementor-element-0bea3e6 .elementor-icon-list-item > a{font-size:3.3vw;}.elementor-1386 .elementor-element.elementor-element-827339d{--width:100%;--align-items:flex-start;--container-widget-width:calc( ( 1 - var( --container-widget-flex-grow ) ) * 100% );--gap:10px 10px;--row-gap:10px;--column-gap:10px;--margin-top:0px;--margin-bottom:0px;--margin-left:0px;--margin-right:0px;--padding-top:4vw;--padding-bottom:2vw;--padding-left:8vw;--padding-right:0vw;}.elementor-1386 .elementor-element.elementor-element-18bfa81 > .elementor-widget-container{margin:0px 0px 0px 0px;padding:0px 0px 0px 0px;}.elementor-1386 .elementor-element.elementor-element-18bfa81.elementor-element{--align-self:flex-start;}.elementor-1386 .elementor-element.elementor-element-18bfa81 .wcf--title{font-size:5vw;}.elementor-1386 .elementor-element.elementor-element-f301f1b > .elementor-widget-container{margin:0px 0px 0px 0px;padding:0px 0px 0px 0px;}.elementor-1386 .elementor-element.elementor-element-f301f1b.elementor-element{--align-self:flex-start;}.elementor-1386 .elementor-element.elementor-element-f301f1b .elementor-icon-list-item > .elementor-icon-list-text, .elementor-1386 .elementor-element.elementor-element-f301f1b .elementor-icon-list-item > a{font-size:3.2vw;}.elementor-1386 .elementor-element.elementor-element-38c77ca > .elementor-widget-container{margin:2vw 0vw 0vw 0vw;padding:0px 0px 0px 0px;}.elementor-1386 .elementor-element.elementor-element-38c77ca.elementor-element{--align-self:flex-start;}.elementor-1386 .elementor-element.elementor-element-38c77ca .wcf-social-icon{--icon-size:14px;}.elementor-1386 .elementor-element.elementor-element-23b11d2{--margin-top:0px;--margin-bottom:0px;--margin-left:0px;--margin-right:0px;--padding-top:3vw;--padding-bottom:3vw;--padding-left:0vw;--padding-right:0vw;}.elementor-1386 .elementor-element.elementor-element-44fb7d3{--margin-top:0px;--margin-bottom:0px;--margin-left:0px;--margin-right:0px;--padding-top:1vw;--padding-bottom:1vw;--padding-left:0vw;--padding-right:0vw;}.elementor-1386 .elementor-element.elementor-element-a4cd6b5 > .elementor-widget-container{margin:0px 0px 0px 0px;padding:0px 0px 0px 0px;}.elementor-1386 .elementor-element.elementor-element-a4cd6b5{font-size:3.1vw;}}@media(min-width:768px){.elementor-1386 .elementor-element.elementor-element-708a3cc{--width:88%;}.elementor-1386 .elementor-element.elementor-element-7addd77d{--width:22%;}.elementor-1386 .elementor-element.elementor-element-3d0bc2db{--width:29%;}.elementor-1386 .elementor-element.elementor-element-13ef23df{--width:25%;}.elementor-1386 .elementor-element.elementor-element-20d1018e{--width:24%;}.elementor-1386 .elementor-element.elementor-element-be5d338{--width:88%;}.elementor-1386 .elementor-element.elementor-element-7b03cf1{--width:22%;}.elementor-1386 .elementor-element.elementor-element-e34a3a5{--width:29%;}.elementor-1386 .elementor-element.elementor-element-bb475ec{--width:25%;}.elementor-1386 .elementor-element.elementor-element-dbff959{--width:24%;}.elementor-1386 .elementor-element.elementor-element-44fb7d3{--width:100%;}}@media(max-width:1366px) and (min-width:768px){.elementor-1386 .elementor-element.elementor-element-7addd77d{--width:30%;}.elementor-1386 .elementor-element.elementor-element-13ef23df{--width:20%;}.elementor-1386 .elementor-element.elementor-element-7b03cf1{--width:30%;}.elementor-1386 .elementor-element.elementor-element-bb475ec{--width:20%;}}@media(max-width:1200px) and (min-width:768px){.elementor-1386 .elementor-element.elementor-element-7addd77d{--width:32%;}.elementor-1386 .elementor-element.elementor-element-13ef23df{--width:18%;}.elementor-1386 .elementor-element.elementor-element-7b03cf1{--width:32%;}.elementor-1386 .elementor-element.elementor-element-bb475ec{--width:18%;}}@media(max-width:1024px) and (min-width:768px){.elementor-1386 .elementor-element.elementor-element-7addd77d{--width:30%;}.elementor-1386 .elementor-element.elementor-element-3d0bc2db{--width:28%;}.elementor-1386 .elementor-element.elementor-element-7b03cf1{--width:30%;}.elementor-1386 .elementor-element.elementor-element-e34a3a5{--width:28%;}}@media(max-width:880px) and (min-width:768px){.elementor-1386 .elementor-element.elementor-element-7addd77d{--width:50%;}.elementor-1386 .elementor-element.elementor-element-3d0bc2db{--width:50%;}.elementor-1386 .elementor-element.elementor-element-13ef23df{--width:50%;}.elementor-1386 .elementor-element.elementor-element-20d1018e{--width:50%;}.elementor-1386 .elementor-element.elementor-element-7b03cf1{--width:50%;}.elementor-1386 .elementor-element.elementor-element-e34a3a5{--width:50%;}.elementor-1386 .elementor-element.elementor-element-bb475ec{--width:50%;}.elementor-1386 .elementor-element.elementor-element-dbff959{--width:50%;}}/* Start custom CSS for wcf--social-icons, class: .elementor-element-6c579561 */.elementor-1386 .elementor-element.elementor-element-6c579561 .wcf-social-icon {
    color: #9A9A9A;
    fill: #9A9A9A;
    --icon-size: 1.3vw !important;
}/* End custom CSS */

.elementor-1386 .elementor-element.elementor-element-13729f5{--display:flex;--flex-direction:column;--container-widget-width:calc( ( 1 - var( --container-widget-flex-grow ) ) * 100% );--container-widget-height:initial;--container-widget-flex-grow:0;--container-widget-align-self:initial;--flex-wrap-mobile:wrap;--justify-content:center;--align-items:center;--margin-top:0px;--margin-bottom:0px;--margin-left:0px;--margin-right:0px;--padding-top:5vw;--padding-bottom:5vw;--padding-left:0vw;--padding-right:0vw;}.elementor-1386 .elementor-element.elementor-element-13729f5:not(.elementor-motion-effects-element-type-background), .elementor-1386 .elementor-element.elementor-element-13729f5 > .elementor-motion-effects-container > .elementor-motion-effects-layer{background-color:#121212;}.elementor-1386 .elementor-element.elementor-element-13729f5 .wcf-image-hover{background-image:none;}.elementor-1386 .elementor-element.elementor-element-708a3cc{--display:flex;--flex-direction:row;--container-widget-width:initial;--container-widget-height:100%;--container-widget-flex-grow:1;--container-widget-align-self:stretch;--flex-wrap-mobile:wrap;--margin-top:0px;--margin-bottom:0px;--margin-left:0px;--margin-right:0px;--padding-top:0px;--padding-bottom:0px;--padding-left:0px;--padding-right:0px;}.elementor-1386 .elementor-element.elementor-element-708a3cc .wcf-image-hover{background-image:none;}.elementor-1386 .elementor-element.elementor-element-7addd77d{--display:flex;--gap:2vw 2vw;--row-gap:2vw;--column-gap:2vw;--margin-top:0px;--margin-bottom:0px;--margin-left:0px;--margin-right:0px;--padding-top:0px;--padding-bottom:0px;--padding-left:0px;--padding-right:0px;}.elementor-1386 .elementor-element.elementor-element-7addd77d .wcf-image-hover{background-image:none;}.elementor-widget-wcf--site-logo .widget-image-caption{color:var( --e-global-color-text );font-family:var( --e-global-typography-text-font-family ), Sans-serif;font-weight:var( --e-global-typography-text-font-weight );}.elementor-1386 .elementor-element.elementor-element-1d8cd9d5 > .elementor-widget-container{margin:0px 0px 0px 0px;padding:0px 0px 0px 0px;}.elementor-1386 .elementor-element.elementor-element-1d8cd9d5 img{width:42%;}.elementor-1386 .elementor-element.elementor-element-6c579561 > .elementor-widget-container{margin:0px 0px 0px 0px;padding:0px 0px 0px 0px;}.elementor-1386 .elementor-element.elementor-element-6c579561 .wcf--social-icons ul{display:flex;flex-direction:row;gap:15px;}.elementor-1386 .elementor-element.elementor-element-6c579561 .wcf-social-icon{color:#9A9A9A;fill:#9A9A9A;--icon-size:18px;}.elementor-1386 .elementor-element.elementor-element-6c579561 .wcf-social-icon:hover, .elementor-1386 .elementor-element.elementor-element-6c579561 .wcf-social-icon:focus{color:#FFFFFF;fill:#FFFFFF;}.elementor-widget-icon-list .elementor-icon-list-item:not(:last-child):after{border-color:var( --e-global-color-text );}.elementor-widget-icon-list .elementor-icon-list-icon i{color:var( --e-global-color-primary );}.elementor-widget-icon-list .elementor-icon-list-icon svg{fill:var( --e-global-color-primary );}.elementor-widget-icon-list .elementor-icon-list-item > .elementor-icon-list-text, .elementor-widget-icon-list .elementor-icon-list-item > a{font-family:var( --e-global-typography-text-font-family ), Sans-serif;font-weight:var( --e-global-typography-text-font-weight );}.elementor-widget-icon-list .elementor-icon-list-text{color:var( --e-global-color-secondary );}.elementor-1386 .elementor-element.elementor-element-45808f0 > .elementor-widget-container{margin:0px 0px 0px 1px;padding:0px 0px 0px 0px;}.elementor-1386 .elementor-element.elementor-element-45808f0{z-index:999;--e-icon-list-icon-size:14px;--icon-vertical-offset:-2px;}.elementor-1386 .elementor-element.elementor-element-45808f0 .elementor-icon-list-icon i{transition:color 0.3s;}.elementor-1386 .elementor-element.elementor-element-45808f0 .elementor-icon-list-icon svg{transition:fill 0.3s;}.elementor-1386 .elementor-element.elementor-element-45808f0 .elementor-icon-list-icon{padding-inline-end:0px;}.elementor-1386 .elementor-element.elementor-element-45808f0 .elementor-icon-list-item > .elementor-icon-list-text, .elementor-1386 .elementor-element.elementor-element-45808f0 .elementor-icon-list-item > a{font-family:"Kanit", Sans-serif;font-size:1.3vw;font-weight:400;line-height:1.4em;}.elementor-1386 .elementor-element.elementor-element-45808f0 .elementor-icon-list-text{color:#BBBBBB;transition:color 0.3s;}.elementor-1386 .elementor-element.elementor-element-45808f0 .elementor-icon-list-item:hover .elementor-icon-list-text{color:#FFFFFF;}.elementor-1386 .elementor-element.elementor-element-3d0bc2db{--display:flex;--margin-top:0px;--margin-bottom:0px;--margin-left:0px;--margin-right:0px;--padding-top:0px;--padding-bottom:0px;--padding-left:0px;--padding-right:0px;}.elementor-1386 .elementor-element.elementor-element-3d0bc2db .wcf-image-hover{background-image:none;}.elementor-1386 .elementor-element.elementor-element-2b63802b{--wcf-duration:1000ms;--wcf-delay:0ms;--wcf-ease:ease;}.elementor-1386 .elementor-element.elementor-element-2b63802b .wcf--title{color:#FFFFFF;font-family:"Teko", Sans-serif;font-size:1.9vw;font-weight:600;text-transform:uppercase;line-height:28.5px;}.elementor-1386 .elementor-element.elementor-element-2b63802b .wcf--title .highlight{color:#f00000;}.elementor-1386 .elementor-element.elementor-element-8a68bcc{--wcf-duration:1000ms;--wcf-delay:0ms;--wcf-ease:ease;width:var( --container-widget-width, 94% );max-width:94%;--container-widget-width:94%;--container-widget-flex-grow:0;}.elementor-1386 .elementor-element.elementor-element-8a68bcc .wcf--text{color:#999999;}.elementor-1386 .elementor-element.elementor-element-8a68bcc .wcf--text, .elementor-1386 .elementor-element.elementor-element-8a68bcc .wcf--text *{font-family:"Kanit", Sans-serif;font-size:1.2vw;font-weight:500;line-height:1.5em;}.elementor-1386 .elementor-element.elementor-element-13ef23df{--display:flex;--flex-direction:column;--container-widget-width:calc( ( 1 - var( --container-widget-flex-grow ) ) * 100% );--container-widget-height:initial;--container-widget-flex-grow:0;--container-widget-align-self:initial;--flex-wrap-mobile:wrap;--align-items:flex-start;--padding-top:0vw;--padding-bottom:0vw;--padding-left:3vw;--padding-right:0vw;}.elementor-1386 .elementor-element.elementor-element-13ef23df .wcf-image-hover{background-image:none;}.elementor-1386 .elementor-element.elementor-element-234e1291{--wcf-duration:1000ms;--wcf-delay:0ms;--wcf-ease:ease;}.elementor-1386 .elementor-element.elementor-element-234e1291 .wcf--title{color:#FFFFFF;font-family:"Teko", Sans-serif;font-size:1.9vw;font-weight:600;line-height:28.5px;}.elementor-1386 .elementor-element.elementor-element-234e1291 .wcf--title .highlight{color:#f00000;}.elementor-1386 .elementor-element.elementor-element-17fab581 .elementor-icon-list-items:not(.elementor-inline-items) .elementor-icon-list-item:not(:last-child){padding-block-end:calc(0.5em/2);}.elementor-1386 .elementor-element.elementor-element-17fab581 .elementor-icon-list-items:not(.elementor-inline-items) .elementor-icon-list-item:not(:first-child){margin-block-start:calc(0.5em/2);}.elementor-1386 .elementor-element.elementor-element-17fab581 .elementor-icon-list-items.elementor-inline-items .elementor-icon-list-item{margin-inline:calc(0.5em/2);}.elementor-1386 .elementor-element.elementor-element-17fab581 .elementor-icon-list-items.elementor-inline-items{margin-inline:calc(-0.5em/2);}.elementor-1386 .elementor-element.elementor-element-17fab581 .elementor-icon-list-items.elementor-inline-items .elementor-icon-list-item:after{inset-inline-end:calc(-0.5em/2);}.elementor-1386 .elementor-element.elementor-element-17fab581 .elementor-icon-list-icon i{transition:color 0.3s;}.elementor-1386 .elementor-element.elementor-element-17fab581 .elementor-icon-list-icon svg{transition:fill 0.3s;}.elementor-1386 .elementor-element.elementor-element-17fab581{--icon-vertical-offset:0px;}.elementor-1386 .elementor-element.elementor-element-17fab581 .elementor-icon-list-item > .elementor-icon-list-text, .elementor-1386 .elementor-element.elementor-element-17fab581 .elementor-icon-list-item > a{font-family:"Kanit", Sans-serif;font-size:1.2vw;text-transform:capitalize;}.elementor-1386 .elementor-element.elementor-element-17fab581 .elementor-icon-list-text{color:#666666;transition:color 0.3s;}.elementor-1386 .elementor-element.elementor-element-17fab581 .elementor-icon-list-item:hover .elementor-icon-list-text{color:#FFFFFF;}.elementor-1386 .elementor-element.elementor-element-20d1018e{--display:flex;--gap:0px 0px;--row-gap:0px;--column-gap:0px;--margin-top:0px;--margin-bottom:0px;--margin-left:0px;--margin-right:0px;--padding-top:0px;--padding-bottom:0px;--padding-left:0px;--padding-right:0px;}.elementor-1386 .elementor-element.elementor-element-20d1018e .wcf-image-hover{background-image:none;}.elementor-1386 .elementor-element.elementor-element-5ff57893{--wcf-duration:1000ms;--wcf-delay:0ms;--wcf-ease:ease;}.elementor-1386 .elementor-element.elementor-element-5ff57893 .wcf--title{color:#FFFFFF;font-family:"Teko", Sans-serif;font-size:1.9vw;font-weight:600;text-transform:uppercase;line-height:28.5px;}.elementor-1386 .elementor-element.elementor-element-5ff57893 .wcf--title .highlight{color:#f00000;}.elementor-1386 .elementor-element.elementor-element-ef3e567{--wcf-duration:1000ms;--wcf-delay:0ms;--wcf-ease:ease;width:var( --container-widget-width, 97% );max-width:97%;--container-widget-width:97%;--container-widget-flex-grow:0;}.elementor-1386 .elementor-element.elementor-element-ef3e567 > .elementor-widget-container{margin:0px 0px 0px 0px;padding:1vw 0vw 0vw 0vw;}.elementor-1386 .elementor-element.elementor-element-ef3e567 .wcf--text{color:#666666;text-shadow:0px 0px 10px rgba(0,0,0,0.3);}.elementor-1386 .elementor-element.elementor-element-ef3e567 .wcf--text, .elementor-1386 .elementor-element.elementor-element-ef3e567 .wcf--text *{font-family:"Kanit", Sans-serif;font-size:1.2vw;font-weight:400;line-height:1.6em;}.elementor-1386 .elementor-element.elementor-element-ef3e567 .wcf--text a:hover,.elementor-1386 .elementor-element.elementor-element-ef3e567 .wcf--text a:focus{color:#FFFFFF !important;}.elementor-1386 .elementor-element.elementor-element-4f0c2c9e > .elementor-widget-container{margin:0px 0px 0px 0px;padding:0vw 0vw 0.7vw 0vw;}.elementor-1386 .elementor-element.elementor-element-4f0c2c9e .elementor-icon-list-icon i{transition:color 0.3s;}.elementor-1386 .elementor-element.elementor-element-4f0c2c9e .elementor-icon-list-icon svg{transition:fill 0.3s;}.elementor-1386 .elementor-element.elementor-element-4f0c2c9e{--e-icon-list-icon-size:14px;--icon-vertical-offset:0px;}.elementor-1386 .elementor-element.elementor-element-4f0c2c9e .elementor-icon-list-item > .elementor-icon-list-text, .elementor-1386 .elementor-element.elementor-element-4f0c2c9e .elementor-icon-list-item > a{font-family:"Kanit", Sans-serif;font-size:1.3vw;font-weight:400;line-height:23.5px;}.elementor-1386 .elementor-element.elementor-element-4f0c2c9e .elementor-icon-list-text{color:#666666;transition:color 0.3s;}.elementor-1386 .elementor-element.elementor-element-4f0c2c9e .elementor-icon-list-item:hover .elementor-icon-list-text{color:#FFFFFF;}.elementor-1386 .elementor-element.elementor-element-4858f99f > .elementor-widget-container{margin:0px 0px 0px 0px;}.elementor-1386 .elementor-element.elementor-element-4858f99f .elementor-icon-list-icon i{transition:color 0.3s;}.elementor-1386 .elementor-element.elementor-element-4858f99f .elementor-icon-list-icon svg{transition:fill 0.3s;}.elementor-1386 .elementor-element.elementor-element-4858f99f{--e-icon-list-icon-size:14px;--icon-vertical-offset:0px;}.elementor-1386 .elementor-element.elementor-element-4858f99f .elementor-icon-list-item > .elementor-icon-list-text, .elementor-1386 .elementor-element.elementor-element-4858f99f .elementor-icon-list-item > a{font-family:"Kanit", Sans-serif;font-size:1.3vw;font-weight:400;line-height:23.5px;}.elementor-1386 .elementor-element.elementor-element-4858f99f .elementor-icon-list-text{color:#666666;transition:color 0.3s;}.elementor-1386 .elementor-element.elementor-element-4858f99f .elementor-icon-list-item:hover .elementor-icon-list-text{color:#FFFFFF;}.elementor-1386 .elementor-element.elementor-element-49f74ea{--display:flex;--flex-direction:column;--container-widget-width:calc( ( 1 - var( --container-widget-flex-grow ) ) * 100% );--container-widget-height:initial;--container-widget-flex-grow:0;--container-widget-align-self:initial;--flex-wrap-mobile:wrap;--justify-content:center;--align-items:center;--margin-top:0px;--margin-bottom:0px;--margin-left:0px;--margin-right:0px;--padding-top:5vw;--padding-bottom:5vw;--padding-left:0vw;--padding-right:0vw;}.elementor-1386 .elementor-element.elementor-element-49f74ea:not(.elementor-motion-effects-element-type-background), .elementor-1386 .elementor-element.elementor-element-49f74ea > .elementor-motion-effects-container > .elementor-motion-effects-layer{background-color:#121212;}.elementor-1386 .elementor-element.elementor-element-49f74ea .wcf-image-hover{background-image:none;}.elementor-1386 .elementor-element.elementor-element-be5d338{--display:flex;--flex-direction:row;--container-widget-width:initial;--container-widget-height:100%;--container-widget-flex-grow:1;--container-widget-align-self:stretch;--flex-wrap-mobile:wrap;--margin-top:0px;--margin-bottom:0px;--margin-left:0px;--margin-right:0px;--padding-top:0px;--padding-bottom:0px;--padding-left:0px;--padding-right:0px;}.elementor-1386 .elementor-element.elementor-element-be5d338 .wcf-image-hover{background-image:none;}.elementor-1386 .elementor-element.elementor-element-7b03cf1{--display:flex;--gap:2vw 2vw;--row-gap:2vw;--column-gap:2vw;--margin-top:0px;--margin-bottom:0px;--margin-left:0px;--margin-right:0px;--padding-top:0px;--padding-bottom:0px;--padding-left:0px;--padding-right:0px;}.elementor-1386 .elementor-element.elementor-element-7b03cf1 .wcf-image-hover{background-image:none;}.elementor-1386 .elementor-element.elementor-element-117b99a > .elementor-widget-container{margin:0px 0px 0px 0px;padding:0px 0px 0px 0px;}.elementor-1386 .elementor-element.elementor-element-117b99a img{width:42%;}.elementor-1386 .elementor-element.elementor-element-e34a3a5{--display:flex;--margin-top:0px;--margin-bottom:0px;--margin-left:0px;--margin-right:0px;--padding-top:0px;--padding-bottom:0px;--padding-left:0px;--padding-right:0px;}.elementor-1386 .elementor-element.elementor-element-e34a3a5 .wcf-image-hover{background-image:none;}.elementor-1386 .elementor-element.elementor-element-9adfccc{--wcf-duration:1000ms;--wcf-delay:0ms;--wcf-ease:ease;width:var( --container-widget-width, 310px );max-width:310px;--container-widget-width:310px;--container-widget-flex-grow:0;}.elementor-1386 .elementor-element.elementor-element-9adfccc .wcf--text{color:#999999;}.elementor-1386 .elementor-element.elementor-element-9adfccc .wcf--text, .elementor-1386 .elementor-element.elementor-element-9adfccc .wcf--text *{font-family:"Kanit", Sans-serif;font-size:1.2vw;font-weight:500;line-height:23.5px;}.elementor-widget-form .elementor-field-group > label, .elementor-widget-form .elementor-field-subgroup label{color:var( --e-global-color-text );}.elementor-widget-form .elementor-field-group > label{font-family:var( --e-global-typography-text-font-family ), Sans-serif;font-weight:var( --e-global-typography-text-font-weight );}.elementor-widget-form .elementor-field-type-html{color:var( --e-global-color-text );font-family:var( --e-global-typography-text-font-family ), Sans-serif;font-weight:var( --e-global-typography-text-font-weight );}.elementor-widget-form .elementor-field-group .elementor-field{color:var( --e-global-color-text );}.elementor-widget-form .elementor-field-group .elementor-field, .elementor-widget-form .elementor-field-subgroup label{font-family:var( --e-global-typography-text-font-family ), Sans-serif;font-weight:var( --e-global-typography-text-font-weight );}.elementor-widget-form .elementor-button{font-family:var( --e-global-typography-accent-font-family ), Sans-serif;font-weight:var( --e-global-typography-accent-font-weight );}.elementor-widget-form .e-form__buttons__wrapper__button-next{background-color:var( --e-global-color-accent );}.elementor-widget-form .elementor-button[type="submit"]{background-color:var( --e-global-color-accent );}.elementor-widget-form .e-form__buttons__wrapper__button-previous{background-color:var( --e-global-color-accent );}.elementor-widget-form .elementor-message{font-family:var( --e-global-typography-text-font-family ), Sans-serif;font-weight:var( --e-global-typography-text-font-weight );}.elementor-widget-form .e-form__indicators__indicator, .elementor-widget-form .e-form__indicators__indicator__label{font-family:var( --e-global-typography-accent-font-family ), Sans-serif;font-weight:var( --e-global-typography-accent-font-weight );}.elementor-widget-form{--e-form-steps-indicator-inactive-primary-color:var( --e-global-color-text );--e-form-steps-indicator-active-primary-color:var( --e-global-color-accent );--e-form-steps-indicator-completed-primary-color:var( --e-global-color-accent );--e-form-steps-indicator-progress-color:var( --e-global-color-accent );--e-form-steps-indicator-progress-background-color:var( --e-global-color-text );--e-form-steps-indicator-progress-meter-color:var( --e-global-color-text );}.elementor-widget-form .e-form__indicators__indicator__progress__meter{font-family:var( --e-global-typography-accent-font-family ), Sans-serif;font-weight:var( --e-global-typography-accent-font-weight );}.elementor-1386 .elementor-element.elementor-element-449b258 .elementor-field-group{padding-right:calc( 0.6em/2 );padding-left:calc( 0.6em/2 );margin-bottom:0.2em;}.elementor-1386 .elementor-element.elementor-element-449b258 .elementor-form-fields-wrapper{margin-left:calc( -0.6em/2 );margin-right:calc( -0.6em/2 );margin-bottom:-0.2em;}.elementor-1386 .elementor-element.elementor-element-449b258 .elementor-field-group.recaptcha_v3-bottomleft, .elementor-1386 .elementor-element.elementor-element-449b258 .elementor-field-group.recaptcha_v3-bottomright{margin-bottom:0;}body.rtl .elementor-1386 .elementor-element.elementor-element-449b258 .elementor-labels-inline .elementor-field-group > label{padding-left:0px;}body:not(.rtl) .elementor-1386 .elementor-element.elementor-element-449b258 .elementor-labels-inline .elementor-field-group > label{padding-right:0px;}body .elementor-1386 .elementor-element.elementor-element-449b258 .elementor-labels-above .elementor-field-group > label{padding-bottom:0px;}.elementor-1386 .elementor-element.elementor-element-449b258 .elementor-field-group > label{font-family:"Roboto", Sans-serif;font-weight:400;}.elementor-1386 .elementor-element.elementor-element-449b258 .elementor-field-type-html{padding-bottom:0px;font-family:"Roboto", Sans-serif;font-weight:400;}.elementor-1386 .elementor-element.elementor-element-449b258 .elementor-field-group .elementor-field, .elementor-1386 .elementor-element.elementor-element-449b258 .elementor-field-subgroup label{font-family:"Roboto", Sans-serif;font-size:1.1vw;font-weight:400;}.elementor-1386 .elementor-element.elementor-element-449b258 .elementor-field-group .elementor-field:not(.elementor-select-wrapper){background-color:#ffffff;}.elementor-1386 .elementor-element.elementor-element-449b258 .elementor-field-group .elementor-select-wrapper select{background-color:#ffffff;}.elementor-1386 .elementor-element.elementor-element-449b258 .elementor-button{font-family:"Roboto", Sans-serif;font-size:1.3vw;font-weight:500;}.elementor-1386 .elementor-element.elementor-element-449b258 .e-form__buttons__wrapper__button-next{color:#ffffff;}.elementor-1386 .elementor-element.elementor-element-449b258 .elementor-button[type="submit"]{color:#ffffff;}.elementor-1386 .elementor-element.elementor-element-449b258 .elementor-button[type="submit"] svg *{fill:#ffffff;}.elementor-1386 .elementor-element.elementor-element-449b258 .e-form__buttons__wrapper__button-previous{color:#ffffff;}.elementor-1386 .elementor-element.elementor-element-449b258 .e-form__buttons__wrapper__button-next:hover{background-color:#393939;color:#ffffff;}.elementor-1386 .elementor-element.elementor-element-449b258 .elementor-button[type="submit"]:hover{background-color:#393939;color:#ffffff;}.elementor-1386 .elementor-element.elementor-element-449b258 .elementor-button[type="submit"]:hover svg *{fill:#ffffff;}.elementor-1386 .elementor-element.elementor-element-449b258 .e-form__buttons__wrapper__button-previous:hover{color:#ffffff;}.elementor-1386 .elementor-element.elementor-element-449b258 .elementor-message{font-family:"Roboto", Sans-serif;font-size:1.1vw;font-weight:400;}.elementor-1386 .elementor-element.elementor-element-449b258 .e-form__indicators__indicator, .elementor-1386 .elementor-element.elementor-element-449b258 .e-form__indicators__indicator__label{font-family:"Roboto", Sans-serif;font-size:1.1vw;font-weight:500;}.elementor-1386 .elementor-element.elementor-element-449b258{--e-form-steps-indicators-spacing:20px;--e-form-steps-indicator-padding:30px;--e-form-steps-indicator-inactive-secondary-color:#ffffff;--e-form-steps-indicator-active-secondary-color:#ffffff;--e-form-steps-indicator-completed-secondary-color:#ffffff;--e-form-steps-divider-width:1px;--e-form-steps-divider-gap:10px;}.elementor-1386 .elementor-element.elementor-element-bb475ec{--display:flex;--flex-direction:column;--container-widget-width:calc( ( 1 - var( --container-widget-flex-grow ) ) * 100% );--container-widget-height:initial;--container-widget-flex-grow:0;--container-widget-align-self:initial;--flex-wrap-mobile:wrap;--align-items:flex-start;--padding-top:0vw;--padding-bottom:0vw;--padding-left:3vw;--padding-right:0vw;}.elementor-1386 .elementor-element.elementor-element-bb475ec .wcf-image-hover{background-image:none;}.elementor-1386 .elementor-element.elementor-element-cbbe166{--wcf-duration:1000ms;--wcf-delay:0ms;--wcf-ease:ease;}.elementor-1386 .elementor-element.elementor-element-cbbe166 .wcf--title{color:#FFFFFF;font-family:"Teko", Sans-serif;font-size:1.9vw;font-weight:600;line-height:28.5px;}.elementor-1386 .elementor-element.elementor-element-cbbe166 .wcf--title .highlight{color:#f00000;}.elementor-1386 .elementor-element.elementor-element-de20c35 .elementor-icon-list-items:not(.elementor-inline-items) .elementor-icon-list-item:not(:last-child){padding-block-end:calc(0.5em/2);}.elementor-1386 .elementor-element.elementor-element-de20c35 .elementor-icon-list-items:not(.elementor-inline-items) .elementor-icon-list-item:not(:first-child){margin-block-start:calc(0.5em/2);}.elementor-1386 .elementor-element.elementor-element-de20c35 .elementor-icon-list-items.elementor-inline-items .elementor-icon-list-item{margin-inline:calc(0.5em/2);}.elementor-1386 .elementor-element.elementor-element-de20c35 .elementor-icon-list-items.elementor-inline-items{margin-inline:calc(-0.5em/2);}.elementor-1386 .elementor-element.elementor-element-de20c35 .elementor-icon-list-items.elementor-inline-items .elementor-icon-list-item:after{inset-inline-end:calc(-0.5em/2);}.elementor-1386 .elementor-element.elementor-element-de20c35 .elementor-icon-list-icon i{transition:color 0.3s;}.elementor-1386 .elementor-element.elementor-element-de20c35 .elementor-icon-list-icon svg{transition:fill 0.3s;}.elementor-1386 .elementor-element.elementor-element-de20c35{--icon-vertical-offset:0px;}.elementor-1386 .elementor-element.elementor-element-de20c35 .elementor-icon-list-item > .elementor-icon-list-text, .elementor-1386 .elementor-element.elementor-element-de20c35 .elementor-icon-list-item > a{font-family:"Kanit", Sans-serif;font-size:1.2vw;text-transform:capitalize;}.elementor-1386 .elementor-element.elementor-element-de20c35 .elementor-icon-list-text{color:#8D8D8D;transition:color 0.3s;}.elementor-1386 .elementor-element.elementor-element-de20c35 .elementor-icon-list-item:hover .elementor-icon-list-text{color:#FFFFFF;}.elementor-1386 .elementor-element.elementor-element-dbff959{--display:flex;--gap:0px 0px;--row-gap:0px;--column-gap:0px;--margin-top:0px;--margin-bottom:0px;--margin-left:0px;--margin-right:0px;--padding-top:0px;--padding-bottom:0px;--padding-left:0px;--padding-right:0px;}.elementor-1386 .elementor-element.elementor-element-dbff959 .wcf-image-hover{background-image:none;}.elementor-1386 .elementor-element.elementor-element-a4b8994{--wcf-duration:1000ms;--wcf-delay:0ms;--wcf-ease:ease;}.elementor-1386 .elementor-element.elementor-element-a4b8994 .wcf--title{color:#FFFFFF;font-family:"Teko", Sans-serif;font-size:1.9vw;font-weight:600;text-transform:uppercase;line-height:28.5px;}.elementor-1386 .elementor-element.elementor-element-a4b8994 .wcf--title .highlight{color:#f00000;}.elementor-1386 .elementor-element.elementor-element-53ba325{--wcf-duration:1000ms;--wcf-delay:0ms;--wcf-ease:ease;width:var( --container-widget-width, 72% );max-width:72%;--container-widget-width:72%;--container-widget-flex-grow:0;}.elementor-1386 .elementor-element.elementor-element-53ba325 > .elementor-widget-container{margin:0px 0px 0px 0px;padding:1vw 0vw 0vw 0vw;}.elementor-1386 .elementor-element.elementor-element-53ba325 .wcf--text{color:#9B9B9B;}.elementor-1386 .elementor-element.elementor-element-53ba325 .wcf--text, .elementor-1386 .elementor-element.elementor-element-53ba325 .wcf--text *{font-family:"Kanit", Sans-serif;font-size:1.2vw;font-weight:400;line-height:23.5px;}.elementor-1386 .elementor-element.elementor-element-53ba325 .wcf--text a:hover,.elementor-1386 .elementor-element.elementor-element-53ba325 .wcf--text a:focus{color:#FFFFFF !important;}.elementor-1386 .elementor-element.elementor-element-687b393 > .elementor-widget-container{margin:0px 0px 0px 0px;padding:0vw 0vw 0.7vw 0vw;}.elementor-1386 .elementor-element.elementor-element-687b393 .elementor-icon-list-icon i{transition:color 0.3s;}.elementor-1386 .elementor-element.elementor-element-687b393 .elementor-icon-list-icon svg{transition:fill 0.3s;}.elementor-1386 .elementor-element.elementor-element-687b393{--e-icon-list-icon-size:14px;--icon-vertical-offset:0px;}.elementor-1386 .elementor-element.elementor-element-687b393 .elementor-icon-list-item > .elementor-icon-list-text, .elementor-1386 .elementor-element.elementor-element-687b393 .elementor-icon-list-item > a{font-family:"Kanit", Sans-serif;font-size:1.3vw;font-weight:400;line-height:23.5px;}.elementor-1386 .elementor-element.elementor-element-687b393 .elementor-icon-list-text{color:#9B9B9B;transition:color 0.3s;}.elementor-1386 .elementor-element.elementor-element-687b393 .elementor-icon-list-item:hover .elementor-icon-list-text{color:#FFFFFF;}.elementor-1386 .elementor-element.elementor-element-0bea3e6 > .elementor-widget-container{margin:0px 0px 0px 0px;}.elementor-1386 .elementor-element.elementor-element-0bea3e6 .elementor-icon-list-icon i{transition:color 0.3s;}.elementor-1386 .elementor-element.elementor-element-0bea3e6 .elementor-icon-list-icon svg{transition:fill 0.3s;}.elementor-1386 .elementor-element.elementor-element-0bea3e6{--e-icon-list-icon-size:14px;--icon-vertical-offset:0px;}.elementor-1386 .elementor-element.elementor-element-0bea3e6 .elementor-icon-list-item > .elementor-icon-list-text, .elementor-1386 .elementor-element.elementor-element-0bea3e6 .elementor-icon-list-item > a{font-family:"Kanit", Sans-serif;font-size:16px;font-weight:400;line-height:23.5px;}.elementor-1386 .elementor-element.elementor-element-0bea3e6 .elementor-icon-list-text{color:#9B9B9B;transition:color 0.3s;}.elementor-1386 .elementor-element.elementor-element-0bea3e6 .elementor-icon-list-item:hover .elementor-icon-list-text{color:#FFFFFF;}.elementor-1386 .elementor-element.elementor-element-827339d{--display:flex;}.elementor-1386 .elementor-element.elementor-element-827339d .wcf-image-hover{background-image:none;}.elementor-1386 .elementor-element.elementor-element-18bfa81{--wcf-duration:1000ms;--wcf-delay:0ms;--wcf-ease:ease;}.elementor-1386 .elementor-element.elementor-element-18bfa81 .wcf--title{color:#FFFFFF;font-family:"Teko", Sans-serif;font-size:1.9vw;font-weight:600;text-transform:uppercase;line-height:28.5px;}.elementor-1386 .elementor-element.elementor-element-18bfa81 .wcf--title .highlight{color:#f00000;}.elementor-1386 .elementor-element.elementor-element-f301f1b > .elementor-widget-container{margin:0px 0px 0px 1px;padding:0px 0px 0px 0px;}.elementor-1386 .elementor-element.elementor-element-f301f1b{z-index:999;--e-icon-list-icon-size:14px;--icon-vertical-offset:-2px;}.elementor-1386 .elementor-element.elementor-element-f301f1b .elementor-icon-list-icon i{transition:color 0.3s;}.elementor-1386 .elementor-element.elementor-element-f301f1b .elementor-icon-list-icon svg{transition:fill 0.3s;}.elementor-1386 .elementor-element.elementor-element-f301f1b .elementor-icon-list-icon{padding-inline-end:0px;}.elementor-1386 .elementor-element.elementor-element-f301f1b .elementor-icon-list-item > .elementor-icon-list-text, .elementor-1386 .elementor-element.elementor-element-f301f1b .elementor-icon-list-item > a{font-family:"Kanit", Sans-serif;font-size:1.3vw;font-weight:400;line-height:1.4em;}.elementor-1386 .elementor-element.elementor-element-f301f1b .elementor-icon-list-text{color:#BBBBBB;transition:color 0.3s;}.elementor-1386 .elementor-element.elementor-element-f301f1b .elementor-icon-list-item:hover .elementor-icon-list-text{color:#FFFFFF;}.elementor-1386 .elementor-element.elementor-element-38c77ca > .elementor-widget-container{margin:0px 0px 0px 0px;padding:0px 0px 0px 0px;}.elementor-1386 .elementor-element.elementor-element-38c77ca .wcf--social-icons ul{display:flex;flex-direction:row;gap:15px;}.elementor-1386 .elementor-element.elementor-element-38c77ca .wcf-social-icon{color:#9A9A9A;fill:#9A9A9A;--icon-size:18px;}.elementor-1386 .elementor-element.elementor-element-38c77ca .wcf-social-icon:hover, .elementor-1386 .elementor-element.elementor-element-38c77ca .wcf-social-icon:focus{color:#FFFFFF;fill:#FFFFFF;}.elementor-1386 .elementor-element.elementor-element-23b11d2{--display:flex;--flex-direction:column;--container-widget-width:100%;--container-widget-height:initial;--container-widget-flex-grow:0;--container-widget-align-self:initial;--flex-wrap-mobile:wrap;--margin-top:0px;--margin-bottom:0px;--margin-left:0px;--margin-right:0px;--padding-top:0px;--padding-bottom:0px;--padding-left:0px;--padding-right:0px;}.elementor-1386 .elementor-element.elementor-element-23b11d2:not(.elementor-motion-effects-element-type-background), .elementor-1386 .elementor-element.elementor-element-23b11d2 > .elementor-motion-effects-container > .elementor-motion-effects-layer{background-color:#000000;}.elementor-1386 .elementor-element.elementor-element-23b11d2 .wcf-image-hover{background-image:none;}.elementor-1386 .elementor-element.elementor-element-44fb7d3{--display:flex;--margin-top:0px;--margin-bottom:0px;--margin-left:0px;--margin-right:0px;--padding-top:2vw;--padding-bottom:1vw;--padding-left:0vw;--padding-right:0vw;}.elementor-1386 .elementor-element.elementor-element-44fb7d3 .wcf-image-hover{background-image:none;}.elementor-widget-text-editor{font-family:var( --e-global-typography-text-font-family ), Sans-serif;font-weight:var( --e-global-typography-text-font-weight );color:var( --e-global-color-text );}.elementor-widget-text-editor.elementor-drop-cap-view-stacked .elementor-drop-cap{background-color:var( --e-global-color-primary );}.elementor-widget-text-editor.elementor-drop-cap-view-framed .elementor-drop-cap, .elementor-widget-text-editor.elementor-drop-cap-view-default .elementor-drop-cap{color:var( --e-global-color-primary );border-color:var( --e-global-color-primary );}.elementor-1386 .elementor-element.elementor-element-a4cd6b5{--wcf-duration:1000ms;--wcf-delay:0ms;--wcf-ease:ease;text-align:center;font-family:"Roboto", Sans-serif;font-size:1.3vw;font-weight:400;color:#FFFFFF;}.elementor-1386 .elementor-element.elementor-element-a4cd6b5 > .elementor-widget-container{margin:0px 0px 0px 0px;padding:0px 0px 0px 0px;}@media(max-width:1366px){.elementor-1386 .elementor-element.elementor-element-13729f5{--margin-top:0px;--margin-bottom:0px;--margin-left:0px;--margin-right:0px;--padding-top:5vw;--padding-bottom:5vw;--padding-left:0vw;--padding-right:0vw;}.elementor-1386 .elementor-element.elementor-element-7addd77d{--margin-top:0px;--margin-bottom:0px;--margin-left:0px;--margin-right:0px;--padding-top:0px;--padding-bottom:0px;--padding-left:0px;--padding-right:0px;}.elementor-1386 .elementor-element.elementor-element-45808f0 > .elementor-widget-container{margin:0px 0px 0px 0px;padding:0px 0px 0px 0px;}.elementor-1386 .elementor-element.elementor-element-45808f0 .elementor-icon-list-item > .elementor-icon-list-text, .elementor-1386 .elementor-element.elementor-element-45808f0 .elementor-icon-list-item > a{font-size:1.1vw;line-height:1.7em;}.elementor-1386 .elementor-element.elementor-element-13ef23df{--padding-top:0vw;--padding-bottom:0vw;--padding-left:1.5vw;--padding-right:0vw;}.elementor-1386 .elementor-element.elementor-element-17fab581 > .elementor-widget-container{margin:0px 0px 0px 0px;padding:0px 0px 0px 0px;}.elementor-1386 .elementor-element.elementor-element-4f0c2c9e > .elementor-widget-container{padding:0vw 0vw 1vw 0vw;}.elementor-1386 .elementor-element.elementor-element-4858f99f > .elementor-widget-container{padding:0px 0px 0px 0px;}.elementor-1386 .elementor-element.elementor-element-4858f99f .elementor-icon-list-item > .elementor-icon-list-text, .elementor-1386 .elementor-element.elementor-element-4858f99f .elementor-icon-list-item > a{font-size:1.3vw;}.elementor-1386 .elementor-element.elementor-element-49f74ea{--margin-top:0px;--margin-bottom:0px;--margin-left:0px;--margin-right:0px;--padding-top:5vw;--padding-bottom:5vw;--padding-left:0vw;--padding-right:0vw;}.elementor-1386 .elementor-element.elementor-element-7b03cf1{--margin-top:0px;--margin-bottom:0px;--margin-left:0px;--margin-right:0px;--padding-top:0px;--padding-bottom:0px;--padding-left:0px;--padding-right:0px;}.elementor-1386 .elementor-element.elementor-element-bb475ec{--padding-top:0vw;--padding-bottom:0vw;--padding-left:1.5vw;--padding-right:0vw;}.elementor-1386 .elementor-element.elementor-element-de20c35 > .elementor-widget-container{margin:0px 0px 0px 0px;padding:0px 0px 0px 0px;}.elementor-1386 .elementor-element.elementor-element-f301f1b > .elementor-widget-container{margin:0px 0px 0px 0px;padding:0px 0px 0px 0px;}.elementor-1386 .elementor-element.elementor-element-f301f1b .elementor-icon-list-item > .elementor-icon-list-text, .elementor-1386 .elementor-element.elementor-element-f301f1b .elementor-icon-list-item > a{font-size:1.1vw;line-height:1.7em;}}@media(max-width:1200px){.elementor-1386 .elementor-element.elementor-element-45808f0 > .elementor-widget-container{margin:0px 0px 0px 0px;padding:0px 0px 0px 0px;}.elementor-1386 .elementor-element.elementor-element-45808f0 .elementor-icon-list-item > .elementor-icon-list-text, .elementor-1386 .elementor-element.elementor-element-45808f0 .elementor-icon-list-item > a{line-height:1.9em;}.elementor-1386 .elementor-element.elementor-element-2b63802b .wcf--title{font-size:2vw;}.elementor-1386 .elementor-element.elementor-element-8a68bcc .wcf--text, .elementor-1386 .elementor-element.elementor-element-8a68bcc .wcf--text *{font-size:1.3vw;}.elementor-1386 .elementor-element.elementor-element-13ef23df{--align-items:flex-start;--container-widget-width:calc( ( 1 - var( --container-widget-flex-grow ) ) * 100% );--padding-top:0px;--padding-bottom:0px;--padding-left:20px;--padding-right:0px;}.elementor-1386 .elementor-element.elementor-element-234e1291 .wcf--title{font-size:2vw;}.elementor-1386 .elementor-element.elementor-element-17fab581 > .elementor-widget-container{margin:0px 0px 0px 0px;padding:0px 0px 0px 0px;}.elementor-1386 .elementor-element.elementor-element-17fab581 .elementor-icon-list-item > .elementor-icon-list-text, .elementor-1386 .elementor-element.elementor-element-17fab581 .elementor-icon-list-item > a{font-size:1.3vw;}.elementor-1386 .elementor-element.elementor-element-5ff57893 .wcf--title{font-size:2vw;}.elementor-1386 .elementor-element.elementor-element-ef3e567 > .elementor-widget-container{margin:0px 0px 0px 0px;padding:2vw 0vw 0vw 0vw;}.elementor-1386 .elementor-element.elementor-element-ef3e567 .wcf--text, .elementor-1386 .elementor-element.elementor-element-ef3e567 .wcf--text *{font-size:1.3vw;line-height:1.3em;}.elementor-1386 .elementor-element.elementor-element-4f0c2c9e .elementor-icon-list-item > .elementor-icon-list-text, .elementor-1386 .elementor-element.elementor-element-4f0c2c9e .elementor-icon-list-item > a{font-size:1.3vw;}.elementor-1386 .elementor-element.elementor-element-4858f99f .elementor-icon-list-item > .elementor-icon-list-text, .elementor-1386 .elementor-element.elementor-element-4858f99f .elementor-icon-list-item > a{font-size:1.3vw;}.elementor-1386 .elementor-element.elementor-element-9adfccc .wcf--text, .elementor-1386 .elementor-element.elementor-element-9adfccc .wcf--text *{font-size:1.3vw;}.elementor-1386 .elementor-element.elementor-element-bb475ec{--align-items:flex-start;--container-widget-width:calc( ( 1 - var( --container-widget-flex-grow ) ) * 100% );--padding-top:0px;--padding-bottom:0px;--padding-left:20px;--padding-right:0px;}.elementor-1386 .elementor-element.elementor-element-cbbe166 .wcf--title{font-size:2vw;}.elementor-1386 .elementor-element.elementor-element-de20c35 > .elementor-widget-container{margin:0px 0px 0px 0px;padding:0px 0px 0px 0px;}.elementor-1386 .elementor-element.elementor-element-de20c35 .elementor-icon-list-item > .elementor-icon-list-text, .elementor-1386 .elementor-element.elementor-element-de20c35 .elementor-icon-list-item > a{font-size:1.3vw;}.elementor-1386 .elementor-element.elementor-element-a4b8994 .wcf--title{font-size:2vw;}.elementor-1386 .elementor-element.elementor-element-53ba325 > .elementor-widget-container{margin:0px 0px 0px 0px;padding:2vw 0vw 0vw 0vw;}.elementor-1386 .elementor-element.elementor-element-53ba325 .wcf--text, .elementor-1386 .elementor-element.elementor-element-53ba325 .wcf--text *{font-size:1.3vw;line-height:1.3em;}.elementor-1386 .elementor-element.elementor-element-687b393 .elementor-icon-list-item > .elementor-icon-list-text, .elementor-1386 .elementor-element.elementor-element-687b393 .elementor-icon-list-item > a{font-size:1.3vw;}.elementor-1386 .elementor-element.elementor-element-0bea3e6 .elementor-icon-list-item > .elementor-icon-list-text, .elementor-1386 .elementor-element.elementor-element-0bea3e6 .elementor-icon-list-item > a{font-size:1.3vw;}.elementor-1386 .elementor-element.elementor-element-18bfa81 .wcf--title{font-size:2vw;}.elementor-1386 .elementor-element.elementor-element-f301f1b > .elementor-widget-container{margin:0px 0px 0px 0px;padding:0px 0px 0px 0px;}.elementor-1386 .elementor-element.elementor-element-f301f1b .elementor-icon-list-item > .elementor-icon-list-text, .elementor-1386 .elementor-element.elementor-element-f301f1b .elementor-icon-list-item > a{line-height:1.9em;}}@media(max-width:1024px){.elementor-1386 .elementor-element.elementor-element-13729f5{--padding-top:5vw;--padding-bottom:5vw;--padding-left:0vw;--padding-right:0vw;}.elementor-1386 .elementor-element.elementor-element-708a3cc{--margin-top:0px;--margin-bottom:0px;--margin-left:0px;--margin-right:0px;--padding-top:0px;--padding-bottom:0px;--padding-left:0px;--padding-right:0px;}.elementor-1386 .elementor-element.elementor-element-7addd77d{--margin-top:0px;--margin-bottom:0px;--margin-left:0px;--margin-right:0px;--padding-top:0px;--padding-bottom:0px;--padding-left:0px;--padding-right:0px;}.elementor-1386 .elementor-element.elementor-element-1d8cd9d5 img{width:46%;}.elementor-1386 .elementor-element.elementor-element-2b63802b .wcf--title{font-size:2.4vw;}.elementor-1386 .elementor-element.elementor-element-13ef23df{--padding-top:0px;--padding-bottom:0px;--padding-left:10px;--padding-right:0px;}.elementor-1386 .elementor-element.elementor-element-234e1291 .wcf--title{font-size:2.4vw;}.elementor-1386 .elementor-element.elementor-element-17fab581 .elementor-icon-list-item > .elementor-icon-list-text, .elementor-1386 .elementor-element.elementor-element-17fab581 .elementor-icon-list-item > a{font-size:1.5vw;}.elementor-1386 .elementor-element.elementor-element-5ff57893 .wcf--title{font-size:2.4vw;}.elementor-1386 .elementor-element.elementor-element-ef3e567 > .elementor-widget-container{padding:2vw 0vw 0vw 0vw;}.elementor-1386 .elementor-element.elementor-element-ef3e567{--container-widget-width:85%;--container-widget-flex-grow:0;width:var( --container-widget-width, 85% );max-width:85%;}.elementor-1386 .elementor-element.elementor-element-ef3e567 .wcf--text, .elementor-1386 .elementor-element.elementor-element-ef3e567 .wcf--text *{font-size:1.5vw;}.elementor-1386 .elementor-element.elementor-element-4f0c2c9e .elementor-icon-list-item > .elementor-icon-list-text, .elementor-1386 .elementor-element.elementor-element-4f0c2c9e .elementor-icon-list-item > a{font-size:1.5vw;}.elementor-1386 .elementor-element.elementor-element-4858f99f .elementor-icon-list-item > .elementor-icon-list-text, .elementor-1386 .elementor-element.elementor-element-4858f99f .elementor-icon-list-item > a{font-size:1.5vw;}.elementor-1386 .elementor-element.elementor-element-49f74ea{--padding-top:5vw;--padding-bottom:5vw;--padding-left:0vw;--padding-right:0vw;}.elementor-1386 .elementor-element.elementor-element-be5d338{--margin-top:0px;--margin-bottom:0px;--margin-left:0px;--margin-right:0px;--padding-top:0px;--padding-bottom:0px;--padding-left:0px;--padding-right:0px;}.elementor-1386 .elementor-element.elementor-element-7b03cf1{--margin-top:0px;--margin-bottom:0px;--margin-left:0px;--margin-right:0px;--padding-top:0px;--padding-bottom:0px;--padding-left:0px;--padding-right:0px;}.elementor-1386 .elementor-element.elementor-element-117b99a img{width:46%;}.elementor-1386 .elementor-element.elementor-element-bb475ec{--padding-top:0px;--padding-bottom:0px;--padding-left:10px;--padding-right:0px;}.elementor-1386 .elementor-element.elementor-element-cbbe166 .wcf--title{font-size:2.4vw;}.elementor-1386 .elementor-element.elementor-element-de20c35 .elementor-icon-list-item > .elementor-icon-list-text, .elementor-1386 .elementor-element.elementor-element-de20c35 .elementor-icon-list-item > a{font-size:1.5vw;}.elementor-1386 .elementor-element.elementor-element-a4b8994 .wcf--title{font-size:2.4vw;}.elementor-1386 .elementor-element.elementor-element-53ba325 > .elementor-widget-container{padding:2vw 0vw 0vw 0vw;}.elementor-1386 .elementor-element.elementor-element-53ba325{--container-widget-width:85%;--container-widget-flex-grow:0;width:var( --container-widget-width, 85% );max-width:85%;}.elementor-1386 .elementor-element.elementor-element-53ba325 .wcf--text, .elementor-1386 .elementor-element.elementor-element-53ba325 .wcf--text *{font-size:1.5vw;}.elementor-1386 .elementor-element.elementor-element-687b393 .elementor-icon-list-item > .elementor-icon-list-text, .elementor-1386 .elementor-element.elementor-element-687b393 .elementor-icon-list-item > a{font-size:1.5vw;}.elementor-1386 .elementor-element.elementor-element-0bea3e6 .elementor-icon-list-item > .elementor-icon-list-text, .elementor-1386 .elementor-element.elementor-element-0bea3e6 .elementor-icon-list-item > a{font-size:1.5vw;}.elementor-1386 .elementor-element.elementor-element-18bfa81 .wcf--title{font-size:2.4vw;}}@media(max-width:880px){.elementor-1386 .elementor-element.elementor-element-13ef23df{--padding-top:0px;--padding-bottom:0px;--padding-left:0px;--padding-right:0px;}.elementor-1386 .elementor-element.elementor-element-bb475ec{--padding-top:0px;--padding-bottom:0px;--padding-left:0px;--padding-right:0px;}}@media(max-width:767px){.elementor-1386 .elementor-element.elementor-element-7addd77d{--padding-top:0px;--padding-bottom:15px;--padding-left:0px;--padding-right:0px;}.elementor-1386 .elementor-element.elementor-element-13ef23df{--gap:10px 10px;--row-gap:10px;--column-gap:10px;}.elementor-1386 .elementor-element.elementor-element-17fab581 .elementor-icon-list-items:not(.elementor-inline-items) .elementor-icon-list-item:not(:last-child){padding-block-end:calc(8px/2);}.elementor-1386 .elementor-element.elementor-element-17fab581 .elementor-icon-list-items:not(.elementor-inline-items) .elementor-icon-list-item:not(:first-child){margin-block-start:calc(8px/2);}.elementor-1386 .elementor-element.elementor-element-17fab581 .elementor-icon-list-items.elementor-inline-items .elementor-icon-list-item{margin-inline:calc(8px/2);}.elementor-1386 .elementor-element.elementor-element-17fab581 .elementor-icon-list-items.elementor-inline-items{margin-inline:calc(-8px/2);}.elementor-1386 .elementor-element.elementor-element-17fab581 .elementor-icon-list-items.elementor-inline-items .elementor-icon-list-item:after{inset-inline-end:calc(-8px/2);}.elementor-1386 .elementor-element.elementor-element-20d1018e{--gap:10px 10px;--row-gap:10px;--column-gap:10px;--padding-top:0px;--padding-bottom:10px;--padding-left:0px;--padding-right:0px;}.elementor-1386 .elementor-element.elementor-element-49f74ea{--margin-top:0px;--margin-bottom:0px;--margin-left:0px;--margin-right:0px;--padding-top:3vw;--padding-bottom:3vw;--padding-left:0vw;--padding-right:0vw;}.elementor-1386 .elementor-element.elementor-element-be5d338{--margin-top:0px;--margin-bottom:0px;--margin-left:0px;--margin-right:0px;--padding-top:0px;--padding-bottom:0px;--padding-left:0px;--padding-right:0px;}.elementor-1386 .elementor-element.elementor-element-7b03cf1{--gap:6vw 6vw;--row-gap:6vw;--column-gap:6vw;--margin-top:0px;--margin-bottom:0px;--margin-left:0px;--margin-right:0px;--padding-top:0px;--padding-bottom:0px;--padding-left:0px;--padding-right:0px;}.elementor-1386 .elementor-element.elementor-element-117b99a > .elementor-widget-container{margin:0px 0px 0px 0px;padding:0px 0px 0px 0px;}.elementor-1386 .elementor-element.elementor-element-117b99a{text-align:center;}.elementor-1386 .elementor-element.elementor-element-117b99a img{width:41%;}.elementor-1386 .elementor-element.elementor-element-e34a3a5{--justify-content:center;--align-items:center;--container-widget-width:calc( ( 1 - var( --container-widget-flex-grow ) ) * 100% );--gap:0px 0px;--row-gap:0px;--column-gap:0px;--margin-top:0px;--margin-bottom:0px;--margin-left:0px;--margin-right:0px;--padding-top:5vw;--padding-bottom:5vw;--padding-left:0vw;--padding-right:0vw;}.elementor-1386 .elementor-element.elementor-element-e34a3a5.e-con{--align-self:center;}.elementor-1386 .elementor-element.elementor-element-9adfccc > .elementor-widget-container{margin:0px 0px 0px 0px;padding:0vw 0vw 2vw 0vw;}.elementor-1386 .elementor-element.elementor-element-9adfccc{--container-widget-width:88%;--container-widget-flex-grow:0;width:var( --container-widget-width, 88% );max-width:88%;}.elementor-1386 .elementor-element.elementor-element-9adfccc.elementor-element{--align-self:center;}.elementor-1386 .elementor-element.elementor-element-9adfccc .wcf--text, .elementor-1386 .elementor-element.elementor-element-9adfccc .wcf--text *{font-size:3.2vw;}.elementor-1386 .elementor-element.elementor-element-449b258{width:var( --container-widget-width, 75% );max-width:75%;--container-widget-width:75%;--container-widget-flex-grow:0;}.elementor-1386 .elementor-element.elementor-element-449b258 > .elementor-widget-container{margin:0px 0px 0px 0px;padding:0px 0px 0px 0px;}.elementor-1386 .elementor-element.elementor-element-449b258 .elementor-field-group > label{font-size:2.1vw;}.elementor-1386 .elementor-element.elementor-element-449b258 .elementor-field-type-html{font-size:2.2vw;}.elementor-1386 .elementor-element.elementor-element-449b258 .elementor-field-group .elementor-field, .elementor-1386 .elementor-element.elementor-element-449b258 .elementor-field-subgroup label{font-size:3.5vw;}.elementor-1386 .elementor-element.elementor-element-449b258 .elementor-button{font-size:3.8vw;}.elementor-1386 .elementor-element.elementor-element-449b258 .elementor-message{font-size:1.9vw;}.elementor-1386 .elementor-element.elementor-element-bb475ec{--width:45%;--gap:10px 10px;--row-gap:10px;--column-gap:10px;--margin-top:0px;--margin-bottom:0px;--margin-left:0px;--margin-right:0px;--padding-top:0vw;--padding-bottom:5vw;--padding-left:7vw;--padding-right:0vw;}.elementor-1386 .elementor-element.elementor-element-cbbe166 > .elementor-widget-container{margin:0px 0px 0px 0px;padding:0px 0px 0px 0px;}.elementor-1386 .elementor-element.elementor-element-cbbe166 .wcf--title{font-size:4.8vw;}.elementor-1386 .elementor-element.elementor-element-de20c35 .elementor-icon-list-items:not(.elementor-inline-items) .elementor-icon-list-item:not(:last-child){padding-block-end:calc(8px/2);}.elementor-1386 .elementor-element.elementor-element-de20c35 .elementor-icon-list-items:not(.elementor-inline-items) .elementor-icon-list-item:not(:first-child){margin-block-start:calc(8px/2);}.elementor-1386 .elementor-element.elementor-element-de20c35 .elementor-icon-list-items.elementor-inline-items .elementor-icon-list-item{margin-inline:calc(8px/2);}.elementor-1386 .elementor-element.elementor-element-de20c35 .elementor-icon-list-items.elementor-inline-items{margin-inline:calc(-8px/2);}.elementor-1386 .elementor-element.elementor-element-de20c35 .elementor-icon-list-items.elementor-inline-items .elementor-icon-list-item:after{inset-inline-end:calc(-8px/2);}.elementor-1386 .elementor-element.elementor-element-de20c35 .elementor-icon-list-item > .elementor-icon-list-text, .elementor-1386 .elementor-element.elementor-element-de20c35 .elementor-icon-list-item > a{font-size:3.7vw;}.elementor-1386 .elementor-element.elementor-element-dbff959{--width:46%;--gap:10px 10px;--row-gap:10px;--column-gap:10px;--padding-top:2vw;--padding-bottom:0vw;--padding-left:6vw;--padding-right:0vw;}.elementor-1386 .elementor-element.elementor-element-a4b8994 > .elementor-widget-container{margin:0px 0px 0px 0px;padding:0px 0px 0px 0px;}.elementor-1386 .elementor-element.elementor-element-a4b8994 .wcf--title{font-size:4.7vw;}.elementor-1386 .elementor-element.elementor-element-53ba325 > .elementor-widget-container{margin:0px 0px 0px 0px;padding:0vw 0vw 0vw 0vw;}.elementor-1386 .elementor-element.elementor-element-53ba325 .wcf--text, .elementor-1386 .elementor-element.elementor-element-53ba325 .wcf--text *{font-size:3vw;}.elementor-1386 .elementor-element.elementor-element-687b393 > .elementor-widget-container{margin:-3vw 0vw 0vw 0vw;padding:0vw 0vw 0vw 0vw;}.elementor-1386 .elementor-element.elementor-element-687b393 .elementor-icon-list-item > .elementor-icon-list-text, .elementor-1386 .elementor-element.elementor-element-687b393 .elementor-icon-list-item > a{font-size:2.8vw;}.elementor-1386 .elementor-element.elementor-element-0bea3e6 .elementor-icon-list-item > .elementor-icon-list-text, .elementor-1386 .elementor-element.elementor-element-0bea3e6 .elementor-icon-list-item > a{font-size:3.3vw;}.elementor-1386 .elementor-element.elementor-element-827339d{--width:100%;--align-items:flex-start;--container-widget-width:calc( ( 1 - var( --container-widget-flex-grow ) ) * 100% );--gap:10px 10px;--row-gap:10px;--column-gap:10px;--margin-top:0px;--margin-bottom:0px;--margin-left:0px;--margin-right:0px;--padding-top:4vw;--padding-bottom:2vw;--padding-left:8vw;--padding-right:0vw;}.elementor-1386 .elementor-element.elementor-element-18bfa81 > .elementor-widget-container{margin:0px 0px 0px 0px;padding:0px 0px 0px 0px;}.elementor-1386 .elementor-element.elementor-element-18bfa81.elementor-element{--align-self:flex-start;}.elementor-1386 .elementor-element.elementor-element-18bfa81 .wcf--title{font-size:5vw;}.elementor-1386 .elementor-element.elementor-element-f301f1b > .elementor-widget-container{margin:0px 0px 0px 0px;padding:0px 0px 0px 0px;}.elementor-1386 .elementor-element.elementor-element-f301f1b.elementor-element{--align-self:flex-start;}.elementor-1386 .elementor-element.elementor-element-f301f1b .elementor-icon-list-item > .elementor-icon-list-text, .elementor-1386 .elementor-element.elementor-element-f301f1b .elementor-icon-list-item > a{font-size:3.2vw;}.elementor-1386 .elementor-element.elementor-element-38c77ca > .elementor-widget-container{margin:2vw 0vw 0vw 0vw;padding:0px 0px 0px 0px;}.elementor-1386 .elementor-element.elementor-element-38c77ca.elementor-element{--align-self:flex-start;}.elementor-1386 .elementor-element.elementor-element-38c77ca .wcf-social-icon{--icon-size:14px;}.elementor-1386 .elementor-element.elementor-element-23b11d2{--margin-top:0px;--margin-bottom:0px;--margin-left:0px;--margin-right:0px;--padding-top:3vw;--padding-bottom:3vw;--padding-left:0vw;--padding-right:0vw;}.elementor-1386 .elementor-element.elementor-element-44fb7d3{--margin-top:0px;--margin-bottom:0px;--margin-left:0px;--margin-right:0px;--padding-top:1vw;--padding-bottom:1vw;--padding-left:0vw;--padding-right:0vw;}.elementor-1386 .elementor-element.elementor-element-a4cd6b5 > .elementor-widget-container{margin:0px 0px 0px 0px;padding:0px 0px 0px 0px;}.elementor-1386 .elementor-element.elementor-element-a4cd6b5{font-size:3.1vw;}}@media(min-width:768px){.elementor-1386 .elementor-element.elementor-element-708a3cc{--width:88%;}.elementor-1386 .elementor-element.elementor-element-7addd77d{--width:22%;}.elementor-1386 .elementor-element.elementor-element-3d0bc2db{--width:29%;}.elementor-1386 .elementor-element.elementor-element-13ef23df{--width:25%;}.elementor-1386 .elementor-element.elementor-element-20d1018e{--width:24%;}.elementor-1386 .elementor-element.elementor-element-be5d338{--width:88%;}.elementor-1386 .elementor-element.elementor-element-7b03cf1{--width:22%;}.elementor-1386 .elementor-element.elementor-element-e34a3a5{--width:29%;}.elementor-1386 .elementor-element.elementor-element-bb475ec{--width:25%;}.elementor-1386 .elementor-element.elementor-element-dbff959{--width:24%;}.elementor-1386 .elementor-element.elementor-element-44fb7d3{--width:100%;}}@media(max-width:1366px) and (min-width:768px){.elementor-1386 .elementor-element.elementor-element-7addd77d{--width:30%;}.elementor-1386 .elementor-element.elementor-element-13ef23df{--width:20%;}.elementor-1386 .elementor-element.elementor-element-7b03cf1{--width:30%;}.elementor-1386 .elementor-element.elementor-element-bb475ec{--width:20%;}}@media(max-width:1200px) and (min-width:768px){.elementor-1386 .elementor-element.elementor-element-7addd77d{--width:32%;}.elementor-1386 .elementor-element.elementor-element-13ef23df{--width:18%;}.elementor-1386 .elementor-element.elementor-element-7b03cf1{--width:32%;}.elementor-1386 .elementor-element.elementor-element-bb475ec{--width:18%;}}@media(max-width:1024px) and (min-width:768px){.elementor-1386 .elementor-element.elementor-element-7addd77d{--width:30%;}.elementor-1386 .elementor-element.elementor-element-3d0bc2db{--width:28%;}.elementor-1386 .elementor-element.elementor-element-7b03cf1{--width:30%;}.elementor-1386 .elementor-element.elementor-element-e34a3a5{--width:28%;}}@media(max-width:880px) and (min-width:768px){.elementor-1386 .elementor-element.elementor-element-7addd77d{--width:50%;}.elementor-1386 .elementor-element.elementor-element-3d0bc2db{--width:50%;}.elementor-1386 .elementor-element.elementor-element-13ef23df{--width:50%;}.elementor-1386 .elementor-element.elementor-element-20d1018e{--width:50%;}.elementor-1386 .elementor-element.elementor-element-7b03cf1{--width:50%;}.elementor-1386 .elementor-element.elementor-element-e34a3a5{--width:50%;}.elementor-1386 .elementor-element.elementor-element-bb475ec{--width:50%;}.elementor-1386 .elementor-element.elementor-element-dbff959{--width:50%;}}/* Start custom CSS for wcf--social-icons, class: .elementor-element-6c579561 */.elementor-1386 .elementor-element.elementor-element-6c579561 .wcf-social-icon {
    color: #9A9A9A;
    fill: #9A9A9A;
    --icon-size: 1.3vw !important;
}/* End custom CSS */


				.elementor-widget-wpforms.elementor-element-13afc7b {
				--wpforms-label-color: #FFFFFF;
--wpforms-button-border-radius: 5px;
--wpforms-button-background-color: #292929;
--wpforms-button-size-font-size: 14px;
--wpforms-button-size-height: 37px;
--wpforms-button-size-padding-h: 15px;
--wpforms-button-size-margin-top: 5px;
			}
			

.ht_ctc_entry_animation{animation-duration:0.4s;animation-fill-mode:both;animation-delay:0s;animation-iteration-count:1;}			@keyframes ht_ctc_anim_corner {0% {opacity: 0;transform: scale(0);}100% {opacity: 1;transform: scale(1);}}.ht_ctc_an_entry_corner {animation-name: ht_ctc_anim_corner;animation-timing-function: cubic-bezier(0.25, 1, 0.5, 1);transform-origin: bottom var(--side, right);}
			

.ht_ctc_animation{animation-duration:1s;animation-fill-mode:both;animation-delay:0s;animation-iteration-count:1;}		@keyframes bounce{from,20%,53%,to{animation-timing-function:cubic-bezier(0.215,0.61,0.355,1);transform:translate3d(0,0,0)}40%,43%{animation-timing-function:cubic-bezier(0.755,0.05,0.855,0.06);transform:translate3d(0,-30px,0) scaleY(1.1)}70%{animation-timing-function:cubic-bezier(0.755,0.05,0.855,0.06);transform:translate3d(0,-15px,0) scaleY(1.05)}80%{transition-timing-function:cubic-bezier(0.215,0.61,0.355,1);transform:translate3d(0,0,0) scaleY(0.95)}90%{transform:translate3d(0,-4px,0) scaleY(1.02)}}.ht_ctc_an_bounce{animation-name:bounce;transform-origin:center bottom}
			


.wcf-preloader { }
.wcf-preloader { }
.wcf-preloader { }
/*# sourceURL=wcf-preloader-inline-css */




            .wcf-scroll-to-top {
                bottom: 30px;
                right: 15px;
                width: 50px;
                height: 50px;
                z-index: 9999;
                background-color: #121212;
                border-radius: 5px;
                font-size: 16px;
                color: #FFFFFF;
                fill: #FFFFFF;
                mix-blend-mode: normal;
            }
            .wcf-scroll-to-top.scroll-to-circle {
                width: 50px;
                height: 50px;
            }
        
/*# sourceURL=wcf-scroll-to-top-inline-css */



.wcf-cursor {width: px;height: px;border-color: #FFFFFF;mix-blend-mode: difference;}.wcf-cursor-follower {width: px;height: px;background-color: #FFFFFF;mix-blend-mode: difference;}
/*# sourceURL=wcf-cursor-inline-css */



:root {
				--wpforms-field-border-radius: 3px;
--wpforms-field-border-style: solid;
--wpforms-field-border-size: 1px;
--wpforms-field-background-color: #ffffff;
--wpforms-field-border-color: rgba( 0, 0, 0, 0.25 );
--wpforms-field-border-color-spare: rgba( 0, 0, 0, 0.25 );
--wpforms-field-text-color: rgba( 0, 0, 0, 0.7 );
--wpforms-field-menu-color: #ffffff;
--wpforms-label-color: rgba( 0, 0, 0, 0.85 );
--wpforms-label-sublabel-color: rgba( 0, 0, 0, 0.55 );
--wpforms-label-error-color: #d63637;
--wpforms-button-border-radius: 3px;
--wpforms-button-border-style: none;
--wpforms-button-border-size: 1px;
--wpforms-button-background-color: #066aab;
--wpforms-button-border-color: #066aab;
--wpforms-button-text-color: #ffffff;
--wpforms-page-break-color: #066aab;
--wpforms-background-image: none;
--wpforms-background-position: center center;
--wpforms-background-repeat: no-repeat;
--wpforms-background-size: cover;
--wpforms-background-width: 100px;
--wpforms-background-height: 100px;
--wpforms-background-color: rgba( 0, 0, 0, 0 );
--wpforms-background-url: none;
--wpforms-container-padding: 0px;
--wpforms-container-border-style: none;
--wpforms-container-border-width: 1px;
--wpforms-container-border-color: #000000;
--wpforms-container-border-radius: 3px;
--wpforms-field-size-input-height: 43px;
--wpforms-field-size-input-spacing: 15px;
--wpforms-field-size-font-size: 16px;
--wpforms-field-size-line-height: 19px;
--wpforms-field-size-padding-h: 14px;
--wpforms-field-size-checkbox-size: 16px;
--wpforms-field-size-sublabel-spacing: 5px;
--wpforms-field-size-icon-size: 1;
--wpforms-label-size-font-size: 16px;
--wpforms-label-size-line-height: 19px;
--wpforms-label-size-sublabel-font-size: 14px;
--wpforms-label-size-sublabel-line-height: 17px;
--wpforms-button-size-font-size: 17px;
--wpforms-button-size-height: 41px;
--wpforms-button-size-padding-h: 15px;
--wpforms-button-size-margin-top: 10px;
--wpforms-container-shadow-size-box-shadow: none;
			}
/*# sourceURL=wpforms-modern-full-inline-css */
` }} />
      <div
        className={"wp-singular page-template page-template-elementor_header_footer page page-id-19887 wp-theme-arolax wp-child-theme-arolax-child theme-arolax woocommerce-no-js ehf-header ehf-template-arolax ehf-stylesheet-arolax-child joya-gl-blog arolax-base elementor-default elementor-template-full-width elementor-kit-3 elementor-page elementor-page-19887"}
        suppressHydrationWarning
        dangerouslySetInnerHTML={{
          __html: `

	<div class="cssload-inner cssload-two"></div>
	<div class="cssload-inner cssload-three"></div>
<!-- Google Tag Manager (noscript) -->
<noscript><iframe src="https://www.googletagmanager.com/ns.html?id=GTM-PV7NKT5X"
height="0" width="0" style="display:none;visibility:hidden"></iframe></noscript>
<!-- End Google Tag Manager (noscript) -->



<div id="wcf--top--scroll" hidden></div>
<!-- GTM Container placement set to automatic -->
<!-- Google Tag Manager (noscript) -->
				<noscript><iframe src="https://www.googletagmanager.com/ns.html?id=GTM-T9PRWKZZ" height="0" width="0" style="display:none;visibility:hidden" aria-hidden="true"></iframe></noscript>
<!-- End Google Tag Manager (noscript) --><div id="page" class="hfeed site">
 <style id="elementor-post-6033">.elementor-6033 .elementor-element.elementor-element-9e2c1c7{--display:flex;--flex-direction:column;--container-widget-width:100%;--container-widget-height:initial;--container-widget-flex-grow:0;--container-widget-align-self:initial;--flex-wrap-mobile:wrap;}.elementor-6033 .elementor-element.elementor-element-9e2c1c7:not(.elementor-motion-effects-element-type-background), .elementor-6033 .elementor-element.elementor-element-9e2c1c7 > .elementor-motion-effects-container > .elementor-motion-effects-layer{background-color:#000000;}.elementor-6033 .elementor-element.elementor-element-9e2c1c7 .wcf-image-hover{background-image:none;}.elementor-6033 .elementor-element.elementor-element-7b46e1c{--display:flex;}.elementor-6033 .elementor-element.elementor-element-7b46e1c .wcf-image-hover{background-image:none;}.elementor-widget-nav-menu .elementor-nav-menu .elementor-item{font-family:var( --e-global-typography-primary-font-family ), Sans-serif;font-weight:var( --e-global-typography-primary-font-weight );}.elementor-widget-nav-menu .elementor-nav-menu--main .elementor-item{color:var( --e-global-color-text );fill:var( --e-global-color-text );}.elementor-widget-nav-menu .elementor-nav-menu--main .elementor-item:hover,
					.elementor-widget-nav-menu .elementor-nav-menu--main .elementor-item.elementor-item-active,
					.elementor-widget-nav-menu .elementor-nav-menu--main .elementor-item.highlighted,
					.elementor-widget-nav-menu .elementor-nav-menu--main .elementor-item:focus{color:var( --e-global-color-accent );fill:var( --e-global-color-accent );}.elementor-widget-nav-menu .elementor-nav-menu--main:not(.e--pointer-framed) .elementor-item:before,
					.elementor-widget-nav-menu .elementor-nav-menu--main:not(.e--pointer-framed) .elementor-item:after{background-color:var( --e-global-color-accent );}.elementor-widget-nav-menu .e--pointer-framed .elementor-item:before,
					.elementor-widget-nav-menu .e--pointer-framed .elementor-item:after{border-color:var( --e-global-color-accent );}.elementor-widget-nav-menu{--e-nav-menu-divider-color:var( --e-global-color-text );}.elementor-widget-nav-menu .elementor-nav-menu--dropdown .elementor-item, .elementor-widget-nav-menu .elementor-nav-menu--dropdown  .elementor-sub-item{font-family:var( --e-global-typography-accent-font-family ), Sans-serif;font-weight:var( --e-global-typography-accent-font-weight );}.elementor-6033 .elementor-element.elementor-element-481a75a .elementor-menu-toggle{margin-right:auto;}.elementor-6033 .elementor-element.elementor-element-481a75a .elementor-nav-menu .elementor-item{font-family:"Roboto", Sans-serif;font-weight:600;}.elementor-6033 .elementor-element.elementor-element-481a75a .elementor-nav-menu--dropdown a:hover,
					.elementor-6033 .elementor-element.elementor-element-481a75a .elementor-nav-menu--dropdown a:focus,
					.elementor-6033 .elementor-element.elementor-element-481a75a .elementor-nav-menu--dropdown a.elementor-item-active,
					.elementor-6033 .elementor-element.elementor-element-481a75a .elementor-nav-menu--dropdown a.highlighted{background-color:#000000;}.elementor-6033 .elementor-element.elementor-element-481a75a .elementor-nav-menu--dropdown a.elementor-item-active{background-color:#000000;}.elementor-6033 .elementor-element.elementor-element-481a75a .elementor-nav-menu--dropdown .elementor-item, .elementor-6033 .elementor-element.elementor-element-481a75a .elementor-nav-menu--dropdown  .elementor-sub-item{font-family:"Roboto", Sans-serif;font-weight:500;}.elementor-6033 .elementor-element.elementor-element-481a75a .elementor-nav-menu--dropdown li:not(:last-child){border-style:solid;border-color:#979797;border-bottom-width:0.5px;}.elementor-6033 .elementor-element.elementor-element-481a75a div.elementor-menu-toggle{color:#FFFFFF;}.elementor-6033 .elementor-element.elementor-element-481a75a div.elementor-menu-toggle svg{fill:#FFFFFF;}.elementor-widget-image .widget-image-caption{color:var( --e-global-color-text );font-family:var( --e-global-typography-text-font-family ), Sans-serif;font-weight:var( --e-global-typography-text-font-weight );}.elementor-6033 .elementor-element.elementor-element-c0803bd{--wcf-duration:1000ms;--wcf-delay:0ms;--wcf-ease:ease;}.elementor-6033 .elementor-element.elementor-element-ba91d1b{--display:flex;}.elementor-6033 .elementor-element.elementor-element-ba91d1b .wcf-image-hover{background-image:none;}.elementor-6033 .elementor-element.elementor-element-d592489{--display:flex;--flex-direction:column;--container-widget-width:100%;--container-widget-height:initial;--container-widget-flex-grow:0;--container-widget-align-self:initial;--flex-wrap-mobile:wrap;}.elementor-6033 .elementor-element.elementor-element-d592489:not(.elementor-motion-effects-element-type-background), .elementor-6033 .elementor-element.elementor-element-d592489 > .elementor-motion-effects-container > .elementor-motion-effects-layer{background-color:#000000;}.elementor-6033 .elementor-element.elementor-element-d592489 .wcf-image-hover{background-image:none;}.elementor-6033 .elementor-element.elementor-element-be6d2cc{--display:flex;}.elementor-6033 .elementor-element.elementor-element-be6d2cc .wcf-image-hover{background-image:none;}.elementor-6033 .elementor-element.elementor-element-a587e79 .elementor-menu-toggle{margin-right:auto;}.elementor-6033 .elementor-element.elementor-element-a587e79 .elementor-nav-menu .elementor-item{font-family:"Roboto", Sans-serif;font-weight:600;}.elementor-6033 .elementor-element.elementor-element-a587e79 .elementor-nav-menu--dropdown a:hover,
					.elementor-6033 .elementor-element.elementor-element-a587e79 .elementor-nav-menu--dropdown a:focus,
					.elementor-6033 .elementor-element.elementor-element-a587e79 .elementor-nav-menu--dropdown a.elementor-item-active,
					.elementor-6033 .elementor-element.elementor-element-a587e79 .elementor-nav-menu--dropdown a.highlighted{background-color:#000000;}.elementor-6033 .elementor-element.elementor-element-a587e79 .elementor-nav-menu--dropdown a.elementor-item-active{background-color:#000000;}.elementor-6033 .elementor-element.elementor-element-a587e79 .elementor-nav-menu--dropdown .elementor-item, .elementor-6033 .elementor-element.elementor-element-a587e79 .elementor-nav-menu--dropdown  .elementor-sub-item{font-family:"Roboto", Sans-serif;font-weight:500;}.elementor-6033 .elementor-element.elementor-element-a587e79 .elementor-nav-menu--dropdown li:not(:last-child){border-style:solid;border-color:#979797;border-bottom-width:0.5px;}.elementor-6033 .elementor-element.elementor-element-a587e79 div.elementor-menu-toggle{color:#FFFFFF;}.elementor-6033 .elementor-element.elementor-element-a587e79 div.elementor-menu-toggle svg{fill:#FFFFFF;}.elementor-6033 .elementor-element.elementor-element-003b0ba{--display:flex;}.elementor-6033 .elementor-element.elementor-element-003b0ba .wcf-image-hover{background-image:none;}.elementor-6033 .elementor-element.elementor-element-4428926{--wcf-duration:1000ms;--wcf-delay:0ms;--wcf-ease:ease;}@media(max-width:1024px) and (min-width:768px){.elementor-6033 .elementor-element.elementor-element-9e2c1c7{--width:100%;}.elementor-6033 .elementor-element.elementor-element-7b46e1c{--width:9%;}.elementor-6033 .elementor-element.elementor-element-ba91d1b{--width:55%;}.elementor-6033 .elementor-element.elementor-element-d592489{--width:100%;}.elementor-6033 .elementor-element.elementor-element-be6d2cc{--width:9%;}.elementor-6033 .elementor-element.elementor-element-003b0ba{--width:55%;}}@media(max-width:880px) and (min-width:768px){.elementor-6033 .elementor-element.elementor-element-7b46e1c{--width:42%;}.elementor-6033 .elementor-element.elementor-element-be6d2cc{--width:42%;}.elementor-6033 .elementor-element.elementor-element-003b0ba{--width:49%;}}@media(max-width:1024px){.elementor-6033 .elementor-element.elementor-element-9e2c1c7{--flex-direction:row;--container-widget-width:initial;--container-widget-height:100%;--container-widget-flex-grow:1;--container-widget-align-self:stretch;--flex-wrap-mobile:wrap;--margin-top:0px;--margin-bottom:0px;--margin-left:0px;--margin-right:0px;--padding-top:0px;--padding-bottom:0px;--padding-left:0px;--padding-right:0px;}.elementor-6033 .elementor-element.elementor-element-7b46e1c{--justify-content:center;--align-items:center;--container-widget-width:calc( ( 1 - var( --container-widget-flex-grow ) ) * 100% );--margin-top:0px;--margin-bottom:0px;--margin-left:0px;--margin-right:0px;--padding-top:0px;--padding-bottom:0px;--padding-left:0px;--padding-right:0px;}.elementor-6033 .elementor-element.elementor-element-481a75a.elementor-element{--align-self:center;}.elementor-6033 .elementor-element.elementor-element-481a75a{--nav-menu-icon-size:1.5em;}.elementor-6033 .elementor-element.elementor-element-c0803bd img{width:40%;}.elementor-6033 .elementor-element.elementor-element-ba91d1b{--justify-content:center;--align-items:center;--container-widget-width:calc( ( 1 - var( --container-widget-flex-grow ) ) * 100% );--margin-top:0px;--margin-bottom:0px;--margin-left:0px;--margin-right:0px;--padding-top:0px;--padding-bottom:0px;--padding-left:0px;--padding-right:0px;}.elementor-6033 .elementor-element.elementor-element-d592489{--flex-direction:row;--container-widget-width:initial;--container-widget-height:100%;--container-widget-flex-grow:1;--container-widget-align-self:stretch;--flex-wrap-mobile:wrap;--margin-top:0px;--margin-bottom:0px;--margin-left:0px;--margin-right:0px;--padding-top:0px;--padding-bottom:0px;--padding-left:0px;--padding-right:0px;}.elementor-6033 .elementor-element.elementor-element-be6d2cc{--justify-content:center;--align-items:center;--container-widget-width:calc( ( 1 - var( --container-widget-flex-grow ) ) * 100% );--margin-top:0px;--margin-bottom:0px;--margin-left:0px;--margin-right:0px;--padding-top:0px;--padding-bottom:0px;--padding-left:0px;--padding-right:0px;}.elementor-6033 .elementor-element.elementor-element-a587e79.elementor-element{--align-self:center;}.elementor-6033 .elementor-element.elementor-element-a587e79{--nav-menu-icon-size:1.5em;}.elementor-6033 .elementor-element.elementor-element-003b0ba{--justify-content:center;--align-items:center;--container-widget-width:calc( ( 1 - var( --container-widget-flex-grow ) ) * 100% );--margin-top:0px;--margin-bottom:0px;--margin-left:0px;--margin-right:0px;--padding-top:0px;--padding-bottom:0px;--padding-left:0px;--padding-right:0px;}.elementor-6033 .elementor-element.elementor-element-4428926 img{width:40%;}}@media(max-width:880px){.elementor-6033 .elementor-element.elementor-element-7b46e1c{--margin-top:0px;--margin-bottom:0px;--margin-left:0px;--margin-right:0px;--padding-top:0px;--padding-bottom:0px;--padding-left:0px;--padding-right:0px;}.elementor-6033 .elementor-element.elementor-element-d592489{--margin-top:0px;--margin-bottom:0px;--margin-left:0px;--margin-right:0px;--padding-top:2vw;--padding-bottom:2vw;--padding-left:0vw;--padding-right:0vw;}.elementor-6033 .elementor-element.elementor-element-be6d2cc{--margin-top:0px;--margin-bottom:0px;--margin-left:0px;--margin-right:0px;--padding-top:0px;--padding-bottom:0px;--padding-left:0px;--padding-right:0px;}.elementor-6033 .elementor-element.elementor-element-a587e79{width:var( --container-widget-width, 92% );max-width:92%;--container-widget-width:92%;--container-widget-flex-grow:0;}.elementor-6033 .elementor-element.elementor-element-a587e79 > .elementor-widget-container{margin:0px 0px 0px 0px;padding:0vw 0vw 0vw 8vw;}.elementor-6033 .elementor-element.elementor-element-a587e79.elementor-element{--align-self:flex-start;}.elementor-6033 .elementor-element.elementor-element-003b0ba{--align-items:flex-end;--container-widget-width:calc( ( 1 - var( --container-widget-flex-grow ) ) * 100% );}.elementor-6033 .elementor-element.elementor-element-4428926 > .elementor-widget-container{margin:0px 0px 0px 0px;padding:0px 0px 0px 0px;}.elementor-6033 .elementor-element.elementor-element-4428926.elementor-element{--align-self:flex-end;}.elementor-6033 .elementor-element.elementor-element-4428926{text-align:end;}.elementor-6033 .elementor-element.elementor-element-4428926 img{width:32%;}}@media(max-width:767px){.elementor-6033 .elementor-element.elementor-element-9e2c1c7{--margin-top:0vw;--margin-bottom:0vw;--margin-left:0vw;--margin-right:0vw;--padding-top:5.2vw;--padding-bottom:0vw;--padding-left:0vw;--padding-right:0vw;}.elementor-6033 .elementor-element.elementor-element-7b46e1c{--width:100%;--flex-direction:row;--container-widget-width:calc( ( 1 - var( --container-widget-flex-grow ) ) * 100% );--container-widget-height:100%;--container-widget-flex-grow:1;--container-widget-align-self:stretch;--flex-wrap-mobile:wrap;--justify-content:flex-start;--align-items:flex-start;--gap:0px 0px;--row-gap:0px;--column-gap:0px;--margin-top:0vw;--margin-bottom:0vw;--margin-left:0vw;--margin-right:0vw;--padding-top:0vw;--padding-bottom:0vw;--padding-left:0vw;--padding-right:0vw;}.elementor-6033 .elementor-element.elementor-element-7b46e1c.e-con{--align-self:flex-start;}.elementor-6033 .elementor-element.elementor-element-481a75a{width:var( --container-widget-width, 66% );max-width:66%;--container-widget-width:66%;--container-widget-flex-grow:0;z-index:1000;}.elementor-6033 .elementor-element.elementor-element-481a75a > .elementor-widget-container{margin:0px 0px 0px 0px;padding:0vw 0vw 0vw 3vw;}.elementor-6033 .elementor-element.elementor-element-481a75a.elementor-element{--align-self:flex-start;}.elementor-6033 .elementor-element.elementor-element-481a75a .elementor-nav-menu .elementor-item{font-size:1.3vw;}.elementor-6033 .elementor-element.elementor-element-481a75a .elementor-nav-menu--main .elementor-item{padding-left:0px;padding-right:0px;padding-top:0px;padding-bottom:0px;}.elementor-6033 .elementor-element.elementor-element-481a75a .elementor-nav-menu--dropdown .elementor-item, .elementor-6033 .elementor-element.elementor-element-481a75a .elementor-nav-menu--dropdown  .elementor-sub-item{font-size:4.2vw;}.elementor-6033 .elementor-element.elementor-element-481a75a .elementor-nav-menu--dropdown a{padding-left:3vw;padding-right:3vw;padding-top:1vh;padding-bottom:1vh;}.elementor-6033 .elementor-element.elementor-element-481a75a .elementor-nav-menu--main > .elementor-nav-menu > li > .elementor-nav-menu--dropdown, .elementor-6033 .elementor-element.elementor-element-481a75a .elementor-nav-menu__container.elementor-nav-menu--dropdown{margin-top:5px !important;}.elementor-6033 .elementor-element.elementor-element-c0803bd{width:var( --container-widget-width, 30% );max-width:30%;--container-widget-width:30%;--container-widget-flex-grow:0;}.elementor-6033 .elementor-element.elementor-element-c0803bd > .elementor-widget-container{margin:1vw 0vw 0vw 0vw;padding:0vw 0vw 0vw 0vw;}.elementor-6033 .elementor-element.elementor-element-c0803bd img{width:83%;}.elementor-6033 .elementor-element.elementor-element-ba91d1b{--width:100%;--justify-content:center;--align-items:center;--container-widget-width:calc( ( 1 - var( --container-widget-flex-grow ) ) * 100% );--margin-top:-23vw;--margin-bottom:-5vw;--margin-left:0vw;--margin-right:0vw;--padding-top:0px;--padding-bottom:0px;--padding-left:0px;--padding-right:0px;}.elementor-6033 .elementor-element.elementor-element-d592489{--margin-top:0vw;--margin-bottom:0vw;--margin-left:0vw;--margin-right:0vw;--padding-top:5.2vw;--padding-bottom:0vw;--padding-left:0vw;--padding-right:0vw;}.elementor-6033 .elementor-element.elementor-element-be6d2cc{--width:100%;--flex-direction:row;--container-widget-width:calc( ( 1 - var( --container-widget-flex-grow ) ) * 100% );--container-widget-height:100%;--container-widget-flex-grow:1;--container-widget-align-self:stretch;--flex-wrap-mobile:wrap;--justify-content:flex-start;--align-items:flex-start;--margin-top:0vw;--margin-bottom:0vw;--margin-left:0vw;--margin-right:0vw;--padding-top:0vw;--padding-bottom:0vw;--padding-left:0vw;--padding-right:0vw;}.elementor-6033 .elementor-element.elementor-element-be6d2cc.e-con{--align-self:flex-start;}.elementor-6033 .elementor-element.elementor-element-a587e79{width:var( --container-widget-width, 63% );max-width:63%;--container-widget-width:63%;--container-widget-flex-grow:0;z-index:1000;}.elementor-6033 .elementor-element.elementor-element-a587e79 > .elementor-widget-container{margin:0px 0px 0px 0px;padding:0vw 0vw 0vw 3vw;}.elementor-6033 .elementor-element.elementor-element-a587e79.elementor-element{--align-self:flex-start;}.elementor-6033 .elementor-element.elementor-element-a587e79 .elementor-nav-menu .elementor-item{font-size:1.3vw;}.elementor-6033 .elementor-element.elementor-element-a587e79 .elementor-nav-menu--main .elementor-item{padding-left:0px;padding-right:0px;padding-top:0px;padding-bottom:0px;}.elementor-6033 .elementor-element.elementor-element-a587e79 .elementor-nav-menu--dropdown .elementor-item, .elementor-6033 .elementor-element.elementor-element-a587e79 .elementor-nav-menu--dropdown  .elementor-sub-item{font-size:4.2vw;}.elementor-6033 .elementor-element.elementor-element-a587e79 .elementor-nav-menu--dropdown a{padding-left:3vw;padding-right:3vw;padding-top:1vh;padding-bottom:1vh;}.elementor-6033 .elementor-element.elementor-element-a587e79 .elementor-nav-menu--main > .elementor-nav-menu > li > .elementor-nav-menu--dropdown, .elementor-6033 .elementor-element.elementor-element-a587e79 .elementor-nav-menu__container.elementor-nav-menu--dropdown{margin-top:5px !important;}.elementor-6033 .elementor-element.elementor-element-003b0ba{--width:100%;--justify-content:center;--align-items:center;--container-widget-width:calc( ( 1 - var( --container-widget-flex-grow ) ) * 100% );--margin-top:-23vw;--margin-bottom:-5vw;--margin-left:0vw;--margin-right:0vw;--padding-top:0px;--padding-bottom:0px;--padding-left:0px;--padding-right:0px;}.elementor-6033 .elementor-element.elementor-element-4428926{width:var( --container-widget-width, 30% );max-width:30%;--container-widget-width:30%;--container-widget-flex-grow:0;}.elementor-6033 .elementor-element.elementor-element-4428926 > .elementor-widget-container{margin:1vw 34vw 0vw -30vw;padding:0vw 0vw 0vw 0vw;}.elementor-6033 .elementor-element.elementor-element-4428926 img{width:97%;}}</style><style>.elementor-6033 .elementor-element.elementor-element-9e2c1c7{--display:flex;--flex-direction:column;--container-widget-width:100%;--container-widget-height:initial;--container-widget-flex-grow:0;--container-widget-align-self:initial;--flex-wrap-mobile:wrap;}.elementor-6033 .elementor-element.elementor-element-9e2c1c7:not(.elementor-motion-effects-element-type-background), .elementor-6033 .elementor-element.elementor-element-9e2c1c7 > .elementor-motion-effects-container > .elementor-motion-effects-layer{background-color:#000000;}.elementor-6033 .elementor-element.elementor-element-9e2c1c7 .wcf-image-hover{background-image:none;}.elementor-6033 .elementor-element.elementor-element-7b46e1c{--display:flex;}.elementor-6033 .elementor-element.elementor-element-7b46e1c .wcf-image-hover{background-image:none;}.elementor-widget-nav-menu .elementor-nav-menu .elementor-item{font-family:var( --e-global-typography-primary-font-family ), Sans-serif;font-weight:var( --e-global-typography-primary-font-weight );}.elementor-widget-nav-menu .elementor-nav-menu--main .elementor-item{color:var( --e-global-color-text );fill:var( --e-global-color-text );}.elementor-widget-nav-menu .elementor-nav-menu--main .elementor-item:hover,
					.elementor-widget-nav-menu .elementor-nav-menu--main .elementor-item.elementor-item-active,
					.elementor-widget-nav-menu .elementor-nav-menu--main .elementor-item.highlighted,
					.elementor-widget-nav-menu .elementor-nav-menu--main .elementor-item:focus{color:var( --e-global-color-accent );fill:var( --e-global-color-accent );}.elementor-widget-nav-menu .elementor-nav-menu--main:not(.e--pointer-framed) .elementor-item:before,
					.elementor-widget-nav-menu .elementor-nav-menu--main:not(.e--pointer-framed) .elementor-item:after{background-color:var( --e-global-color-accent );}.elementor-widget-nav-menu .e--pointer-framed .elementor-item:before,
					.elementor-widget-nav-menu .e--pointer-framed .elementor-item:after{border-color:var( --e-global-color-accent );}.elementor-widget-nav-menu{--e-nav-menu-divider-color:var( --e-global-color-text );}.elementor-widget-nav-menu .elementor-nav-menu--dropdown .elementor-item, .elementor-widget-nav-menu .elementor-nav-menu--dropdown  .elementor-sub-item{font-family:var( --e-global-typography-accent-font-family ), Sans-serif;font-weight:var( --e-global-typography-accent-font-weight );}.elementor-6033 .elementor-element.elementor-element-481a75a .elementor-menu-toggle{margin-right:auto;}.elementor-6033 .elementor-element.elementor-element-481a75a .elementor-nav-menu .elementor-item{font-family:"Roboto", Sans-serif;font-weight:600;}.elementor-6033 .elementor-element.elementor-element-481a75a .elementor-nav-menu--dropdown a:hover,
					.elementor-6033 .elementor-element.elementor-element-481a75a .elementor-nav-menu--dropdown a:focus,
					.elementor-6033 .elementor-element.elementor-element-481a75a .elementor-nav-menu--dropdown a.elementor-item-active,
					.elementor-6033 .elementor-element.elementor-element-481a75a .elementor-nav-menu--dropdown a.highlighted{background-color:#000000;}.elementor-6033 .elementor-element.elementor-element-481a75a .elementor-nav-menu--dropdown a.elementor-item-active{background-color:#000000;}.elementor-6033 .elementor-element.elementor-element-481a75a .elementor-nav-menu--dropdown .elementor-item, .elementor-6033 .elementor-element.elementor-element-481a75a .elementor-nav-menu--dropdown  .elementor-sub-item{font-family:"Roboto", Sans-serif;font-weight:500;}.elementor-6033 .elementor-element.elementor-element-481a75a .elementor-nav-menu--dropdown li:not(:last-child){border-style:solid;border-color:#979797;border-bottom-width:0.5px;}.elementor-6033 .elementor-element.elementor-element-481a75a div.elementor-menu-toggle{color:#FFFFFF;}.elementor-6033 .elementor-element.elementor-element-481a75a div.elementor-menu-toggle svg{fill:#FFFFFF;}.elementor-widget-image .widget-image-caption{color:var( --e-global-color-text );font-family:var( --e-global-typography-text-font-family ), Sans-serif;font-weight:var( --e-global-typography-text-font-weight );}.elementor-6033 .elementor-element.elementor-element-c0803bd{--wcf-duration:1000ms;--wcf-delay:0ms;--wcf-ease:ease;}.elementor-6033 .elementor-element.elementor-element-ba91d1b{--display:flex;}.elementor-6033 .elementor-element.elementor-element-ba91d1b .wcf-image-hover{background-image:none;}.elementor-6033 .elementor-element.elementor-element-d592489{--display:flex;--flex-direction:column;--container-widget-width:100%;--container-widget-height:initial;--container-widget-flex-grow:0;--container-widget-align-self:initial;--flex-wrap-mobile:wrap;}.elementor-6033 .elementor-element.elementor-element-d592489:not(.elementor-motion-effects-element-type-background), .elementor-6033 .elementor-element.elementor-element-d592489 > .elementor-motion-effects-container > .elementor-motion-effects-layer{background-color:#000000;}.elementor-6033 .elementor-element.elementor-element-d592489 .wcf-image-hover{background-image:none;}.elementor-6033 .elementor-element.elementor-element-be6d2cc{--display:flex;}.elementor-6033 .elementor-element.elementor-element-be6d2cc .wcf-image-hover{background-image:none;}.elementor-6033 .elementor-element.elementor-element-a587e79 .elementor-menu-toggle{margin-right:auto;}.elementor-6033 .elementor-element.elementor-element-a587e79 .elementor-nav-menu .elementor-item{font-family:"Roboto", Sans-serif;font-weight:600;}.elementor-6033 .elementor-element.elementor-element-a587e79 .elementor-nav-menu--dropdown a:hover,
					.elementor-6033 .elementor-element.elementor-element-a587e79 .elementor-nav-menu--dropdown a:focus,
					.elementor-6033 .elementor-element.elementor-element-a587e79 .elementor-nav-menu--dropdown a.elementor-item-active,
					.elementor-6033 .elementor-element.elementor-element-a587e79 .elementor-nav-menu--dropdown a.highlighted{background-color:#000000;}.elementor-6033 .elementor-element.elementor-element-a587e79 .elementor-nav-menu--dropdown a.elementor-item-active{background-color:#000000;}.elementor-6033 .elementor-element.elementor-element-a587e79 .elementor-nav-menu--dropdown .elementor-item, .elementor-6033 .elementor-element.elementor-element-a587e79 .elementor-nav-menu--dropdown  .elementor-sub-item{font-family:"Roboto", Sans-serif;font-weight:500;}.elementor-6033 .elementor-element.elementor-element-a587e79 .elementor-nav-menu--dropdown li:not(:last-child){border-style:solid;border-color:#979797;border-bottom-width:0.5px;}.elementor-6033 .elementor-element.elementor-element-a587e79 div.elementor-menu-toggle{color:#FFFFFF;}.elementor-6033 .elementor-element.elementor-element-a587e79 div.elementor-menu-toggle svg{fill:#FFFFFF;}.elementor-6033 .elementor-element.elementor-element-003b0ba{--display:flex;}.elementor-6033 .elementor-element.elementor-element-003b0ba .wcf-image-hover{background-image:none;}.elementor-6033 .elementor-element.elementor-element-4428926{--wcf-duration:1000ms;--wcf-delay:0ms;--wcf-ease:ease;}@media(max-width:1024px) and (min-width:768px){.elementor-6033 .elementor-element.elementor-element-9e2c1c7{--width:100%;}.elementor-6033 .elementor-element.elementor-element-7b46e1c{--width:9%;}.elementor-6033 .elementor-element.elementor-element-ba91d1b{--width:55%;}.elementor-6033 .elementor-element.elementor-element-d592489{--width:100%;}.elementor-6033 .elementor-element.elementor-element-be6d2cc{--width:9%;}.elementor-6033 .elementor-element.elementor-element-003b0ba{--width:55%;}}@media(max-width:880px) and (min-width:768px){.elementor-6033 .elementor-element.elementor-element-7b46e1c{--width:42%;}.elementor-6033 .elementor-element.elementor-element-be6d2cc{--width:42%;}.elementor-6033 .elementor-element.elementor-element-003b0ba{--width:49%;}}@media(max-width:1024px){.elementor-6033 .elementor-element.elementor-element-9e2c1c7{--flex-direction:row;--container-widget-width:initial;--container-widget-height:100%;--container-widget-flex-grow:1;--container-widget-align-self:stretch;--flex-wrap-mobile:wrap;--margin-top:0px;--margin-bottom:0px;--margin-left:0px;--margin-right:0px;--padding-top:0px;--padding-bottom:0px;--padding-left:0px;--padding-right:0px;}.elementor-6033 .elementor-element.elementor-element-7b46e1c{--justify-content:center;--align-items:center;--container-widget-width:calc( ( 1 - var( --container-widget-flex-grow ) ) * 100% );--margin-top:0px;--margin-bottom:0px;--margin-left:0px;--margin-right:0px;--padding-top:0px;--padding-bottom:0px;--padding-left:0px;--padding-right:0px;}.elementor-6033 .elementor-element.elementor-element-481a75a.elementor-element{--align-self:center;}.elementor-6033 .elementor-element.elementor-element-481a75a{--nav-menu-icon-size:1.5em;}.elementor-6033 .elementor-element.elementor-element-c0803bd img{width:40%;}.elementor-6033 .elementor-element.elementor-element-ba91d1b{--justify-content:center;--align-items:center;--container-widget-width:calc( ( 1 - var( --container-widget-flex-grow ) ) * 100% );--margin-top:0px;--margin-bottom:0px;--margin-left:0px;--margin-right:0px;--padding-top:0px;--padding-bottom:0px;--padding-left:0px;--padding-right:0px;}.elementor-6033 .elementor-element.elementor-element-d592489{--flex-direction:row;--container-widget-width:initial;--container-widget-height:100%;--container-widget-flex-grow:1;--container-widget-align-self:stretch;--flex-wrap-mobile:wrap;--margin-top:0px;--margin-bottom:0px;--margin-left:0px;--margin-right:0px;--padding-top:0px;--padding-bottom:0px;--padding-left:0px;--padding-right:0px;}.elementor-6033 .elementor-element.elementor-element-be6d2cc{--justify-content:center;--align-items:center;--container-widget-width:calc( ( 1 - var( --container-widget-flex-grow ) ) * 100% );--margin-top:0px;--margin-bottom:0px;--margin-left:0px;--margin-right:0px;--padding-top:0px;--padding-bottom:0px;--padding-left:0px;--padding-right:0px;}.elementor-6033 .elementor-element.elementor-element-a587e79.elementor-element{--align-self:center;}.elementor-6033 .elementor-element.elementor-element-a587e79{--nav-menu-icon-size:1.5em;}.elementor-6033 .elementor-element.elementor-element-003b0ba{--justify-content:center;--align-items:center;--container-widget-width:calc( ( 1 - var( --container-widget-flex-grow ) ) * 100% );--margin-top:0px;--margin-bottom:0px;--margin-left:0px;--margin-right:0px;--padding-top:0px;--padding-bottom:0px;--padding-left:0px;--padding-right:0px;}.elementor-6033 .elementor-element.elementor-element-4428926 img{width:40%;}}@media(max-width:880px){.elementor-6033 .elementor-element.elementor-element-7b46e1c{--margin-top:0px;--margin-bottom:0px;--margin-left:0px;--margin-right:0px;--padding-top:0px;--padding-bottom:0px;--padding-left:0px;--padding-right:0px;}.elementor-6033 .elementor-element.elementor-element-d592489{--margin-top:0px;--margin-bottom:0px;--margin-left:0px;--margin-right:0px;--padding-top:2vw;--padding-bottom:2vw;--padding-left:0vw;--padding-right:0vw;}.elementor-6033 .elementor-element.elementor-element-be6d2cc{--margin-top:0px;--margin-bottom:0px;--margin-left:0px;--margin-right:0px;--padding-top:0px;--padding-bottom:0px;--padding-left:0px;--padding-right:0px;}.elementor-6033 .elementor-element.elementor-element-a587e79{width:var( --container-widget-width, 92% );max-width:92%;--container-widget-width:92%;--container-widget-flex-grow:0;}.elementor-6033 .elementor-element.elementor-element-a587e79 > .elementor-widget-container{margin:0px 0px 0px 0px;padding:0vw 0vw 0vw 8vw;}.elementor-6033 .elementor-element.elementor-element-a587e79.elementor-element{--align-self:flex-start;}.elementor-6033 .elementor-element.elementor-element-003b0ba{--align-items:flex-end;--container-widget-width:calc( ( 1 - var( --container-widget-flex-grow ) ) * 100% );}.elementor-6033 .elementor-element.elementor-element-4428926 > .elementor-widget-container{margin:0px 0px 0px 0px;padding:0px 0px 0px 0px;}.elementor-6033 .elementor-element.elementor-element-4428926.elementor-element{--align-self:flex-end;}.elementor-6033 .elementor-element.elementor-element-4428926{text-align:end;}.elementor-6033 .elementor-element.elementor-element-4428926 img{width:32%;}}@media(max-width:767px){.elementor-6033 .elementor-element.elementor-element-9e2c1c7{--margin-top:0vw;--margin-bottom:0vw;--margin-left:0vw;--margin-right:0vw;--padding-top:5.2vw;--padding-bottom:0vw;--padding-left:0vw;--padding-right:0vw;}.elementor-6033 .elementor-element.elementor-element-7b46e1c{--width:100%;--flex-direction:row;--container-widget-width:calc( ( 1 - var( --container-widget-flex-grow ) ) * 100% );--container-widget-height:100%;--container-widget-flex-grow:1;--container-widget-align-self:stretch;--flex-wrap-mobile:wrap;--justify-content:flex-start;--align-items:flex-start;--gap:0px 0px;--row-gap:0px;--column-gap:0px;--margin-top:0vw;--margin-bottom:0vw;--margin-left:0vw;--margin-right:0vw;--padding-top:0vw;--padding-bottom:0vw;--padding-left:0vw;--padding-right:0vw;}.elementor-6033 .elementor-element.elementor-element-7b46e1c.e-con{--align-self:flex-start;}.elementor-6033 .elementor-element.elementor-element-481a75a{width:var( --container-widget-width, 66% );max-width:66%;--container-widget-width:66%;--container-widget-flex-grow:0;z-index:1000;}.elementor-6033 .elementor-element.elementor-element-481a75a > .elementor-widget-container{margin:0px 0px 0px 0px;padding:0vw 0vw 0vw 3vw;}.elementor-6033 .elementor-element.elementor-element-481a75a.elementor-element{--align-self:flex-start;}.elementor-6033 .elementor-element.elementor-element-481a75a .elementor-nav-menu .elementor-item{font-size:1.3vw;}.elementor-6033 .elementor-element.elementor-element-481a75a .elementor-nav-menu--main .elementor-item{padding-left:0px;padding-right:0px;padding-top:0px;padding-bottom:0px;}.elementor-6033 .elementor-element.elementor-element-481a75a .elementor-nav-menu--dropdown .elementor-item, .elementor-6033 .elementor-element.elementor-element-481a75a .elementor-nav-menu--dropdown  .elementor-sub-item{font-size:4.2vw;}.elementor-6033 .elementor-element.elementor-element-481a75a .elementor-nav-menu--dropdown a{padding-left:3vw;padding-right:3vw;padding-top:1vh;padding-bottom:1vh;}.elementor-6033 .elementor-element.elementor-element-481a75a .elementor-nav-menu--main > .elementor-nav-menu > li > .elementor-nav-menu--dropdown, .elementor-6033 .elementor-element.elementor-element-481a75a .elementor-nav-menu__container.elementor-nav-menu--dropdown{margin-top:5px !important;}.elementor-6033 .elementor-element.elementor-element-c0803bd{width:var( --container-widget-width, 30% );max-width:30%;--container-widget-width:30%;--container-widget-flex-grow:0;}.elementor-6033 .elementor-element.elementor-element-c0803bd > .elementor-widget-container{margin:1vw 0vw 0vw 0vw;padding:0vw 0vw 0vw 0vw;}.elementor-6033 .elementor-element.elementor-element-c0803bd img{width:83%;}.elementor-6033 .elementor-element.elementor-element-ba91d1b{--width:100%;--justify-content:center;--align-items:center;--container-widget-width:calc( ( 1 - var( --container-widget-flex-grow ) ) * 100% );--margin-top:-23vw;--margin-bottom:-5vw;--margin-left:0vw;--margin-right:0vw;--padding-top:0px;--padding-bottom:0px;--padding-left:0px;--padding-right:0px;}.elementor-6033 .elementor-element.elementor-element-d592489{--margin-top:0vw;--margin-bottom:0vw;--margin-left:0vw;--margin-right:0vw;--padding-top:5.2vw;--padding-bottom:0vw;--padding-left:0vw;--padding-right:0vw;}.elementor-6033 .elementor-element.elementor-element-be6d2cc{--width:100%;--flex-direction:row;--container-widget-width:calc( ( 1 - var( --container-widget-flex-grow ) ) * 100% );--container-widget-height:100%;--container-widget-flex-grow:1;--container-widget-align-self:stretch;--flex-wrap-mobile:wrap;--justify-content:flex-start;--align-items:flex-start;--margin-top:0vw;--margin-bottom:0vw;--margin-left:0vw;--margin-right:0vw;--padding-top:0vw;--padding-bottom:0vw;--padding-left:0vw;--padding-right:0vw;}.elementor-6033 .elementor-element.elementor-element-be6d2cc.e-con{--align-self:flex-start;}.elementor-6033 .elementor-element.elementor-element-a587e79{width:var( --container-widget-width, 63% );max-width:63%;--container-widget-width:63%;--container-widget-flex-grow:0;z-index:1000;}.elementor-6033 .elementor-element.elementor-element-a587e79 > .elementor-widget-container{margin:0px 0px 0px 0px;padding:0vw 0vw 0vw 3vw;}.elementor-6033 .elementor-element.elementor-element-a587e79.elementor-element{--align-self:flex-start;}.elementor-6033 .elementor-element.elementor-element-a587e79 .elementor-nav-menu .elementor-item{font-size:1.3vw;}.elementor-6033 .elementor-element.elementor-element-a587e79 .elementor-nav-menu--main .elementor-item{padding-left:0px;padding-right:0px;padding-top:0px;padding-bottom:0px;}.elementor-6033 .elementor-element.elementor-element-a587e79 .elementor-nav-menu--dropdown .elementor-item, .elementor-6033 .elementor-element.elementor-element-a587e79 .elementor-nav-menu--dropdown  .elementor-sub-item{font-size:4.2vw;}.elementor-6033 .elementor-element.elementor-element-a587e79 .elementor-nav-menu--dropdown a{padding-left:3vw;padding-right:3vw;padding-top:1vh;padding-bottom:1vh;}.elementor-6033 .elementor-element.elementor-element-a587e79 .elementor-nav-menu--main > .elementor-nav-menu > li > .elementor-nav-menu--dropdown, .elementor-6033 .elementor-element.elementor-element-a587e79 .elementor-nav-menu__container.elementor-nav-menu--dropdown{margin-top:5px !important;}.elementor-6033 .elementor-element.elementor-element-003b0ba{--width:100%;--justify-content:center;--align-items:center;--container-widget-width:calc( ( 1 - var( --container-widget-flex-grow ) ) * 100% );--margin-top:-23vw;--margin-bottom:-5vw;--margin-left:0vw;--margin-right:0vw;--padding-top:0px;--padding-bottom:0px;--padding-left:0px;--padding-right:0px;}.elementor-6033 .elementor-element.elementor-element-4428926{width:var( --container-widget-width, 30% );max-width:30%;--container-widget-width:30%;--container-widget-flex-grow:0;}.elementor-6033 .elementor-element.elementor-element-4428926 > .elementor-widget-container{margin:1vw 34vw 0vw -30vw;padding:0vw 0vw 0vw 0vw;}.elementor-6033 .elementor-element.elementor-element-4428926 img{width:97%;}}</style>		<div data-elementor-type="wp-post" data-elementor-id="6033" class="elementor elementor-6033" data-elementor-post-type="wcf-addons-template">
				<div class="elementor-element elementor-element-9e2c1c7 e-con-full elementor-hidden-widescreen elementor-hidden-desktop elementor-hidden-laptop elementor-hidden-tablet_extra elementor-hidden-tablet e-flex wcf-starter-animations-none e-con e-parent" data-id="9e2c1c7" data-element_type="container" data-e-type="container" data-settings="{&quot;background_background&quot;:&quot;classic&quot;,&quot;wcf_enable_cursor_hover_effect_text&quot;:&quot;View&quot;}">
		<div class="elementor-element elementor-element-7b46e1c e-con-full e-flex wcf-starter-animations-none e-con e-child" data-id="7b46e1c" data-element_type="container" data-e-type="container" data-settings="{&quot;wcf_enable_cursor_hover_effect_text&quot;:&quot;View&quot;}">
				<div class="elementor-element elementor-element-481a75a elementor-widget-mobile__width-initial elementor-nav-menu__align-start elementor-nav-menu--dropdown-tablet elementor-nav-menu__text-align-aside elementor-nav-menu--toggle elementor-nav-menu--burger elementor-widget elementor-widget-nav-menu" data-id="481a75a" data-element_type="widget" data-e-type="widget" data-settings="{&quot;layout&quot;:&quot;horizontal&quot;,&quot;submenu_icon&quot;:{&quot;value&quot;:&quot;&lt;svg aria-hidden=\\&quot;true\\&quot; class=\\&quot;e-font-icon-svg e-fas-caret-down\\&quot; viewBox=\\&quot;0 0 320 512\\&quot; xmlns=\\&quot;http:\\/\\/www.w3.org\\/2000\\/svg\\&quot;&gt;&lt;path d=\\&quot;M31.3 192h257.3c17.8 0 26.7 21.5 14.1 34.1L174.1 354.8c-7.8 7.8-20.5 7.8-28.3 0L17.2 226.1C4.6 213.5 13.5 192 31.3 192z\\&quot;&gt;&lt;\\/path&gt;&lt;\\/svg&gt;&quot;,&quot;library&quot;:&quot;fa-solid&quot;},&quot;toggle&quot;:&quot;burger&quot;}" data-widget_type="nav-menu.default">
				<div class="elementor-widget-container">
								<nav aria-label="Menu" class="elementor-nav-menu--main elementor-nav-menu__container elementor-nav-menu--layout-horizontal e--pointer-underline e--animation-fade">
				<ul id="menu-1-481a75a" class="elementor-nav-menu"><li class="menu-item menu-item-type-post_type menu-item-object-page menu-item-home menu-item-16842"><a href="/" class="elementor-item">Home</a></li>
<li class="menu-item menu-item-type-post_type menu-item-object-page menu-item-13381"><a href="/about-us" class="elementor-item">About Us</a></li>
<li class="menu-item menu-item-type-custom menu-item-object-custom menu-item-work"><a href="/work" class="elementor-item">Work</a></li>
<li class="menu-item menu-item-type-custom menu-item-object-custom menu-item-has-children menu-item-8644"><a href="#" class="elementor-item elementor-item-anchor">Services</a>
<ul class="sub-menu elementor-nav-menu--dropdown">
	<li class="menu-item menu-item-type-post_type menu-item-object-page menu-item-13382"><a href="/search-engine-optimization" class="elementor-sub-item">Search Engine Optimization</a></li>
	<li class="menu-item menu-item-type-post_type menu-item-object-page menu-item-13763"><a href="/digital-marketing" class="elementor-sub-item">Digital Marketing</a></li>
	<li class="menu-item menu-item-type-post_type menu-item-object-page menu-item-13770"><a href="/web-development" class="elementor-sub-item">Web Development</a></li>
	<li class="menu-item menu-item-type-post_type menu-item-object-page menu-item-13762"><a href="/cgi-videos" class="elementor-sub-item">CGI Videos</a></li>
	<li class="menu-item menu-item-type-post_type menu-item-object-page menu-item-13765"><a href="/online-reputation-management" class="elementor-sub-item">Online Reputation Management</a></li>
	<li class="menu-item menu-item-type-post_type menu-item-object-page menu-item-13764"><a href="/email-marketing" class="elementor-sub-item">Email Marketing</a></li>
</ul>
</li>
<li class="menu-item menu-item-type-post_type menu-item-object-page current-menu-item page_item page-item-19887 current_page_item menu-item-19924"><a href="/blog" aria-current="page" class="elementor-item elementor-item-active">Blog</a></li>
<li class="menu-item menu-item-type-post_type menu-item-object-page menu-item-13383"><a href="/contact-us" class="elementor-item">Contact Us</a></li>
</ul>			</nav>
					<div class="elementor-menu-toggle" role="button" tabindex="0" aria-label="Menu Toggle" aria-expanded="false">
			<svg aria-hidden="true" role="presentation" class="elementor-menu-toggle__icon--open e-font-icon-svg e-eicon-menu-bar" viewBox="0 0 1000 1000" xmlns="http://www.w3.org/2000/svg"><path d="M104 333H896C929 333 958 304 958 271S929 208 896 208H104C71 208 42 237 42 271S71 333 104 333ZM104 583H896C929 583 958 554 958 521S929 458 896 458H104C71 458 42 487 42 521S71 583 104 583ZM104 833H896C929 833 958 804 958 771S929 708 896 708H104C71 708 42 737 42 771S71 833 104 833Z"></path></svg><svg aria-hidden="true" role="presentation" class="elementor-menu-toggle__icon--close e-font-icon-svg e-eicon-close" viewBox="0 0 1000 1000" xmlns="http://www.w3.org/2000/svg"><path d="M742 167L500 408 258 167C246 154 233 150 217 150 196 150 179 158 167 167 154 179 150 196 150 212 150 229 154 242 171 254L408 500 167 742C138 771 138 800 167 829 196 858 225 858 254 829L496 587 738 829C750 842 767 846 783 846 800 846 817 842 829 829 842 817 846 804 846 783 846 767 842 750 829 737L588 500 833 258C863 229 863 200 833 171 804 137 775 137 742 167Z"></path></svg>		</div>
					<nav class="elementor-nav-menu--dropdown elementor-nav-menu__container" aria-hidden="true">
				<ul id="menu-2-481a75a" class="elementor-nav-menu"><li class="menu-item menu-item-type-post_type menu-item-object-page menu-item-home menu-item-16842"><a href="/" class="elementor-item" tabindex="-1">Home</a></li>
<li class="menu-item menu-item-type-post_type menu-item-object-page menu-item-13381"><a href="/about-us" class="elementor-item" tabindex="-1">About Us</a></li>
<li class="menu-item menu-item-type-custom menu-item-object-custom menu-item-work"><a href="/work" class="elementor-item" tabindex="-1">Work</a></li>
<li class="menu-item menu-item-type-custom menu-item-object-custom menu-item-has-children menu-item-8644"><a href="#" class="elementor-item elementor-item-anchor" tabindex="-1">Services</a>
<ul class="sub-menu elementor-nav-menu--dropdown">
	<li class="menu-item menu-item-type-post_type menu-item-object-page menu-item-13382"><a href="/search-engine-optimization" class="elementor-sub-item" tabindex="-1">Search Engine Optimization</a></li>
	<li class="menu-item menu-item-type-post_type menu-item-object-page menu-item-13763"><a href="/digital-marketing" class="elementor-sub-item" tabindex="-1">Digital Marketing</a></li>
	<li class="menu-item menu-item-type-post_type menu-item-object-page menu-item-13770"><a href="/web-development" class="elementor-sub-item" tabindex="-1">Web Development</a></li>
	<li class="menu-item menu-item-type-post_type menu-item-object-page menu-item-13762"><a href="/cgi-videos" class="elementor-sub-item" tabindex="-1">CGI Videos</a></li>
	<li class="menu-item menu-item-type-post_type menu-item-object-page menu-item-13765"><a href="/online-reputation-management" class="elementor-sub-item" tabindex="-1">Online Reputation Management</a></li>
	<li class="menu-item menu-item-type-post_type menu-item-object-page menu-item-13764"><a href="/email-marketing" class="elementor-sub-item" tabindex="-1">Email Marketing</a></li>
</ul>
</li>
<li class="menu-item menu-item-type-post_type menu-item-object-page current-menu-item page_item page-item-19887 current_page_item menu-item-19924"><a href="/blog" aria-current="page" class="elementor-item elementor-item-active" tabindex="-1">Blog</a></li>
<li class="menu-item menu-item-type-post_type menu-item-object-page menu-item-13383"><a href="/contact-us" class="elementor-item" tabindex="-1">Contact Us</a></li>
</ul>			</nav>
						</div>
				</div>
				<div class="elementor-element elementor-element-c0803bd elementor-widget-mobile__width-initial elementor-hidden-mobile_extra wcf-starter-animations-none elementor-widget elementor-widget-image" data-id="c0803bd" data-element_type="widget" data-e-type="widget" data-settings="{&quot;wcf_starter_animations&quot;:&quot;none&quot;,&quot;wcf_anim_duration&quot;:1000,&quot;wcf_anim_delay&quot;:0,&quot;wcf_anim_ease&quot;:&quot;ease&quot;}" data-widget_type="image.default">
				<div class="elementor-widget-container">
																<a href="/">
							<img width="768" height="305" class="attachment-large size-large wp-image-8655" alt="13 UTOPiA" srcset="/wp-content/uploads/2024/06/13-utopia-logo-012.png 1691w, /wp-content/uploads/2024/06/13-utopia-logo-012-350x139.png 350w, /wp-content/uploads/2024/06/13-utopia-logo-012-300x119.png 300w, /wp-content/uploads/2024/06/13-utopia-logo-012-768x305.png 768w, /wp-content/uploads/2024/06/13-utopia-logo-012-1024x406.png 1024w, /wp-content/uploads/2024/06/13-utopia-logo-012-1536x609.png 1536w" sizes="(max-width: 768px) 48vw, 220px" src="/wp-content/uploads/2024/06/13-utopia-logo-012-768x305.png">								</a>
															</div>
				</div>
				</div>
		<div class="elementor-element elementor-element-ba91d1b e-con-full e-flex wcf-starter-animations-none e-con e-child" data-id="ba91d1b" data-element_type="container" data-e-type="container" data-settings="{&quot;wcf_enable_cursor_hover_effect_text&quot;:&quot;View&quot;}">
				</div>
				</div>
		<div class="elementor-element elementor-element-d592489 e-con-full elementor-hidden-widescreen elementor-hidden-desktop elementor-hidden-laptop elementor-hidden-tablet_extra elementor-hidden-tablet elementor-hidden-mobile e-flex wcf-starter-animations-none e-con e-parent" data-id="d592489" data-element_type="container" data-e-type="container" data-settings="{&quot;background_background&quot;:&quot;classic&quot;,&quot;wcf_enable_cursor_hover_effect_text&quot;:&quot;View&quot;}">
		<div class="elementor-element elementor-element-be6d2cc e-con-full e-flex wcf-starter-animations-none e-con e-child" data-id="be6d2cc" data-element_type="container" data-e-type="container" data-settings="{&quot;wcf_enable_cursor_hover_effect_text&quot;:&quot;View&quot;}">
				<div class="elementor-element elementor-element-a587e79 elementor-widget-mobile__width-initial elementor-nav-menu__align-start elementor-widget-mobile_extra__width-initial elementor-nav-menu--dropdown-tablet elementor-nav-menu__text-align-aside elementor-nav-menu--toggle elementor-nav-menu--burger elementor-widget elementor-widget-nav-menu" data-id="a587e79" data-element_type="widget" data-e-type="widget" data-settings="{&quot;layout&quot;:&quot;horizontal&quot;,&quot;submenu_icon&quot;:{&quot;value&quot;:&quot;&lt;svg aria-hidden=\\&quot;true\\&quot; class=\\&quot;e-font-icon-svg e-fas-caret-down\\&quot; viewBox=\\&quot;0 0 320 512\\&quot; xmlns=\\&quot;http:\\/\\/www.w3.org\\/2000\\/svg\\&quot;&gt;&lt;path d=\\&quot;M31.3 192h257.3c17.8 0 26.7 21.5 14.1 34.1L174.1 354.8c-7.8 7.8-20.5 7.8-28.3 0L17.2 226.1C4.6 213.5 13.5 192 31.3 192z\\&quot;&gt;&lt;\\/path&gt;&lt;\\/svg&gt;&quot;,&quot;library&quot;:&quot;fa-solid&quot;},&quot;toggle&quot;:&quot;burger&quot;}" data-widget_type="nav-menu.default">
				<div class="elementor-widget-container">
								<nav aria-label="Menu" class="elementor-nav-menu--main elementor-nav-menu__container elementor-nav-menu--layout-horizontal e--pointer-underline e--animation-fade">
				<ul id="menu-1-a587e79" class="elementor-nav-menu"><li class="menu-item menu-item-type-post_type menu-item-object-page menu-item-home menu-item-16842"><a href="/" class="elementor-item">Home</a></li>
<li class="menu-item menu-item-type-post_type menu-item-object-page menu-item-13381"><a href="/about-us" class="elementor-item">About Us</a></li>
<li class="menu-item menu-item-type-custom menu-item-object-custom menu-item-work"><a href="/work" class="elementor-item">Work</a></li>
<li class="menu-item menu-item-type-custom menu-item-object-custom menu-item-has-children menu-item-8644"><a href="#" class="elementor-item elementor-item-anchor">Services</a>
<ul class="sub-menu elementor-nav-menu--dropdown">
	<li class="menu-item menu-item-type-post_type menu-item-object-page menu-item-13382"><a href="/search-engine-optimization" class="elementor-sub-item">Search Engine Optimization</a></li>
	<li class="menu-item menu-item-type-post_type menu-item-object-page menu-item-13763"><a href="/digital-marketing" class="elementor-sub-item">Digital Marketing</a></li>
	<li class="menu-item menu-item-type-post_type menu-item-object-page menu-item-13770"><a href="/web-development" class="elementor-sub-item">Web Development</a></li>
	<li class="menu-item menu-item-type-post_type menu-item-object-page menu-item-13762"><a href="/cgi-videos" class="elementor-sub-item">CGI Videos</a></li>
	<li class="menu-item menu-item-type-post_type menu-item-object-page menu-item-13765"><a href="/online-reputation-management" class="elementor-sub-item">Online Reputation Management</a></li>
	<li class="menu-item menu-item-type-post_type menu-item-object-page menu-item-13764"><a href="/email-marketing" class="elementor-sub-item">Email Marketing</a></li>
</ul>
</li>
<li class="menu-item menu-item-type-post_type menu-item-object-page current-menu-item page_item page-item-19887 current_page_item menu-item-19924"><a href="/blog" aria-current="page" class="elementor-item elementor-item-active">Blog</a></li>
<li class="menu-item menu-item-type-post_type menu-item-object-page menu-item-13383"><a href="/contact-us" class="elementor-item">Contact Us</a></li>
</ul>			</nav>
					<div class="elementor-menu-toggle" role="button" tabindex="0" aria-label="Menu Toggle" aria-expanded="false">
			<svg aria-hidden="true" role="presentation" class="elementor-menu-toggle__icon--open e-font-icon-svg e-eicon-menu-bar" viewBox="0 0 1000 1000" xmlns="http://www.w3.org/2000/svg"><path d="M104 333H896C929 333 958 304 958 271S929 208 896 208H104C71 208 42 237 42 271S71 333 104 333ZM104 583H896C929 583 958 554 958 521S929 458 896 458H104C71 458 42 487 42 521S71 583 104 583ZM104 833H896C929 833 958 804 958 771S929 708 896 708H104C71 708 42 737 42 771S71 833 104 833Z"></path></svg><svg aria-hidden="true" role="presentation" class="elementor-menu-toggle__icon--close e-font-icon-svg e-eicon-close" viewBox="0 0 1000 1000" xmlns="http://www.w3.org/2000/svg"><path d="M742 167L500 408 258 167C246 154 233 150 217 150 196 150 179 158 167 167 154 179 150 196 150 212 150 229 154 242 171 254L408 500 167 742C138 771 138 800 167 829 196 858 225 858 254 829L496 587 738 829C750 842 767 846 783 846 800 846 817 842 829 829 842 817 846 804 846 783 846 767 842 750 829 737L588 500 833 258C863 229 863 200 833 171 804 137 775 137 742 167Z"></path></svg>		</div>
					<nav class="elementor-nav-menu--dropdown elementor-nav-menu__container" aria-hidden="true">
				<ul id="menu-2-a587e79" class="elementor-nav-menu"><li class="menu-item menu-item-type-post_type menu-item-object-page menu-item-home menu-item-16842"><a href="/" class="elementor-item" tabindex="-1">Home</a></li>
<li class="menu-item menu-item-type-post_type menu-item-object-page menu-item-13381"><a href="/about-us" class="elementor-item" tabindex="-1">About Us</a></li>
<li class="menu-item menu-item-type-custom menu-item-object-custom menu-item-work"><a href="/work" class="elementor-item" tabindex="-1">Work</a></li>
<li class="menu-item menu-item-type-custom menu-item-object-custom menu-item-has-children menu-item-8644"><a href="#" class="elementor-item elementor-item-anchor" tabindex="-1">Services</a>
<ul class="sub-menu elementor-nav-menu--dropdown">
	<li class="menu-item menu-item-type-post_type menu-item-object-page menu-item-13382"><a href="/search-engine-optimization" class="elementor-sub-item" tabindex="-1">Search Engine Optimization</a></li>
	<li class="menu-item menu-item-type-post_type menu-item-object-page menu-item-13763"><a href="/digital-marketing" class="elementor-sub-item" tabindex="-1">Digital Marketing</a></li>
	<li class="menu-item menu-item-type-post_type menu-item-object-page menu-item-13770"><a href="/web-development" class="elementor-sub-item" tabindex="-1">Web Development</a></li>
	<li class="menu-item menu-item-type-post_type menu-item-object-page menu-item-13762"><a href="/cgi-videos" class="elementor-sub-item" tabindex="-1">CGI Videos</a></li>
	<li class="menu-item menu-item-type-post_type menu-item-object-page menu-item-13765"><a href="/online-reputation-management" class="elementor-sub-item" tabindex="-1">Online Reputation Management</a></li>
	<li class="menu-item menu-item-type-post_type menu-item-object-page menu-item-13764"><a href="/email-marketing" class="elementor-sub-item" tabindex="-1">Email Marketing</a></li>
</ul>
</li>
<li class="menu-item menu-item-type-post_type menu-item-object-page current-menu-item page_item page-item-19887 current_page_item menu-item-19924"><a href="/blog" aria-current="page" class="elementor-item elementor-item-active" tabindex="-1">Blog</a></li>
<li class="menu-item menu-item-type-post_type menu-item-object-page menu-item-13383"><a href="/contact-us" class="elementor-item" tabindex="-1">Contact Us</a></li>
</ul>			</nav>
						</div>
				</div>
				</div>
		<div class="elementor-element elementor-element-003b0ba e-con-full e-flex wcf-starter-animations-none e-con e-child" data-id="003b0ba" data-element_type="container" data-e-type="container" data-settings="{&quot;wcf_enable_cursor_hover_effect_text&quot;:&quot;View&quot;}">
				<div class="elementor-element elementor-element-4428926 elementor-widget-mobile__width-initial elementor-hidden-widescreen elementor-hidden-desktop elementor-hidden-laptop elementor-hidden-tablet_extra elementor-hidden-tablet elementor-hidden-mobile wcf-starter-animations-none elementor-widget elementor-widget-image" data-id="4428926" data-element_type="widget" data-e-type="widget" data-settings="{&quot;wcf_starter_animations&quot;:&quot;none&quot;,&quot;wcf_anim_duration&quot;:1000,&quot;wcf_anim_delay&quot;:0,&quot;wcf_anim_ease&quot;:&quot;ease&quot;}" data-widget_type="image.default">
				<div class="elementor-widget-container">
															<img width="768" height="305" class="attachment-large size-large wp-image-8655" alt="13 UTOPiA" srcset="/wp-content/uploads/2024/06/13-utopia-logo-012.png 1691w, /wp-content/uploads/2024/06/13-utopia-logo-012-350x139.png 350w, /wp-content/uploads/2024/06/13-utopia-logo-012-300x119.png 300w, /wp-content/uploads/2024/06/13-utopia-logo-012-768x305.png 768w, /wp-content/uploads/2024/06/13-utopia-logo-012-1024x406.png 1024w, /wp-content/uploads/2024/06/13-utopia-logo-012-1536x609.png 1536w" sizes="(max-width: 768px) 48vw, 220px" src="/wp-content/uploads/2024/06/13-utopia-logo-012-768x305.png">															</div>
				</div>
				</div>
				</div>
				</div>
			

	<div class="cssload-inner cssload-two"></div>
	<div class="cssload-inner cssload-three"></div>
</div><!-- Google Tag Manager (noscript) -->
<noscript><iframe src="https://www.googletagmanager.com/ns.html?id=GTM-PV7NKT5X"
height="0" width="0" style="display:none;visibility:hidden"></iframe></noscript>
<!-- End Google Tag Manager (noscript) -->



<div id="wcf--top--scroll" hidden></div>
<!-- GTM Container placement set to automatic -->
<!-- Google Tag Manager (noscript) -->	<style id="hfe-skip-link-style">
		.hfe-skip-link{position:absolute;width:1px;height:1px;margin:-1px;padding:0;border:0;overflow:hidden;clip:rect(0,0,0,0);clip-path:inset(50%);white-space:nowrap;}
		.hfe-skip-link:focus{position:fixed;top:0;inset-inline-start:0;width:auto;height:auto;margin:0;padding:0.75em 1.5em;overflow:visible;clip:auto;clip-path:none;white-space:normal;z-index:100000;background:#fff;color:#0073aa;font-size:14px;text-decoration:underline;border-radius:0 0 3px 0;outline:2px solid #0073aa;outline-offset:-2px;}
	</style>
	<a class="hfe-skip-link" href="#content">Skip to main content</a><div id="page" class="hfeed site">

		<header id="masthead" itemscope="itemscope" itemtype="https://schema.org/WPHeader">
			<p class="main-title bhf-hidden" itemprop="headline"><a href="/" title="13 UTOPIA" rel="home">13 UTOPIA</a></p>
			<style>.elementor-17959 .elementor-element.elementor-element-01ec82b{--display:flex;--flex-direction:row;--container-widget-width:initial;--container-widget-height:100%;--container-widget-flex-grow:1;--container-widget-align-self:stretch;--flex-wrap-mobile:wrap;--gap:0px 0px;--row-gap:0px;--column-gap:0px;--margin-top:0px;--margin-bottom:0px;--margin-left:0px;--margin-right:0px;--padding-top:1.5vw;--padding-bottom:1.5vw;--padding-left:0vw;--padding-right:0vw;--z-index:10000;}.elementor-17959 .elementor-element.elementor-element-01ec82b:not(.elementor-motion-effects-element-type-background), .elementor-17959 .elementor-element.elementor-element-01ec82b > .elementor-motion-effects-container > .elementor-motion-effects-layer{background-color:transparent;background-image:linear-gradient(180deg, #00000099 48%, #00000000 100%);}.elementor-17959 .elementor-element.elementor-element-01ec82b .wcf-image-hover{background-image:none;}.elementor-17959 .elementor-element.elementor-element-11563fa{--display:flex;--flex-direction:column;--container-widget-width:calc( ( 1 - var( --container-widget-flex-grow ) ) * 100% );--container-widget-height:initial;--container-widget-flex-grow:0;--container-widget-align-self:initial;--flex-wrap-mobile:wrap;--justify-content:center;--align-items:flex-end;--margin-top:0px;--margin-bottom:0px;--margin-left:0px;--margin-right:0px;--padding-top:0px;--padding-bottom:0px;--padding-left:0px;--padding-right:0px;}.elementor-17959 .elementor-element.elementor-element-11563fa .wcf-image-hover{background-image:none;}.elementor-widget-wcf--site-logo .widget-image-caption{color:var( --e-global-color-text );font-family:var( --e-global-typography-text-font-family ), Sans-serif;font-weight:var( --e-global-typography-text-font-weight );}.elementor-17959 .elementor-element.elementor-element-6b5a46f > .elementor-widget-container{margin:0vw -3vw 0vw 4vw;padding:0vw 0vw 0vw 0vw;}.elementor-17959 .elementor-element.elementor-element-6b5a46f{text-align:right;}.elementor-17959 .elementor-element.elementor-element-6b5a46f img{width:73%;}.elementor-17959 .elementor-element.elementor-element-143806d{--display:flex;--flex-direction:column;--container-widget-width:calc( ( 1 - var( --container-widget-flex-grow ) ) * 100% );--container-widget-height:initial;--container-widget-flex-grow:0;--container-widget-align-self:initial;--flex-wrap-mobile:wrap;--justify-content:center;--align-items:center;}.elementor-17959 .elementor-element.elementor-element-143806d.e-con{--flex-grow:0;--flex-shrink:0;}.elementor-17959 .elementor-element.elementor-element-143806d .wcf-image-hover{background-image:none;}.elementor-17959 .elementor-element.elementor-element-df73bd8 .desktop-menu-active .sub-menu{background-color:#000000;padding:10px 0px 10px 0px;}.elementor-17959 .elementor-element.elementor-element-df73bd8 .desktop-menu-active .sub-menu .menu-item a{background-color:#000000;font-size:1.1vw;border-style:none;padding:10px 10px 10px 15px;fill:#FFFFFF;color:#FFFFFF;}.elementor-17959 .elementor-element.elementor-element-df73bd8 .desktop-menu-active .sub-menu .menu-item a:hover, .elementor-17959 .elementor-element.elementor-element-df73bd8 .desktop-menu-active .sub-menu .menu-item a:focus{background-color:#FFFFFF;color:#000000;fill:#000000;}.elementor-17959 .elementor-element.elementor-element-df73bd8 .desktop-menu-active .menu-item a{font-family:"Roboto", Sans-serif;font-size:1.1vw;font-weight:600;text-transform:uppercase;fill:#FFFFFF;color:#FFFFFF;}.elementor-17959 .elementor-element.elementor-element-df73bd8 .nav-back-link{gap:50px;}.elementor-17959 .elementor-element.elementor-element-c54568d{--display:flex;--flex-direction:column;--container-widget-width:100%;--container-widget-height:initial;--container-widget-flex-grow:0;--container-widget-align-self:initial;--flex-wrap-mobile:wrap;--margin-top:0px;--margin-bottom:0px;--margin-left:0px;--margin-right:0px;--padding-top:0px;--padding-bottom:0px;--padding-left:0px;--padding-right:0px;}.elementor-17959 .elementor-element.elementor-element-c54568d.e-con{--flex-grow:0;--flex-shrink:0;}.elementor-17959 .elementor-element.elementor-element-c54568d .wcf-image-hover{background-image:none;}.elementor-17959 .elementor-element.elementor-element-3c09be8{--grid-template-columns:repeat(0, auto);width:var( --container-widget-width, 100% );max-width:100%;--container-widget-width:100%;--container-widget-flex-grow:0;--icon-size:1.5vw;--grid-column-gap:5px;--grid-row-gap:0px;}.elementor-17959 .elementor-element.elementor-element-3c09be8 .elementor-widget-container{text-align:right;}.elementor-17959 .elementor-element.elementor-element-3c09be8 .elementor-social-icon{background-color:#000000;--icon-padding:0.5em;}.elementor-17959 .elementor-element.elementor-element-3c09be8 .elementor-social-icon i{color:#FFFFFF;}.elementor-17959 .elementor-element.elementor-element-3c09be8 .elementor-social-icon svg{fill:#FFFFFF;}.elementor-17959 .elementor-element.elementor-element-3c09be8 .elementor-social-icon:hover{background-color:#1F1F1F;}@media(max-width:1366px){.elementor-17959 .elementor-element.elementor-element-3c09be8 > .elementor-widget-container{margin:0px 0px 0px 0px;padding:0px 0px 0px 0px;}}@media(max-width:1200px){.elementor-17959 .elementor-element.elementor-element-01ec82b{--justify-content:center;--align-items:center;--container-widget-width:calc( ( 1 - var( --container-widget-flex-grow ) ) * 100% );}.elementor-17959 .elementor-element.elementor-element-11563fa{--margin-top:0px;--margin-bottom:0px;--margin-left:0px;--margin-right:0px;--padding-top:0px;--padding-bottom:0px;--padding-left:0px;--padding-right:0px;}.elementor-17959 .elementor-element.elementor-element-6b5a46f > .elementor-widget-container{margin:0vw 0vw 0vw 0vw;padding:0vw 0vw 0vw 0vw;}.elementor-17959 .elementor-element.elementor-element-6b5a46f{text-align:right;}.elementor-17959 .elementor-element.elementor-element-143806d{--justify-content:center;--margin-top:0px;--margin-bottom:0px;--margin-left:0px;--margin-right:0px;--padding-top:0px;--padding-bottom:0px;--padding-left:0px;--padding-right:0px;}.elementor-17959 .elementor-element.elementor-element-df73bd8 > .elementor-widget-container{margin:0px 0px 0px 0px;padding:0px 0px 0px 0px;}.elementor-17959 .elementor-element.elementor-element-c54568d{--justify-content:center;--align-items:center;--container-widget-width:calc( ( 1 - var( --container-widget-flex-grow ) ) * 100% );}}@media(max-width:1024px){.elementor-17959 .elementor-element.elementor-element-11563fa{--margin-top:0px;--margin-bottom:0px;--margin-left:0px;--margin-right:0px;--padding-top:0px;--padding-bottom:0px;--padding-left:0px;--padding-right:0px;}.elementor-17959 .elementor-element.elementor-element-6b5a46f > .elementor-widget-container{margin:0px 0px 0px 0px;padding:0px 0px 0px 0px;}.elementor-17959 .elementor-element.elementor-element-6b5a46f img{width:82%;}.elementor-17959 .elementor-element.elementor-element-143806d{--justify-content:center;--align-items:flex-end;--container-widget-width:calc( ( 1 - var( --container-widget-flex-grow ) ) * 100% );--margin-top:0px;--margin-bottom:0px;--margin-left:0px;--margin-right:0px;--padding-top:0vw;--padding-bottom:0vw;--padding-left:0vw;--padding-right:0vw;}.elementor-17959 .elementor-element.elementor-element-143806d.e-con{--align-self:flex-end;}.elementor-17959 .elementor-element.elementor-element-df73bd8{width:var( --container-widget-width, 3.5% );max-width:3.5%;--container-widget-width:3.5%;--container-widget-flex-grow:0;z-index:4;}.elementor-17959 .elementor-element.elementor-element-df73bd8 > .elementor-widget-container{margin:0.5vw 0vw 0vw 0vw;padding:0vw 0vw 0vw 0vw;}}@media(max-width:767px){.elementor-17959 .elementor-element.elementor-element-143806d{--width:67.2%;}.elementor-17959 .elementor-element.elementor-element-df73bd8{z-index:999;}.elementor-17959 .elementor-element.elementor-element-c54568d{--width:179.2%;}.elementor-17959 .elementor-element.elementor-element-3c09be8{--grid-template-columns:repeat(0, auto);--icon-size:6px;--grid-column-gap:5px;}.elementor-17959 .elementor-element.elementor-element-3c09be8 .elementor-widget-container{text-align:right;}.elementor-17959 .elementor-element.elementor-element-3c09be8 .elementor-social-icon{--icon-padding:0em;}}@media(min-width:768px){.elementor-17959 .elementor-element.elementor-element-11563fa{--width:14%;}.elementor-17959 .elementor-element.elementor-element-143806d{--width:70%;}.elementor-17959 .elementor-element.elementor-element-c54568d{--width:15%;}}@media(max-width:1366px) and (min-width:768px){.elementor-17959 .elementor-element.elementor-element-01ec82b{--width:100%;}}@media(max-width:1200px) and (min-width:768px){.elementor-17959 .elementor-element.elementor-element-143806d{--width:67%;}}@media(max-width:1024px) and (min-width:768px){.elementor-17959 .elementor-element.elementor-element-11563fa{--width:24%;}.elementor-17959 .elementor-element.elementor-element-143806d{--width:70%;}}/* Start custom CSS for wcf--nav-menu, class: .elementor-element-df73bd8 */.elementor-17959 .elementor-element.elementor-element-df73bd8{
    position: static;
}
.wcf__nav-menu.desktop-menu-active .menu-item-has-children .sub-menu{
    box-shadow: none;
}


.wcf__nav-menu.desktop-menu-active .menu-item-has-children .sub-menu .sub-menu{
    left: 110% !important;
}

.nav-back-link {
    gap: 10px;
}/* End custom CSS */</style>		<div data-elementor-type="wp-post" data-elementor-id="17959" class="elementor elementor-17959" data-elementor-post-type="elementor-hf">
				<div class="elementor-element elementor-element-01ec82b e-con-full elementor-hidden-mobile_extra elementor-hidden-mobile e-flex wcf-starter-animations-none e-con e-parent" data-id="01ec82b" data-element_type="container" data-e-type="container" data-settings="{&quot;background_background&quot;:&quot;gradient&quot;,&quot;wcf_enable_cursor_hover_effect_text&quot;:&quot;View&quot;,&quot;sticky&quot;:&quot;top&quot;,&quot;sticky_on&quot;:[&quot;widescreen&quot;,&quot;desktop&quot;,&quot;laptop&quot;,&quot;tablet_extra&quot;,&quot;tablet&quot;,&quot;mobile_extra&quot;,&quot;mobile&quot;],&quot;sticky_offset&quot;:0,&quot;sticky_effects_offset&quot;:0,&quot;sticky_anchor_link_offset&quot;:0}">
		<div class="elementor-element elementor-element-11563fa e-con-full e-flex wcf-starter-animations-none e-con e-child" data-id="11563fa" data-element_type="container" data-e-type="container" data-settings="{&quot;wcf_enable_cursor_hover_effect_text&quot;:&quot;View&quot;}">
				<div class="elementor-element elementor-element-6b5a46f elementor-widget elementor-widget-wcf--site-logo" data-id="6b5a46f" data-element_type="widget" data-e-type="widget" data-widget_type="wcf--site-logo.default">
				<div class="elementor-widget-container">
										<div class="elementor-image">
															<a href="/"						aria-label="Site Logo">
										<img fetchpriority="high" width="768" height="305" class="attachment-full size-full wp-image-8655" alt="13 UTOPiA" srcset="/wp-content/uploads/2024/06/13-utopia-logo-012.png 1691w, /wp-content/uploads/2024/06/13-utopia-logo-012-350x139.png 350w, /wp-content/uploads/2024/06/13-utopia-logo-012-300x119.png 300w, /wp-content/uploads/2024/06/13-utopia-logo-012-768x305.png 768w, /wp-content/uploads/2024/06/13-utopia-logo-012-1024x406.png 1024w, /wp-content/uploads/2024/06/13-utopia-logo-012-1536x609.png 1536w" sizes="(max-width: 768px) 48vw, 220px" src="/wp-content/uploads/2024/06/13-utopia-logo-012-768x305.png">										</a>
																		</div>
						</div>
				</div>
				</div>
		<div class="elementor-element elementor-element-143806d e-con-full e-flex wcf-starter-animations-none e-con e-child" data-id="143806d" data-element_type="container" data-e-type="container" data-settings="{&quot;wcf_enable_cursor_hover_effect_text&quot;:&quot;View&quot;,&quot;sticky&quot;:&quot;top&quot;,&quot;sticky_on&quot;:[&quot;widescreen&quot;,&quot;desktop&quot;,&quot;laptop&quot;,&quot;tablet_extra&quot;,&quot;tablet&quot;,&quot;mobile_extra&quot;,&quot;mobile&quot;],&quot;sticky_offset&quot;:0,&quot;sticky_effects_offset&quot;:0,&quot;sticky_anchor_link_offset&quot;:0}">
				<div class="elementor-element elementor-element-df73bd8 elementor-widget-tablet__width-initial elementor-widget elementor-widget-wcf--nav-menu" data-id="df73bd8" data-element_type="widget" data-e-type="widget" data-settings="{&quot;mobile_menu_breakpoint&quot;:&quot;mobile&quot;}" data-widget_type="wcf--nav-menu.default">
				<div class="elementor-widget-container">
								<style>
				.wcf__nav-menu {
					display: none;
				}
				.wcf__nav-menu svg {
					width: 1em;
					height: 1em;
				}
				.wcf__nav-menu .wcf-submenu-indicator {
					display: inline-flex;
					justify-content: center;
					align-items: center;
					margin-left: auto;
					padding-left: 5px;
				}
				.wcf__nav-menu .wcf-menu-badge {
					display: none;
					font-size: 12px;
					font-weight: 500;
					line-height: 1;
					position: absolute;
					right: 15px;
					padding: 5px 10px;
					border-radius: 5px;
					background-color: var(--badge-bg);
					box-shadow: 0 2px 5px 2px rgba(0, 0, 0, 0.1);
					margin-top: -22px;
				}
				.wcf__nav-menu .wcf-menu-badge:after {
					content: "";
					position: absolute;
					top: 100%;
					left: 50%;
					transform: translateX(-50%);
					border: 5px solid var(--badge-bg);
					border-bottom-color: transparent !important;
					border-inline-end-color: transparent !important;
					border-inline-end-width: 7px;
					border-inline-start-width: 0;
				}
				.wcf__nav-menu .wcf-menu-hamburger {
					margin-left: auto;
					cursor: pointer;
					font-size: 25px;
					padding: 4px 8px;
					border: 1px solid #dee1e7;
					outline: 0;
					background: 0 0;
					line-height: 1;
					display: inline-flex;
					align-items: center;
					justify-content: center;
				}
				.wcf__nav-menu.mobile-menu-active {
					display: block;
				}
				.wcf__nav-menu.mobile-menu-active .wcf-submenu-indicator {
					padding: 8px 10px;
					margin: -8px -10px -8px auto;
				}
				.wcf__nav-menu.mobile-menu-active .wcf-menu-hamburger {
					display: inline-block;
				}
				.wcf__nav-menu.mobile-menu-active .wcf-menu-close {
					align-self: flex-end;
					margin: 10px 10px 10px auto;
					padding: 8px 10px;
					border: 1px solid #555;
					outline: 0;
					background: 0 0;
					font-size: 15px;
					line-height: 1;
					cursor: pointer;
					display: inline-flex;
					align-items: center;
					justify-content: center;
					border-radius: 50%;
					min-width: 40px;
					min-height: 40px;
				}
				.wcf__nav-menu.mobile-menu-active .wcf-menu-overlay {
					position: fixed;
					top: 0;
					left: 0;
					z-index: 1000;
					background-color: rgba(0, 0, 0, 0.5);
					height: 100%;
					width: 100%;
					transition: 0.4s;
					opacity: 0;
					visibility: hidden;
					pointer-events: none; 
				}
				.wcf__nav-menu.mobile-menu-active.wcf-nav-is-toggled .wcf-nav-menu-container {
					transform: translateX(0);
					opacity: 1;            
					visibility: visible;   
					pointer-events: auto;  
				}
				.wcf__nav-menu.mobile-menu-active.wcf-nav-is-toggled .wcf-menu-overlay {
					opacity: 1;
					visibility: visible;
					pointer-events: auto;  
				}
				.wcf__nav-menu.mobile-menu-active .wcf-nav-menu-container {
					display: flex;
					flex-direction: column;
					position: fixed;
					z-index: 1001;
					top: 0;
					bottom: 0;
					width: 250px;
					background-color: #fff;
					overflow-y: auto;
					overflow-x: hidden;
					-webkit-overflow-scrolling: touch;
					transition: 0.45s;              
					height: 100dvh;             
					max-height: 100dvh;          
					opacity: 0;                  
					visibility: hidden;          
					pointer-events: none;
					transform: translateX(-100%);
					left: 0;       
				}
				.wcf__nav-menu.mobile-menu-active .wcf-nav-menu-container .wcf-nav-menu-nav {
					flex: 0 0 100%;
					padding: 0;
					margin: 0;
					order: 1;
				}
				.wcf__nav-menu.mobile-menu-active .menu-item {
					list-style: none;
				}
				.wcf__nav-menu.mobile-menu-active .menu-item:not(:last-child) a {
					border-bottom: solid 1px #dee1e7;
				}
				.wcf__nav-menu.mobile-menu-active .menu-item a {
					text-decoration: none;
					display: flex;
					padding: 0.5em 1em;
					font-size: 1rem;
					line-height: 1.5em;
					transition: 0.4s;
				}
				.wcf__nav-menu.mobile-menu-active .menu-item-has-children .sub-menu {
					position: absolute;
					top: 0;
					left: 0;
					width: 100%;
					height: 100%;
					background: #fff;
					transform: translateX(100%);
					transition: 0.3s;
					visibility: hidden;
					padding: 0;
					margin: 0;
					flex: 0 0 100%;
				}
				.wcf__nav-menu.mobile-menu-active .menu-item-has-children .sub-menu .nav-back-link {
					display: flex;
					align-items: center;
					background-color: #064af3;
					color: #fff;
					border: none !important;
				}
				.wcf__nav-menu.mobile-menu-active .menu-item-has-children.active > .sub-menu {
					transform: translateX(0);
					visibility: visible;
				}
				.wcf__nav-menu.mobile-menu-active .wcf-mega-menu .sub-menu {
					display: none;
				}
				.wcf__nav-menu.mobile-menu-active .wcf-mega-menu .wcf-mega-menu-panel {
					display: none;
					max-width: 100% !important;
					transition: 0.3s;
					opacity: 0;
					visibility: hidden;
				}
				.wcf__nav-menu.mobile-menu-active .wcf-mega-menu.active > .wcf-mega-menu-panel {
					display: block;
					opacity: 1;
					visibility: visible;
				}
				.wcf__nav-menu.mobile-menu-active .wcf-mega-menu.mobile-wp-submenu .wcf-mega-menu-panel {
					display: none !important;
				}
				.wcf__nav-menu.mobile-menu-active .wcf-mega-menu.mobile-wp-submenu .sub-menu {
					display: block;
				}
				.wcf__nav-menu.mobile-menu-active.mobile-menu-right .wcf-nav-menu-container {
					// transform: translateX(100%);
					right: 0;
					left: auto; 
					transform: translateX(0);
				}
				.wcf__nav-menu.mobile-menu-active.mobile-menu-left .wcf-nav-menu-container {
					// transform: translateX(-100%);
					left: 0; 
					transform: translateX(0);
				}
				.wcf__nav-menu.desktop-menu-active {
					display: block;
				}
				.wcf__nav-menu.desktop-menu-active .wcf-menu-close,
				.wcf__nav-menu.desktop-menu-active .wcf-menu-hamburger {
					display: none;
				}
				.wcf__nav-menu.desktop-menu-active .wcf-menu-badge {
					display: block;
				}
				.wcf__nav-menu.desktop-menu-active .wcf-nav-menu-nav {
					display: flex;
					flex-wrap: wrap;
					margin: 0;
					padding: 0;
				}
				.wcf__nav-menu.desktop-menu-active .wcf-nav-menu-nav.menu-layout-vertical {
					flex-direction: column;
				}
				.wcf__nav-menu.desktop-menu-active .wcf-nav-menu-nav.menu-layout-vertical .menu-item-has-children .sub-menu,
				.wcf__nav-menu.desktop-menu-active .wcf-nav-menu-nav.menu-layout-vertical .wcf-mega-menu .wcf-mega-menu-panel {
					left: 100%;
					top: auto;
				}
				.wcf__nav-menu.desktop-menu-active .menu-item {
					list-style: none;
					position: relative;
					white-space: nowrap;
				}
				.wcf__nav-menu.desktop-menu-active .menu-item a {
					position: relative;
					text-decoration: none;
					display: flex;
					padding: 0.5em 1em;
					transition: 0.4s;
					color: #1c1d20;
					fill: #1c1d20;
				}
				.wcf__nav-menu.desktop-menu-active .menu-item a:after {
					content: "";
					position: absolute;
					left: 0;
					transition: transform 0.25s ease-out;
					transform: scaleX(0);
					transform-origin: bottom right;
					height: 2px;
					width: 100%;
					background-color: #3f444b;
					z-index: 2;
				}
				.wcf__nav-menu.desktop-menu-active .menu-item-has-children .sub-menu {
					position: absolute;
					top: 100%;
					left: 0;
					transform: translateY(-10px);
					background: #fff;
					transition: 0.3s;
					padding: 0;
					margin: 0;
					box-shadow: 2px 2px 6px rgba(0, 0, 0, 0.2);
					min-width: 12em;
					z-index: 99;
					opacity: 0;
					visibility: hidden;
				}
				.wcf__nav-menu.desktop-menu-active .menu-item-has-children .sub-menu a {
					border-top: solid 1px #dee1e7;
				}
				.wcf__nav-menu.desktop-menu-active .menu-item-has-children .sub-menu .sub-menu {
					top: 0;
					left: 100%;
				}
				.wcf__nav-menu.desktop-menu-active .menu-item-has-children:not(.wcf-mega-menu):hover > .sub-menu {
					transform: translateY(0);
					opacity: 1;
					visibility: visible;
				}
				.wcf__nav-menu.desktop-menu-active .wcf-mega-menu.mega-position-static {
					position: static !important;
				}
				.wcf__nav-menu.desktop-menu-active .wcf-mega-menu .wcf-mega-menu-panel {
					position: absolute;
					top: 100%;
					left: 0;
					transform: translateY(-10px);
					transition: 0.3s;
					padding: 0;
					margin: 0;
					min-width: 12em;
					z-index: 99;
					opacity: 0;
					visibility: hidden;
				}
				.wcf__nav-menu.desktop-menu-active .wcf-mega-menu:hover > .wcf-mega-menu-panel {
					transform: translateY(0);
					opacity: 1;
					visibility: visible;
				}
				.wcf__nav-menu.desktop-menu-active.hover-pointer-dot a:after {
					width: 6px;
					height: 6px;
					border-radius: 100px;
					bottom: 0;
					left: 50%;
					transform: translateX(-50%) scale(0);
					transform-origin: center;
				}
				.wcf__nav-menu.desktop-menu-active.hover-pointer-dot a:hover:after {
					transform: translateX(-50%) scale(1);
				}
				.wcf__nav-menu.desktop-menu-active.hover-pointer-underline a:after {
					bottom: 0;
				}
				.wcf__nav-menu.desktop-menu-active.hover-pointer-underline a:hover:after {
					transform: scaleX(1);
					transform-origin: bottom left;
				}
				.wcf__nav-menu.desktop-menu-active.hover-pointer-overline a:after {
					top: 0;
				}
				.wcf__nav-menu.desktop-menu-active.hover-pointer-overline a:hover:after {
					transform: scaleX(1);
					transform-origin: bottom left;
				}
				.wcf__nav-menu.desktop-menu-active.hover-pointer-line-through a:after {
					top: 50%;
					transform: translateY(-50%) scaleX(0);
				}
				.wcf__nav-menu.desktop-menu-active.hover-pointer-line-through a:hover:after {
					transform: translateY(-50%) scaleX(1);
					transform-origin: bottom left;
				}
				.wcf__nav-menu.desktop-menu-active.hover-pointer-flip a .menu-text {
					position: relative;
					transition: transform 0.3s;
					transform-origin: 50% 0;
					transform-style: preserve-3d;
				}
				.wcf__nav-menu.desktop-menu-active.hover-pointer-flip a .menu-text:before {
					position: absolute;
					top: 100%;
					left: 0;
					width: 100%;
					height: 100%;
					content: attr(data-text);
					transform: rotateX(-90deg);
					transform-origin: 50% 0;
					text-align: center;
				}
				.wcf__nav-menu.desktop-menu-active.hover-pointer-flip a:hover .menu-text {
					transform: rotateX(90deg) translateY(-12px);
				}

			</style>
		        <div class="mobile-sub-back" style="display: none">
			<svg aria-hidden="true" class="e-font-icon-svg e-fas-arrow-left" viewBox="0 0 448 512" xmlns="http://www.w3.org/2000/svg"><path d="M257.5 445.1l-22.2 22.2c-9.4 9.4-24.6 9.4-33.9 0L7 273c-9.4-9.4-9.4-24.6 0-33.9L201.4 44.7c9.4-9.4 24.6-9.4 33.9 0l22.2 22.2c9.5 9.5 9.3 25-.4 34.3L136.6 216H424c13.3 0 24 10.7 24 24v32c0 13.3-10.7 24-24 24H136.6l120.5 114.8c9.8 9.3 10 24.8.4 34.3z"></path></svg>			Back        </div>
        <div class="wcf__nav-menu mobile-menu-active mobile-menu-right hover-pointer-">
            <button class="wcf-menu-hamburger" type="button" aria-label="hamburger-icon">
	            <svg aria-hidden="true" class="e-font-icon-svg e-fas-bars" viewBox="0 0 448 512" xmlns="http://www.w3.org/2000/svg"><path d="M16 132h416c8.837 0 16-7.163 16-16V76c0-8.837-7.163-16-16-16H16C7.163 60 0 67.163 0 76v40c0 8.837 7.163 16 16 16zm0 160h416c8.837 0 16-7.163 16-16v-40c0-8.837-7.163-16-16-16H16c-8.837 0-16 7.163-16 16v40c0 8.837 7.163 16 16 16zm0 160h416c8.837 0 16-7.163 16-16v-40c0-8.837-7.163-16-16-16H16c-8.837 0-16 7.163-16 16v40c0 8.837 7.163 16 16 16z"></path></svg>            </button>
			<div class="wcf-nav-menu-container"><ul id="menu-home" class="wcf-nav-menu-nav menu-layout-horizontal"><li class="menu-item menu-item-type-post_type menu-item-object-page menu-item-home menu-item-16842"><a href="/" class="wcf-nav-item">Home</a></li>
<li class="menu-item menu-item-type-post_type menu-item-object-page menu-item-13381"><a href="/about-us" class="wcf-nav-item">About Us</a></li>
<li class="menu-item menu-item-type-custom menu-item-object-custom menu-item-work"><a href="/work" class="wcf-nav-item">Work</a></li>
<li class="menu-item menu-item-type-custom menu-item-object-custom menu-item-has-children menu-item-8644"><a href="#" class="wcf-nav-item">Services<span class="wcf-submenu-indicator"><svg aria-hidden="true" class="e-font-icon-svg e-fas-angle-down" viewBox="0 0 320 512" xmlns="http://www.w3.org/2000/svg"><path d="M143 352.3L7 216.3c-9.4-9.4-9.4-24.6 0-33.9l22.6-22.6c9.4-9.4 24.6-9.4 33.9 0l96.4 96.4 96.4-96.4c9.4-9.4 24.6-9.4 33.9 0l22.6 22.6c9.4 9.4 9.4 24.6 0 33.9l-136 136c-9.2 9.4-24.4 9.4-33.8 0z"></path></svg></span></a>
<ul class="sub-menu">
	<li class="menu-item menu-item-type-post_type menu-item-object-page menu-item-13382"><a href="/search-engine-optimization">Search Engine Optimization</a></li>
	<li class="menu-item menu-item-type-post_type menu-item-object-page menu-item-13763"><a href="/digital-marketing">Digital Marketing</a></li>
	<li class="menu-item menu-item-type-post_type menu-item-object-page menu-item-13770"><a href="/web-development">Web Development</a></li>
	<li class="menu-item menu-item-type-post_type menu-item-object-page menu-item-13762"><a href="/cgi-videos">CGI Videos</a></li>
	<li class="menu-item menu-item-type-post_type menu-item-object-page menu-item-13765"><a href="/online-reputation-management">Online Reputation Management</a></li>
	<li class="menu-item menu-item-type-post_type menu-item-object-page menu-item-13764"><a href="/email-marketing">Email Marketing</a></li>
</ul>
</li>
<li class="menu-item menu-item-type-post_type menu-item-object-page current-menu-item page_item page-item-19887 current_page_item menu-item-19924"><a href="/blog" aria-current="page" class="wcf-nav-item">Blog</a></li>
<li class="menu-item menu-item-type-post_type menu-item-object-page menu-item-13383"><a href="/contact-us" class="wcf-nav-item">Contact Us</a></li>
</ul><button class="wcf-menu-close" type="button"><svg aria-hidden="true" class="e-font-icon-svg e-fas-times" viewBox="0 0 352 512" xmlns="http://www.w3.org/2000/svg"><path d="M242.72 256l100.07-100.07c12.28-12.28 12.28-32.19 0-44.48l-22.24-22.24c-12.28-12.28-32.19-12.28-44.48 0L176 189.28 75.93 89.21c-12.28-12.28-32.19-12.28-44.48 0L9.21 111.45c-12.28 12.28-12.28 32.19 0 44.48L109.28 256 9.21 356.07c-12.28 12.28-12.28 32.19 0 44.48l22.24 22.24c12.28 12.28 32.2 12.28 44.48 0L176 322.72l100.07 100.07c12.28 12.28 32.2 12.28 44.48 0l22.24-22.24c12.28-12.28 12.28-32.19 0-44.48L242.72 256z"></path></svg></button></div>            <div class="wcf-menu-overlay"></div>
		</div>
	
		            
		
						</div>
				</div>
				</div>
		<div class="elementor-element elementor-element-c54568d e-con-full e-flex wcf-starter-animations-none e-con e-child" data-id="c54568d" data-element_type="container" data-e-type="container" data-settings="{&quot;wcf_enable_cursor_hover_effect_text&quot;:&quot;View&quot;}">
				<div class="elementor-element elementor-element-3c09be8 e-grid-align-right elementor-grid-mobile-0 e-grid-align-mobile-right elementor-widget__width-initial elementor-shape-rounded elementor-grid-0 elementor-widget elementor-widget-social-icons" data-id="3c09be8" data-element_type="widget" data-e-type="widget" data-settings="{&quot;_animation&quot;:&quot;none&quot;}" data-widget_type="social-icons.default">
				<div class="elementor-widget-container">
							<div class="elementor-social-icons-wrapper elementor-grid" role="list">
							<span class="elementor-grid-item" role="listitem">
					<a class="elementor-icon elementor-social-icon elementor-social-icon-behance elementor-animation-grow elementor-repeater-item-4ce5a87" href="https://www.behance.net/13utopia" target="_blank">
						<span class="elementor-screen-only">Behance</span>
						<svg aria-hidden="true" class="e-font-icon-svg e-fab-behance" viewBox="0 0 576 512" xmlns="http://www.w3.org/2000/svg"><path d="M232 237.2c31.8-15.2 48.4-38.2 48.4-74 0-70.6-52.6-87.8-113.3-87.8H0v354.4h171.8c64.4 0 124.9-30.9 124.9-102.9 0-44.5-21.1-77.4-64.7-89.7zM77.9 135.9H151c28.1 0 53.4 7.9 53.4 40.5 0 30.1-19.7 42.2-47.5 42.2h-79v-82.7zm83.3 233.7H77.9V272h84.9c34.3 0 56 14.3 56 50.6 0 35.8-25.9 47-57.6 47zm358.5-240.7H376V94h143.7v34.9zM576 305.2c0-75.9-44.4-139.2-124.9-139.2-78.2 0-131.3 58.8-131.3 135.8 0 79.9 50.3 134.7 131.3 134.7 61.3 0 101-27.6 120.1-86.3H509c-6.7 21.9-34.3 33.5-55.7 33.5-41.3 0-63-24.2-63-65.3h185.1c.3-4.2.6-8.7.6-13.2zM390.4 274c2.3-33.7 24.7-54.8 58.5-54.8 35.4 0 53.2 20.8 56.2 54.8H390.4z"></path></svg>					</a>
				</span>
							<span class="elementor-grid-item" role="listitem">
					<a class="elementor-icon elementor-social-icon elementor-social-icon-linkedin elementor-animation-grow elementor-repeater-item-b84bde8" href="https://www.linkedin.com/company/13utopia" target="_blank">
						<span class="elementor-screen-only">Linkedin</span>
						<svg aria-hidden="true" class="e-font-icon-svg e-fab-linkedin" viewBox="0 0 448 512" xmlns="http://www.w3.org/2000/svg"><path d="M416 32H31.9C14.3 32 0 46.5 0 64.3v383.4C0 465.5 14.3 480 31.9 480H416c17.6 0 32-14.5 32-32.3V64.3c0-17.8-14.4-32.3-32-32.3zM135.4 416H69V202.2h66.5V416zm-33.2-243c-21.3 0-38.5-17.3-38.5-38.5S80.9 96 102.2 96c21.2 0 38.5 17.3 38.5 38.5 0 21.3-17.2 38.5-38.5 38.5zm282.1 243h-66.4V312c0-24.8-.5-56.7-34.5-56.7-34.6 0-39.9 27-39.9 54.9V416h-66.4V202.2h63.7v29.2h.9c8.9-16.8 30.6-34.5 62.9-34.5 67.2 0 79.7 44.3 79.7 101.9V416z"></path></svg>					</a>
				</span>
							<span class="elementor-grid-item" role="listitem">
					<a class="elementor-icon elementor-social-icon elementor-social-icon-instagram elementor-animation-grow elementor-repeater-item-5e588bf" href="https://www.instagram.com/13_utopia_/" target="_blank">
						<span class="elementor-screen-only">Instagram</span>
						<svg aria-hidden="true" class="e-font-icon-svg e-fab-instagram" viewBox="0 0 448 512" xmlns="http://www.w3.org/2000/svg"><path d="M224.1 141c-63.6 0-114.9 51.3-114.9 114.9s51.3 114.9 114.9 114.9S339 319.5 339 255.9 287.7 141 224.1 141zm0 189.6c-41.1 0-74.7-33.5-74.7-74.7s33.5-74.7 74.7-74.7 74.7 33.5 74.7 74.7-33.6 74.7-74.7 74.7zm146.4-194.3c0 14.9-12 26.8-26.8 26.8-14.9 0-26.8-12-26.8-26.8s12-26.8 26.8-26.8 26.8 12 26.8 26.8zm76.1 27.2c-1.7-35.9-9.9-67.7-36.2-93.9-26.2-26.2-58-34.4-93.9-36.2-37-2.1-147.9-2.1-184.9 0-35.8 1.7-67.6 9.9-93.9 36.1s-34.4 58-36.2 93.9c-2.1 37-2.1 147.9 0 184.9 1.7 35.9 9.9 67.7 36.2 93.9s58 34.4 93.9 36.2c37 2.1 147.9 2.1 184.9 0 35.9-1.7 67.7-9.9 93.9-36.2 26.2-26.2 34.4-58 36.2-93.9 2.1-37 2.1-147.8 0-184.8zM398.8 388c-7.8 19.6-22.9 34.7-42.6 42.6-29.5 11.7-99.5 9-132.1 9s-102.7 2.6-132.1-9c-19.6-7.8-34.7-22.9-42.6-42.6-11.7-29.5-9-99.5-9-132.1s-2.6-102.7 9-132.1c7.8-19.6 22.9-34.7 42.6-42.6 29.5-11.7 99.5-9 132.1-9s102.7-2.6 132.1 9c19.6 7.8 34.7 22.9 42.6 42.6 11.7 29.5 9 99.5 9 132.1s2.7 102.7-9 132.1z"></path></svg>					</a>
				</span>
							<span class="elementor-grid-item" role="listitem">
					<a class="elementor-icon elementor-social-icon elementor-social-icon-whatsapp elementor-animation-grow elementor-repeater-item-9799ce0" href="https://api.whatsapp.com/send?phone=919924131397" target="_blank">
						<span class="elementor-screen-only">Whatsapp</span>
						<svg aria-hidden="true" class="e-font-icon-svg e-fab-whatsapp" viewBox="0 0 448 512" xmlns="http://www.w3.org/2000/svg"><path d="M380.9 97.1C339 55.1 283.2 32 223.9 32c-122.4 0-222 99.6-222 222 0 39.1 10.2 77.3 29.6 111L0 480l117.7-30.9c32.4 17.7 68.9 27 106.1 27h.1c122.3 0 224.1-99.6 224.1-222 0-59.3-25.2-115-67.1-157zm-157 341.6c-33.2 0-65.7-8.9-94-25.7l-6.7-4-69.8 18.3L72 359.2l-4.4-7c-18.5-29.4-28.2-63.3-28.2-98.2 0-101.7 82.8-184.5 184.6-184.5 49.3 0 95.6 19.2 130.4 54.1 34.8 34.9 56.2 81.2 56.1 130.5 0 101.8-84.9 184.6-186.6 184.6zm101.2-138.2c-5.5-2.8-32.8-16.2-37.9-18-5.1-1.9-8.8-2.8-12.5 2.8-3.7 5.6-14.3 18-17.6 21.8-3.2 3.7-6.5 4.2-12 1.4-32.6-16.3-54-29.1-75.5-66-5.7-9.8 5.7-9.1 16.3-30.3 1.8-3.7.9-6.9-.5-9.7-1.4-2.8-12.5-30.1-17.1-41.2-4.5-10.8-9.1-9.3-12.5-9.5-3.2-.2-6.9-.2-10.6-.2-3.7 0-9.7 1.4-14.8 6.9-5.1 5.6-19.4 19-19.4 46.3 0 27.3 19.9 53.7 22.6 57.4 2.8 3.7 39.1 59.7 94.8 83.8 35.2 15.2 49 16.5 66.6 13.9 10.7-1.6 32.8-13.4 37.4-26.4 4.6-13 4.6-24.1 3.2-26.4-1.3-2.5-5-3.9-10.5-6.6z"></path></svg>					</a>
				</span>
					</div>
						</div>
				</div>
				</div>
				</div>
				</div>
				</header>

			<div data-elementor-type="wp-page" data-elementor-id="19887" class="elementor elementor-19887" data-elementor-post-type="page">
				<div class="elementor-element elementor-element-ab1941a e-con-full e-flex wcf-starter-animations-none e-con e-parent" data-id="ab1941a" data-element_type="container" data-e-type="container" data-settings="{&quot;wcf_enable_cursor_hover_effect_text&quot;:&quot;View&quot;}">
		<div class="elementor-element elementor-element-5830986 e-con-full e-flex wcf-starter-animations-none e-con e-child" data-id="5830986" data-element_type="container" data-e-type="container" data-settings="{&quot;wcf_enable_cursor_hover_effect_text&quot;:&quot;View&quot;}">
				<div class="elementor-element elementor-element-275bba3 wcf-starter-animations-none elementor-widget elementor-widget-heading" data-id="275bba3" data-element_type="widget" data-e-type="widget" data-settings="{&quot;wcf_starter_animations&quot;:&quot;none&quot;,&quot;wcf_anim_duration&quot;:1000,&quot;wcf_anim_delay&quot;:0,&quot;wcf_anim_ease&quot;:&quot;ease&quot;}" data-widget_type="heading.default">
				<div class="elementor-widget-container">
					<h1 class="elementor-heading-title elementor-size-default">Blog</h1>				</div>
				</div>
				</div>
				</div>
		<div class="elementor-element elementor-element-250cf32 e-con-full e-flex wcf-starter-animations-none e-con e-parent" data-id="250cf32" data-element_type="container" data-e-type="container" data-settings="{&quot;wcf_enable_cursor_hover_effect_text&quot;:&quot;View&quot;}">
		<div class="elementor-element elementor-element-b169145 e-con-full e-flex wcf-starter-animations-none e-con e-child" data-id="b169145" data-element_type="container" data-e-type="container" data-settings="{&quot;wcf_enable_cursor_hover_effect_text&quot;:&quot;View&quot;}">
				<div class="elementor-element elementor-element-ec49215 elementor-grid-2 elementor-hidden-tablet_extra elementor-hidden-tablet elementor-hidden-mobile_extra elementor-hidden-mobile elementor-grid-tablet-2 elementor-grid-mobile-1 elementor-posts--thumbnail-top elementor-widget elementor-widget-posts" data-id="ec49215" data-element_type="widget" data-e-type="widget" data-settings="{&quot;classic_columns&quot;:&quot;2&quot;,&quot;classic_row_gap&quot;:{&quot;unit&quot;:&quot;em&quot;,&quot;size&quot;:7.7,&quot;sizes&quot;:[]},&quot;classic_row_gap_laptop&quot;:{&quot;unit&quot;:&quot;em&quot;,&quot;size&quot;:&quot;&quot;,&quot;sizes&quot;:[]},&quot;classic_row_gap_tablet_extra&quot;:{&quot;unit&quot;:&quot;em&quot;,&quot;size&quot;:&quot;&quot;,&quot;sizes&quot;:[]},&quot;classic_row_gap_tablet&quot;:{&quot;unit&quot;:&quot;em&quot;,&quot;size&quot;:&quot;&quot;,&quot;sizes&quot;:[]},&quot;classic_row_gap_mobile_extra&quot;:{&quot;unit&quot;:&quot;em&quot;,&quot;size&quot;:&quot;&quot;,&quot;sizes&quot;:[]},&quot;classic_row_gap_mobile&quot;:{&quot;unit&quot;:&quot;em&quot;,&quot;size&quot;:&quot;&quot;,&quot;sizes&quot;:[]},&quot;classic_columns_tablet&quot;:&quot;2&quot;,&quot;classic_columns_mobile&quot;:&quot;1&quot;,&quot;classic_row_gap_widescreen&quot;:{&quot;unit&quot;:&quot;px&quot;,&quot;size&quot;:&quot;&quot;,&quot;sizes&quot;:[]}}" data-widget_type="posts.classic">
				<div class="elementor-widget-container">
							<div class="elementor-posts-container elementor-posts elementor-posts--skin-classic elementor-grid" role="list">
				<article class="elementor-post elementor-grid-item post-25076 post type-post status-publish format-standard has-post-thumbnail hentry category-e-commerce tag-brand-image-protection tag-brand-trust tag-business-growth-strategies tag-customer-retention-strategies tag-customer-review-management tag-digital-marketing-for-businesses tag-digital-reputation-management tag-online-brand-reputation tag-online-reputation-management-orm tag-reputation-marketing" role="listitem">
				<a aria-hidden="true" class="elementor-post__thumbnail__link" href="/blog/why-online-reputation-management-is-essential-for-modern-businesses" tabindex="-1">
			<div class="elementor-post__thumbnail"><img loading="lazy" decoding="async" decoding="async" width="1536" height="1024" class="attachment-full size-full wp-image-25186" alt="Online reputation management for modern businesses" srcset="/wp-content/uploads/2025/12/Online-Reputation-Management.webp 1536w, /wp-content/uploads/2025/12/Online-Reputation-Management-300x200.webp 300w, /wp-content/uploads/2025/12/Online-Reputation-Management-1024x683.webp 1024w, /wp-content/uploads/2025/12/Online-Reputation-Management-768x512.webp 768w, /wp-content/uploads/2025/12/Online-Reputation-Management-350x233.webp 350w" sizes="(max-width: 1536px) 100vw, 1536px" src="/wp-content/uploads/2025/12/Online-Reputation-Management.webp"></div>
		</a>
				<div class="elementor-post__text">
				<h3 class="elementor-post__title">
			<a href="/blog/why-online-reputation-management-is-essential-for-modern-businesses">
				Why Online Reputation Management Is Essential for Modern Businesses			</a>
		</h3>
				<div class="elementor-post__meta-data">
					<span class="elementor-post-date">
			December 1, 2025		</span>
				</div>
				<div class="elementor-post__excerpt">
			<p>In today&#8217;s battle for the online market, the question is, &#8220;why do I need online reputation management?&#8221; Your online reputation is your most valuable asset and it can determine how your potential customers feel about</p>
		</div>
		
		<a class="elementor-post__read-more" href="/blog/why-online-reputation-management-is-essential-for-modern-businesses" aria-label="Read more about Why Online Reputation Management Is Essential for Modern Businesses" tabindex="-1">
					</a>

				</div>
				</article>
				<article class="elementor-post elementor-grid-item post-24887 post type-post status-publish format-standard has-post-thumbnail hentry category-e-commerce tag-3d-advertising tag-brand-advertising tag-cgi-advertising tag-cgi-marketing tag-computergenerated-imagery tag-digital-advertising-trends tag-future-of-advertising tag-marketing-innovation tag-visual-storytelling" role="listitem">
				<a aria-hidden="true" class="elementor-post__thumbnail__link" href="/blog/the-future-of-advertising-why-brands-are-turning-to-cgi" tabindex="-1">
			<div class="elementor-post__thumbnail"><img loading="lazy" decoding="async" alt="Brands are turning to cgi" decoding="async" width="1536" height="1024" class="attachment-full size-full wp-image-25279" srcset="/wp-content/uploads/2025/12/Brands-Are-Turning-to-CGI.webp 1536w, /wp-content/uploads/2025/12/Brands-Are-Turning-to-CGI-300x200.webp 300w, /wp-content/uploads/2025/12/Brands-Are-Turning-to-CGI-1024x683.webp 1024w, /wp-content/uploads/2025/12/Brands-Are-Turning-to-CGI-768x512.webp 768w, /wp-content/uploads/2025/12/Brands-Are-Turning-to-CGI-350x233.webp 350w" sizes="(max-width: 1536px) 100vw, 1536px" src="/wp-content/uploads/2025/12/Brands-Are-Turning-to-CGI.webp"></div>
		</a>
				<div class="elementor-post__text">
				<h3 class="elementor-post__title">
			<a href="/blog/the-future-of-advertising-why-brands-are-turning-to-cgi">
				The Future of Advertising: Why Brands Are Turning to CGI			</a>
		</h3>
				<div class="elementor-post__meta-data">
					<span class="elementor-post-date">
			December 1, 2025		</span>
				</div>
				<div class="elementor-post__excerpt">
			<p>The rise of digital media has led to myriad novel advertising techniques, leaving brands asking themselves why they should pursue CGI work as trends and customer preferences change in the online space. Customary ads work</p>
		</div>
		
		<a class="elementor-post__read-more" href="/blog/the-future-of-advertising-why-brands-are-turning-to-cgi" aria-label="Read more about The Future of Advertising: Why Brands Are Turning to CGI" tabindex="-1">
					</a>

				</div>
				</article>
				<article class="elementor-post elementor-grid-item post-24711 post type-post status-publish format-standard has-post-thumbnail hentry category-e-commerce tag-13-utopia tag-customer-engagement tag-customer-relationships tag-customer-retention tag-email-automation tag-email-campaigns tag-email-marketing tag-email-strategy tag-marketing-tips tag-personalized-emails" role="listitem">
				<a aria-hidden="true" class="elementor-post__thumbnail__link" href="/blog/the-role-of-email-marketing-in-building-lasting-customer-relationships" tabindex="-1">
			<div class="elementor-post__thumbnail"><img loading="lazy" decoding="async" width="1536" height="1024" class="attachment-full size-full wp-image-24860" alt="The Role of Email Marketing" srcset="/wp-content/uploads/2025/11/The-Role-of-Email-Marketing.webp 1536w, /wp-content/uploads/2025/11/The-Role-of-Email-Marketing-300x200.webp 300w, /wp-content/uploads/2025/11/The-Role-of-Email-Marketing-1024x683.webp 1024w, /wp-content/uploads/2025/11/The-Role-of-Email-Marketing-768x512.webp 768w, /wp-content/uploads/2025/11/The-Role-of-Email-Marketing-350x233.webp 350w" sizes="(max-width: 1536px) 100vw, 1536px" src="/wp-content/uploads/2025/11/The-Role-of-Email-Marketing.webp"></div>
		</a>
				<div class="elementor-post__text">
				<h3 class="elementor-post__title">
			<a href="/blog/the-role-of-email-marketing-in-building-lasting-customer-relationships">
				The Role of Email Marketing in Building Lasting Customer Relationships			</a>
		</h3>
				<div class="elementor-post__meta-data">
					<span class="elementor-post-date">
			November 27, 2025		</span>
				</div>
				<div class="elementor-post__excerpt">
			<p>In today&#8217;s fast-paced digital world, for businesses it is more important than ever to focus on building long-term relationships with customers through the use of email marketing. Email remains a most effective way for building</p>
		</div>
		
		<a class="elementor-post__read-more" href="/blog/the-role-of-email-marketing-in-building-lasting-customer-relationships" aria-label="Read more about The Role of Email Marketing in Building Lasting Customer Relationships" tabindex="-1">
					</a>

				</div>
				</article>
				<article class="elementor-post elementor-grid-item post-24447 post type-post status-publish format-standard has-post-thumbnail hentry category-e-commerce tag-13-utopia tag-3d-animation-for-brands tag-brand-storytelling tag-cgi-videos tag-content-marketing tag-digital-era-branding tag-digital-marketing tag-video-marketing" role="listitem">
				<a aria-hidden="true" class="elementor-post__thumbnail__link" href="/blog/how-cgi-videos-transform-brand-storytelling-in-the-digital-era" tabindex="-1">
			<div class="elementor-post__thumbnail"><img alt="Cgi videos transform brand storytelling" loading="lazy" decoding="async" width="1536" height="1024" class="attachment-full size-full wp-image-24604" srcset="/wp-content/uploads/2025/11/CGI-Videos-Transform-Brand-Storytelling.webp 1536w, /wp-content/uploads/2025/11/CGI-Videos-Transform-Brand-Storytelling-300x200.webp 300w, /wp-content/uploads/2025/11/CGI-Videos-Transform-Brand-Storytelling-1024x683.webp 1024w, /wp-content/uploads/2025/11/CGI-Videos-Transform-Brand-Storytelling-768x512.webp 768w, /wp-content/uploads/2025/11/CGI-Videos-Transform-Brand-Storytelling-350x233.webp 350w" sizes="(max-width: 1536px) 100vw, 1536px" src="/wp-content/uploads/2025/11/CGI-Videos-Transform-Brand-Storytelling.webp"></div>
		</a>
				<div class="elementor-post__text">
				<h3 class="elementor-post__title">
			<a href="/blog/how-cgi-videos-transform-brand-storytelling-in-the-digital-era">
				How CGI Videos Transform Brand Storytelling in the Digital Era			</a>
		</h3>
				<div class="elementor-post__meta-data">
					<span class="elementor-post-date">
			November 8, 2025		</span>
				</div>
				<div class="elementor-post__excerpt">
			<p>Brand storytelling and CGI videos have become the hottest topic in the digital world; in the fast-paced highly visual online space, computer-generated imagery (CGI) has become one of the most powerful brand communication methods in</p>
		</div>
		
		<a class="elementor-post__read-more" href="/blog/how-cgi-videos-transform-brand-storytelling-in-the-digital-era" aria-label="Read more about How CGI Videos Transform Brand Storytelling in the Digital Era" tabindex="-1">
					</a>

				</div>
				</article>
				<article class="elementor-post elementor-grid-item post-24047 post type-post status-publish format-standard has-post-thumbnail hentry category-e-commerce tag-13-utopia tag-ahmedabad-web-agency tag-engaging-digital-experiences tag-interactive-web-design tag-modern-web-experiences tag-user-centred-web-design tag-web-design tag-web-design-gujarat tag-web-development-gujarat" role="listitem">
				<a aria-hidden="true" class="elementor-post__thumbnail__link" href="/blog/interactive-web-design-creating-engaging-digital-experiences-for-modern-users" tabindex="-1">
			<div class="elementor-post__thumbnail"><img alt="Interactive web design creating engaging digital experiences for modern users" loading="lazy" decoding="async" width="1536" height="1024" class="attachment-full size-full wp-image-24234" srcset="/wp-content/uploads/2025/11/Interactive-Web-Design-Creating-Engaging-Digital-Experiences-for-Modern-Users.webp 1536w, /wp-content/uploads/2025/11/Interactive-Web-Design-Creating-Engaging-Digital-Experiences-for-Modern-Users-300x200.webp 300w, /wp-content/uploads/2025/11/Interactive-Web-Design-Creating-Engaging-Digital-Experiences-for-Modern-Users-1024x683.webp 1024w, /wp-content/uploads/2025/11/Interactive-Web-Design-Creating-Engaging-Digital-Experiences-for-Modern-Users-768x512.webp 768w, /wp-content/uploads/2025/11/Interactive-Web-Design-Creating-Engaging-Digital-Experiences-for-Modern-Users-350x233.webp 350w" sizes="(max-width: 1536px) 100vw, 1536px" src="/wp-content/uploads/2025/11/Interactive-Web-Design-Creating-Engaging-Digital-Experiences-for-Modern-Users.webp"></div>
		</a>
				<div class="elementor-post__text">
				<h3 class="elementor-post__title">
			<a href="/blog/interactive-web-design-creating-engaging-digital-experiences-for-modern-users">
				Interactive Web Design: Creating Engaging Digital Experiences for Modern Users			</a>
		</h3>
				<div class="elementor-post__meta-data">
					<span class="elementor-post-date">
			November 5, 2025		</span>
				</div>
				<div class="elementor-post__excerpt">
			<p>Interactive Web Design has become the foundation of today&#8217;s digital-first environment. A static website just won&#8217;t cut it for us anymore. Today&#8217;s users interact, personalize, and function with the tips of their fingers. Interactive design</p>
		</div>
		
		<a class="elementor-post__read-more" href="/blog/interactive-web-design-creating-engaging-digital-experiences-for-modern-users" aria-label="Read more about Interactive Web Design: Creating Engaging Digital Experiences for Modern Users" tabindex="-1">
					</a>

				</div>
				</article>
				<article class="elementor-post elementor-grid-item post-23899 post type-post status-publish format-standard has-post-thumbnail hentry category-e-commerce tag-13-utopia tag-brand-design tag-brand-identity tag-brand-strategy tag-branding-trends tag-innovative-design tag-logo-design tag-modern-branding tag-visual-identity" role="listitem">
				<a aria-hidden="true" class="elementor-post__thumbnail__link" href="/blog/innovative-brand-design-shaping-the-future-of-modern-branding" tabindex="-1">
			<div class="elementor-post__thumbnail"><img alt="Innovative brand design shaping the future of modern branding" loading="lazy" decoding="async" width="1536" height="1024" class="attachment-full size-full wp-image-24361" srcset="/wp-content/uploads/2025/11/Innovative-Brand-Design-Shaping-the-Future-of-Modern-Branding.webp 1536w, /wp-content/uploads/2025/11/Innovative-Brand-Design-Shaping-the-Future-of-Modern-Branding-300x200.webp 300w, /wp-content/uploads/2025/11/Innovative-Brand-Design-Shaping-the-Future-of-Modern-Branding-1024x683.webp 1024w, /wp-content/uploads/2025/11/Innovative-Brand-Design-Shaping-the-Future-of-Modern-Branding-768x512.webp 768w, /wp-content/uploads/2025/11/Innovative-Brand-Design-Shaping-the-Future-of-Modern-Branding-350x233.webp 350w" sizes="(max-width: 1536px) 100vw, 1536px" src="/wp-content/uploads/2025/11/Innovative-Brand-Design-Shaping-the-Future-of-Modern-Branding.webp"></div>
		</a>
				<div class="elementor-post__text">
				<h3 class="elementor-post__title">
			<a href="/blog/innovative-brand-design-shaping-the-future-of-modern-branding">
				Innovative Brand Design: Shaping the Future of Modern Branding			</a>
		</h3>
				<div class="elementor-post__meta-data">
					<span class="elementor-post-date">
			November 5, 2025		</span>
				</div>
				<div class="elementor-post__excerpt">
			<p>Innovative Brand Design has become the centerpiece of the change that made visual identity an indispensable part of the need to stand out in the digital landscape of today. The branding consumer meets with has</p>
		</div>
		
		<a class="elementor-post__read-more" href="/blog/innovative-brand-design-shaping-the-future-of-modern-branding" aria-label="Read more about Innovative Brand Design: Shaping the Future of Modern Branding" tabindex="-1">
					</a>

				</div>
				</article>
				<article class="elementor-post elementor-grid-item post-23700 post type-post status-publish format-standard has-post-thumbnail hentry category-e-commerce tag-13-utopia tag-brand-building-gujarat tag-brand-engagement tag-digital-influence-gujarat tag-digital-marketing-gujarat tag-gujarat-digital-marketing tag-online-presence-growth tag-social-media-agency-ahmedabad tag-social-media-experts-gujarat tag-social-media-strategy" role="listitem">
				<a aria-hidden="true" class="elementor-post__thumbnail__link" href="/blog/social-media-experts-in-gujarat-building-brands-with-digital-influence" tabindex="-1">
			<div class="elementor-post__thumbnail"><img alt="Social media experts in gujarat" loading="lazy" decoding="async" width="1536" height="1024" class="attachment-full size-full wp-image-23830" srcset="/wp-content/uploads/2025/09/Social-Media-Experts-in-Gujarat.webp 1536w, /wp-content/uploads/2025/09/Social-Media-Experts-in-Gujarat-300x200.webp 300w, /wp-content/uploads/2025/09/Social-Media-Experts-in-Gujarat-1024x683.webp 1024w, /wp-content/uploads/2025/09/Social-Media-Experts-in-Gujarat-768x512.webp 768w, /wp-content/uploads/2025/09/Social-Media-Experts-in-Gujarat-350x233.webp 350w" sizes="(max-width: 1536px) 100vw, 1536px" src="/wp-content/uploads/2025/09/Social-Media-Experts-in-Gujarat.webp"></div>
		</a>
				<div class="elementor-post__text">
				<h3 class="elementor-post__title">
			<a href="/blog/social-media-experts-in-gujarat-building-brands-with-digital-influence">
				Social Media Experts in Gujarat – Building Brands with Digital Influence			</a>
		</h3>
				<div class="elementor-post__meta-data">
					<span class="elementor-post-date">
			September 25, 2025		</span>
				</div>
				<div class="elementor-post__excerpt">
			<p>In the current digital landscape, social platforms are a force that businesses have to overlook at their own peril. Social channels ranging from Facebook and Instagram to LinkedIn and YouTube, have become the means of</p>
		</div>
		
		<a class="elementor-post__read-more" href="/blog/social-media-experts-in-gujarat-building-brands-with-digital-influence" aria-label="Read more about Social Media Experts in Gujarat – Building Brands with Digital Influence" tabindex="-1">
					</a>

				</div>
				</article>
				<article class="elementor-post elementor-grid-item post-23577 post type-post status-publish format-standard has-post-thumbnail hentry category-e-commerce tag-google-business-profile-optimization tag-increase-local-visibility tag-local-business-seo tag-local-citations tag-local-content-marketing tag-local-seo-services tag-reputation-management tag-seo-for-small-businesses" role="listitem">
				<a aria-hidden="true" class="elementor-post__thumbnail__link" href="/blog/local-seo-services-driving-visibility-for-local-businesses" tabindex="-1">
			<div class="elementor-post__thumbnail"><img loading="lazy" decoding="async" width="1536" height="1024" class="attachment-full size-full wp-image-23682" alt="LOCAL SEO SERVICES" srcset="/wp-content/uploads/2025/09/LOCAL-SEO-SERVICES.webp 1536w, /wp-content/uploads/2025/09/LOCAL-SEO-SERVICES-300x200.webp 300w, /wp-content/uploads/2025/09/LOCAL-SEO-SERVICES-1024x683.webp 1024w, /wp-content/uploads/2025/09/LOCAL-SEO-SERVICES-768x512.webp 768w, /wp-content/uploads/2025/09/LOCAL-SEO-SERVICES-350x233.webp 350w" sizes="(max-width: 1536px) 100vw, 1536px" src="/wp-content/uploads/2025/09/LOCAL-SEO-SERVICES.webp"></div>
		</a>
				<div class="elementor-post__text">
				<h3 class="elementor-post__title">
			<a href="/blog/local-seo-services-driving-visibility-for-local-businesses">
				Local SEO Services – Driving Visibility for Local Businesses			</a>
		</h3>
				<div class="elementor-post__meta-data">
					<span class="elementor-post-date">
			September 22, 2025		</span>
				</div>
				<div class="elementor-post__excerpt">
			<p>In the retail world of today, which is highly competitive and has the power of the Web, being visible online is something that can either make a business or break it. For small and medium</p>
		</div>
		
		<a class="elementor-post__read-more" href="/blog/local-seo-services-driving-visibility-for-local-businesses" aria-label="Read more about Local SEO Services – Driving Visibility for Local Businesses" tabindex="-1">
					</a>

				</div>
				</article>
				<article class="elementor-post elementor-grid-item post-23473 post type-post status-publish format-standard has-post-thumbnail hentry category-e-commerce tag-ahmedabad-marketing tag-content-marketing tag-digital-marketing tag-digital-marketing-agency tag-digital-marketing-ahmedabad tag-digital-marketing-experts tag-seo-services tag-social-media-marketing" role="listitem">
				<a aria-hidden="true" class="elementor-post__thumbnail__link" href="/blog/digital-marketing-experts-in-ahmedabad-transforming-businesses-with-strategy" tabindex="-1">
			<div class="elementor-post__thumbnail"><img alt="Transforming businesses with strategy" loading="lazy" decoding="async" width="1536" height="1024" class="attachment-full size-full wp-image-23529" srcset="/wp-content/uploads/2025/09/Transforming-Businesses-with-Strategy.webp 1536w, /wp-content/uploads/2025/09/Transforming-Businesses-with-Strategy-300x200.webp 300w, /wp-content/uploads/2025/09/Transforming-Businesses-with-Strategy-1024x683.webp 1024w, /wp-content/uploads/2025/09/Transforming-Businesses-with-Strategy-768x512.webp 768w, /wp-content/uploads/2025/09/Transforming-Businesses-with-Strategy-350x233.webp 350w" sizes="(max-width: 1536px) 100vw, 1536px" src="/wp-content/uploads/2025/09/Transforming-Businesses-with-Strategy.webp"></div>
		</a>
				<div class="elementor-post__text">
				<h3 class="elementor-post__title">
			<a href="/blog/digital-marketing-experts-in-ahmedabad-transforming-businesses-with-strategy">
				Digital Marketing Experts in Ahmedabad – Transforming Businesses with Strategy			</a>
		</h3>
				<div class="elementor-post__meta-data">
					<span class="elementor-post-date">
			September 18, 2025		</span>
				</div>
				<div class="elementor-post__excerpt">
			<p>Online visibility has become must in today&#8217;s digital world, it is no longer an option for businesses to survive. They use the services of professionals to be able to do this. The companies seeking the</p>
		</div>
		
		<a class="elementor-post__read-more" href="/blog/digital-marketing-experts-in-ahmedabad-transforming-businesses-with-strategy" aria-label="Read more about Digital Marketing Experts in Ahmedabad – Transforming Businesses with Strategy" tabindex="-1">
					</a>

				</div>
				</article>
				<article class="elementor-post elementor-grid-item post-20352 post type-post status-publish format-standard has-post-thumbnail hentry category-e-commerce tag-best-ppc-company-in-ahmedabad tag-google-ads-services-ahmedabad tag-paid-advertising-services-ahmedabad tag-performance-marketing-services-ahmedabad tag-ppc-management-services-ahmedabad tag-ppc-services-in-ahmedabad tag-targeted-advertising-ahmedabad" role="listitem">
				<a aria-hidden="true" class="elementor-post__thumbnail__link" href="/blog/ppc-services-in-ahmedabad-driving-results-with-targeted-advertising" tabindex="-1">
			<div class="elementor-post__thumbnail"><img alt="Ppc services" loading="lazy" decoding="async" width="1536" height="1024" class="attachment-full size-full wp-image-20436" srcset="/wp-content/uploads/2025/09/PPC-SERVICES.webp 1536w, /wp-content/uploads/2025/09/PPC-SERVICES-300x200.webp 300w, /wp-content/uploads/2025/09/PPC-SERVICES-1024x683.webp 1024w, /wp-content/uploads/2025/09/PPC-SERVICES-768x512.webp 768w, /wp-content/uploads/2025/09/PPC-SERVICES-350x233.webp 350w" sizes="(max-width: 1536px) 100vw, 1536px" src="/wp-content/uploads/2025/09/PPC-SERVICES.webp"></div>
		</a>
				<div class="elementor-post__text">
				<h3 class="elementor-post__title">
			<a href="/blog/ppc-services-in-ahmedabad-driving-results-with-targeted-advertising">
				PPC Services in Ahmedabad: Driving Results with Targeted Advertising			</a>
		</h3>
				<div class="elementor-post__meta-data">
					<span class="elementor-post-date">
			September 3, 2025		</span>
				</div>
				<div class="elementor-post__excerpt">
			<p>Digital marketing is no longer optional for businesses that aim to expand their horizons. Of all the strategies, Pay-Per-Click advertising stands tall as it provides quick and practicable outcomes. Collaborating with a professional agency that</p>
		</div>
		
		<a class="elementor-post__read-more" href="/blog/ppc-services-in-ahmedabad-driving-results-with-targeted-advertising" aria-label="Read more about PPC Services in Ahmedabad: Driving Results with Targeted Advertising" tabindex="-1">
					</a>

				</div>
				</article>
				<article class="elementor-post elementor-grid-item post-20252 post type-post status-publish format-standard has-post-thumbnail hentry category-e-commerce tag-best-ecommerce-developers-ahmedabad tag-custom-ecommerce-solutions-ahmedabad tag-ecommerce-experts-ahmedabad tag-ecommerce-website-design-ahmedabad tag-ecommerce-website-development-ahmedabad tag-online-store-development-ahmedabad tag-smarter-online-stores-ahmedabad" role="listitem">
				<a aria-hidden="true" class="elementor-post__thumbnail__link" href="/blog/e-commerce-website-development-ahmedabad-building-smarter-online-stores" tabindex="-1">
			<div class="elementor-post__thumbnail"><img loading="lazy" decoding="async" width="1536" height="1024" class="attachment-full size-full wp-image-20413" alt="E- COMMERCE" srcset="/wp-content/uploads/2025/09/E-COMMERCE.webp 1536w, /wp-content/uploads/2025/09/E-COMMERCE-300x200.webp 300w, /wp-content/uploads/2025/09/E-COMMERCE-1024x683.webp 1024w, /wp-content/uploads/2025/09/E-COMMERCE-768x512.webp 768w, /wp-content/uploads/2025/09/E-COMMERCE-350x233.webp 350w" sizes="(max-width: 1536px) 100vw, 1536px" src="/wp-content/uploads/2025/09/E-COMMERCE.webp"></div>
		</a>
				<div class="elementor-post__text">
				<h3 class="elementor-post__title">
			<a href="/blog/e-commerce-website-development-ahmedabad-building-smarter-online-stores">
				E-commerce Website Development Ahmedabad: Building Smarter Online Stores			</a>
		</h3>
				<div class="elementor-post__meta-data">
					<span class="elementor-post-date">
			September 3, 2025		</span>
				</div>
				<div class="elementor-post__excerpt">
			<p>The growth of online shopping has completely changed the flow of business practices. Thus, it has become necessary for businesses to have an impact e-commerce site to have a sustainable success rate. Companies working with</p>
		</div>
		
		<a class="elementor-post__read-more" href="/blog/e-commerce-website-development-ahmedabad-building-smarter-online-stores" aria-label="Read more about E-commerce Website Development Ahmedabad: Building Smarter Online Stores" tabindex="-1">
					</a>

				</div>
				</article>
				<article class="elementor-post elementor-grid-item post-20095 post type-post status-publish format-standard has-post-thumbnail hentry category-e-commerce category-branding tag-ahmedabad-seo-services tag-best-seo-company-ahmedabad tag-digital-marketing-services-ahmedabad tag-local-seo-ahmedabad tag-professional-seo-services-ahmedabad tag-proven-seo-strategy-ahmedabad tag-reliable-seo-services-ahmedabad tag-seo-agency-ahmedabad tag-seo-services-in-ahmedabad" role="listitem">
				<a aria-hidden="true" class="elementor-post__thumbnail__link" href="/blog/seo-services-in-ahmedabad-proven-strategy-predictable-results" tabindex="-1">
			<div class="elementor-post__thumbnail"><img alt="Seo services" loading="lazy" decoding="async" width="1364" height="890" class="attachment-full size-full wp-image-20339" srcset="/wp-content/uploads/2025/09/SEO-SERVICES-e1756904314523.webp 1364w, /wp-content/uploads/2025/09/SEO-SERVICES-e1756904314523-300x196.webp 300w, /wp-content/uploads/2025/09/SEO-SERVICES-e1756904314523-1024x668.webp 1024w, /wp-content/uploads/2025/09/SEO-SERVICES-e1756904314523-768x501.webp 768w, /wp-content/uploads/2025/09/SEO-SERVICES-e1756904314523-350x228.webp 350w" sizes="(max-width: 1364px) 100vw, 1364px" src="/wp-content/uploads/2025/09/SEO-SERVICES-e1756904314523.webp"></div>
		</a>
				<div class="elementor-post__text">
				<h3 class="elementor-post__title">
			<a href="/blog/seo-services-in-ahmedabad-proven-strategy-predictable-results">
				SEO Services in Ahmedabad: Proven Strategy, Predictable Results			</a>
		</h3>
				<div class="elementor-post__meta-data">
					<span class="elementor-post-date">
			September 2, 2025		</span>
				</div>
				<div class="elementor-post__excerpt">
			<p>If you want to grow at a good rate in Gujarat&#8217;s tough digital field, SEO in Ahmedabad is the strong force that keeps the right people coming. This guide talks about prices, worth, and usual</p>
		</div>
		
		<a class="elementor-post__read-more" href="/blog/seo-services-in-ahmedabad-proven-strategy-predictable-results" aria-label="Read more about SEO Services in Ahmedabad: Proven Strategy, Predictable Results" tabindex="-1">
					</a>

				</div>
				</article>
				<article class="elementor-post elementor-grid-item post-20002 post type-post status-publish format-standard has-post-thumbnail hentry category-e-commerce category-branding tag-ai-tools-for-digital-marketing-2025 tag-best-digital-marketing-tools-2025 tag-content-marketing-tools-2025 tag-digital-marketing-tools-2025 tag-essential-digital-marketing-tools tag-marketing-automation-tools-2025 tag-seo-tools-2025 tag-social-media-marketing-tools-2025 tag-top-marketing-tools-2025" role="listitem">
				<a aria-hidden="true" class="elementor-post__thumbnail__link" href="/blog/top-5-essential-tools-for-digital-marketing-success-in-2025" tabindex="-1">
			<div class="elementor-post__thumbnail"><img alt="Top essential tool" loading="lazy" decoding="async" width="1536" height="1024" class="attachment-full size-full wp-image-20259" srcset="/wp-content/uploads/2025/09/TOP-5-ESSENTIAL-TOOL.webp 1536w, /wp-content/uploads/2025/09/TOP-5-ESSENTIAL-TOOL-300x200.webp 300w, /wp-content/uploads/2025/09/TOP-5-ESSENTIAL-TOOL-1024x683.webp 1024w, /wp-content/uploads/2025/09/TOP-5-ESSENTIAL-TOOL-768x512.webp 768w, /wp-content/uploads/2025/09/TOP-5-ESSENTIAL-TOOL-350x233.webp 350w" sizes="(max-width: 1536px) 100vw, 1536px" src="/wp-content/uploads/2025/09/TOP-5-ESSENTIAL-TOOL.webp"></div>
		</a>
				<div class="elementor-post__text">
				<h3 class="elementor-post__title">
			<a href="/blog/top-5-essential-tools-for-digital-marketing-success-in-2025">
				Top 5 Essential Tools for Digital Marketing Success in 2025			</a>
		</h3>
				<div class="elementor-post__meta-data">
					<span class="elementor-post-date">
			September 1, 2025		</span>
				</div>
				<div class="elementor-post__excerpt">
			<p>Why Tools Matter in Digital Marketing Digital marketing moves fast and is super competitive. Businesses don&#8217;t just use old-school ads anymore to get to people. Instead, they&#8217;re using all kinds of online tricks with special</p>
		</div>
		
		<a class="elementor-post__read-more" href="/blog/top-5-essential-tools-for-digital-marketing-success-in-2025" aria-label="Read more about Top 5 Essential Tools for Digital Marketing Success in 2025" tabindex="-1">
					</a>

				</div>
				</article>
				<article class="elementor-post elementor-grid-item post-19604 post type-post status-publish format-standard has-post-thumbnail hentry category-e-commerce tag-13utopia-email-marketing-solutions tag-best-email-marketing-services-india tag-boost-business-growth-with-email-marketing tag-direct-growth-with-email-campaigns tag-email-marketing-for-businesses-in-ahmedabad tag-email-marketing-in-ahmedabad tag-email-marketing-services-in-ahmedabad tag-email-marketing-strategies" role="listitem">
				<a aria-hidden="true" class="elementor-post__thumbnail__link" href="/blog/email-marketing-ahmedabad-growth" tabindex="-1">
			<div class="elementor-post__thumbnail"><img loading="lazy" decoding="async" width="1536" height="1024" class="attachment-full size-full wp-image-19838" alt="EMAIL MARKETING" srcset="/wp-content/uploads/2025/08/EMAIL-MARKETING.webp 1536w, /wp-content/uploads/2025/08/EMAIL-MARKETING-300x200.webp 300w, /wp-content/uploads/2025/08/EMAIL-MARKETING-1024x683.webp 1024w, /wp-content/uploads/2025/08/EMAIL-MARKETING-768x512.webp 768w, /wp-content/uploads/2025/08/EMAIL-MARKETING-350x233.webp 350w" sizes="(max-width: 1536px) 100vw, 1536px" src="/wp-content/uploads/2025/08/EMAIL-MARKETING.webp"></div>
		</a>
				<div class="elementor-post__text">
				<h3 class="elementor-post__title">
			<a href="/blog/email-marketing-ahmedabad-growth">
				Email Marketing in Ahmedabad: Unlock Direct Growth with 13Utopia			</a>
		</h3>
				<div class="elementor-post__meta-data">
					<span class="elementor-post-date">
			August 6, 2025		</span>
				</div>
				<div class="elementor-post__excerpt">
			<p>Email Marketing persists as perennial within the constantly changing digital marketing field. Regardless if you are a fledgling start-up or a prosperous enterprise within Ahmedabad, forging impactful bonds with your audience through their inbox is</p>
		</div>
		
		<a class="elementor-post__read-more" href="/blog/email-marketing-ahmedabad-growth" aria-label="Read more about Email Marketing in Ahmedabad: Unlock Direct Growth with 13Utopia" tabindex="-1">
					</a>

				</div>
				</article>
				</div>
		
						</div>
				</div>
				</div>
				</div>
		<div class="elementor-element elementor-element-2d123fa e-con-full elementor-hidden-widescreen elementor-hidden-desktop elementor-hidden-laptop e-flex wcf-starter-animations-none e-con e-parent" data-id="2d123fa" data-element_type="container" data-e-type="container" data-settings="{&quot;wcf_enable_cursor_hover_effect_text&quot;:&quot;View&quot;}">
		<div class="elementor-element elementor-element-04bd2a1 e-con-full e-flex wcf-starter-animations-none e-con e-child" data-id="04bd2a1" data-element_type="container" data-e-type="container" data-settings="{&quot;wcf_enable_cursor_hover_effect_text&quot;:&quot;View&quot;}">
				<div class="elementor-element elementor-element-89fa042 elementor-widget-mobile__width-initial elementor-grid-3 elementor-grid-tablet-2 elementor-grid-mobile-1 elementor-posts--thumbnail-top elementor-widget elementor-widget-posts" data-id="89fa042" data-element_type="widget" data-e-type="widget" data-settings="{&quot;classic_row_gap_mobile&quot;:{&quot;unit&quot;:&quot;em&quot;,&quot;size&quot;:4,&quot;sizes&quot;:[]},&quot;classic_columns&quot;:&quot;3&quot;,&quot;classic_columns_tablet&quot;:&quot;2&quot;,&quot;classic_columns_mobile&quot;:&quot;1&quot;,&quot;classic_row_gap&quot;:{&quot;unit&quot;:&quot;px&quot;,&quot;size&quot;:35,&quot;sizes&quot;:[]},&quot;classic_row_gap_widescreen&quot;:{&quot;unit&quot;:&quot;px&quot;,&quot;size&quot;:&quot;&quot;,&quot;sizes&quot;:[]},&quot;classic_row_gap_laptop&quot;:{&quot;unit&quot;:&quot;px&quot;,&quot;size&quot;:&quot;&quot;,&quot;sizes&quot;:[]},&quot;classic_row_gap_tablet_extra&quot;:{&quot;unit&quot;:&quot;px&quot;,&quot;size&quot;:&quot;&quot;,&quot;sizes&quot;:[]},&quot;classic_row_gap_tablet&quot;:{&quot;unit&quot;:&quot;px&quot;,&quot;size&quot;:&quot;&quot;,&quot;sizes&quot;:[]},&quot;classic_row_gap_mobile_extra&quot;:{&quot;unit&quot;:&quot;px&quot;,&quot;size&quot;:&quot;&quot;,&quot;sizes&quot;:[]}}" data-widget_type="posts.classic">
				<div class="elementor-widget-container">
							<div class="elementor-posts-container elementor-posts elementor-posts--skin-classic elementor-grid" role="list">
				<article class="elementor-post elementor-grid-item post-25076 post type-post status-publish format-standard has-post-thumbnail hentry category-e-commerce tag-brand-image-protection tag-brand-trust tag-business-growth-strategies tag-customer-retention-strategies tag-customer-review-management tag-digital-marketing-for-businesses tag-digital-reputation-management tag-online-brand-reputation tag-online-reputation-management-orm tag-reputation-marketing" role="listitem">
				<a aria-hidden="true" class="elementor-post__thumbnail__link" href="/blog/why-online-reputation-management-is-essential-for-modern-businesses" tabindex="-1">
			<div class="elementor-post__thumbnail"><img loading="lazy" decoding="async" decoding="async" width="1536" height="1024" class="attachment-full size-full wp-image-25186" alt="Online reputation management for modern businesses" srcset="/wp-content/uploads/2025/12/Online-Reputation-Management.webp 1536w, /wp-content/uploads/2025/12/Online-Reputation-Management-300x200.webp 300w, /wp-content/uploads/2025/12/Online-Reputation-Management-1024x683.webp 1024w, /wp-content/uploads/2025/12/Online-Reputation-Management-768x512.webp 768w, /wp-content/uploads/2025/12/Online-Reputation-Management-350x233.webp 350w" sizes="(max-width: 1536px) 100vw, 1536px" src="/wp-content/uploads/2025/12/Online-Reputation-Management.webp"></div>
		</a>
				<div class="elementor-post__text">
				<h3 class="elementor-post__title">
			<a href="/blog/why-online-reputation-management-is-essential-for-modern-businesses">
				Why Online Reputation Management Is Essential for Modern Businesses			</a>
		</h3>
				<div class="elementor-post__meta-data">
					<span class="elementor-post-date">
			December 1, 2025		</span>
				</div>
				<div class="elementor-post__excerpt">
			<p>In today&#8217;s battle for the online market, the question is, &#8220;why do I need online reputation management?&#8221; Your online reputation is your most valuable asset</p>
		</div>
		
		<a class="elementor-post__read-more" href="/blog/why-online-reputation-management-is-essential-for-modern-businesses" aria-label="Read more about Why Online Reputation Management Is Essential for Modern Businesses" tabindex="-1">
					</a>

				</div>
				</article>
				<article class="elementor-post elementor-grid-item post-24887 post type-post status-publish format-standard has-post-thumbnail hentry category-e-commerce tag-3d-advertising tag-brand-advertising tag-cgi-advertising tag-cgi-marketing tag-computergenerated-imagery tag-digital-advertising-trends tag-future-of-advertising tag-marketing-innovation tag-visual-storytelling" role="listitem">
				<a aria-hidden="true" class="elementor-post__thumbnail__link" href="/blog/the-future-of-advertising-why-brands-are-turning-to-cgi" tabindex="-1">
			<div class="elementor-post__thumbnail"><img loading="lazy" decoding="async" alt="Brands are turning to cgi" decoding="async" width="1536" height="1024" class="attachment-full size-full wp-image-25279" srcset="/wp-content/uploads/2025/12/Brands-Are-Turning-to-CGI.webp 1536w, /wp-content/uploads/2025/12/Brands-Are-Turning-to-CGI-300x200.webp 300w, /wp-content/uploads/2025/12/Brands-Are-Turning-to-CGI-1024x683.webp 1024w, /wp-content/uploads/2025/12/Brands-Are-Turning-to-CGI-768x512.webp 768w, /wp-content/uploads/2025/12/Brands-Are-Turning-to-CGI-350x233.webp 350w" sizes="(max-width: 1536px) 100vw, 1536px" src="/wp-content/uploads/2025/12/Brands-Are-Turning-to-CGI.webp"></div>
		</a>
				<div class="elementor-post__text">
				<h3 class="elementor-post__title">
			<a href="/blog/the-future-of-advertising-why-brands-are-turning-to-cgi">
				The Future of Advertising: Why Brands Are Turning to CGI			</a>
		</h3>
				<div class="elementor-post__meta-data">
					<span class="elementor-post-date">
			December 1, 2025		</span>
				</div>
				<div class="elementor-post__excerpt">
			<p>The rise of digital media has led to myriad novel advertising techniques, leaving brands asking themselves why they should pursue CGI work as trends and</p>
		</div>
		
		<a class="elementor-post__read-more" href="/blog/the-future-of-advertising-why-brands-are-turning-to-cgi" aria-label="Read more about The Future of Advertising: Why Brands Are Turning to CGI" tabindex="-1">
					</a>

				</div>
				</article>
				<article class="elementor-post elementor-grid-item post-24711 post type-post status-publish format-standard has-post-thumbnail hentry category-e-commerce tag-13-utopia tag-customer-engagement tag-customer-relationships tag-customer-retention tag-email-automation tag-email-campaigns tag-email-marketing tag-email-strategy tag-marketing-tips tag-personalized-emails" role="listitem">
				<a aria-hidden="true" class="elementor-post__thumbnail__link" href="/blog/the-role-of-email-marketing-in-building-lasting-customer-relationships" tabindex="-1">
			<div class="elementor-post__thumbnail"><img loading="lazy" decoding="async" width="1536" height="1024" class="attachment-full size-full wp-image-24860" alt="The Role of Email Marketing" srcset="/wp-content/uploads/2025/11/The-Role-of-Email-Marketing.webp 1536w, /wp-content/uploads/2025/11/The-Role-of-Email-Marketing-300x200.webp 300w, /wp-content/uploads/2025/11/The-Role-of-Email-Marketing-1024x683.webp 1024w, /wp-content/uploads/2025/11/The-Role-of-Email-Marketing-768x512.webp 768w, /wp-content/uploads/2025/11/The-Role-of-Email-Marketing-350x233.webp 350w" sizes="(max-width: 1536px) 100vw, 1536px" src="/wp-content/uploads/2025/11/The-Role-of-Email-Marketing.webp"></div>
		</a>
				<div class="elementor-post__text">
				<h3 class="elementor-post__title">
			<a href="/blog/the-role-of-email-marketing-in-building-lasting-customer-relationships">
				The Role of Email Marketing in Building Lasting Customer Relationships			</a>
		</h3>
				<div class="elementor-post__meta-data">
					<span class="elementor-post-date">
			November 27, 2025		</span>
				</div>
				<div class="elementor-post__excerpt">
			<p>In today&#8217;s fast-paced digital world, for businesses it is more important than ever to focus on building long-term relationships with customers through the use of</p>
		</div>
		
		<a class="elementor-post__read-more" href="/blog/the-role-of-email-marketing-in-building-lasting-customer-relationships" aria-label="Read more about The Role of Email Marketing in Building Lasting Customer Relationships" tabindex="-1">
					</a>

				</div>
				</article>
				<article class="elementor-post elementor-grid-item post-24447 post type-post status-publish format-standard has-post-thumbnail hentry category-e-commerce tag-13-utopia tag-3d-animation-for-brands tag-brand-storytelling tag-cgi-videos tag-content-marketing tag-digital-era-branding tag-digital-marketing tag-video-marketing" role="listitem">
				<a aria-hidden="true" class="elementor-post__thumbnail__link" href="/blog/how-cgi-videos-transform-brand-storytelling-in-the-digital-era" tabindex="-1">
			<div class="elementor-post__thumbnail"><img alt="Cgi videos transform brand storytelling" loading="lazy" decoding="async" width="1536" height="1024" class="attachment-full size-full wp-image-24604" srcset="/wp-content/uploads/2025/11/CGI-Videos-Transform-Brand-Storytelling.webp 1536w, /wp-content/uploads/2025/11/CGI-Videos-Transform-Brand-Storytelling-300x200.webp 300w, /wp-content/uploads/2025/11/CGI-Videos-Transform-Brand-Storytelling-1024x683.webp 1024w, /wp-content/uploads/2025/11/CGI-Videos-Transform-Brand-Storytelling-768x512.webp 768w, /wp-content/uploads/2025/11/CGI-Videos-Transform-Brand-Storytelling-350x233.webp 350w" sizes="(max-width: 1536px) 100vw, 1536px" src="/wp-content/uploads/2025/11/CGI-Videos-Transform-Brand-Storytelling.webp"></div>
		</a>
				<div class="elementor-post__text">
				<h3 class="elementor-post__title">
			<a href="/blog/how-cgi-videos-transform-brand-storytelling-in-the-digital-era">
				How CGI Videos Transform Brand Storytelling in the Digital Era			</a>
		</h3>
				<div class="elementor-post__meta-data">
					<span class="elementor-post-date">
			November 8, 2025		</span>
				</div>
				<div class="elementor-post__excerpt">
			<p>Brand storytelling and CGI videos have become the hottest topic in the digital world; in the fast-paced highly visual online space, computer-generated imagery (CGI) has</p>
		</div>
		
		<a class="elementor-post__read-more" href="/blog/how-cgi-videos-transform-brand-storytelling-in-the-digital-era" aria-label="Read more about How CGI Videos Transform Brand Storytelling in the Digital Era" tabindex="-1">
					</a>

				</div>
				</article>
				<article class="elementor-post elementor-grid-item post-24047 post type-post status-publish format-standard has-post-thumbnail hentry category-e-commerce tag-13-utopia tag-ahmedabad-web-agency tag-engaging-digital-experiences tag-interactive-web-design tag-modern-web-experiences tag-user-centred-web-design tag-web-design tag-web-design-gujarat tag-web-development-gujarat" role="listitem">
				<a aria-hidden="true" class="elementor-post__thumbnail__link" href="/blog/interactive-web-design-creating-engaging-digital-experiences-for-modern-users" tabindex="-1">
			<div class="elementor-post__thumbnail"><img alt="Interactive web design creating engaging digital experiences for modern users" loading="lazy" decoding="async" width="1536" height="1024" class="attachment-full size-full wp-image-24234" srcset="/wp-content/uploads/2025/11/Interactive-Web-Design-Creating-Engaging-Digital-Experiences-for-Modern-Users.webp 1536w, /wp-content/uploads/2025/11/Interactive-Web-Design-Creating-Engaging-Digital-Experiences-for-Modern-Users-300x200.webp 300w, /wp-content/uploads/2025/11/Interactive-Web-Design-Creating-Engaging-Digital-Experiences-for-Modern-Users-1024x683.webp 1024w, /wp-content/uploads/2025/11/Interactive-Web-Design-Creating-Engaging-Digital-Experiences-for-Modern-Users-768x512.webp 768w, /wp-content/uploads/2025/11/Interactive-Web-Design-Creating-Engaging-Digital-Experiences-for-Modern-Users-350x233.webp 350w" sizes="(max-width: 1536px) 100vw, 1536px" src="/wp-content/uploads/2025/11/Interactive-Web-Design-Creating-Engaging-Digital-Experiences-for-Modern-Users.webp"></div>
		</a>
				<div class="elementor-post__text">
				<h3 class="elementor-post__title">
			<a href="/blog/interactive-web-design-creating-engaging-digital-experiences-for-modern-users">
				Interactive Web Design: Creating Engaging Digital Experiences for Modern Users			</a>
		</h3>
				<div class="elementor-post__meta-data">
					<span class="elementor-post-date">
			November 5, 2025		</span>
				</div>
				<div class="elementor-post__excerpt">
			<p>Interactive Web Design has become the foundation of today&#8217;s digital-first environment. A static website just won&#8217;t cut it for us anymore. Today&#8217;s users interact, personalize,</p>
		</div>
		
		<a class="elementor-post__read-more" href="/blog/interactive-web-design-creating-engaging-digital-experiences-for-modern-users" aria-label="Read more about Interactive Web Design: Creating Engaging Digital Experiences for Modern Users" tabindex="-1">
					</a>

				</div>
				</article>
				<article class="elementor-post elementor-grid-item post-23899 post type-post status-publish format-standard has-post-thumbnail hentry category-e-commerce tag-13-utopia tag-brand-design tag-brand-identity tag-brand-strategy tag-branding-trends tag-innovative-design tag-logo-design tag-modern-branding tag-visual-identity" role="listitem">
				<a aria-hidden="true" class="elementor-post__thumbnail__link" href="/blog/innovative-brand-design-shaping-the-future-of-modern-branding" tabindex="-1">
			<div class="elementor-post__thumbnail"><img alt="Innovative brand design shaping the future of modern branding" loading="lazy" decoding="async" width="1536" height="1024" class="attachment-full size-full wp-image-24361" srcset="/wp-content/uploads/2025/11/Innovative-Brand-Design-Shaping-the-Future-of-Modern-Branding.webp 1536w, /wp-content/uploads/2025/11/Innovative-Brand-Design-Shaping-the-Future-of-Modern-Branding-300x200.webp 300w, /wp-content/uploads/2025/11/Innovative-Brand-Design-Shaping-the-Future-of-Modern-Branding-1024x683.webp 1024w, /wp-content/uploads/2025/11/Innovative-Brand-Design-Shaping-the-Future-of-Modern-Branding-768x512.webp 768w, /wp-content/uploads/2025/11/Innovative-Brand-Design-Shaping-the-Future-of-Modern-Branding-350x233.webp 350w" sizes="(max-width: 1536px) 100vw, 1536px" src="/wp-content/uploads/2025/11/Innovative-Brand-Design-Shaping-the-Future-of-Modern-Branding.webp"></div>
		</a>
				<div class="elementor-post__text">
				<h3 class="elementor-post__title">
			<a href="/blog/innovative-brand-design-shaping-the-future-of-modern-branding">
				Innovative Brand Design: Shaping the Future of Modern Branding			</a>
		</h3>
				<div class="elementor-post__meta-data">
					<span class="elementor-post-date">
			November 5, 2025		</span>
				</div>
				<div class="elementor-post__excerpt">
			<p>Innovative Brand Design has become the centerpiece of the change that made visual identity an indispensable part of the need to stand out in the</p>
		</div>
		
		<a class="elementor-post__read-more" href="/blog/innovative-brand-design-shaping-the-future-of-modern-branding" aria-label="Read more about Innovative Brand Design: Shaping the Future of Modern Branding" tabindex="-1">
					</a>

				</div>
				</article>
				<article class="elementor-post elementor-grid-item post-23700 post type-post status-publish format-standard has-post-thumbnail hentry category-e-commerce tag-13-utopia tag-brand-building-gujarat tag-brand-engagement tag-digital-influence-gujarat tag-digital-marketing-gujarat tag-gujarat-digital-marketing tag-online-presence-growth tag-social-media-agency-ahmedabad tag-social-media-experts-gujarat tag-social-media-strategy" role="listitem">
				<a aria-hidden="true" class="elementor-post__thumbnail__link" href="/blog/social-media-experts-in-gujarat-building-brands-with-digital-influence" tabindex="-1">
			<div class="elementor-post__thumbnail"><img alt="Social media experts in gujarat" loading="lazy" decoding="async" width="1536" height="1024" class="attachment-full size-full wp-image-23830" srcset="/wp-content/uploads/2025/09/Social-Media-Experts-in-Gujarat.webp 1536w, /wp-content/uploads/2025/09/Social-Media-Experts-in-Gujarat-300x200.webp 300w, /wp-content/uploads/2025/09/Social-Media-Experts-in-Gujarat-1024x683.webp 1024w, /wp-content/uploads/2025/09/Social-Media-Experts-in-Gujarat-768x512.webp 768w, /wp-content/uploads/2025/09/Social-Media-Experts-in-Gujarat-350x233.webp 350w" sizes="(max-width: 1536px) 100vw, 1536px" src="/wp-content/uploads/2025/09/Social-Media-Experts-in-Gujarat.webp"></div>
		</a>
				<div class="elementor-post__text">
				<h3 class="elementor-post__title">
			<a href="/blog/social-media-experts-in-gujarat-building-brands-with-digital-influence">
				Social Media Experts in Gujarat – Building Brands with Digital Influence			</a>
		</h3>
				<div class="elementor-post__meta-data">
					<span class="elementor-post-date">
			September 25, 2025		</span>
				</div>
				<div class="elementor-post__excerpt">
			<p>In the current digital landscape, social platforms are a force that businesses have to overlook at their own peril. Social channels ranging from Facebook and Instagram to LinkedIn and YouTube, have become the means of</p>
		</div>
		
		<a class="elementor-post__read-more" href="/blog/social-media-experts-in-gujarat-building-brands-with-digital-influence" aria-label="Read more about Social Media Experts in Gujarat – Building Brands with Digital Influence" tabindex="-1">
					</a>

				</div>
				</article>
				<article class="elementor-post elementor-grid-item post-23577 post type-post status-publish format-standard has-post-thumbnail hentry category-e-commerce tag-google-business-profile-optimization tag-increase-local-visibility tag-local-business-seo tag-local-citations tag-local-content-marketing tag-local-seo-services tag-reputation-management tag-seo-for-small-businesses" role="listitem">
				<a aria-hidden="true" class="elementor-post__thumbnail__link" href="/blog/local-seo-services-driving-visibility-for-local-businesses" tabindex="-1">
			<div class="elementor-post__thumbnail"><img loading="lazy" decoding="async" width="1536" height="1024" class="attachment-full size-full wp-image-23682" alt="LOCAL SEO SERVICES" srcset="/wp-content/uploads/2025/09/LOCAL-SEO-SERVICES.webp 1536w, /wp-content/uploads/2025/09/LOCAL-SEO-SERVICES-300x200.webp 300w, /wp-content/uploads/2025/09/LOCAL-SEO-SERVICES-1024x683.webp 1024w, /wp-content/uploads/2025/09/LOCAL-SEO-SERVICES-768x512.webp 768w, /wp-content/uploads/2025/09/LOCAL-SEO-SERVICES-350x233.webp 350w" sizes="(max-width: 1536px) 100vw, 1536px" src="/wp-content/uploads/2025/09/LOCAL-SEO-SERVICES.webp"></div>
		</a>
				<div class="elementor-post__text">
				<h3 class="elementor-post__title">
			<a href="/blog/local-seo-services-driving-visibility-for-local-businesses">
				Local SEO Services – Driving Visibility for Local Businesses			</a>
		</h3>
				<div class="elementor-post__meta-data">
					<span class="elementor-post-date">
			September 22, 2025		</span>
				</div>
				<div class="elementor-post__excerpt">
			<p>In the retail world of today, which is highly competitive and has the power of the Web, being visible online is something that can either make a business or break it. For small and medium</p>
		</div>
		
		<a class="elementor-post__read-more" href="/blog/local-seo-services-driving-visibility-for-local-businesses" aria-label="Read more about Local SEO Services – Driving Visibility for Local Businesses" tabindex="-1">
					</a>

				</div>
				</article>
				<article class="elementor-post elementor-grid-item post-23473 post type-post status-publish format-standard has-post-thumbnail hentry category-e-commerce tag-ahmedabad-marketing tag-content-marketing tag-digital-marketing tag-digital-marketing-agency tag-digital-marketing-ahmedabad tag-digital-marketing-experts tag-seo-services tag-social-media-marketing" role="listitem">
				<a aria-hidden="true" class="elementor-post__thumbnail__link" href="/blog/digital-marketing-experts-in-ahmedabad-transforming-businesses-with-strategy" tabindex="-1">
			<div class="elementor-post__thumbnail"><img alt="Transforming businesses with strategy" loading="lazy" decoding="async" width="1536" height="1024" class="attachment-full size-full wp-image-23529" srcset="/wp-content/uploads/2025/09/Transforming-Businesses-with-Strategy.webp 1536w, /wp-content/uploads/2025/09/Transforming-Businesses-with-Strategy-300x200.webp 300w, /wp-content/uploads/2025/09/Transforming-Businesses-with-Strategy-1024x683.webp 1024w, /wp-content/uploads/2025/09/Transforming-Businesses-with-Strategy-768x512.webp 768w, /wp-content/uploads/2025/09/Transforming-Businesses-with-Strategy-350x233.webp 350w" sizes="(max-width: 1536px) 100vw, 1536px" src="/wp-content/uploads/2025/09/Transforming-Businesses-with-Strategy.webp"></div>
		</a>
				<div class="elementor-post__text">
				<h3 class="elementor-post__title">
			<a href="/blog/digital-marketing-experts-in-ahmedabad-transforming-businesses-with-strategy">
				Digital Marketing Experts in Ahmedabad – Transforming Businesses with Strategy			</a>
		</h3>
				<div class="elementor-post__meta-data">
					<span class="elementor-post-date">
			September 18, 2025		</span>
				</div>
				<div class="elementor-post__excerpt">
			<p>Online visibility has become must in today&#8217;s digital world, it is no longer an option for businesses to survive. They use the services of professionals to be able to do this. The companies seeking the</p>
		</div>
		
		<a class="elementor-post__read-more" href="/blog/digital-marketing-experts-in-ahmedabad-transforming-businesses-with-strategy" aria-label="Read more about Digital Marketing Experts in Ahmedabad – Transforming Businesses with Strategy" tabindex="-1">
					</a>

				</div>
				</article>
				<article class="elementor-post elementor-grid-item post-20352 post type-post status-publish format-standard has-post-thumbnail hentry category-e-commerce tag-best-ppc-company-in-ahmedabad tag-google-ads-services-ahmedabad tag-paid-advertising-services-ahmedabad tag-performance-marketing-services-ahmedabad tag-ppc-management-services-ahmedabad tag-ppc-services-in-ahmedabad tag-targeted-advertising-ahmedabad" role="listitem">
				<a aria-hidden="true" class="elementor-post__thumbnail__link" href="/blog/ppc-services-in-ahmedabad-driving-results-with-targeted-advertising" tabindex="-1">
			<div class="elementor-post__thumbnail"><img alt="Ppc services" loading="lazy" decoding="async" width="1536" height="1024" class="attachment-full size-full wp-image-20436" srcset="/wp-content/uploads/2025/09/PPC-SERVICES.webp 1536w, /wp-content/uploads/2025/09/PPC-SERVICES-300x200.webp 300w, /wp-content/uploads/2025/09/PPC-SERVICES-1024x683.webp 1024w, /wp-content/uploads/2025/09/PPC-SERVICES-768x512.webp 768w, /wp-content/uploads/2025/09/PPC-SERVICES-350x233.webp 350w" sizes="(max-width: 1536px) 100vw, 1536px" src="/wp-content/uploads/2025/09/PPC-SERVICES.webp"></div>
		</a>
				<div class="elementor-post__text">
				<h3 class="elementor-post__title">
			<a href="/blog/ppc-services-in-ahmedabad-driving-results-with-targeted-advertising">
				PPC Services in Ahmedabad: Driving Results with Targeted Advertising			</a>
		</h3>
				<div class="elementor-post__meta-data">
					<span class="elementor-post-date">
			September 3, 2025		</span>
				</div>
				<div class="elementor-post__excerpt">
			<p>Digital marketing is no longer optional for businesses that aim to expand their horizons. Of all the strategies, Pay-Per-Click advertising stands tall as it provides quick and practicable outcomes. Collaborating with a professional agency that</p>
		</div>
		
		<a class="elementor-post__read-more" href="/blog/ppc-services-in-ahmedabad-driving-results-with-targeted-advertising" aria-label="Read more about PPC Services in Ahmedabad: Driving Results with Targeted Advertising" tabindex="-1">
					</a>

				</div>
				</article>
				<article class="elementor-post elementor-grid-item post-20252 post type-post status-publish format-standard has-post-thumbnail hentry category-e-commerce tag-best-ecommerce-developers-ahmedabad tag-custom-ecommerce-solutions-ahmedabad tag-ecommerce-experts-ahmedabad tag-ecommerce-website-design-ahmedabad tag-ecommerce-website-development-ahmedabad tag-online-store-development-ahmedabad tag-smarter-online-stores-ahmedabad" role="listitem">
				<a aria-hidden="true" class="elementor-post__thumbnail__link" href="/blog/e-commerce-website-development-ahmedabad-building-smarter-online-stores" tabindex="-1">
			<div class="elementor-post__thumbnail"><img loading="lazy" decoding="async" width="1536" height="1024" class="attachment-full size-full wp-image-20413" alt="E- COMMERCE" srcset="/wp-content/uploads/2025/09/E-COMMERCE.webp 1536w, /wp-content/uploads/2025/09/E-COMMERCE-300x200.webp 300w, /wp-content/uploads/2025/09/E-COMMERCE-1024x683.webp 1024w, /wp-content/uploads/2025/09/E-COMMERCE-768x512.webp 768w, /wp-content/uploads/2025/09/E-COMMERCE-350x233.webp 350w" sizes="(max-width: 1536px) 100vw, 1536px" src="/wp-content/uploads/2025/09/E-COMMERCE.webp"></div>
		</a>
				<div class="elementor-post__text">
				<h3 class="elementor-post__title">
			<a href="/blog/e-commerce-website-development-ahmedabad-building-smarter-online-stores">
				E-commerce Website Development Ahmedabad: Building Smarter Online Stores			</a>
		</h3>
				<div class="elementor-post__meta-data">
					<span class="elementor-post-date">
			September 3, 2025		</span>
				</div>
				<div class="elementor-post__excerpt">
			<p>The growth of online shopping has completely changed the flow of business practices. Thus, it has become necessary for businesses to have an impact e-commerce site to have a sustainable success rate. Companies working with</p>
		</div>
		
		<a class="elementor-post__read-more" href="/blog/e-commerce-website-development-ahmedabad-building-smarter-online-stores" aria-label="Read more about E-commerce Website Development Ahmedabad: Building Smarter Online Stores" tabindex="-1">
					</a>

				</div>
				</article>
				<article class="elementor-post elementor-grid-item post-20095 post type-post status-publish format-standard has-post-thumbnail hentry category-e-commerce category-branding tag-ahmedabad-seo-services tag-best-seo-company-ahmedabad tag-digital-marketing-services-ahmedabad tag-local-seo-ahmedabad tag-professional-seo-services-ahmedabad tag-proven-seo-strategy-ahmedabad tag-reliable-seo-services-ahmedabad tag-seo-agency-ahmedabad tag-seo-services-in-ahmedabad" role="listitem">
				<a aria-hidden="true" class="elementor-post__thumbnail__link" href="/blog/seo-services-in-ahmedabad-proven-strategy-predictable-results" tabindex="-1">
			<div class="elementor-post__thumbnail"><img alt="Seo services" loading="lazy" decoding="async" width="1364" height="890" class="attachment-full size-full wp-image-20339" srcset="/wp-content/uploads/2025/09/SEO-SERVICES-e1756904314523.webp 1364w, /wp-content/uploads/2025/09/SEO-SERVICES-e1756904314523-300x196.webp 300w, /wp-content/uploads/2025/09/SEO-SERVICES-e1756904314523-1024x668.webp 1024w, /wp-content/uploads/2025/09/SEO-SERVICES-e1756904314523-768x501.webp 768w, /wp-content/uploads/2025/09/SEO-SERVICES-e1756904314523-350x228.webp 350w" sizes="(max-width: 1364px) 100vw, 1364px" src="/wp-content/uploads/2025/09/SEO-SERVICES-e1756904314523.webp"></div>
		</a>
				<div class="elementor-post__text">
				<h3 class="elementor-post__title">
			<a href="/blog/seo-services-in-ahmedabad-proven-strategy-predictable-results">
				SEO Services in Ahmedabad: Proven Strategy, Predictable Results			</a>
		</h3>
				<div class="elementor-post__meta-data">
					<span class="elementor-post-date">
			September 2, 2025		</span>
				</div>
				<div class="elementor-post__excerpt">
			<p>If you want to grow at a good rate in Gujarat&#8217;s tough digital field, SEO in Ahmedabad is the strong force that keeps the right people coming. This guide talks about prices, worth, and usual</p>
		</div>
		
		<a class="elementor-post__read-more" href="/blog/seo-services-in-ahmedabad-proven-strategy-predictable-results" aria-label="Read more about SEO Services in Ahmedabad: Proven Strategy, Predictable Results" tabindex="-1">
					</a>

				</div>
				</article>
				<article class="elementor-post elementor-grid-item post-20002 post type-post status-publish format-standard has-post-thumbnail hentry category-e-commerce category-branding tag-ai-tools-for-digital-marketing-2025 tag-best-digital-marketing-tools-2025 tag-content-marketing-tools-2025 tag-digital-marketing-tools-2025 tag-essential-digital-marketing-tools tag-marketing-automation-tools-2025 tag-seo-tools-2025 tag-social-media-marketing-tools-2025 tag-top-marketing-tools-2025" role="listitem">
				<a aria-hidden="true" class="elementor-post__thumbnail__link" href="/blog/top-5-essential-tools-for-digital-marketing-success-in-2025" tabindex="-1">
			<div class="elementor-post__thumbnail"><img alt="Top essential tool" loading="lazy" decoding="async" width="1536" height="1024" class="attachment-full size-full wp-image-20259" srcset="/wp-content/uploads/2025/09/TOP-5-ESSENTIAL-TOOL.webp 1536w, /wp-content/uploads/2025/09/TOP-5-ESSENTIAL-TOOL-300x200.webp 300w, /wp-content/uploads/2025/09/TOP-5-ESSENTIAL-TOOL-1024x683.webp 1024w, /wp-content/uploads/2025/09/TOP-5-ESSENTIAL-TOOL-768x512.webp 768w, /wp-content/uploads/2025/09/TOP-5-ESSENTIAL-TOOL-350x233.webp 350w" sizes="(max-width: 1536px) 100vw, 1536px" src="/wp-content/uploads/2025/09/TOP-5-ESSENTIAL-TOOL.webp"></div>
		</a>
				<div class="elementor-post__text">
				<h3 class="elementor-post__title">
			<a href="/blog/top-5-essential-tools-for-digital-marketing-success-in-2025">
				Top 5 Essential Tools for Digital Marketing Success in 2025			</a>
		</h3>
				<div class="elementor-post__meta-data">
					<span class="elementor-post-date">
			September 1, 2025		</span>
				</div>
				<div class="elementor-post__excerpt">
			<p>Why Tools Matter in Digital Marketing Digital marketing moves fast and is super competitive. Businesses don&#8217;t just use old-school ads anymore to get to people. Instead, they&#8217;re using all kinds of online tricks with special</p>
		</div>
		
		<a class="elementor-post__read-more" href="/blog/top-5-essential-tools-for-digital-marketing-success-in-2025" aria-label="Read more about Top 5 Essential Tools for Digital Marketing Success in 2025" tabindex="-1">
					</a>

				</div>
				</article>
				<article class="elementor-post elementor-grid-item post-19604 post type-post status-publish format-standard has-post-thumbnail hentry category-e-commerce tag-13utopia-email-marketing-solutions tag-best-email-marketing-services-india tag-boost-business-growth-with-email-marketing tag-direct-growth-with-email-campaigns tag-email-marketing-for-businesses-in-ahmedabad tag-email-marketing-in-ahmedabad tag-email-marketing-services-in-ahmedabad tag-email-marketing-strategies" role="listitem">
				<a aria-hidden="true" class="elementor-post__thumbnail__link" href="/blog/email-marketing-ahmedabad-growth" tabindex="-1">
			<div class="elementor-post__thumbnail"><img loading="lazy" decoding="async" width="1536" height="1024" class="attachment-full size-full wp-image-19838" alt="EMAIL MARKETING" srcset="/wp-content/uploads/2025/08/EMAIL-MARKETING.webp 1536w, /wp-content/uploads/2025/08/EMAIL-MARKETING-300x200.webp 300w, /wp-content/uploads/2025/08/EMAIL-MARKETING-1024x683.webp 1024w, /wp-content/uploads/2025/08/EMAIL-MARKETING-768x512.webp 768w, /wp-content/uploads/2025/08/EMAIL-MARKETING-350x233.webp 350w" sizes="(max-width: 1536px) 100vw, 1536px" src="/wp-content/uploads/2025/08/EMAIL-MARKETING.webp"></div>
		</a>
				<div class="elementor-post__text">
				<h3 class="elementor-post__title">
			<a href="/blog/email-marketing-ahmedabad-growth">
				Email Marketing in Ahmedabad: Unlock Direct Growth with 13Utopia			</a>
		</h3>
				<div class="elementor-post__meta-data">
					<span class="elementor-post-date">
			August 6, 2025		</span>
				</div>
				<div class="elementor-post__excerpt">
			<p>Email Marketing persists as perennial within the constantly changing digital marketing field. Regardless if you are a fledgling start-up or a prosperous enterprise within Ahmedabad, forging impactful bonds with your audience through their inbox is</p>
		</div>
		
		<a class="elementor-post__read-more" href="/blog/email-marketing-ahmedabad-growth" aria-label="Read more about Email Marketing in Ahmedabad: Unlock Direct Growth with 13Utopia" tabindex="-1">
					</a>

				</div>
				</article>
				</div>
		
						</div>
				</div>
				</div>
				</div>
				</div>
		<style id="elementor-post-1386">.elementor-1386 .elementor-element.elementor-element-13729f5{--display:flex;--flex-direction:column;--container-widget-width:calc( ( 1 - var( --container-widget-flex-grow ) ) * 100% );--container-widget-height:initial;--container-widget-flex-grow:0;--container-widget-align-self:initial;--flex-wrap-mobile:wrap;--justify-content:center;--align-items:center;--margin-top:0px;--margin-bottom:0px;--margin-left:0px;--margin-right:0px;--padding-top:5vw;--padding-bottom:5vw;--padding-left:0vw;--padding-right:0vw;}.elementor-1386 .elementor-element.elementor-element-13729f5:not(.elementor-motion-effects-element-type-background), .elementor-1386 .elementor-element.elementor-element-13729f5 > .elementor-motion-effects-container > .elementor-motion-effects-layer{background-color:#121212;}.elementor-1386 .elementor-element.elementor-element-13729f5 .wcf-image-hover{background-image:none;}.elementor-1386 .elementor-element.elementor-element-708a3cc{--display:flex;--flex-direction:row;--container-widget-width:initial;--container-widget-height:100%;--container-widget-flex-grow:1;--container-widget-align-self:stretch;--flex-wrap-mobile:wrap;--margin-top:0px;--margin-bottom:0px;--margin-left:0px;--margin-right:0px;--padding-top:0px;--padding-bottom:0px;--padding-left:0px;--padding-right:0px;}.elementor-1386 .elementor-element.elementor-element-708a3cc .wcf-image-hover{background-image:none;}.elementor-1386 .elementor-element.elementor-element-7addd77d{--display:flex;--gap:2vw 2vw;--row-gap:2vw;--column-gap:2vw;--margin-top:0px;--margin-bottom:0px;--margin-left:0px;--margin-right:0px;--padding-top:0px;--padding-bottom:0px;--padding-left:0px;--padding-right:0px;}.elementor-1386 .elementor-element.elementor-element-7addd77d .wcf-image-hover{background-image:none;}.elementor-widget-wcf--site-logo .widget-image-caption{color:var( --e-global-color-text );font-family:var( --e-global-typography-text-font-family ), Sans-serif;font-weight:var( --e-global-typography-text-font-weight );}.elementor-1386 .elementor-element.elementor-element-1d8cd9d5 > .elementor-widget-container{margin:0px 0px 0px 0px;padding:0px 0px 0px 0px;}.elementor-1386 .elementor-element.elementor-element-1d8cd9d5 img{width:42%;}.elementor-1386 .elementor-element.elementor-element-6c579561 > .elementor-widget-container{margin:0px 0px 0px 0px;padding:0px 0px 0px 0px;}.elementor-1386 .elementor-element.elementor-element-6c579561 .wcf--social-icons ul{display:flex;flex-direction:row;gap:15px;}.elementor-1386 .elementor-element.elementor-element-6c579561 .wcf-social-icon{color:#9A9A9A;fill:#9A9A9A;--icon-size:18px;}.elementor-1386 .elementor-element.elementor-element-6c579561 .wcf-social-icon:hover, .elementor-1386 .elementor-element.elementor-element-6c579561 .wcf-social-icon:focus{color:#FFFFFF;fill:#FFFFFF;}.elementor-widget-icon-list .elementor-icon-list-item:not(:last-child):after{border-color:var( --e-global-color-text );}.elementor-widget-icon-list .elementor-icon-list-icon i{color:var( --e-global-color-primary );}.elementor-widget-icon-list .elementor-icon-list-icon svg{fill:var( --e-global-color-primary );}.elementor-widget-icon-list .elementor-icon-list-item > .elementor-icon-list-text, .elementor-widget-icon-list .elementor-icon-list-item > a{font-family:var( --e-global-typography-text-font-family ), Sans-serif;font-weight:var( --e-global-typography-text-font-weight );}.elementor-widget-icon-list .elementor-icon-list-text{color:var( --e-global-color-secondary );}.elementor-1386 .elementor-element.elementor-element-45808f0 > .elementor-widget-container{margin:0px 0px 0px 1px;padding:0px 0px 0px 0px;}.elementor-1386 .elementor-element.elementor-element-45808f0{z-index:999;--e-icon-list-icon-size:14px;--icon-vertical-offset:-2px;}.elementor-1386 .elementor-element.elementor-element-45808f0 .elementor-icon-list-icon i{transition:color 0.3s;}.elementor-1386 .elementor-element.elementor-element-45808f0 .elementor-icon-list-icon svg{transition:fill 0.3s;}.elementor-1386 .elementor-element.elementor-element-45808f0 .elementor-icon-list-icon{padding-inline-end:0px;}.elementor-1386 .elementor-element.elementor-element-45808f0 .elementor-icon-list-item > .elementor-icon-list-text, .elementor-1386 .elementor-element.elementor-element-45808f0 .elementor-icon-list-item > a{font-family:"Kanit", Sans-serif;font-size:1.3vw;font-weight:400;line-height:1.4em;}.elementor-1386 .elementor-element.elementor-element-45808f0 .elementor-icon-list-text{color:#BBBBBB;transition:color 0.3s;}.elementor-1386 .elementor-element.elementor-element-45808f0 .elementor-icon-list-item:hover .elementor-icon-list-text{color:#FFFFFF;}.elementor-1386 .elementor-element.elementor-element-3d0bc2db{--display:flex;--margin-top:0px;--margin-bottom:0px;--margin-left:0px;--margin-right:0px;--padding-top:0px;--padding-bottom:0px;--padding-left:0px;--padding-right:0px;}.elementor-1386 .elementor-element.elementor-element-3d0bc2db .wcf-image-hover{background-image:none;}.elementor-1386 .elementor-element.elementor-element-2b63802b{--wcf-duration:1000ms;--wcf-delay:0ms;--wcf-ease:ease;}.elementor-1386 .elementor-element.elementor-element-2b63802b .wcf--title{color:#FFFFFF;font-family:"Teko", Sans-serif;font-size:1.9vw;font-weight:600;text-transform:uppercase;line-height:28.5px;}.elementor-1386 .elementor-element.elementor-element-2b63802b .wcf--title .highlight{color:#f00000;}.elementor-1386 .elementor-element.elementor-element-8a68bcc{--wcf-duration:1000ms;--wcf-delay:0ms;--wcf-ease:ease;width:var( --container-widget-width, 94% );max-width:94%;--container-widget-width:94%;--container-widget-flex-grow:0;}.elementor-1386 .elementor-element.elementor-element-8a68bcc .wcf--text{color:#999999;}.elementor-1386 .elementor-element.elementor-element-8a68bcc .wcf--text, .elementor-1386 .elementor-element.elementor-element-8a68bcc .wcf--text *{font-family:"Kanit", Sans-serif;font-size:1.2vw;font-weight:500;line-height:1.5em;}.elementor-1386 .elementor-element.elementor-element-13ef23df{--display:flex;--flex-direction:column;--container-widget-width:calc( ( 1 - var( --container-widget-flex-grow ) ) * 100% );--container-widget-height:initial;--container-widget-flex-grow:0;--container-widget-align-self:initial;--flex-wrap-mobile:wrap;--align-items:flex-start;--padding-top:0vw;--padding-bottom:0vw;--padding-left:3vw;--padding-right:0vw;}.elementor-1386 .elementor-element.elementor-element-13ef23df .wcf-image-hover{background-image:none;}.elementor-1386 .elementor-element.elementor-element-234e1291{--wcf-duration:1000ms;--wcf-delay:0ms;--wcf-ease:ease;}.elementor-1386 .elementor-element.elementor-element-234e1291 .wcf--title{color:#FFFFFF;font-family:"Teko", Sans-serif;font-size:1.9vw;font-weight:600;line-height:28.5px;}.elementor-1386 .elementor-element.elementor-element-234e1291 .wcf--title .highlight{color:#f00000;}.elementor-1386 .elementor-element.elementor-element-17fab581 .elementor-icon-list-items:not(.elementor-inline-items) .elementor-icon-list-item:not(:last-child){padding-block-end:calc(0.5em/2);}.elementor-1386 .elementor-element.elementor-element-17fab581 .elementor-icon-list-items:not(.elementor-inline-items) .elementor-icon-list-item:not(:first-child){margin-block-start:calc(0.5em/2);}.elementor-1386 .elementor-element.elementor-element-17fab581 .elementor-icon-list-items.elementor-inline-items .elementor-icon-list-item{margin-inline:calc(0.5em/2);}.elementor-1386 .elementor-element.elementor-element-17fab581 .elementor-icon-list-items.elementor-inline-items{margin-inline:calc(-0.5em/2);}.elementor-1386 .elementor-element.elementor-element-17fab581 .elementor-icon-list-items.elementor-inline-items .elementor-icon-list-item:after{inset-inline-end:calc(-0.5em/2);}.elementor-1386 .elementor-element.elementor-element-17fab581 .elementor-icon-list-icon i{transition:color 0.3s;}.elementor-1386 .elementor-element.elementor-element-17fab581 .elementor-icon-list-icon svg{transition:fill 0.3s;}.elementor-1386 .elementor-element.elementor-element-17fab581{--icon-vertical-offset:0px;}.elementor-1386 .elementor-element.elementor-element-17fab581 .elementor-icon-list-item > .elementor-icon-list-text, .elementor-1386 .elementor-element.elementor-element-17fab581 .elementor-icon-list-item > a{font-family:"Kanit", Sans-serif;font-size:1.2vw;text-transform:capitalize;}.elementor-1386 .elementor-element.elementor-element-17fab581 .elementor-icon-list-text{color:#666666;transition:color 0.3s;}.elementor-1386 .elementor-element.elementor-element-17fab581 .elementor-icon-list-item:hover .elementor-icon-list-text{color:#FFFFFF;}.elementor-1386 .elementor-element.elementor-element-20d1018e{--display:flex;--gap:0px 0px;--row-gap:0px;--column-gap:0px;--margin-top:0px;--margin-bottom:0px;--margin-left:0px;--margin-right:0px;--padding-top:0px;--padding-bottom:0px;--padding-left:0px;--padding-right:0px;}.elementor-1386 .elementor-element.elementor-element-20d1018e .wcf-image-hover{background-image:none;}.elementor-1386 .elementor-element.elementor-element-5ff57893{--wcf-duration:1000ms;--wcf-delay:0ms;--wcf-ease:ease;}.elementor-1386 .elementor-element.elementor-element-5ff57893 .wcf--title{color:#FFFFFF;font-family:"Teko", Sans-serif;font-size:1.9vw;font-weight:600;text-transform:uppercase;line-height:28.5px;}.elementor-1386 .elementor-element.elementor-element-5ff57893 .wcf--title .highlight{color:#f00000;}.elementor-1386 .elementor-element.elementor-element-ef3e567{--wcf-duration:1000ms;--wcf-delay:0ms;--wcf-ease:ease;width:var( --container-widget-width, 97% );max-width:97%;--container-widget-width:97%;--container-widget-flex-grow:0;}.elementor-1386 .elementor-element.elementor-element-ef3e567 > .elementor-widget-container{margin:0px 0px 0px 0px;padding:1vw 0vw 0vw 0vw;}.elementor-1386 .elementor-element.elementor-element-ef3e567 .wcf--text{color:#666666;text-shadow:0px 0px 10px rgba(0,0,0,0.3);}.elementor-1386 .elementor-element.elementor-element-ef3e567 .wcf--text, .elementor-1386 .elementor-element.elementor-element-ef3e567 .wcf--text *{font-family:"Kanit", Sans-serif;font-size:1.2vw;font-weight:400;line-height:1.6em;}.elementor-1386 .elementor-element.elementor-element-ef3e567 .wcf--text a:hover,.elementor-1386 .elementor-element.elementor-element-ef3e567 .wcf--text a:focus{color:#FFFFFF !important;}.elementor-1386 .elementor-element.elementor-element-4f0c2c9e > .elementor-widget-container{margin:0px 0px 0px 0px;padding:0vw 0vw 0.7vw 0vw;}.elementor-1386 .elementor-element.elementor-element-4f0c2c9e .elementor-icon-list-icon i{transition:color 0.3s;}.elementor-1386 .elementor-element.elementor-element-4f0c2c9e .elementor-icon-list-icon svg{transition:fill 0.3s;}.elementor-1386 .elementor-element.elementor-element-4f0c2c9e{--e-icon-list-icon-size:14px;--icon-vertical-offset:0px;}.elementor-1386 .elementor-element.elementor-element-4f0c2c9e .elementor-icon-list-item > .elementor-icon-list-text, .elementor-1386 .elementor-element.elementor-element-4f0c2c9e .elementor-icon-list-item > a{font-family:"Kanit", Sans-serif;font-size:1.3vw;font-weight:400;line-height:23.5px;}.elementor-1386 .elementor-element.elementor-element-4f0c2c9e .elementor-icon-list-text{color:#666666;transition:color 0.3s;}.elementor-1386 .elementor-element.elementor-element-4f0c2c9e .elementor-icon-list-item:hover .elementor-icon-list-text{color:#FFFFFF;}.elementor-1386 .elementor-element.elementor-element-4858f99f > .elementor-widget-container{margin:0px 0px 0px 0px;}.elementor-1386 .elementor-element.elementor-element-4858f99f .elementor-icon-list-icon i{transition:color 0.3s;}.elementor-1386 .elementor-element.elementor-element-4858f99f .elementor-icon-list-icon svg{transition:fill 0.3s;}.elementor-1386 .elementor-element.elementor-element-4858f99f{--e-icon-list-icon-size:14px;--icon-vertical-offset:0px;}.elementor-1386 .elementor-element.elementor-element-4858f99f .elementor-icon-list-item > .elementor-icon-list-text, .elementor-1386 .elementor-element.elementor-element-4858f99f .elementor-icon-list-item > a{font-family:"Kanit", Sans-serif;font-size:1.3vw;font-weight:400;line-height:23.5px;}.elementor-1386 .elementor-element.elementor-element-4858f99f .elementor-icon-list-text{color:#666666;transition:color 0.3s;}.elementor-1386 .elementor-element.elementor-element-4858f99f .elementor-icon-list-item:hover .elementor-icon-list-text{color:#FFFFFF;}.elementor-1386 .elementor-element.elementor-element-49f74ea{--display:flex;--flex-direction:column;--container-widget-width:calc( ( 1 - var( --container-widget-flex-grow ) ) * 100% );--container-widget-height:initial;--container-widget-flex-grow:0;--container-widget-align-self:initial;--flex-wrap-mobile:wrap;--justify-content:center;--align-items:center;--margin-top:0px;--margin-bottom:0px;--margin-left:0px;--margin-right:0px;--padding-top:5vw;--padding-bottom:5vw;--padding-left:0vw;--padding-right:0vw;}.elementor-1386 .elementor-element.elementor-element-49f74ea:not(.elementor-motion-effects-element-type-background), .elementor-1386 .elementor-element.elementor-element-49f74ea > .elementor-motion-effects-container > .elementor-motion-effects-layer{background-color:#121212;}.elementor-1386 .elementor-element.elementor-element-49f74ea .wcf-image-hover{background-image:none;}.elementor-1386 .elementor-element.elementor-element-be5d338{--display:flex;--flex-direction:row;--container-widget-width:initial;--container-widget-height:100%;--container-widget-flex-grow:1;--container-widget-align-self:stretch;--flex-wrap-mobile:wrap;--margin-top:0px;--margin-bottom:0px;--margin-left:0px;--margin-right:0px;--padding-top:0px;--padding-bottom:0px;--padding-left:0px;--padding-right:0px;}.elementor-1386 .elementor-element.elementor-element-be5d338 .wcf-image-hover{background-image:none;}.elementor-1386 .elementor-element.elementor-element-7b03cf1{--display:flex;--gap:2vw 2vw;--row-gap:2vw;--column-gap:2vw;--margin-top:0px;--margin-bottom:0px;--margin-left:0px;--margin-right:0px;--padding-top:0px;--padding-bottom:0px;--padding-left:0px;--padding-right:0px;}.elementor-1386 .elementor-element.elementor-element-7b03cf1 .wcf-image-hover{background-image:none;}.elementor-1386 .elementor-element.elementor-element-117b99a > .elementor-widget-container{margin:0px 0px 0px 0px;padding:0px 0px 0px 0px;}.elementor-1386 .elementor-element.elementor-element-117b99a img{width:42%;}.elementor-1386 .elementor-element.elementor-element-e34a3a5{--display:flex;--margin-top:0px;--margin-bottom:0px;--margin-left:0px;--margin-right:0px;--padding-top:0px;--padding-bottom:0px;--padding-left:0px;--padding-right:0px;}.elementor-1386 .elementor-element.elementor-element-e34a3a5 .wcf-image-hover{background-image:none;}.elementor-1386 .elementor-element.elementor-element-9adfccc{--wcf-duration:1000ms;--wcf-delay:0ms;--wcf-ease:ease;width:var( --container-widget-width, 310px );max-width:310px;--container-widget-width:310px;--container-widget-flex-grow:0;}.elementor-1386 .elementor-element.elementor-element-9adfccc .wcf--text{color:#999999;}.elementor-1386 .elementor-element.elementor-element-9adfccc .wcf--text, .elementor-1386 .elementor-element.elementor-element-9adfccc .wcf--text *{font-family:"Kanit", Sans-serif;font-size:1.2vw;font-weight:500;line-height:23.5px;}.elementor-widget-form .elementor-field-group > label, .elementor-widget-form .elementor-field-subgroup label{color:var( --e-global-color-text );}.elementor-widget-form .elementor-field-group > label{font-family:var( --e-global-typography-text-font-family ), Sans-serif;font-weight:var( --e-global-typography-text-font-weight );}.elementor-widget-form .elementor-field-type-html{color:var( --e-global-color-text );font-family:var( --e-global-typography-text-font-family ), Sans-serif;font-weight:var( --e-global-typography-text-font-weight );}.elementor-widget-form .elementor-field-group .elementor-field{color:var( --e-global-color-text );}.elementor-widget-form .elementor-field-group .elementor-field, .elementor-widget-form .elementor-field-subgroup label{font-family:var( --e-global-typography-text-font-family ), Sans-serif;font-weight:var( --e-global-typography-text-font-weight );}.elementor-widget-form .elementor-button{font-family:var( --e-global-typography-accent-font-family ), Sans-serif;font-weight:var( --e-global-typography-accent-font-weight );}.elementor-widget-form .e-form__buttons__wrapper__button-next{background-color:var( --e-global-color-accent );}.elementor-widget-form .elementor-button[type="submit"]{background-color:var( --e-global-color-accent );}.elementor-widget-form .e-form__buttons__wrapper__button-previous{background-color:var( --e-global-color-accent );}.elementor-widget-form .elementor-message{font-family:var( --e-global-typography-text-font-family ), Sans-serif;font-weight:var( --e-global-typography-text-font-weight );}.elementor-widget-form .e-form__indicators__indicator, .elementor-widget-form .e-form__indicators__indicator__label{font-family:var( --e-global-typography-accent-font-family ), Sans-serif;font-weight:var( --e-global-typography-accent-font-weight );}.elementor-widget-form{--e-form-steps-indicator-inactive-primary-color:var( --e-global-color-text );--e-form-steps-indicator-active-primary-color:var( --e-global-color-accent );--e-form-steps-indicator-completed-primary-color:var( --e-global-color-accent );--e-form-steps-indicator-progress-color:var( --e-global-color-accent );--e-form-steps-indicator-progress-background-color:var( --e-global-color-text );--e-form-steps-indicator-progress-meter-color:var( --e-global-color-text );}.elementor-widget-form .e-form__indicators__indicator__progress__meter{font-family:var( --e-global-typography-accent-font-family ), Sans-serif;font-weight:var( --e-global-typography-accent-font-weight );}.elementor-1386 .elementor-element.elementor-element-449b258 .elementor-field-group{padding-right:calc( 0.6em/2 );padding-left:calc( 0.6em/2 );margin-bottom:0.2em;}.elementor-1386 .elementor-element.elementor-element-449b258 .elementor-form-fields-wrapper{margin-left:calc( -0.6em/2 );margin-right:calc( -0.6em/2 );margin-bottom:-0.2em;}.elementor-1386 .elementor-element.elementor-element-449b258 .elementor-field-group.recaptcha_v3-bottomleft, .elementor-1386 .elementor-element.elementor-element-449b258 .elementor-field-group.recaptcha_v3-bottomright{margin-bottom:0;}body.rtl .elementor-1386 .elementor-element.elementor-element-449b258 .elementor-labels-inline .elementor-field-group > label{padding-left:0px;}body:not(.rtl) .elementor-1386 .elementor-element.elementor-element-449b258 .elementor-labels-inline .elementor-field-group > label{padding-right:0px;}body .elementor-1386 .elementor-element.elementor-element-449b258 .elementor-labels-above .elementor-field-group > label{padding-bottom:0px;}.elementor-1386 .elementor-element.elementor-element-449b258 .elementor-field-group > label{font-family:"Roboto", Sans-serif;font-weight:400;}.elementor-1386 .elementor-element.elementor-element-449b258 .elementor-field-type-html{padding-bottom:0px;font-family:"Roboto", Sans-serif;font-weight:400;}.elementor-1386 .elementor-element.elementor-element-449b258 .elementor-field-group .elementor-field, .elementor-1386 .elementor-element.elementor-element-449b258 .elementor-field-subgroup label{font-family:"Roboto", Sans-serif;font-size:1.1vw;font-weight:400;}.elementor-1386 .elementor-element.elementor-element-449b258 .elementor-field-group .elementor-field:not(.elementor-select-wrapper){background-color:#ffffff;}.elementor-1386 .elementor-element.elementor-element-449b258 .elementor-field-group .elementor-select-wrapper select{background-color:#ffffff;}.elementor-1386 .elementor-element.elementor-element-449b258 .elementor-button{font-family:"Roboto", Sans-serif;font-size:1.3vw;font-weight:500;}.elementor-1386 .elementor-element.elementor-element-449b258 .e-form__buttons__wrapper__button-next{color:#ffffff;}.elementor-1386 .elementor-element.elementor-element-449b258 .elementor-button[type="submit"]{color:#ffffff;}.elementor-1386 .elementor-element.elementor-element-449b258 .elementor-button[type="submit"] svg *{fill:#ffffff;}.elementor-1386 .elementor-element.elementor-element-449b258 .e-form__buttons__wrapper__button-previous{color:#ffffff;}.elementor-1386 .elementor-element.elementor-element-449b258 .e-form__buttons__wrapper__button-next:hover{background-color:#393939;color:#ffffff;}.elementor-1386 .elementor-element.elementor-element-449b258 .elementor-button[type="submit"]:hover{background-color:#393939;color:#ffffff;}.elementor-1386 .elementor-element.elementor-element-449b258 .elementor-button[type="submit"]:hover svg *{fill:#ffffff;}.elementor-1386 .elementor-element.elementor-element-449b258 .e-form__buttons__wrapper__button-previous:hover{color:#ffffff;}.elementor-1386 .elementor-element.elementor-element-449b258 .elementor-message{font-family:"Roboto", Sans-serif;font-size:1.1vw;font-weight:400;}.elementor-1386 .elementor-element.elementor-element-449b258 .e-form__indicators__indicator, .elementor-1386 .elementor-element.elementor-element-449b258 .e-form__indicators__indicator__label{font-family:"Roboto", Sans-serif;font-size:1.1vw;font-weight:500;}.elementor-1386 .elementor-element.elementor-element-449b258{--e-form-steps-indicators-spacing:20px;--e-form-steps-indicator-padding:30px;--e-form-steps-indicator-inactive-secondary-color:#ffffff;--e-form-steps-indicator-active-secondary-color:#ffffff;--e-form-steps-indicator-completed-secondary-color:#ffffff;--e-form-steps-divider-width:1px;--e-form-steps-divider-gap:10px;}.elementor-1386 .elementor-element.elementor-element-bb475ec{--display:flex;--flex-direction:column;--container-widget-width:calc( ( 1 - var( --container-widget-flex-grow ) ) * 100% );--container-widget-height:initial;--container-widget-flex-grow:0;--container-widget-align-self:initial;--flex-wrap-mobile:wrap;--align-items:flex-start;--padding-top:0vw;--padding-bottom:0vw;--padding-left:3vw;--padding-right:0vw;}.elementor-1386 .elementor-element.elementor-element-bb475ec .wcf-image-hover{background-image:none;}.elementor-1386 .elementor-element.elementor-element-cbbe166{--wcf-duration:1000ms;--wcf-delay:0ms;--wcf-ease:ease;}.elementor-1386 .elementor-element.elementor-element-cbbe166 .wcf--title{color:#FFFFFF;font-family:"Teko", Sans-serif;font-size:1.9vw;font-weight:600;line-height:28.5px;}.elementor-1386 .elementor-element.elementor-element-cbbe166 .wcf--title .highlight{color:#f00000;}.elementor-1386 .elementor-element.elementor-element-de20c35 .elementor-icon-list-items:not(.elementor-inline-items) .elementor-icon-list-item:not(:last-child){padding-block-end:calc(0.5em/2);}.elementor-1386 .elementor-element.elementor-element-de20c35 .elementor-icon-list-items:not(.elementor-inline-items) .elementor-icon-list-item:not(:first-child){margin-block-start:calc(0.5em/2);}.elementor-1386 .elementor-element.elementor-element-de20c35 .elementor-icon-list-items.elementor-inline-items .elementor-icon-list-item{margin-inline:calc(0.5em/2);}.elementor-1386 .elementor-element.elementor-element-de20c35 .elementor-icon-list-items.elementor-inline-items{margin-inline:calc(-0.5em/2);}.elementor-1386 .elementor-element.elementor-element-de20c35 .elementor-icon-list-items.elementor-inline-items .elementor-icon-list-item:after{inset-inline-end:calc(-0.5em/2);}.elementor-1386 .elementor-element.elementor-element-de20c35 .elementor-icon-list-icon i{transition:color 0.3s;}.elementor-1386 .elementor-element.elementor-element-de20c35 .elementor-icon-list-icon svg{transition:fill 0.3s;}.elementor-1386 .elementor-element.elementor-element-de20c35{--icon-vertical-offset:0px;}.elementor-1386 .elementor-element.elementor-element-de20c35 .elementor-icon-list-item > .elementor-icon-list-text, .elementor-1386 .elementor-element.elementor-element-de20c35 .elementor-icon-list-item > a{font-family:"Kanit", Sans-serif;font-size:1.2vw;text-transform:capitalize;}.elementor-1386 .elementor-element.elementor-element-de20c35 .elementor-icon-list-text{color:#8D8D8D;transition:color 0.3s;}.elementor-1386 .elementor-element.elementor-element-de20c35 .elementor-icon-list-item:hover .elementor-icon-list-text{color:#FFFFFF;}.elementor-1386 .elementor-element.elementor-element-dbff959{--display:flex;--gap:0px 0px;--row-gap:0px;--column-gap:0px;--margin-top:0px;--margin-bottom:0px;--margin-left:0px;--margin-right:0px;--padding-top:0px;--padding-bottom:0px;--padding-left:0px;--padding-right:0px;}.elementor-1386 .elementor-element.elementor-element-dbff959 .wcf-image-hover{background-image:none;}.elementor-1386 .elementor-element.elementor-element-a4b8994{--wcf-duration:1000ms;--wcf-delay:0ms;--wcf-ease:ease;}.elementor-1386 .elementor-element.elementor-element-a4b8994 .wcf--title{color:#FFFFFF;font-family:"Teko", Sans-serif;font-size:1.9vw;font-weight:600;text-transform:uppercase;line-height:28.5px;}.elementor-1386 .elementor-element.elementor-element-a4b8994 .wcf--title .highlight{color:#f00000;}.elementor-1386 .elementor-element.elementor-element-53ba325{--wcf-duration:1000ms;--wcf-delay:0ms;--wcf-ease:ease;width:var( --container-widget-width, 72% );max-width:72%;--container-widget-width:72%;--container-widget-flex-grow:0;}.elementor-1386 .elementor-element.elementor-element-53ba325 > .elementor-widget-container{margin:0px 0px 0px 0px;padding:1vw 0vw 0vw 0vw;}.elementor-1386 .elementor-element.elementor-element-53ba325 .wcf--text{color:#9B9B9B;}.elementor-1386 .elementor-element.elementor-element-53ba325 .wcf--text, .elementor-1386 .elementor-element.elementor-element-53ba325 .wcf--text *{font-family:"Kanit", Sans-serif;font-size:1.2vw;font-weight:400;line-height:23.5px;}.elementor-1386 .elementor-element.elementor-element-53ba325 .wcf--text a:hover,.elementor-1386 .elementor-element.elementor-element-53ba325 .wcf--text a:focus{color:#FFFFFF !important;}.elementor-1386 .elementor-element.elementor-element-687b393 > .elementor-widget-container{margin:0px 0px 0px 0px;padding:0vw 0vw 0.7vw 0vw;}.elementor-1386 .elementor-element.elementor-element-687b393 .elementor-icon-list-icon i{transition:color 0.3s;}.elementor-1386 .elementor-element.elementor-element-687b393 .elementor-icon-list-icon svg{transition:fill 0.3s;}.elementor-1386 .elementor-element.elementor-element-687b393{--e-icon-list-icon-size:14px;--icon-vertical-offset:0px;}.elementor-1386 .elementor-element.elementor-element-687b393 .elementor-icon-list-item > .elementor-icon-list-text, .elementor-1386 .elementor-element.elementor-element-687b393 .elementor-icon-list-item > a{font-family:"Kanit", Sans-serif;font-size:1.3vw;font-weight:400;line-height:23.5px;}.elementor-1386 .elementor-element.elementor-element-687b393 .elementor-icon-list-text{color:#9B9B9B;transition:color 0.3s;}.elementor-1386 .elementor-element.elementor-element-687b393 .elementor-icon-list-item:hover .elementor-icon-list-text{color:#FFFFFF;}.elementor-1386 .elementor-element.elementor-element-0bea3e6 > .elementor-widget-container{margin:0px 0px 0px 0px;}.elementor-1386 .elementor-element.elementor-element-0bea3e6 .elementor-icon-list-icon i{transition:color 0.3s;}.elementor-1386 .elementor-element.elementor-element-0bea3e6 .elementor-icon-list-icon svg{transition:fill 0.3s;}.elementor-1386 .elementor-element.elementor-element-0bea3e6{--e-icon-list-icon-size:14px;--icon-vertical-offset:0px;}.elementor-1386 .elementor-element.elementor-element-0bea3e6 .elementor-icon-list-item > .elementor-icon-list-text, .elementor-1386 .elementor-element.elementor-element-0bea3e6 .elementor-icon-list-item > a{font-family:"Kanit", Sans-serif;font-size:16px;font-weight:400;line-height:23.5px;}.elementor-1386 .elementor-element.elementor-element-0bea3e6 .elementor-icon-list-text{color:#9B9B9B;transition:color 0.3s;}.elementor-1386 .elementor-element.elementor-element-0bea3e6 .elementor-icon-list-item:hover .elementor-icon-list-text{color:#FFFFFF;}.elementor-1386 .elementor-element.elementor-element-827339d{--display:flex;}.elementor-1386 .elementor-element.elementor-element-827339d .wcf-image-hover{background-image:none;}.elementor-1386 .elementor-element.elementor-element-18bfa81{--wcf-duration:1000ms;--wcf-delay:0ms;--wcf-ease:ease;}.elementor-1386 .elementor-element.elementor-element-18bfa81 .wcf--title{color:#FFFFFF;font-family:"Teko", Sans-serif;font-size:1.9vw;font-weight:600;text-transform:uppercase;line-height:28.5px;}.elementor-1386 .elementor-element.elementor-element-18bfa81 .wcf--title .highlight{color:#f00000;}.elementor-1386 .elementor-element.elementor-element-f301f1b > .elementor-widget-container{margin:0px 0px 0px 1px;padding:0px 0px 0px 0px;}.elementor-1386 .elementor-element.elementor-element-f301f1b{z-index:999;--e-icon-list-icon-size:14px;--icon-vertical-offset:-2px;}.elementor-1386 .elementor-element.elementor-element-f301f1b .elementor-icon-list-icon i{transition:color 0.3s;}.elementor-1386 .elementor-element.elementor-element-f301f1b .elementor-icon-list-icon svg{transition:fill 0.3s;}.elementor-1386 .elementor-element.elementor-element-f301f1b .elementor-icon-list-icon{padding-inline-end:0px;}.elementor-1386 .elementor-element.elementor-element-f301f1b .elementor-icon-list-item > .elementor-icon-list-text, .elementor-1386 .elementor-element.elementor-element-f301f1b .elementor-icon-list-item > a{font-family:"Kanit", Sans-serif;font-size:1.3vw;font-weight:400;line-height:1.4em;}.elementor-1386 .elementor-element.elementor-element-f301f1b .elementor-icon-list-text{color:#BBBBBB;transition:color 0.3s;}.elementor-1386 .elementor-element.elementor-element-f301f1b .elementor-icon-list-item:hover .elementor-icon-list-text{color:#FFFFFF;}.elementor-1386 .elementor-element.elementor-element-38c77ca > .elementor-widget-container{margin:0px 0px 0px 0px;padding:0px 0px 0px 0px;}.elementor-1386 .elementor-element.elementor-element-38c77ca .wcf--social-icons ul{display:flex;flex-direction:row;gap:15px;}.elementor-1386 .elementor-element.elementor-element-38c77ca .wcf-social-icon{color:#9A9A9A;fill:#9A9A9A;--icon-size:18px;}.elementor-1386 .elementor-element.elementor-element-38c77ca .wcf-social-icon:hover, .elementor-1386 .elementor-element.elementor-element-38c77ca .wcf-social-icon:focus{color:#FFFFFF;fill:#FFFFFF;}.elementor-1386 .elementor-element.elementor-element-23b11d2{--display:flex;--flex-direction:column;--container-widget-width:100%;--container-widget-height:initial;--container-widget-flex-grow:0;--container-widget-align-self:initial;--flex-wrap-mobile:wrap;--margin-top:0px;--margin-bottom:0px;--margin-left:0px;--margin-right:0px;--padding-top:0px;--padding-bottom:0px;--padding-left:0px;--padding-right:0px;}.elementor-1386 .elementor-element.elementor-element-23b11d2:not(.elementor-motion-effects-element-type-background), .elementor-1386 .elementor-element.elementor-element-23b11d2 > .elementor-motion-effects-container > .elementor-motion-effects-layer{background-color:#000000;}.elementor-1386 .elementor-element.elementor-element-23b11d2 .wcf-image-hover{background-image:none;}.elementor-1386 .elementor-element.elementor-element-44fb7d3{--display:flex;--margin-top:0px;--margin-bottom:0px;--margin-left:0px;--margin-right:0px;--padding-top:2vw;--padding-bottom:1vw;--padding-left:0vw;--padding-right:0vw;}.elementor-1386 .elementor-element.elementor-element-44fb7d3 .wcf-image-hover{background-image:none;}.elementor-widget-text-editor{font-family:var( --e-global-typography-text-font-family ), Sans-serif;font-weight:var( --e-global-typography-text-font-weight );color:var( --e-global-color-text );}.elementor-widget-text-editor.elementor-drop-cap-view-stacked .elementor-drop-cap{background-color:var( --e-global-color-primary );}.elementor-widget-text-editor.elementor-drop-cap-view-framed .elementor-drop-cap, .elementor-widget-text-editor.elementor-drop-cap-view-default .elementor-drop-cap{color:var( --e-global-color-primary );border-color:var( --e-global-color-primary );}.elementor-1386 .elementor-element.elementor-element-a4cd6b5{--wcf-duration:1000ms;--wcf-delay:0ms;--wcf-ease:ease;text-align:center;font-family:"Roboto", Sans-serif;font-size:1.3vw;font-weight:400;color:#FFFFFF;}.elementor-1386 .elementor-element.elementor-element-a4cd6b5 > .elementor-widget-container{margin:0px 0px 0px 0px;padding:0px 0px 0px 0px;}@media(max-width:1366px){.elementor-1386 .elementor-element.elementor-element-13729f5{--margin-top:0px;--margin-bottom:0px;--margin-left:0px;--margin-right:0px;--padding-top:5vw;--padding-bottom:5vw;--padding-left:0vw;--padding-right:0vw;}.elementor-1386 .elementor-element.elementor-element-7addd77d{--margin-top:0px;--margin-bottom:0px;--margin-left:0px;--margin-right:0px;--padding-top:0px;--padding-bottom:0px;--padding-left:0px;--padding-right:0px;}.elementor-1386 .elementor-element.elementor-element-45808f0 > .elementor-widget-container{margin:0px 0px 0px 0px;padding:0px 0px 0px 0px;}.elementor-1386 .elementor-element.elementor-element-45808f0 .elementor-icon-list-item > .elementor-icon-list-text, .elementor-1386 .elementor-element.elementor-element-45808f0 .elementor-icon-list-item > a{font-size:1.1vw;line-height:1.7em;}.elementor-1386 .elementor-element.elementor-element-13ef23df{--padding-top:0vw;--padding-bottom:0vw;--padding-left:1.5vw;--padding-right:0vw;}.elementor-1386 .elementor-element.elementor-element-17fab581 > .elementor-widget-container{margin:0px 0px 0px 0px;padding:0px 0px 0px 0px;}.elementor-1386 .elementor-element.elementor-element-4f0c2c9e > .elementor-widget-container{padding:0vw 0vw 1vw 0vw;}.elementor-1386 .elementor-element.elementor-element-4858f99f > .elementor-widget-container{padding:0px 0px 0px 0px;}.elementor-1386 .elementor-element.elementor-element-4858f99f .elementor-icon-list-item > .elementor-icon-list-text, .elementor-1386 .elementor-element.elementor-element-4858f99f .elementor-icon-list-item > a{font-size:1.3vw;}.elementor-1386 .elementor-element.elementor-element-49f74ea{--margin-top:0px;--margin-bottom:0px;--margin-left:0px;--margin-right:0px;--padding-top:5vw;--padding-bottom:5vw;--padding-left:0vw;--padding-right:0vw;}.elementor-1386 .elementor-element.elementor-element-7b03cf1{--margin-top:0px;--margin-bottom:0px;--margin-left:0px;--margin-right:0px;--padding-top:0px;--padding-bottom:0px;--padding-left:0px;--padding-right:0px;}.elementor-1386 .elementor-element.elementor-element-bb475ec{--padding-top:0vw;--padding-bottom:0vw;--padding-left:1.5vw;--padding-right:0vw;}.elementor-1386 .elementor-element.elementor-element-de20c35 > .elementor-widget-container{margin:0px 0px 0px 0px;padding:0px 0px 0px 0px;}.elementor-1386 .elementor-element.elementor-element-f301f1b > .elementor-widget-container{margin:0px 0px 0px 0px;padding:0px 0px 0px 0px;}.elementor-1386 .elementor-element.elementor-element-f301f1b .elementor-icon-list-item > .elementor-icon-list-text, .elementor-1386 .elementor-element.elementor-element-f301f1b .elementor-icon-list-item > a{font-size:1.1vw;line-height:1.7em;}}@media(max-width:1200px){.elementor-1386 .elementor-element.elementor-element-45808f0 > .elementor-widget-container{margin:0px 0px 0px 0px;padding:0px 0px 0px 0px;}.elementor-1386 .elementor-element.elementor-element-45808f0 .elementor-icon-list-item > .elementor-icon-list-text, .elementor-1386 .elementor-element.elementor-element-45808f0 .elementor-icon-list-item > a{line-height:1.9em;}.elementor-1386 .elementor-element.elementor-element-2b63802b .wcf--title{font-size:2vw;}.elementor-1386 .elementor-element.elementor-element-8a68bcc .wcf--text, .elementor-1386 .elementor-element.elementor-element-8a68bcc .wcf--text *{font-size:1.3vw;}.elementor-1386 .elementor-element.elementor-element-13ef23df{--align-items:flex-start;--container-widget-width:calc( ( 1 - var( --container-widget-flex-grow ) ) * 100% );--padding-top:0px;--padding-bottom:0px;--padding-left:20px;--padding-right:0px;}.elementor-1386 .elementor-element.elementor-element-234e1291 .wcf--title{font-size:2vw;}.elementor-1386 .elementor-element.elementor-element-17fab581 > .elementor-widget-container{margin:0px 0px 0px 0px;padding:0px 0px 0px 0px;}.elementor-1386 .elementor-element.elementor-element-17fab581 .elementor-icon-list-item > .elementor-icon-list-text, .elementor-1386 .elementor-element.elementor-element-17fab581 .elementor-icon-list-item > a{font-size:1.3vw;}.elementor-1386 .elementor-element.elementor-element-5ff57893 .wcf--title{font-size:2vw;}.elementor-1386 .elementor-element.elementor-element-ef3e567 > .elementor-widget-container{margin:0px 0px 0px 0px;padding:2vw 0vw 0vw 0vw;}.elementor-1386 .elementor-element.elementor-element-ef3e567 .wcf--text, .elementor-1386 .elementor-element.elementor-element-ef3e567 .wcf--text *{font-size:1.3vw;line-height:1.3em;}.elementor-1386 .elementor-element.elementor-element-4f0c2c9e .elementor-icon-list-item > .elementor-icon-list-text, .elementor-1386 .elementor-element.elementor-element-4f0c2c9e .elementor-icon-list-item > a{font-size:1.3vw;}.elementor-1386 .elementor-element.elementor-element-4858f99f .elementor-icon-list-item > .elementor-icon-list-text, .elementor-1386 .elementor-element.elementor-element-4858f99f .elementor-icon-list-item > a{font-size:1.3vw;}.elementor-1386 .elementor-element.elementor-element-9adfccc .wcf--text, .elementor-1386 .elementor-element.elementor-element-9adfccc .wcf--text *{font-size:1.3vw;}.elementor-1386 .elementor-element.elementor-element-bb475ec{--align-items:flex-start;--container-widget-width:calc( ( 1 - var( --container-widget-flex-grow ) ) * 100% );--padding-top:0px;--padding-bottom:0px;--padding-left:20px;--padding-right:0px;}.elementor-1386 .elementor-element.elementor-element-cbbe166 .wcf--title{font-size:2vw;}.elementor-1386 .elementor-element.elementor-element-de20c35 > .elementor-widget-container{margin:0px 0px 0px 0px;padding:0px 0px 0px 0px;}.elementor-1386 .elementor-element.elementor-element-de20c35 .elementor-icon-list-item > .elementor-icon-list-text, .elementor-1386 .elementor-element.elementor-element-de20c35 .elementor-icon-list-item > a{font-size:1.3vw;}.elementor-1386 .elementor-element.elementor-element-a4b8994 .wcf--title{font-size:2vw;}.elementor-1386 .elementor-element.elementor-element-53ba325 > .elementor-widget-container{margin:0px 0px 0px 0px;padding:2vw 0vw 0vw 0vw;}.elementor-1386 .elementor-element.elementor-element-53ba325 .wcf--text, .elementor-1386 .elementor-element.elementor-element-53ba325 .wcf--text *{font-size:1.3vw;line-height:1.3em;}.elementor-1386 .elementor-element.elementor-element-687b393 .elementor-icon-list-item > .elementor-icon-list-text, .elementor-1386 .elementor-element.elementor-element-687b393 .elementor-icon-list-item > a{font-size:1.3vw;}.elementor-1386 .elementor-element.elementor-element-0bea3e6 .elementor-icon-list-item > .elementor-icon-list-text, .elementor-1386 .elementor-element.elementor-element-0bea3e6 .elementor-icon-list-item > a{font-size:1.3vw;}.elementor-1386 .elementor-element.elementor-element-18bfa81 .wcf--title{font-size:2vw;}.elementor-1386 .elementor-element.elementor-element-f301f1b > .elementor-widget-container{margin:0px 0px 0px 0px;padding:0px 0px 0px 0px;}.elementor-1386 .elementor-element.elementor-element-f301f1b .elementor-icon-list-item > .elementor-icon-list-text, .elementor-1386 .elementor-element.elementor-element-f301f1b .elementor-icon-list-item > a{line-height:1.9em;}}@media(max-width:1024px){.elementor-1386 .elementor-element.elementor-element-13729f5{--padding-top:5vw;--padding-bottom:5vw;--padding-left:0vw;--padding-right:0vw;}.elementor-1386 .elementor-element.elementor-element-708a3cc{--margin-top:0px;--margin-bottom:0px;--margin-left:0px;--margin-right:0px;--padding-top:0px;--padding-bottom:0px;--padding-left:0px;--padding-right:0px;}.elementor-1386 .elementor-element.elementor-element-7addd77d{--margin-top:0px;--margin-bottom:0px;--margin-left:0px;--margin-right:0px;--padding-top:0px;--padding-bottom:0px;--padding-left:0px;--padding-right:0px;}.elementor-1386 .elementor-element.elementor-element-1d8cd9d5 img{width:46%;}.elementor-1386 .elementor-element.elementor-element-2b63802b .wcf--title{font-size:2.4vw;}.elementor-1386 .elementor-element.elementor-element-13ef23df{--padding-top:0px;--padding-bottom:0px;--padding-left:10px;--padding-right:0px;}.elementor-1386 .elementor-element.elementor-element-234e1291 .wcf--title{font-size:2.4vw;}.elementor-1386 .elementor-element.elementor-element-17fab581 .elementor-icon-list-item > .elementor-icon-list-text, .elementor-1386 .elementor-element.elementor-element-17fab581 .elementor-icon-list-item > a{font-size:1.5vw;}.elementor-1386 .elementor-element.elementor-element-5ff57893 .wcf--title{font-size:2.4vw;}.elementor-1386 .elementor-element.elementor-element-ef3e567 > .elementor-widget-container{padding:2vw 0vw 0vw 0vw;}.elementor-1386 .elementor-element.elementor-element-ef3e567{--container-widget-width:85%;--container-widget-flex-grow:0;width:var( --container-widget-width, 85% );max-width:85%;}.elementor-1386 .elementor-element.elementor-element-ef3e567 .wcf--text, .elementor-1386 .elementor-element.elementor-element-ef3e567 .wcf--text *{font-size:1.5vw;}.elementor-1386 .elementor-element.elementor-element-4f0c2c9e .elementor-icon-list-item > .elementor-icon-list-text, .elementor-1386 .elementor-element.elementor-element-4f0c2c9e .elementor-icon-list-item > a{font-size:1.5vw;}.elementor-1386 .elementor-element.elementor-element-4858f99f .elementor-icon-list-item > .elementor-icon-list-text, .elementor-1386 .elementor-element.elementor-element-4858f99f .elementor-icon-list-item > a{font-size:1.5vw;}.elementor-1386 .elementor-element.elementor-element-49f74ea{--padding-top:5vw;--padding-bottom:5vw;--padding-left:0vw;--padding-right:0vw;}.elementor-1386 .elementor-element.elementor-element-be5d338{--margin-top:0px;--margin-bottom:0px;--margin-left:0px;--margin-right:0px;--padding-top:0px;--padding-bottom:0px;--padding-left:0px;--padding-right:0px;}.elementor-1386 .elementor-element.elementor-element-7b03cf1{--margin-top:0px;--margin-bottom:0px;--margin-left:0px;--margin-right:0px;--padding-top:0px;--padding-bottom:0px;--padding-left:0px;--padding-right:0px;}.elementor-1386 .elementor-element.elementor-element-117b99a img{width:46%;}.elementor-1386 .elementor-element.elementor-element-bb475ec{--padding-top:0px;--padding-bottom:0px;--padding-left:10px;--padding-right:0px;}.elementor-1386 .elementor-element.elementor-element-cbbe166 .wcf--title{font-size:2.4vw;}.elementor-1386 .elementor-element.elementor-element-de20c35 .elementor-icon-list-item > .elementor-icon-list-text, .elementor-1386 .elementor-element.elementor-element-de20c35 .elementor-icon-list-item > a{font-size:1.5vw;}.elementor-1386 .elementor-element.elementor-element-a4b8994 .wcf--title{font-size:2.4vw;}.elementor-1386 .elementor-element.elementor-element-53ba325 > .elementor-widget-container{padding:2vw 0vw 0vw 0vw;}.elementor-1386 .elementor-element.elementor-element-53ba325{--container-widget-width:85%;--container-widget-flex-grow:0;width:var( --container-widget-width, 85% );max-width:85%;}.elementor-1386 .elementor-element.elementor-element-53ba325 .wcf--text, .elementor-1386 .elementor-element.elementor-element-53ba325 .wcf--text *{font-size:1.5vw;}.elementor-1386 .elementor-element.elementor-element-687b393 .elementor-icon-list-item > .elementor-icon-list-text, .elementor-1386 .elementor-element.elementor-element-687b393 .elementor-icon-list-item > a{font-size:1.5vw;}.elementor-1386 .elementor-element.elementor-element-0bea3e6 .elementor-icon-list-item > .elementor-icon-list-text, .elementor-1386 .elementor-element.elementor-element-0bea3e6 .elementor-icon-list-item > a{font-size:1.5vw;}.elementor-1386 .elementor-element.elementor-element-18bfa81 .wcf--title{font-size:2.4vw;}}@media(max-width:880px){.elementor-1386 .elementor-element.elementor-element-13ef23df{--padding-top:0px;--padding-bottom:0px;--padding-left:0px;--padding-right:0px;}.elementor-1386 .elementor-element.elementor-element-bb475ec{--padding-top:0px;--padding-bottom:0px;--padding-left:0px;--padding-right:0px;}}@media(max-width:767px){.elementor-1386 .elementor-element.elementor-element-7addd77d{--padding-top:0px;--padding-bottom:15px;--padding-left:0px;--padding-right:0px;}.elementor-1386 .elementor-element.elementor-element-13ef23df{--gap:10px 10px;--row-gap:10px;--column-gap:10px;}.elementor-1386 .elementor-element.elementor-element-17fab581 .elementor-icon-list-items:not(.elementor-inline-items) .elementor-icon-list-item:not(:last-child){padding-block-end:calc(8px/2);}.elementor-1386 .elementor-element.elementor-element-17fab581 .elementor-icon-list-items:not(.elementor-inline-items) .elementor-icon-list-item:not(:first-child){margin-block-start:calc(8px/2);}.elementor-1386 .elementor-element.elementor-element-17fab581 .elementor-icon-list-items.elementor-inline-items .elementor-icon-list-item{margin-inline:calc(8px/2);}.elementor-1386 .elementor-element.elementor-element-17fab581 .elementor-icon-list-items.elementor-inline-items{margin-inline:calc(-8px/2);}.elementor-1386 .elementor-element.elementor-element-17fab581 .elementor-icon-list-items.elementor-inline-items .elementor-icon-list-item:after{inset-inline-end:calc(-8px/2);}.elementor-1386 .elementor-element.elementor-element-20d1018e{--gap:10px 10px;--row-gap:10px;--column-gap:10px;--padding-top:0px;--padding-bottom:10px;--padding-left:0px;--padding-right:0px;}.elementor-1386 .elementor-element.elementor-element-49f74ea{--margin-top:0px;--margin-bottom:0px;--margin-left:0px;--margin-right:0px;--padding-top:3vw;--padding-bottom:3vw;--padding-left:0vw;--padding-right:0vw;}.elementor-1386 .elementor-element.elementor-element-be5d338{--margin-top:0px;--margin-bottom:0px;--margin-left:0px;--margin-right:0px;--padding-top:0px;--padding-bottom:0px;--padding-left:0px;--padding-right:0px;}.elementor-1386 .elementor-element.elementor-element-7b03cf1{--gap:6vw 6vw;--row-gap:6vw;--column-gap:6vw;--margin-top:0px;--margin-bottom:0px;--margin-left:0px;--margin-right:0px;--padding-top:0px;--padding-bottom:0px;--padding-left:0px;--padding-right:0px;}.elementor-1386 .elementor-element.elementor-element-117b99a > .elementor-widget-container{margin:0px 0px 0px 0px;padding:0px 0px 0px 0px;}.elementor-1386 .elementor-element.elementor-element-117b99a{text-align:center;}.elementor-1386 .elementor-element.elementor-element-117b99a img{width:41%;}.elementor-1386 .elementor-element.elementor-element-e34a3a5{--justify-content:center;--align-items:center;--container-widget-width:calc( ( 1 - var( --container-widget-flex-grow ) ) * 100% );--gap:0px 0px;--row-gap:0px;--column-gap:0px;--margin-top:0px;--margin-bottom:0px;--margin-left:0px;--margin-right:0px;--padding-top:5vw;--padding-bottom:5vw;--padding-left:0vw;--padding-right:0vw;}.elementor-1386 .elementor-element.elementor-element-e34a3a5.e-con{--align-self:center;}.elementor-1386 .elementor-element.elementor-element-9adfccc > .elementor-widget-container{margin:0px 0px 0px 0px;padding:0vw 0vw 2vw 0vw;}.elementor-1386 .elementor-element.elementor-element-9adfccc{--container-widget-width:88%;--container-widget-flex-grow:0;width:var( --container-widget-width, 88% );max-width:88%;}.elementor-1386 .elementor-element.elementor-element-9adfccc.elementor-element{--align-self:center;}.elementor-1386 .elementor-element.elementor-element-9adfccc .wcf--text, .elementor-1386 .elementor-element.elementor-element-9adfccc .wcf--text *{font-size:3.2vw;}.elementor-1386 .elementor-element.elementor-element-449b258{width:var( --container-widget-width, 75% );max-width:75%;--container-widget-width:75%;--container-widget-flex-grow:0;}.elementor-1386 .elementor-element.elementor-element-449b258 > .elementor-widget-container{margin:0px 0px 0px 0px;padding:0px 0px 0px 0px;}.elementor-1386 .elementor-element.elementor-element-449b258 .elementor-field-group > label{font-size:2.1vw;}.elementor-1386 .elementor-element.elementor-element-449b258 .elementor-field-type-html{font-size:2.2vw;}.elementor-1386 .elementor-element.elementor-element-449b258 .elementor-field-group .elementor-field, .elementor-1386 .elementor-element.elementor-element-449b258 .elementor-field-subgroup label{font-size:3.5vw;}.elementor-1386 .elementor-element.elementor-element-449b258 .elementor-button{font-size:3.8vw;}.elementor-1386 .elementor-element.elementor-element-449b258 .elementor-message{font-size:1.9vw;}.elementor-1386 .elementor-element.elementor-element-bb475ec{--width:45%;--gap:10px 10px;--row-gap:10px;--column-gap:10px;--margin-top:0px;--margin-bottom:0px;--margin-left:0px;--margin-right:0px;--padding-top:0vw;--padding-bottom:5vw;--padding-left:7vw;--padding-right:0vw;}.elementor-1386 .elementor-element.elementor-element-cbbe166 > .elementor-widget-container{margin:0px 0px 0px 0px;padding:0px 0px 0px 0px;}.elementor-1386 .elementor-element.elementor-element-cbbe166 .wcf--title{font-size:4.8vw;}.elementor-1386 .elementor-element.elementor-element-de20c35 .elementor-icon-list-items:not(.elementor-inline-items) .elementor-icon-list-item:not(:last-child){padding-block-end:calc(8px/2);}.elementor-1386 .elementor-element.elementor-element-de20c35 .elementor-icon-list-items:not(.elementor-inline-items) .elementor-icon-list-item:not(:first-child){margin-block-start:calc(8px/2);}.elementor-1386 .elementor-element.elementor-element-de20c35 .elementor-icon-list-items.elementor-inline-items .elementor-icon-list-item{margin-inline:calc(8px/2);}.elementor-1386 .elementor-element.elementor-element-de20c35 .elementor-icon-list-items.elementor-inline-items{margin-inline:calc(-8px/2);}.elementor-1386 .elementor-element.elementor-element-de20c35 .elementor-icon-list-items.elementor-inline-items .elementor-icon-list-item:after{inset-inline-end:calc(-8px/2);}.elementor-1386 .elementor-element.elementor-element-de20c35 .elementor-icon-list-item > .elementor-icon-list-text, .elementor-1386 .elementor-element.elementor-element-de20c35 .elementor-icon-list-item > a{font-size:3.7vw;}.elementor-1386 .elementor-element.elementor-element-dbff959{--width:46%;--gap:10px 10px;--row-gap:10px;--column-gap:10px;--padding-top:2vw;--padding-bottom:0vw;--padding-left:6vw;--padding-right:0vw;}.elementor-1386 .elementor-element.elementor-element-a4b8994 > .elementor-widget-container{margin:0px 0px 0px 0px;padding:0px 0px 0px 0px;}.elementor-1386 .elementor-element.elementor-element-a4b8994 .wcf--title{font-size:4.7vw;}.elementor-1386 .elementor-element.elementor-element-53ba325 > .elementor-widget-container{margin:0px 0px 0px 0px;padding:0vw 0vw 0vw 0vw;}.elementor-1386 .elementor-element.elementor-element-53ba325 .wcf--text, .elementor-1386 .elementor-element.elementor-element-53ba325 .wcf--text *{font-size:3vw;}.elementor-1386 .elementor-element.elementor-element-687b393 > .elementor-widget-container{margin:-3vw 0vw 0vw 0vw;padding:0vw 0vw 0vw 0vw;}.elementor-1386 .elementor-element.elementor-element-687b393 .elementor-icon-list-item > .elementor-icon-list-text, .elementor-1386 .elementor-element.elementor-element-687b393 .elementor-icon-list-item > a{font-size:2.8vw;}.elementor-1386 .elementor-element.elementor-element-0bea3e6 .elementor-icon-list-item > .elementor-icon-list-text, .elementor-1386 .elementor-element.elementor-element-0bea3e6 .elementor-icon-list-item > a{font-size:3.3vw;}.elementor-1386 .elementor-element.elementor-element-827339d{--width:100%;--align-items:flex-start;--container-widget-width:calc( ( 1 - var( --container-widget-flex-grow ) ) * 100% );--gap:10px 10px;--row-gap:10px;--column-gap:10px;--margin-top:0px;--margin-bottom:0px;--margin-left:0px;--margin-right:0px;--padding-top:4vw;--padding-bottom:2vw;--padding-left:8vw;--padding-right:0vw;}.elementor-1386 .elementor-element.elementor-element-18bfa81 > .elementor-widget-container{margin:0px 0px 0px 0px;padding:0px 0px 0px 0px;}.elementor-1386 .elementor-element.elementor-element-18bfa81.elementor-element{--align-self:flex-start;}.elementor-1386 .elementor-element.elementor-element-18bfa81 .wcf--title{font-size:5vw;}.elementor-1386 .elementor-element.elementor-element-f301f1b > .elementor-widget-container{margin:0px 0px 0px 0px;padding:0px 0px 0px 0px;}.elementor-1386 .elementor-element.elementor-element-f301f1b.elementor-element{--align-self:flex-start;}.elementor-1386 .elementor-element.elementor-element-f301f1b .elementor-icon-list-item > .elementor-icon-list-text, .elementor-1386 .elementor-element.elementor-element-f301f1b .elementor-icon-list-item > a{font-size:3.2vw;}.elementor-1386 .elementor-element.elementor-element-38c77ca > .elementor-widget-container{margin:2vw 0vw 0vw 0vw;padding:0px 0px 0px 0px;}.elementor-1386 .elementor-element.elementor-element-38c77ca.elementor-element{--align-self:flex-start;}.elementor-1386 .elementor-element.elementor-element-38c77ca .wcf-social-icon{--icon-size:14px;}.elementor-1386 .elementor-element.elementor-element-23b11d2{--margin-top:0px;--margin-bottom:0px;--margin-left:0px;--margin-right:0px;--padding-top:3vw;--padding-bottom:3vw;--padding-left:0vw;--padding-right:0vw;}.elementor-1386 .elementor-element.elementor-element-44fb7d3{--margin-top:0px;--margin-bottom:0px;--margin-left:0px;--margin-right:0px;--padding-top:1vw;--padding-bottom:1vw;--padding-left:0vw;--padding-right:0vw;}.elementor-1386 .elementor-element.elementor-element-a4cd6b5 > .elementor-widget-container{margin:0px 0px 0px 0px;padding:0px 0px 0px 0px;}.elementor-1386 .elementor-element.elementor-element-a4cd6b5{font-size:3.1vw;}}@media(min-width:768px){.elementor-1386 .elementor-element.elementor-element-708a3cc{--width:88%;}.elementor-1386 .elementor-element.elementor-element-7addd77d{--width:22%;}.elementor-1386 .elementor-element.elementor-element-3d0bc2db{--width:29%;}.elementor-1386 .elementor-element.elementor-element-13ef23df{--width:25%;}.elementor-1386 .elementor-element.elementor-element-20d1018e{--width:24%;}.elementor-1386 .elementor-element.elementor-element-be5d338{--width:88%;}.elementor-1386 .elementor-element.elementor-element-7b03cf1{--width:22%;}.elementor-1386 .elementor-element.elementor-element-e34a3a5{--width:29%;}.elementor-1386 .elementor-element.elementor-element-bb475ec{--width:25%;}.elementor-1386 .elementor-element.elementor-element-dbff959{--width:24%;}.elementor-1386 .elementor-element.elementor-element-44fb7d3{--width:100%;}}@media(max-width:1366px) and (min-width:768px){.elementor-1386 .elementor-element.elementor-element-7addd77d{--width:30%;}.elementor-1386 .elementor-element.elementor-element-13ef23df{--width:20%;}.elementor-1386 .elementor-element.elementor-element-7b03cf1{--width:30%;}.elementor-1386 .elementor-element.elementor-element-bb475ec{--width:20%;}}@media(max-width:1200px) and (min-width:768px){.elementor-1386 .elementor-element.elementor-element-7addd77d{--width:32%;}.elementor-1386 .elementor-element.elementor-element-13ef23df{--width:18%;}.elementor-1386 .elementor-element.elementor-element-7b03cf1{--width:32%;}.elementor-1386 .elementor-element.elementor-element-bb475ec{--width:18%;}}@media(max-width:1024px) and (min-width:768px){.elementor-1386 .elementor-element.elementor-element-7addd77d{--width:30%;}.elementor-1386 .elementor-element.elementor-element-3d0bc2db{--width:28%;}.elementor-1386 .elementor-element.elementor-element-7b03cf1{--width:30%;}.elementor-1386 .elementor-element.elementor-element-e34a3a5{--width:28%;}}@media(max-width:880px) and (min-width:768px){.elementor-1386 .elementor-element.elementor-element-7addd77d{--width:50%;}.elementor-1386 .elementor-element.elementor-element-3d0bc2db{--width:50%;}.elementor-1386 .elementor-element.elementor-element-13ef23df{--width:50%;}.elementor-1386 .elementor-element.elementor-element-20d1018e{--width:50%;}.elementor-1386 .elementor-element.elementor-element-7b03cf1{--width:50%;}.elementor-1386 .elementor-element.elementor-element-e34a3a5{--width:50%;}.elementor-1386 .elementor-element.elementor-element-bb475ec{--width:50%;}.elementor-1386 .elementor-element.elementor-element-dbff959{--width:50%;}}/* Start custom CSS for wcf--social-icons, class: .elementor-element-6c579561 */.elementor-1386 .elementor-element.elementor-element-6c579561 .wcf-social-icon {
    color: #9A9A9A;
    fill: #9A9A9A;
    --icon-size: 1.3vw !important;
}/* End custom CSS */</style><style>.elementor-1386 .elementor-element.elementor-element-13729f5{--display:flex;--flex-direction:column;--container-widget-width:calc( ( 1 - var( --container-widget-flex-grow ) ) * 100% );--container-widget-height:initial;--container-widget-flex-grow:0;--container-widget-align-self:initial;--flex-wrap-mobile:wrap;--justify-content:center;--align-items:center;--margin-top:0px;--margin-bottom:0px;--margin-left:0px;--margin-right:0px;--padding-top:5vw;--padding-bottom:5vw;--padding-left:0vw;--padding-right:0vw;}.elementor-1386 .elementor-element.elementor-element-13729f5:not(.elementor-motion-effects-element-type-background), .elementor-1386 .elementor-element.elementor-element-13729f5 > .elementor-motion-effects-container > .elementor-motion-effects-layer{background-color:#121212;}.elementor-1386 .elementor-element.elementor-element-13729f5 .wcf-image-hover{background-image:none;}.elementor-1386 .elementor-element.elementor-element-708a3cc{--display:flex;--flex-direction:row;--container-widget-width:initial;--container-widget-height:100%;--container-widget-flex-grow:1;--container-widget-align-self:stretch;--flex-wrap-mobile:wrap;--margin-top:0px;--margin-bottom:0px;--margin-left:0px;--margin-right:0px;--padding-top:0px;--padding-bottom:0px;--padding-left:0px;--padding-right:0px;}.elementor-1386 .elementor-element.elementor-element-708a3cc .wcf-image-hover{background-image:none;}.elementor-1386 .elementor-element.elementor-element-7addd77d{--display:flex;--gap:2vw 2vw;--row-gap:2vw;--column-gap:2vw;--margin-top:0px;--margin-bottom:0px;--margin-left:0px;--margin-right:0px;--padding-top:0px;--padding-bottom:0px;--padding-left:0px;--padding-right:0px;}.elementor-1386 .elementor-element.elementor-element-7addd77d .wcf-image-hover{background-image:none;}.elementor-widget-wcf--site-logo .widget-image-caption{color:var( --e-global-color-text );font-family:var( --e-global-typography-text-font-family ), Sans-serif;font-weight:var( --e-global-typography-text-font-weight );}.elementor-1386 .elementor-element.elementor-element-1d8cd9d5 > .elementor-widget-container{margin:0px 0px 0px 0px;padding:0px 0px 0px 0px;}.elementor-1386 .elementor-element.elementor-element-1d8cd9d5 img{width:42%;}.elementor-1386 .elementor-element.elementor-element-6c579561 > .elementor-widget-container{margin:0px 0px 0px 0px;padding:0px 0px 0px 0px;}.elementor-1386 .elementor-element.elementor-element-6c579561 .wcf--social-icons ul{display:flex;flex-direction:row;gap:15px;}.elementor-1386 .elementor-element.elementor-element-6c579561 .wcf-social-icon{color:#9A9A9A;fill:#9A9A9A;--icon-size:18px;}.elementor-1386 .elementor-element.elementor-element-6c579561 .wcf-social-icon:hover, .elementor-1386 .elementor-element.elementor-element-6c579561 .wcf-social-icon:focus{color:#FFFFFF;fill:#FFFFFF;}.elementor-widget-icon-list .elementor-icon-list-item:not(:last-child):after{border-color:var( --e-global-color-text );}.elementor-widget-icon-list .elementor-icon-list-icon i{color:var( --e-global-color-primary );}.elementor-widget-icon-list .elementor-icon-list-icon svg{fill:var( --e-global-color-primary );}.elementor-widget-icon-list .elementor-icon-list-item > .elementor-icon-list-text, .elementor-widget-icon-list .elementor-icon-list-item > a{font-family:var( --e-global-typography-text-font-family ), Sans-serif;font-weight:var( --e-global-typography-text-font-weight );}.elementor-widget-icon-list .elementor-icon-list-text{color:var( --e-global-color-secondary );}.elementor-1386 .elementor-element.elementor-element-45808f0 > .elementor-widget-container{margin:0px 0px 0px 1px;padding:0px 0px 0px 0px;}.elementor-1386 .elementor-element.elementor-element-45808f0{z-index:999;--e-icon-list-icon-size:14px;--icon-vertical-offset:-2px;}.elementor-1386 .elementor-element.elementor-element-45808f0 .elementor-icon-list-icon i{transition:color 0.3s;}.elementor-1386 .elementor-element.elementor-element-45808f0 .elementor-icon-list-icon svg{transition:fill 0.3s;}.elementor-1386 .elementor-element.elementor-element-45808f0 .elementor-icon-list-icon{padding-inline-end:0px;}.elementor-1386 .elementor-element.elementor-element-45808f0 .elementor-icon-list-item > .elementor-icon-list-text, .elementor-1386 .elementor-element.elementor-element-45808f0 .elementor-icon-list-item > a{font-family:"Kanit", Sans-serif;font-size:1.3vw;font-weight:400;line-height:1.4em;}.elementor-1386 .elementor-element.elementor-element-45808f0 .elementor-icon-list-text{color:#BBBBBB;transition:color 0.3s;}.elementor-1386 .elementor-element.elementor-element-45808f0 .elementor-icon-list-item:hover .elementor-icon-list-text{color:#FFFFFF;}.elementor-1386 .elementor-element.elementor-element-3d0bc2db{--display:flex;--margin-top:0px;--margin-bottom:0px;--margin-left:0px;--margin-right:0px;--padding-top:0px;--padding-bottom:0px;--padding-left:0px;--padding-right:0px;}.elementor-1386 .elementor-element.elementor-element-3d0bc2db .wcf-image-hover{background-image:none;}.elementor-1386 .elementor-element.elementor-element-2b63802b{--wcf-duration:1000ms;--wcf-delay:0ms;--wcf-ease:ease;}.elementor-1386 .elementor-element.elementor-element-2b63802b .wcf--title{color:#FFFFFF;font-family:"Teko", Sans-serif;font-size:1.9vw;font-weight:600;text-transform:uppercase;line-height:28.5px;}.elementor-1386 .elementor-element.elementor-element-2b63802b .wcf--title .highlight{color:#f00000;}.elementor-1386 .elementor-element.elementor-element-8a68bcc{--wcf-duration:1000ms;--wcf-delay:0ms;--wcf-ease:ease;width:var( --container-widget-width, 94% );max-width:94%;--container-widget-width:94%;--container-widget-flex-grow:0;}.elementor-1386 .elementor-element.elementor-element-8a68bcc .wcf--text{color:#999999;}.elementor-1386 .elementor-element.elementor-element-8a68bcc .wcf--text, .elementor-1386 .elementor-element.elementor-element-8a68bcc .wcf--text *{font-family:"Kanit", Sans-serif;font-size:1.2vw;font-weight:500;line-height:1.5em;}.elementor-1386 .elementor-element.elementor-element-13ef23df{--display:flex;--flex-direction:column;--container-widget-width:calc( ( 1 - var( --container-widget-flex-grow ) ) * 100% );--container-widget-height:initial;--container-widget-flex-grow:0;--container-widget-align-self:initial;--flex-wrap-mobile:wrap;--align-items:flex-start;--padding-top:0vw;--padding-bottom:0vw;--padding-left:3vw;--padding-right:0vw;}.elementor-1386 .elementor-element.elementor-element-13ef23df .wcf-image-hover{background-image:none;}.elementor-1386 .elementor-element.elementor-element-234e1291{--wcf-duration:1000ms;--wcf-delay:0ms;--wcf-ease:ease;}.elementor-1386 .elementor-element.elementor-element-234e1291 .wcf--title{color:#FFFFFF;font-family:"Teko", Sans-serif;font-size:1.9vw;font-weight:600;line-height:28.5px;}.elementor-1386 .elementor-element.elementor-element-234e1291 .wcf--title .highlight{color:#f00000;}.elementor-1386 .elementor-element.elementor-element-17fab581 .elementor-icon-list-items:not(.elementor-inline-items) .elementor-icon-list-item:not(:last-child){padding-block-end:calc(0.5em/2);}.elementor-1386 .elementor-element.elementor-element-17fab581 .elementor-icon-list-items:not(.elementor-inline-items) .elementor-icon-list-item:not(:first-child){margin-block-start:calc(0.5em/2);}.elementor-1386 .elementor-element.elementor-element-17fab581 .elementor-icon-list-items.elementor-inline-items .elementor-icon-list-item{margin-inline:calc(0.5em/2);}.elementor-1386 .elementor-element.elementor-element-17fab581 .elementor-icon-list-items.elementor-inline-items{margin-inline:calc(-0.5em/2);}.elementor-1386 .elementor-element.elementor-element-17fab581 .elementor-icon-list-items.elementor-inline-items .elementor-icon-list-item:after{inset-inline-end:calc(-0.5em/2);}.elementor-1386 .elementor-element.elementor-element-17fab581 .elementor-icon-list-icon i{transition:color 0.3s;}.elementor-1386 .elementor-element.elementor-element-17fab581 .elementor-icon-list-icon svg{transition:fill 0.3s;}.elementor-1386 .elementor-element.elementor-element-17fab581{--icon-vertical-offset:0px;}.elementor-1386 .elementor-element.elementor-element-17fab581 .elementor-icon-list-item > .elementor-icon-list-text, .elementor-1386 .elementor-element.elementor-element-17fab581 .elementor-icon-list-item > a{font-family:"Kanit", Sans-serif;font-size:1.2vw;text-transform:capitalize;}.elementor-1386 .elementor-element.elementor-element-17fab581 .elementor-icon-list-text{color:#666666;transition:color 0.3s;}.elementor-1386 .elementor-element.elementor-element-17fab581 .elementor-icon-list-item:hover .elementor-icon-list-text{color:#FFFFFF;}.elementor-1386 .elementor-element.elementor-element-20d1018e{--display:flex;--gap:0px 0px;--row-gap:0px;--column-gap:0px;--margin-top:0px;--margin-bottom:0px;--margin-left:0px;--margin-right:0px;--padding-top:0px;--padding-bottom:0px;--padding-left:0px;--padding-right:0px;}.elementor-1386 .elementor-element.elementor-element-20d1018e .wcf-image-hover{background-image:none;}.elementor-1386 .elementor-element.elementor-element-5ff57893{--wcf-duration:1000ms;--wcf-delay:0ms;--wcf-ease:ease;}.elementor-1386 .elementor-element.elementor-element-5ff57893 .wcf--title{color:#FFFFFF;font-family:"Teko", Sans-serif;font-size:1.9vw;font-weight:600;text-transform:uppercase;line-height:28.5px;}.elementor-1386 .elementor-element.elementor-element-5ff57893 .wcf--title .highlight{color:#f00000;}.elementor-1386 .elementor-element.elementor-element-ef3e567{--wcf-duration:1000ms;--wcf-delay:0ms;--wcf-ease:ease;width:var( --container-widget-width, 97% );max-width:97%;--container-widget-width:97%;--container-widget-flex-grow:0;}.elementor-1386 .elementor-element.elementor-element-ef3e567 > .elementor-widget-container{margin:0px 0px 0px 0px;padding:1vw 0vw 0vw 0vw;}.elementor-1386 .elementor-element.elementor-element-ef3e567 .wcf--text{color:#666666;text-shadow:0px 0px 10px rgba(0,0,0,0.3);}.elementor-1386 .elementor-element.elementor-element-ef3e567 .wcf--text, .elementor-1386 .elementor-element.elementor-element-ef3e567 .wcf--text *{font-family:"Kanit", Sans-serif;font-size:1.2vw;font-weight:400;line-height:1.6em;}.elementor-1386 .elementor-element.elementor-element-ef3e567 .wcf--text a:hover,.elementor-1386 .elementor-element.elementor-element-ef3e567 .wcf--text a:focus{color:#FFFFFF !important;}.elementor-1386 .elementor-element.elementor-element-4f0c2c9e > .elementor-widget-container{margin:0px 0px 0px 0px;padding:0vw 0vw 0.7vw 0vw;}.elementor-1386 .elementor-element.elementor-element-4f0c2c9e .elementor-icon-list-icon i{transition:color 0.3s;}.elementor-1386 .elementor-element.elementor-element-4f0c2c9e .elementor-icon-list-icon svg{transition:fill 0.3s;}.elementor-1386 .elementor-element.elementor-element-4f0c2c9e{--e-icon-list-icon-size:14px;--icon-vertical-offset:0px;}.elementor-1386 .elementor-element.elementor-element-4f0c2c9e .elementor-icon-list-item > .elementor-icon-list-text, .elementor-1386 .elementor-element.elementor-element-4f0c2c9e .elementor-icon-list-item > a{font-family:"Kanit", Sans-serif;font-size:1.3vw;font-weight:400;line-height:23.5px;}.elementor-1386 .elementor-element.elementor-element-4f0c2c9e .elementor-icon-list-text{color:#666666;transition:color 0.3s;}.elementor-1386 .elementor-element.elementor-element-4f0c2c9e .elementor-icon-list-item:hover .elementor-icon-list-text{color:#FFFFFF;}.elementor-1386 .elementor-element.elementor-element-4858f99f > .elementor-widget-container{margin:0px 0px 0px 0px;}.elementor-1386 .elementor-element.elementor-element-4858f99f .elementor-icon-list-icon i{transition:color 0.3s;}.elementor-1386 .elementor-element.elementor-element-4858f99f .elementor-icon-list-icon svg{transition:fill 0.3s;}.elementor-1386 .elementor-element.elementor-element-4858f99f{--e-icon-list-icon-size:14px;--icon-vertical-offset:0px;}.elementor-1386 .elementor-element.elementor-element-4858f99f .elementor-icon-list-item > .elementor-icon-list-text, .elementor-1386 .elementor-element.elementor-element-4858f99f .elementor-icon-list-item > a{font-family:"Kanit", Sans-serif;font-size:1.3vw;font-weight:400;line-height:23.5px;}.elementor-1386 .elementor-element.elementor-element-4858f99f .elementor-icon-list-text{color:#666666;transition:color 0.3s;}.elementor-1386 .elementor-element.elementor-element-4858f99f .elementor-icon-list-item:hover .elementor-icon-list-text{color:#FFFFFF;}.elementor-1386 .elementor-element.elementor-element-49f74ea{--display:flex;--flex-direction:column;--container-widget-width:calc( ( 1 - var( --container-widget-flex-grow ) ) * 100% );--container-widget-height:initial;--container-widget-flex-grow:0;--container-widget-align-self:initial;--flex-wrap-mobile:wrap;--justify-content:center;--align-items:center;--margin-top:0px;--margin-bottom:0px;--margin-left:0px;--margin-right:0px;--padding-top:5vw;--padding-bottom:5vw;--padding-left:0vw;--padding-right:0vw;}.elementor-1386 .elementor-element.elementor-element-49f74ea:not(.elementor-motion-effects-element-type-background), .elementor-1386 .elementor-element.elementor-element-49f74ea > .elementor-motion-effects-container > .elementor-motion-effects-layer{background-color:#121212;}.elementor-1386 .elementor-element.elementor-element-49f74ea .wcf-image-hover{background-image:none;}.elementor-1386 .elementor-element.elementor-element-be5d338{--display:flex;--flex-direction:row;--container-widget-width:initial;--container-widget-height:100%;--container-widget-flex-grow:1;--container-widget-align-self:stretch;--flex-wrap-mobile:wrap;--margin-top:0px;--margin-bottom:0px;--margin-left:0px;--margin-right:0px;--padding-top:0px;--padding-bottom:0px;--padding-left:0px;--padding-right:0px;}.elementor-1386 .elementor-element.elementor-element-be5d338 .wcf-image-hover{background-image:none;}.elementor-1386 .elementor-element.elementor-element-7b03cf1{--display:flex;--gap:2vw 2vw;--row-gap:2vw;--column-gap:2vw;--margin-top:0px;--margin-bottom:0px;--margin-left:0px;--margin-right:0px;--padding-top:0px;--padding-bottom:0px;--padding-left:0px;--padding-right:0px;}.elementor-1386 .elementor-element.elementor-element-7b03cf1 .wcf-image-hover{background-image:none;}.elementor-1386 .elementor-element.elementor-element-117b99a > .elementor-widget-container{margin:0px 0px 0px 0px;padding:0px 0px 0px 0px;}.elementor-1386 .elementor-element.elementor-element-117b99a img{width:42%;}.elementor-1386 .elementor-element.elementor-element-e34a3a5{--display:flex;--margin-top:0px;--margin-bottom:0px;--margin-left:0px;--margin-right:0px;--padding-top:0px;--padding-bottom:0px;--padding-left:0px;--padding-right:0px;}.elementor-1386 .elementor-element.elementor-element-e34a3a5 .wcf-image-hover{background-image:none;}.elementor-1386 .elementor-element.elementor-element-9adfccc{--wcf-duration:1000ms;--wcf-delay:0ms;--wcf-ease:ease;width:var( --container-widget-width, 310px );max-width:310px;--container-widget-width:310px;--container-widget-flex-grow:0;}.elementor-1386 .elementor-element.elementor-element-9adfccc .wcf--text{color:#999999;}.elementor-1386 .elementor-element.elementor-element-9adfccc .wcf--text, .elementor-1386 .elementor-element.elementor-element-9adfccc .wcf--text *{font-family:"Kanit", Sans-serif;font-size:1.2vw;font-weight:500;line-height:23.5px;}.elementor-widget-form .elementor-field-group > label, .elementor-widget-form .elementor-field-subgroup label{color:var( --e-global-color-text );}.elementor-widget-form .elementor-field-group > label{font-family:var( --e-global-typography-text-font-family ), Sans-serif;font-weight:var( --e-global-typography-text-font-weight );}.elementor-widget-form .elementor-field-type-html{color:var( --e-global-color-text );font-family:var( --e-global-typography-text-font-family ), Sans-serif;font-weight:var( --e-global-typography-text-font-weight );}.elementor-widget-form .elementor-field-group .elementor-field{color:var( --e-global-color-text );}.elementor-widget-form .elementor-field-group .elementor-field, .elementor-widget-form .elementor-field-subgroup label{font-family:var( --e-global-typography-text-font-family ), Sans-serif;font-weight:var( --e-global-typography-text-font-weight );}.elementor-widget-form .elementor-button{font-family:var( --e-global-typography-accent-font-family ), Sans-serif;font-weight:var( --e-global-typography-accent-font-weight );}.elementor-widget-form .e-form__buttons__wrapper__button-next{background-color:var( --e-global-color-accent );}.elementor-widget-form .elementor-button[type="submit"]{background-color:var( --e-global-color-accent );}.elementor-widget-form .e-form__buttons__wrapper__button-previous{background-color:var( --e-global-color-accent );}.elementor-widget-form .elementor-message{font-family:var( --e-global-typography-text-font-family ), Sans-serif;font-weight:var( --e-global-typography-text-font-weight );}.elementor-widget-form .e-form__indicators__indicator, .elementor-widget-form .e-form__indicators__indicator__label{font-family:var( --e-global-typography-accent-font-family ), Sans-serif;font-weight:var( --e-global-typography-accent-font-weight );}.elementor-widget-form{--e-form-steps-indicator-inactive-primary-color:var( --e-global-color-text );--e-form-steps-indicator-active-primary-color:var( --e-global-color-accent );--e-form-steps-indicator-completed-primary-color:var( --e-global-color-accent );--e-form-steps-indicator-progress-color:var( --e-global-color-accent );--e-form-steps-indicator-progress-background-color:var( --e-global-color-text );--e-form-steps-indicator-progress-meter-color:var( --e-global-color-text );}.elementor-widget-form .e-form__indicators__indicator__progress__meter{font-family:var( --e-global-typography-accent-font-family ), Sans-serif;font-weight:var( --e-global-typography-accent-font-weight );}.elementor-1386 .elementor-element.elementor-element-449b258 .elementor-field-group{padding-right:calc( 0.6em/2 );padding-left:calc( 0.6em/2 );margin-bottom:0.2em;}.elementor-1386 .elementor-element.elementor-element-449b258 .elementor-form-fields-wrapper{margin-left:calc( -0.6em/2 );margin-right:calc( -0.6em/2 );margin-bottom:-0.2em;}.elementor-1386 .elementor-element.elementor-element-449b258 .elementor-field-group.recaptcha_v3-bottomleft, .elementor-1386 .elementor-element.elementor-element-449b258 .elementor-field-group.recaptcha_v3-bottomright{margin-bottom:0;}body.rtl .elementor-1386 .elementor-element.elementor-element-449b258 .elementor-labels-inline .elementor-field-group > label{padding-left:0px;}body:not(.rtl) .elementor-1386 .elementor-element.elementor-element-449b258 .elementor-labels-inline .elementor-field-group > label{padding-right:0px;}body .elementor-1386 .elementor-element.elementor-element-449b258 .elementor-labels-above .elementor-field-group > label{padding-bottom:0px;}.elementor-1386 .elementor-element.elementor-element-449b258 .elementor-field-group > label{font-family:"Roboto", Sans-serif;font-weight:400;}.elementor-1386 .elementor-element.elementor-element-449b258 .elementor-field-type-html{padding-bottom:0px;font-family:"Roboto", Sans-serif;font-weight:400;}.elementor-1386 .elementor-element.elementor-element-449b258 .elementor-field-group .elementor-field, .elementor-1386 .elementor-element.elementor-element-449b258 .elementor-field-subgroup label{font-family:"Roboto", Sans-serif;font-size:1.1vw;font-weight:400;}.elementor-1386 .elementor-element.elementor-element-449b258 .elementor-field-group .elementor-field:not(.elementor-select-wrapper){background-color:#ffffff;}.elementor-1386 .elementor-element.elementor-element-449b258 .elementor-field-group .elementor-select-wrapper select{background-color:#ffffff;}.elementor-1386 .elementor-element.elementor-element-449b258 .elementor-button{font-family:"Roboto", Sans-serif;font-size:1.3vw;font-weight:500;}.elementor-1386 .elementor-element.elementor-element-449b258 .e-form__buttons__wrapper__button-next{color:#ffffff;}.elementor-1386 .elementor-element.elementor-element-449b258 .elementor-button[type="submit"]{color:#ffffff;}.elementor-1386 .elementor-element.elementor-element-449b258 .elementor-button[type="submit"] svg *{fill:#ffffff;}.elementor-1386 .elementor-element.elementor-element-449b258 .e-form__buttons__wrapper__button-previous{color:#ffffff;}.elementor-1386 .elementor-element.elementor-element-449b258 .e-form__buttons__wrapper__button-next:hover{background-color:#393939;color:#ffffff;}.elementor-1386 .elementor-element.elementor-element-449b258 .elementor-button[type="submit"]:hover{background-color:#393939;color:#ffffff;}.elementor-1386 .elementor-element.elementor-element-449b258 .elementor-button[type="submit"]:hover svg *{fill:#ffffff;}.elementor-1386 .elementor-element.elementor-element-449b258 .e-form__buttons__wrapper__button-previous:hover{color:#ffffff;}.elementor-1386 .elementor-element.elementor-element-449b258 .elementor-message{font-family:"Roboto", Sans-serif;font-size:1.1vw;font-weight:400;}.elementor-1386 .elementor-element.elementor-element-449b258 .e-form__indicators__indicator, .elementor-1386 .elementor-element.elementor-element-449b258 .e-form__indicators__indicator__label{font-family:"Roboto", Sans-serif;font-size:1.1vw;font-weight:500;}.elementor-1386 .elementor-element.elementor-element-449b258{--e-form-steps-indicators-spacing:20px;--e-form-steps-indicator-padding:30px;--e-form-steps-indicator-inactive-secondary-color:#ffffff;--e-form-steps-indicator-active-secondary-color:#ffffff;--e-form-steps-indicator-completed-secondary-color:#ffffff;--e-form-steps-divider-width:1px;--e-form-steps-divider-gap:10px;}.elementor-1386 .elementor-element.elementor-element-bb475ec{--display:flex;--flex-direction:column;--container-widget-width:calc( ( 1 - var( --container-widget-flex-grow ) ) * 100% );--container-widget-height:initial;--container-widget-flex-grow:0;--container-widget-align-self:initial;--flex-wrap-mobile:wrap;--align-items:flex-start;--padding-top:0vw;--padding-bottom:0vw;--padding-left:3vw;--padding-right:0vw;}.elementor-1386 .elementor-element.elementor-element-bb475ec .wcf-image-hover{background-image:none;}.elementor-1386 .elementor-element.elementor-element-cbbe166{--wcf-duration:1000ms;--wcf-delay:0ms;--wcf-ease:ease;}.elementor-1386 .elementor-element.elementor-element-cbbe166 .wcf--title{color:#FFFFFF;font-family:"Teko", Sans-serif;font-size:1.9vw;font-weight:600;line-height:28.5px;}.elementor-1386 .elementor-element.elementor-element-cbbe166 .wcf--title .highlight{color:#f00000;}.elementor-1386 .elementor-element.elementor-element-de20c35 .elementor-icon-list-items:not(.elementor-inline-items) .elementor-icon-list-item:not(:last-child){padding-block-end:calc(0.5em/2);}.elementor-1386 .elementor-element.elementor-element-de20c35 .elementor-icon-list-items:not(.elementor-inline-items) .elementor-icon-list-item:not(:first-child){margin-block-start:calc(0.5em/2);}.elementor-1386 .elementor-element.elementor-element-de20c35 .elementor-icon-list-items.elementor-inline-items .elementor-icon-list-item{margin-inline:calc(0.5em/2);}.elementor-1386 .elementor-element.elementor-element-de20c35 .elementor-icon-list-items.elementor-inline-items{margin-inline:calc(-0.5em/2);}.elementor-1386 .elementor-element.elementor-element-de20c35 .elementor-icon-list-items.elementor-inline-items .elementor-icon-list-item:after{inset-inline-end:calc(-0.5em/2);}.elementor-1386 .elementor-element.elementor-element-de20c35 .elementor-icon-list-icon i{transition:color 0.3s;}.elementor-1386 .elementor-element.elementor-element-de20c35 .elementor-icon-list-icon svg{transition:fill 0.3s;}.elementor-1386 .elementor-element.elementor-element-de20c35{--icon-vertical-offset:0px;}.elementor-1386 .elementor-element.elementor-element-de20c35 .elementor-icon-list-item > .elementor-icon-list-text, .elementor-1386 .elementor-element.elementor-element-de20c35 .elementor-icon-list-item > a{font-family:"Kanit", Sans-serif;font-size:1.2vw;text-transform:capitalize;}.elementor-1386 .elementor-element.elementor-element-de20c35 .elementor-icon-list-text{color:#8D8D8D;transition:color 0.3s;}.elementor-1386 .elementor-element.elementor-element-de20c35 .elementor-icon-list-item:hover .elementor-icon-list-text{color:#FFFFFF;}.elementor-1386 .elementor-element.elementor-element-dbff959{--display:flex;--gap:0px 0px;--row-gap:0px;--column-gap:0px;--margin-top:0px;--margin-bottom:0px;--margin-left:0px;--margin-right:0px;--padding-top:0px;--padding-bottom:0px;--padding-left:0px;--padding-right:0px;}.elementor-1386 .elementor-element.elementor-element-dbff959 .wcf-image-hover{background-image:none;}.elementor-1386 .elementor-element.elementor-element-a4b8994{--wcf-duration:1000ms;--wcf-delay:0ms;--wcf-ease:ease;}.elementor-1386 .elementor-element.elementor-element-a4b8994 .wcf--title{color:#FFFFFF;font-family:"Teko", Sans-serif;font-size:1.9vw;font-weight:600;text-transform:uppercase;line-height:28.5px;}.elementor-1386 .elementor-element.elementor-element-a4b8994 .wcf--title .highlight{color:#f00000;}.elementor-1386 .elementor-element.elementor-element-53ba325{--wcf-duration:1000ms;--wcf-delay:0ms;--wcf-ease:ease;width:var( --container-widget-width, 72% );max-width:72%;--container-widget-width:72%;--container-widget-flex-grow:0;}.elementor-1386 .elementor-element.elementor-element-53ba325 > .elementor-widget-container{margin:0px 0px 0px 0px;padding:1vw 0vw 0vw 0vw;}.elementor-1386 .elementor-element.elementor-element-53ba325 .wcf--text{color:#9B9B9B;}.elementor-1386 .elementor-element.elementor-element-53ba325 .wcf--text, .elementor-1386 .elementor-element.elementor-element-53ba325 .wcf--text *{font-family:"Kanit", Sans-serif;font-size:1.2vw;font-weight:400;line-height:23.5px;}.elementor-1386 .elementor-element.elementor-element-53ba325 .wcf--text a:hover,.elementor-1386 .elementor-element.elementor-element-53ba325 .wcf--text a:focus{color:#FFFFFF !important;}.elementor-1386 .elementor-element.elementor-element-687b393 > .elementor-widget-container{margin:0px 0px 0px 0px;padding:0vw 0vw 0.7vw 0vw;}.elementor-1386 .elementor-element.elementor-element-687b393 .elementor-icon-list-icon i{transition:color 0.3s;}.elementor-1386 .elementor-element.elementor-element-687b393 .elementor-icon-list-icon svg{transition:fill 0.3s;}.elementor-1386 .elementor-element.elementor-element-687b393{--e-icon-list-icon-size:14px;--icon-vertical-offset:0px;}.elementor-1386 .elementor-element.elementor-element-687b393 .elementor-icon-list-item > .elementor-icon-list-text, .elementor-1386 .elementor-element.elementor-element-687b393 .elementor-icon-list-item > a{font-family:"Kanit", Sans-serif;font-size:1.3vw;font-weight:400;line-height:23.5px;}.elementor-1386 .elementor-element.elementor-element-687b393 .elementor-icon-list-text{color:#9B9B9B;transition:color 0.3s;}.elementor-1386 .elementor-element.elementor-element-687b393 .elementor-icon-list-item:hover .elementor-icon-list-text{color:#FFFFFF;}.elementor-1386 .elementor-element.elementor-element-0bea3e6 > .elementor-widget-container{margin:0px 0px 0px 0px;}.elementor-1386 .elementor-element.elementor-element-0bea3e6 .elementor-icon-list-icon i{transition:color 0.3s;}.elementor-1386 .elementor-element.elementor-element-0bea3e6 .elementor-icon-list-icon svg{transition:fill 0.3s;}.elementor-1386 .elementor-element.elementor-element-0bea3e6{--e-icon-list-icon-size:14px;--icon-vertical-offset:0px;}.elementor-1386 .elementor-element.elementor-element-0bea3e6 .elementor-icon-list-item > .elementor-icon-list-text, .elementor-1386 .elementor-element.elementor-element-0bea3e6 .elementor-icon-list-item > a{font-family:"Kanit", Sans-serif;font-size:16px;font-weight:400;line-height:23.5px;}.elementor-1386 .elementor-element.elementor-element-0bea3e6 .elementor-icon-list-text{color:#9B9B9B;transition:color 0.3s;}.elementor-1386 .elementor-element.elementor-element-0bea3e6 .elementor-icon-list-item:hover .elementor-icon-list-text{color:#FFFFFF;}.elementor-1386 .elementor-element.elementor-element-827339d{--display:flex;}.elementor-1386 .elementor-element.elementor-element-827339d .wcf-image-hover{background-image:none;}.elementor-1386 .elementor-element.elementor-element-18bfa81{--wcf-duration:1000ms;--wcf-delay:0ms;--wcf-ease:ease;}.elementor-1386 .elementor-element.elementor-element-18bfa81 .wcf--title{color:#FFFFFF;font-family:"Teko", Sans-serif;font-size:1.9vw;font-weight:600;text-transform:uppercase;line-height:28.5px;}.elementor-1386 .elementor-element.elementor-element-18bfa81 .wcf--title .highlight{color:#f00000;}.elementor-1386 .elementor-element.elementor-element-f301f1b > .elementor-widget-container{margin:0px 0px 0px 1px;padding:0px 0px 0px 0px;}.elementor-1386 .elementor-element.elementor-element-f301f1b{z-index:999;--e-icon-list-icon-size:14px;--icon-vertical-offset:-2px;}.elementor-1386 .elementor-element.elementor-element-f301f1b .elementor-icon-list-icon i{transition:color 0.3s;}.elementor-1386 .elementor-element.elementor-element-f301f1b .elementor-icon-list-icon svg{transition:fill 0.3s;}.elementor-1386 .elementor-element.elementor-element-f301f1b .elementor-icon-list-icon{padding-inline-end:0px;}.elementor-1386 .elementor-element.elementor-element-f301f1b .elementor-icon-list-item > .elementor-icon-list-text, .elementor-1386 .elementor-element.elementor-element-f301f1b .elementor-icon-list-item > a{font-family:"Kanit", Sans-serif;font-size:1.3vw;font-weight:400;line-height:1.4em;}.elementor-1386 .elementor-element.elementor-element-f301f1b .elementor-icon-list-text{color:#BBBBBB;transition:color 0.3s;}.elementor-1386 .elementor-element.elementor-element-f301f1b .elementor-icon-list-item:hover .elementor-icon-list-text{color:#FFFFFF;}.elementor-1386 .elementor-element.elementor-element-38c77ca > .elementor-widget-container{margin:0px 0px 0px 0px;padding:0px 0px 0px 0px;}.elementor-1386 .elementor-element.elementor-element-38c77ca .wcf--social-icons ul{display:flex;flex-direction:row;gap:15px;}.elementor-1386 .elementor-element.elementor-element-38c77ca .wcf-social-icon{color:#9A9A9A;fill:#9A9A9A;--icon-size:18px;}.elementor-1386 .elementor-element.elementor-element-38c77ca .wcf-social-icon:hover, .elementor-1386 .elementor-element.elementor-element-38c77ca .wcf-social-icon:focus{color:#FFFFFF;fill:#FFFFFF;}.elementor-1386 .elementor-element.elementor-element-23b11d2{--display:flex;--flex-direction:column;--container-widget-width:100%;--container-widget-height:initial;--container-widget-flex-grow:0;--container-widget-align-self:initial;--flex-wrap-mobile:wrap;--margin-top:0px;--margin-bottom:0px;--margin-left:0px;--margin-right:0px;--padding-top:0px;--padding-bottom:0px;--padding-left:0px;--padding-right:0px;}.elementor-1386 .elementor-element.elementor-element-23b11d2:not(.elementor-motion-effects-element-type-background), .elementor-1386 .elementor-element.elementor-element-23b11d2 > .elementor-motion-effects-container > .elementor-motion-effects-layer{background-color:#000000;}.elementor-1386 .elementor-element.elementor-element-23b11d2 .wcf-image-hover{background-image:none;}.elementor-1386 .elementor-element.elementor-element-44fb7d3{--display:flex;--margin-top:0px;--margin-bottom:0px;--margin-left:0px;--margin-right:0px;--padding-top:2vw;--padding-bottom:1vw;--padding-left:0vw;--padding-right:0vw;}.elementor-1386 .elementor-element.elementor-element-44fb7d3 .wcf-image-hover{background-image:none;}.elementor-widget-text-editor{font-family:var( --e-global-typography-text-font-family ), Sans-serif;font-weight:var( --e-global-typography-text-font-weight );color:var( --e-global-color-text );}.elementor-widget-text-editor.elementor-drop-cap-view-stacked .elementor-drop-cap{background-color:var( --e-global-color-primary );}.elementor-widget-text-editor.elementor-drop-cap-view-framed .elementor-drop-cap, .elementor-widget-text-editor.elementor-drop-cap-view-default .elementor-drop-cap{color:var( --e-global-color-primary );border-color:var( --e-global-color-primary );}.elementor-1386 .elementor-element.elementor-element-a4cd6b5{--wcf-duration:1000ms;--wcf-delay:0ms;--wcf-ease:ease;text-align:center;font-family:"Roboto", Sans-serif;font-size:1.3vw;font-weight:400;color:#FFFFFF;}.elementor-1386 .elementor-element.elementor-element-a4cd6b5 > .elementor-widget-container{margin:0px 0px 0px 0px;padding:0px 0px 0px 0px;}@media(max-width:1366px){.elementor-1386 .elementor-element.elementor-element-13729f5{--margin-top:0px;--margin-bottom:0px;--margin-left:0px;--margin-right:0px;--padding-top:5vw;--padding-bottom:5vw;--padding-left:0vw;--padding-right:0vw;}.elementor-1386 .elementor-element.elementor-element-7addd77d{--margin-top:0px;--margin-bottom:0px;--margin-left:0px;--margin-right:0px;--padding-top:0px;--padding-bottom:0px;--padding-left:0px;--padding-right:0px;}.elementor-1386 .elementor-element.elementor-element-45808f0 > .elementor-widget-container{margin:0px 0px 0px 0px;padding:0px 0px 0px 0px;}.elementor-1386 .elementor-element.elementor-element-45808f0 .elementor-icon-list-item > .elementor-icon-list-text, .elementor-1386 .elementor-element.elementor-element-45808f0 .elementor-icon-list-item > a{font-size:1.1vw;line-height:1.7em;}.elementor-1386 .elementor-element.elementor-element-13ef23df{--padding-top:0vw;--padding-bottom:0vw;--padding-left:1.5vw;--padding-right:0vw;}.elementor-1386 .elementor-element.elementor-element-17fab581 > .elementor-widget-container{margin:0px 0px 0px 0px;padding:0px 0px 0px 0px;}.elementor-1386 .elementor-element.elementor-element-4f0c2c9e > .elementor-widget-container{padding:0vw 0vw 1vw 0vw;}.elementor-1386 .elementor-element.elementor-element-4858f99f > .elementor-widget-container{padding:0px 0px 0px 0px;}.elementor-1386 .elementor-element.elementor-element-4858f99f .elementor-icon-list-item > .elementor-icon-list-text, .elementor-1386 .elementor-element.elementor-element-4858f99f .elementor-icon-list-item > a{font-size:1.3vw;}.elementor-1386 .elementor-element.elementor-element-49f74ea{--margin-top:0px;--margin-bottom:0px;--margin-left:0px;--margin-right:0px;--padding-top:5vw;--padding-bottom:5vw;--padding-left:0vw;--padding-right:0vw;}.elementor-1386 .elementor-element.elementor-element-7b03cf1{--margin-top:0px;--margin-bottom:0px;--margin-left:0px;--margin-right:0px;--padding-top:0px;--padding-bottom:0px;--padding-left:0px;--padding-right:0px;}.elementor-1386 .elementor-element.elementor-element-bb475ec{--padding-top:0vw;--padding-bottom:0vw;--padding-left:1.5vw;--padding-right:0vw;}.elementor-1386 .elementor-element.elementor-element-de20c35 > .elementor-widget-container{margin:0px 0px 0px 0px;padding:0px 0px 0px 0px;}.elementor-1386 .elementor-element.elementor-element-f301f1b > .elementor-widget-container{margin:0px 0px 0px 0px;padding:0px 0px 0px 0px;}.elementor-1386 .elementor-element.elementor-element-f301f1b .elementor-icon-list-item > .elementor-icon-list-text, .elementor-1386 .elementor-element.elementor-element-f301f1b .elementor-icon-list-item > a{font-size:1.1vw;line-height:1.7em;}}@media(max-width:1200px){.elementor-1386 .elementor-element.elementor-element-45808f0 > .elementor-widget-container{margin:0px 0px 0px 0px;padding:0px 0px 0px 0px;}.elementor-1386 .elementor-element.elementor-element-45808f0 .elementor-icon-list-item > .elementor-icon-list-text, .elementor-1386 .elementor-element.elementor-element-45808f0 .elementor-icon-list-item > a{line-height:1.9em;}.elementor-1386 .elementor-element.elementor-element-2b63802b .wcf--title{font-size:2vw;}.elementor-1386 .elementor-element.elementor-element-8a68bcc .wcf--text, .elementor-1386 .elementor-element.elementor-element-8a68bcc .wcf--text *{font-size:1.3vw;}.elementor-1386 .elementor-element.elementor-element-13ef23df{--align-items:flex-start;--container-widget-width:calc( ( 1 - var( --container-widget-flex-grow ) ) * 100% );--padding-top:0px;--padding-bottom:0px;--padding-left:20px;--padding-right:0px;}.elementor-1386 .elementor-element.elementor-element-234e1291 .wcf--title{font-size:2vw;}.elementor-1386 .elementor-element.elementor-element-17fab581 > .elementor-widget-container{margin:0px 0px 0px 0px;padding:0px 0px 0px 0px;}.elementor-1386 .elementor-element.elementor-element-17fab581 .elementor-icon-list-item > .elementor-icon-list-text, .elementor-1386 .elementor-element.elementor-element-17fab581 .elementor-icon-list-item > a{font-size:1.3vw;}.elementor-1386 .elementor-element.elementor-element-5ff57893 .wcf--title{font-size:2vw;}.elementor-1386 .elementor-element.elementor-element-ef3e567 > .elementor-widget-container{margin:0px 0px 0px 0px;padding:2vw 0vw 0vw 0vw;}.elementor-1386 .elementor-element.elementor-element-ef3e567 .wcf--text, .elementor-1386 .elementor-element.elementor-element-ef3e567 .wcf--text *{font-size:1.3vw;line-height:1.3em;}.elementor-1386 .elementor-element.elementor-element-4f0c2c9e .elementor-icon-list-item > .elementor-icon-list-text, .elementor-1386 .elementor-element.elementor-element-4f0c2c9e .elementor-icon-list-item > a{font-size:1.3vw;}.elementor-1386 .elementor-element.elementor-element-4858f99f .elementor-icon-list-item > .elementor-icon-list-text, .elementor-1386 .elementor-element.elementor-element-4858f99f .elementor-icon-list-item > a{font-size:1.3vw;}.elementor-1386 .elementor-element.elementor-element-9adfccc .wcf--text, .elementor-1386 .elementor-element.elementor-element-9adfccc .wcf--text *{font-size:1.3vw;}.elementor-1386 .elementor-element.elementor-element-bb475ec{--align-items:flex-start;--container-widget-width:calc( ( 1 - var( --container-widget-flex-grow ) ) * 100% );--padding-top:0px;--padding-bottom:0px;--padding-left:20px;--padding-right:0px;}.elementor-1386 .elementor-element.elementor-element-cbbe166 .wcf--title{font-size:2vw;}.elementor-1386 .elementor-element.elementor-element-de20c35 > .elementor-widget-container{margin:0px 0px 0px 0px;padding:0px 0px 0px 0px;}.elementor-1386 .elementor-element.elementor-element-de20c35 .elementor-icon-list-item > .elementor-icon-list-text, .elementor-1386 .elementor-element.elementor-element-de20c35 .elementor-icon-list-item > a{font-size:1.3vw;}.elementor-1386 .elementor-element.elementor-element-a4b8994 .wcf--title{font-size:2vw;}.elementor-1386 .elementor-element.elementor-element-53ba325 > .elementor-widget-container{margin:0px 0px 0px 0px;padding:2vw 0vw 0vw 0vw;}.elementor-1386 .elementor-element.elementor-element-53ba325 .wcf--text, .elementor-1386 .elementor-element.elementor-element-53ba325 .wcf--text *{font-size:1.3vw;line-height:1.3em;}.elementor-1386 .elementor-element.elementor-element-687b393 .elementor-icon-list-item > .elementor-icon-list-text, .elementor-1386 .elementor-element.elementor-element-687b393 .elementor-icon-list-item > a{font-size:1.3vw;}.elementor-1386 .elementor-element.elementor-element-0bea3e6 .elementor-icon-list-item > .elementor-icon-list-text, .elementor-1386 .elementor-element.elementor-element-0bea3e6 .elementor-icon-list-item > a{font-size:1.3vw;}.elementor-1386 .elementor-element.elementor-element-18bfa81 .wcf--title{font-size:2vw;}.elementor-1386 .elementor-element.elementor-element-f301f1b > .elementor-widget-container{margin:0px 0px 0px 0px;padding:0px 0px 0px 0px;}.elementor-1386 .elementor-element.elementor-element-f301f1b .elementor-icon-list-item > .elementor-icon-list-text, .elementor-1386 .elementor-element.elementor-element-f301f1b .elementor-icon-list-item > a{line-height:1.9em;}}@media(max-width:1024px){.elementor-1386 .elementor-element.elementor-element-13729f5{--padding-top:5vw;--padding-bottom:5vw;--padding-left:0vw;--padding-right:0vw;}.elementor-1386 .elementor-element.elementor-element-708a3cc{--margin-top:0px;--margin-bottom:0px;--margin-left:0px;--margin-right:0px;--padding-top:0px;--padding-bottom:0px;--padding-left:0px;--padding-right:0px;}.elementor-1386 .elementor-element.elementor-element-7addd77d{--margin-top:0px;--margin-bottom:0px;--margin-left:0px;--margin-right:0px;--padding-top:0px;--padding-bottom:0px;--padding-left:0px;--padding-right:0px;}.elementor-1386 .elementor-element.elementor-element-1d8cd9d5 img{width:46%;}.elementor-1386 .elementor-element.elementor-element-2b63802b .wcf--title{font-size:2.4vw;}.elementor-1386 .elementor-element.elementor-element-13ef23df{--padding-top:0px;--padding-bottom:0px;--padding-left:10px;--padding-right:0px;}.elementor-1386 .elementor-element.elementor-element-234e1291 .wcf--title{font-size:2.4vw;}.elementor-1386 .elementor-element.elementor-element-17fab581 .elementor-icon-list-item > .elementor-icon-list-text, .elementor-1386 .elementor-element.elementor-element-17fab581 .elementor-icon-list-item > a{font-size:1.5vw;}.elementor-1386 .elementor-element.elementor-element-5ff57893 .wcf--title{font-size:2.4vw;}.elementor-1386 .elementor-element.elementor-element-ef3e567 > .elementor-widget-container{padding:2vw 0vw 0vw 0vw;}.elementor-1386 .elementor-element.elementor-element-ef3e567{--container-widget-width:85%;--container-widget-flex-grow:0;width:var( --container-widget-width, 85% );max-width:85%;}.elementor-1386 .elementor-element.elementor-element-ef3e567 .wcf--text, .elementor-1386 .elementor-element.elementor-element-ef3e567 .wcf--text *{font-size:1.5vw;}.elementor-1386 .elementor-element.elementor-element-4f0c2c9e .elementor-icon-list-item > .elementor-icon-list-text, .elementor-1386 .elementor-element.elementor-element-4f0c2c9e .elementor-icon-list-item > a{font-size:1.5vw;}.elementor-1386 .elementor-element.elementor-element-4858f99f .elementor-icon-list-item > .elementor-icon-list-text, .elementor-1386 .elementor-element.elementor-element-4858f99f .elementor-icon-list-item > a{font-size:1.5vw;}.elementor-1386 .elementor-element.elementor-element-49f74ea{--padding-top:5vw;--padding-bottom:5vw;--padding-left:0vw;--padding-right:0vw;}.elementor-1386 .elementor-element.elementor-element-be5d338{--margin-top:0px;--margin-bottom:0px;--margin-left:0px;--margin-right:0px;--padding-top:0px;--padding-bottom:0px;--padding-left:0px;--padding-right:0px;}.elementor-1386 .elementor-element.elementor-element-7b03cf1{--margin-top:0px;--margin-bottom:0px;--margin-left:0px;--margin-right:0px;--padding-top:0px;--padding-bottom:0px;--padding-left:0px;--padding-right:0px;}.elementor-1386 .elementor-element.elementor-element-117b99a img{width:46%;}.elementor-1386 .elementor-element.elementor-element-bb475ec{--padding-top:0px;--padding-bottom:0px;--padding-left:10px;--padding-right:0px;}.elementor-1386 .elementor-element.elementor-element-cbbe166 .wcf--title{font-size:2.4vw;}.elementor-1386 .elementor-element.elementor-element-de20c35 .elementor-icon-list-item > .elementor-icon-list-text, .elementor-1386 .elementor-element.elementor-element-de20c35 .elementor-icon-list-item > a{font-size:1.5vw;}.elementor-1386 .elementor-element.elementor-element-a4b8994 .wcf--title{font-size:2.4vw;}.elementor-1386 .elementor-element.elementor-element-53ba325 > .elementor-widget-container{padding:2vw 0vw 0vw 0vw;}.elementor-1386 .elementor-element.elementor-element-53ba325{--container-widget-width:85%;--container-widget-flex-grow:0;width:var( --container-widget-width, 85% );max-width:85%;}.elementor-1386 .elementor-element.elementor-element-53ba325 .wcf--text, .elementor-1386 .elementor-element.elementor-element-53ba325 .wcf--text *{font-size:1.5vw;}.elementor-1386 .elementor-element.elementor-element-687b393 .elementor-icon-list-item > .elementor-icon-list-text, .elementor-1386 .elementor-element.elementor-element-687b393 .elementor-icon-list-item > a{font-size:1.5vw;}.elementor-1386 .elementor-element.elementor-element-0bea3e6 .elementor-icon-list-item > .elementor-icon-list-text, .elementor-1386 .elementor-element.elementor-element-0bea3e6 .elementor-icon-list-item > a{font-size:1.5vw;}.elementor-1386 .elementor-element.elementor-element-18bfa81 .wcf--title{font-size:2.4vw;}}@media(max-width:880px){.elementor-1386 .elementor-element.elementor-element-13ef23df{--padding-top:0px;--padding-bottom:0px;--padding-left:0px;--padding-right:0px;}.elementor-1386 .elementor-element.elementor-element-bb475ec{--padding-top:0px;--padding-bottom:0px;--padding-left:0px;--padding-right:0px;}}@media(max-width:767px){.elementor-1386 .elementor-element.elementor-element-7addd77d{--padding-top:0px;--padding-bottom:15px;--padding-left:0px;--padding-right:0px;}.elementor-1386 .elementor-element.elementor-element-13ef23df{--gap:10px 10px;--row-gap:10px;--column-gap:10px;}.elementor-1386 .elementor-element.elementor-element-17fab581 .elementor-icon-list-items:not(.elementor-inline-items) .elementor-icon-list-item:not(:last-child){padding-block-end:calc(8px/2);}.elementor-1386 .elementor-element.elementor-element-17fab581 .elementor-icon-list-items:not(.elementor-inline-items) .elementor-icon-list-item:not(:first-child){margin-block-start:calc(8px/2);}.elementor-1386 .elementor-element.elementor-element-17fab581 .elementor-icon-list-items.elementor-inline-items .elementor-icon-list-item{margin-inline:calc(8px/2);}.elementor-1386 .elementor-element.elementor-element-17fab581 .elementor-icon-list-items.elementor-inline-items{margin-inline:calc(-8px/2);}.elementor-1386 .elementor-element.elementor-element-17fab581 .elementor-icon-list-items.elementor-inline-items .elementor-icon-list-item:after{inset-inline-end:calc(-8px/2);}.elementor-1386 .elementor-element.elementor-element-20d1018e{--gap:10px 10px;--row-gap:10px;--column-gap:10px;--padding-top:0px;--padding-bottom:10px;--padding-left:0px;--padding-right:0px;}.elementor-1386 .elementor-element.elementor-element-49f74ea{--margin-top:0px;--margin-bottom:0px;--margin-left:0px;--margin-right:0px;--padding-top:3vw;--padding-bottom:3vw;--padding-left:0vw;--padding-right:0vw;}.elementor-1386 .elementor-element.elementor-element-be5d338{--margin-top:0px;--margin-bottom:0px;--margin-left:0px;--margin-right:0px;--padding-top:0px;--padding-bottom:0px;--padding-left:0px;--padding-right:0px;}.elementor-1386 .elementor-element.elementor-element-7b03cf1{--gap:6vw 6vw;--row-gap:6vw;--column-gap:6vw;--margin-top:0px;--margin-bottom:0px;--margin-left:0px;--margin-right:0px;--padding-top:0px;--padding-bottom:0px;--padding-left:0px;--padding-right:0px;}.elementor-1386 .elementor-element.elementor-element-117b99a > .elementor-widget-container{margin:0px 0px 0px 0px;padding:0px 0px 0px 0px;}.elementor-1386 .elementor-element.elementor-element-117b99a{text-align:center;}.elementor-1386 .elementor-element.elementor-element-117b99a img{width:41%;}.elementor-1386 .elementor-element.elementor-element-e34a3a5{--justify-content:center;--align-items:center;--container-widget-width:calc( ( 1 - var( --container-widget-flex-grow ) ) * 100% );--gap:0px 0px;--row-gap:0px;--column-gap:0px;--margin-top:0px;--margin-bottom:0px;--margin-left:0px;--margin-right:0px;--padding-top:5vw;--padding-bottom:5vw;--padding-left:0vw;--padding-right:0vw;}.elementor-1386 .elementor-element.elementor-element-e34a3a5.e-con{--align-self:center;}.elementor-1386 .elementor-element.elementor-element-9adfccc > .elementor-widget-container{margin:0px 0px 0px 0px;padding:0vw 0vw 2vw 0vw;}.elementor-1386 .elementor-element.elementor-element-9adfccc{--container-widget-width:88%;--container-widget-flex-grow:0;width:var( --container-widget-width, 88% );max-width:88%;}.elementor-1386 .elementor-element.elementor-element-9adfccc.elementor-element{--align-self:center;}.elementor-1386 .elementor-element.elementor-element-9adfccc .wcf--text, .elementor-1386 .elementor-element.elementor-element-9adfccc .wcf--text *{font-size:3.2vw;}.elementor-1386 .elementor-element.elementor-element-449b258{width:var( --container-widget-width, 75% );max-width:75%;--container-widget-width:75%;--container-widget-flex-grow:0;}.elementor-1386 .elementor-element.elementor-element-449b258 > .elementor-widget-container{margin:0px 0px 0px 0px;padding:0px 0px 0px 0px;}.elementor-1386 .elementor-element.elementor-element-449b258 .elementor-field-group > label{font-size:2.1vw;}.elementor-1386 .elementor-element.elementor-element-449b258 .elementor-field-type-html{font-size:2.2vw;}.elementor-1386 .elementor-element.elementor-element-449b258 .elementor-field-group .elementor-field, .elementor-1386 .elementor-element.elementor-element-449b258 .elementor-field-subgroup label{font-size:3.5vw;}.elementor-1386 .elementor-element.elementor-element-449b258 .elementor-button{font-size:3.8vw;}.elementor-1386 .elementor-element.elementor-element-449b258 .elementor-message{font-size:1.9vw;}.elementor-1386 .elementor-element.elementor-element-bb475ec{--width:45%;--gap:10px 10px;--row-gap:10px;--column-gap:10px;--margin-top:0px;--margin-bottom:0px;--margin-left:0px;--margin-right:0px;--padding-top:0vw;--padding-bottom:5vw;--padding-left:7vw;--padding-right:0vw;}.elementor-1386 .elementor-element.elementor-element-cbbe166 > .elementor-widget-container{margin:0px 0px 0px 0px;padding:0px 0px 0px 0px;}.elementor-1386 .elementor-element.elementor-element-cbbe166 .wcf--title{font-size:4.8vw;}.elementor-1386 .elementor-element.elementor-element-de20c35 .elementor-icon-list-items:not(.elementor-inline-items) .elementor-icon-list-item:not(:last-child){padding-block-end:calc(8px/2);}.elementor-1386 .elementor-element.elementor-element-de20c35 .elementor-icon-list-items:not(.elementor-inline-items) .elementor-icon-list-item:not(:first-child){margin-block-start:calc(8px/2);}.elementor-1386 .elementor-element.elementor-element-de20c35 .elementor-icon-list-items.elementor-inline-items .elementor-icon-list-item{margin-inline:calc(8px/2);}.elementor-1386 .elementor-element.elementor-element-de20c35 .elementor-icon-list-items.elementor-inline-items{margin-inline:calc(-8px/2);}.elementor-1386 .elementor-element.elementor-element-de20c35 .elementor-icon-list-items.elementor-inline-items .elementor-icon-list-item:after{inset-inline-end:calc(-8px/2);}.elementor-1386 .elementor-element.elementor-element-de20c35 .elementor-icon-list-item > .elementor-icon-list-text, .elementor-1386 .elementor-element.elementor-element-de20c35 .elementor-icon-list-item > a{font-size:3.7vw;}.elementor-1386 .elementor-element.elementor-element-dbff959{--width:46%;--gap:10px 10px;--row-gap:10px;--column-gap:10px;--padding-top:2vw;--padding-bottom:0vw;--padding-left:6vw;--padding-right:0vw;}.elementor-1386 .elementor-element.elementor-element-a4b8994 > .elementor-widget-container{margin:0px 0px 0px 0px;padding:0px 0px 0px 0px;}.elementor-1386 .elementor-element.elementor-element-a4b8994 .wcf--title{font-size:4.7vw;}.elementor-1386 .elementor-element.elementor-element-53ba325 > .elementor-widget-container{margin:0px 0px 0px 0px;padding:0vw 0vw 0vw 0vw;}.elementor-1386 .elementor-element.elementor-element-53ba325 .wcf--text, .elementor-1386 .elementor-element.elementor-element-53ba325 .wcf--text *{font-size:3vw;}.elementor-1386 .elementor-element.elementor-element-687b393 > .elementor-widget-container{margin:-3vw 0vw 0vw 0vw;padding:0vw 0vw 0vw 0vw;}.elementor-1386 .elementor-element.elementor-element-687b393 .elementor-icon-list-item > .elementor-icon-list-text, .elementor-1386 .elementor-element.elementor-element-687b393 .elementor-icon-list-item > a{font-size:2.8vw;}.elementor-1386 .elementor-element.elementor-element-0bea3e6 .elementor-icon-list-item > .elementor-icon-list-text, .elementor-1386 .elementor-element.elementor-element-0bea3e6 .elementor-icon-list-item > a{font-size:3.3vw;}.elementor-1386 .elementor-element.elementor-element-827339d{--width:100%;--align-items:flex-start;--container-widget-width:calc( ( 1 - var( --container-widget-flex-grow ) ) * 100% );--gap:10px 10px;--row-gap:10px;--column-gap:10px;--margin-top:0px;--margin-bottom:0px;--margin-left:0px;--margin-right:0px;--padding-top:4vw;--padding-bottom:2vw;--padding-left:8vw;--padding-right:0vw;}.elementor-1386 .elementor-element.elementor-element-18bfa81 > .elementor-widget-container{margin:0px 0px 0px 0px;padding:0px 0px 0px 0px;}.elementor-1386 .elementor-element.elementor-element-18bfa81.elementor-element{--align-self:flex-start;}.elementor-1386 .elementor-element.elementor-element-18bfa81 .wcf--title{font-size:5vw;}.elementor-1386 .elementor-element.elementor-element-f301f1b > .elementor-widget-container{margin:0px 0px 0px 0px;padding:0px 0px 0px 0px;}.elementor-1386 .elementor-element.elementor-element-f301f1b.elementor-element{--align-self:flex-start;}.elementor-1386 .elementor-element.elementor-element-f301f1b .elementor-icon-list-item > .elementor-icon-list-text, .elementor-1386 .elementor-element.elementor-element-f301f1b .elementor-icon-list-item > a{font-size:3.2vw;}.elementor-1386 .elementor-element.elementor-element-38c77ca > .elementor-widget-container{margin:2vw 0vw 0vw 0vw;padding:0px 0px 0px 0px;}.elementor-1386 .elementor-element.elementor-element-38c77ca.elementor-element{--align-self:flex-start;}.elementor-1386 .elementor-element.elementor-element-38c77ca .wcf-social-icon{--icon-size:14px;}.elementor-1386 .elementor-element.elementor-element-23b11d2{--margin-top:0px;--margin-bottom:0px;--margin-left:0px;--margin-right:0px;--padding-top:3vw;--padding-bottom:3vw;--padding-left:0vw;--padding-right:0vw;}.elementor-1386 .elementor-element.elementor-element-44fb7d3{--margin-top:0px;--margin-bottom:0px;--margin-left:0px;--margin-right:0px;--padding-top:1vw;--padding-bottom:1vw;--padding-left:0vw;--padding-right:0vw;}.elementor-1386 .elementor-element.elementor-element-a4cd6b5 > .elementor-widget-container{margin:0px 0px 0px 0px;padding:0px 0px 0px 0px;}.elementor-1386 .elementor-element.elementor-element-a4cd6b5{font-size:3.1vw;}}@media(min-width:768px){.elementor-1386 .elementor-element.elementor-element-708a3cc{--width:88%;}.elementor-1386 .elementor-element.elementor-element-7addd77d{--width:22%;}.elementor-1386 .elementor-element.elementor-element-3d0bc2db{--width:29%;}.elementor-1386 .elementor-element.elementor-element-13ef23df{--width:25%;}.elementor-1386 .elementor-element.elementor-element-20d1018e{--width:24%;}.elementor-1386 .elementor-element.elementor-element-be5d338{--width:88%;}.elementor-1386 .elementor-element.elementor-element-7b03cf1{--width:22%;}.elementor-1386 .elementor-element.elementor-element-e34a3a5{--width:29%;}.elementor-1386 .elementor-element.elementor-element-bb475ec{--width:25%;}.elementor-1386 .elementor-element.elementor-element-dbff959{--width:24%;}.elementor-1386 .elementor-element.elementor-element-44fb7d3{--width:100%;}}@media(max-width:1366px) and (min-width:768px){.elementor-1386 .elementor-element.elementor-element-7addd77d{--width:30%;}.elementor-1386 .elementor-element.elementor-element-13ef23df{--width:20%;}.elementor-1386 .elementor-element.elementor-element-7b03cf1{--width:30%;}.elementor-1386 .elementor-element.elementor-element-bb475ec{--width:20%;}}@media(max-width:1200px) and (min-width:768px){.elementor-1386 .elementor-element.elementor-element-7addd77d{--width:32%;}.elementor-1386 .elementor-element.elementor-element-13ef23df{--width:18%;}.elementor-1386 .elementor-element.elementor-element-7b03cf1{--width:32%;}.elementor-1386 .elementor-element.elementor-element-bb475ec{--width:18%;}}@media(max-width:1024px) and (min-width:768px){.elementor-1386 .elementor-element.elementor-element-7addd77d{--width:30%;}.elementor-1386 .elementor-element.elementor-element-3d0bc2db{--width:28%;}.elementor-1386 .elementor-element.elementor-element-7b03cf1{--width:30%;}.elementor-1386 .elementor-element.elementor-element-e34a3a5{--width:28%;}}@media(max-width:880px) and (min-width:768px){.elementor-1386 .elementor-element.elementor-element-7addd77d{--width:50%;}.elementor-1386 .elementor-element.elementor-element-3d0bc2db{--width:50%;}.elementor-1386 .elementor-element.elementor-element-13ef23df{--width:50%;}.elementor-1386 .elementor-element.elementor-element-20d1018e{--width:50%;}.elementor-1386 .elementor-element.elementor-element-7b03cf1{--width:50%;}.elementor-1386 .elementor-element.elementor-element-e34a3a5{--width:50%;}.elementor-1386 .elementor-element.elementor-element-bb475ec{--width:50%;}.elementor-1386 .elementor-element.elementor-element-dbff959{--width:50%;}}/* Start custom CSS for wcf--social-icons, class: .elementor-element-6c579561 */.elementor-1386 .elementor-element.elementor-element-6c579561 .wcf-social-icon {
    color: #9A9A9A;
    fill: #9A9A9A;
    --icon-size: 1.3vw !important;
}/* End custom CSS */</style>		<div data-elementor-type="wp-post" data-elementor-id="1386" class="elementor elementor-1386" data-elementor-post-type="wcf-addons-template">
				<div class="elementor-element elementor-element-13729f5 e-con-full elementor-hidden-mobile e-flex wcf-starter-animations-none e-con e-parent" data-id="13729f5" data-element_type="container" data-e-type="container" data-settings="{&quot;background_background&quot;:&quot;classic&quot;,&quot;wcf_enable_cursor_hover_effect_text&quot;:&quot;View&quot;}">
		<div class="elementor-element elementor-element-708a3cc e-con-full e-flex wcf-starter-animations-none e-con e-child" data-id="708a3cc" data-element_type="container" data-e-type="container" data-settings="{&quot;wcf_enable_cursor_hover_effect_text&quot;:&quot;View&quot;}">
		<div class="elementor-element elementor-element-7addd77d e-con-full e-flex wcf-starter-animations-none e-con e-child" data-id="7addd77d" data-element_type="container" data-e-type="container" data-settings="{&quot;wcf_enable_cursor_hover_effect_text&quot;:&quot;View&quot;}">
				<div class="elementor-element elementor-element-1d8cd9d5 elementor-widget elementor-widget-wcf--site-logo" data-id="1d8cd9d5" data-element_type="widget" data-e-type="widget" data-widget_type="wcf--site-logo.default">
				<div class="elementor-widget-container">
										<div class="elementor-image">
															<a href="/"						aria-label="Site Logo">
										<img loading="lazy" decoding="async" width="768" height="305" class="attachment-full size-full wp-image-8655" alt="13 UTOPiA" srcset="/wp-content/uploads/2024/06/13-utopia-logo-012.png 1691w, /wp-content/uploads/2024/06/13-utopia-logo-012-350x139.png 350w, /wp-content/uploads/2024/06/13-utopia-logo-012-300x119.png 300w, /wp-content/uploads/2024/06/13-utopia-logo-012-768x305.png 768w, /wp-content/uploads/2024/06/13-utopia-logo-012-1024x406.png 1024w, /wp-content/uploads/2024/06/13-utopia-logo-012-1536x609.png 1536w" sizes="(max-width: 768px) 48vw, 220px" src="/wp-content/uploads/2024/06/13-utopia-logo-012-768x305.png">										</a>
																		</div>
						</div>
				</div>
				<div class="elementor-element elementor-element-6c579561 elementor-widget elementor-widget-wcf--social-icons" data-id="6c579561" data-element_type="widget" data-e-type="widget" data-widget_type="wcf--social-icons.default">
				<div class="elementor-widget-container">
							<div class="wcf--social-icons">
			<ul>
									<li>
						<a class="elementor-icon wcf-social-icon social-icon- elementor-repeater-item-77237ae" href="https://www.facebook.com/13UTOPIA/" target="_blank">
							<span class="elementor-screen-only">Facebook-f</span>
							<svg class="e-font-icon-svg e-fab-facebook-f" viewBox="0 0 320 512" xmlns="http://www.w3.org/2000/svg"><path d="M279.14 288l14.22-92.66h-88.91v-60.13c0-25.35 12.42-50.06 52.24-50.06h40.42V6.26S260.43 0 225.36 0c-73.22 0-121.08 44.38-121.08 124.72v70.62H22.89V288h81.39v224h100.17V288z"></path></svg>						</a>
					</li>
										<li>
						<a class="elementor-icon wcf-social-icon social-icon- elementor-repeater-item-7fe7168" href="https://www.instagram.com/13_utopia_/" target="_blank">
							<span class="elementor-screen-only">Instagram</span>
							<svg class="e-font-icon-svg e-fab-instagram" viewBox="0 0 448 512" xmlns="http://www.w3.org/2000/svg"><path d="M224.1 141c-63.6 0-114.9 51.3-114.9 114.9s51.3 114.9 114.9 114.9S339 319.5 339 255.9 287.7 141 224.1 141zm0 189.6c-41.1 0-74.7-33.5-74.7-74.7s33.5-74.7 74.7-74.7 74.7 33.5 74.7 74.7-33.6 74.7-74.7 74.7zm146.4-194.3c0 14.9-12 26.8-26.8 26.8-14.9 0-26.8-12-26.8-26.8s12-26.8 26.8-26.8 26.8 12 26.8 26.8zm76.1 27.2c-1.7-35.9-9.9-67.7-36.2-93.9-26.2-26.2-58-34.4-93.9-36.2-37-2.1-147.9-2.1-184.9 0-35.8 1.7-67.6 9.9-93.9 36.1s-34.4 58-36.2 93.9c-2.1 37-2.1 147.9 0 184.9 1.7 35.9 9.9 67.7 36.2 93.9s58 34.4 93.9 36.2c37 2.1 147.9 2.1 184.9 0 35.9-1.7 67.7-9.9 93.9-36.2 26.2-26.2 34.4-58 36.2-93.9 2.1-37 2.1-147.8 0-184.8zM398.8 388c-7.8 19.6-22.9 34.7-42.6 42.6-29.5 11.7-99.5 9-132.1 9s-102.7 2.6-132.1-9c-19.6-7.8-34.7-22.9-42.6-42.6-11.7-29.5-9-99.5-9-132.1s-2.6-102.7 9-132.1c7.8-19.6 22.9-34.7 42.6-42.6 29.5-11.7 99.5-9 132.1-9s102.7-2.6 132.1 9c19.6 7.8 34.7 22.9 42.6 42.6 11.7 29.5 9 99.5 9 132.1s2.7 102.7-9 132.1z"></path></svg>						</a>
					</li>
										<li>
						<a class="elementor-icon wcf-social-icon social-icon- elementor-repeater-item-02b619e" href="https://www.linkedin.com/company/13utopia/" target="_blank">
							<span class="elementor-screen-only">Linkedin</span>
							<svg class="e-font-icon-svg e-fab-linkedin" viewBox="0 0 448 512" xmlns="http://www.w3.org/2000/svg"><path d="M416 32H31.9C14.3 32 0 46.5 0 64.3v383.4C0 465.5 14.3 480 31.9 480H416c17.6 0 32-14.5 32-32.3V64.3c0-17.8-14.4-32.3-32-32.3zM135.4 416H69V202.2h66.5V416zm-33.2-243c-21.3 0-38.5-17.3-38.5-38.5S80.9 96 102.2 96c21.2 0 38.5 17.3 38.5 38.5 0 21.3-17.2 38.5-38.5 38.5zm282.1 243h-66.4V312c0-24.8-.5-56.7-34.5-56.7-34.6 0-39.9 27-39.9 54.9V416h-66.4V202.2h63.7v29.2h.9c8.9-16.8 30.6-34.5 62.9-34.5 67.2 0 79.7 44.3 79.7 101.9V416z"></path></svg>						</a>
					</li>
										<li>
						<a class="elementor-icon wcf-social-icon social-icon- elementor-repeater-item-9cf7620" href="https://api.whatsapp.com/send?phone=919924131397" target="_blank">
							<span class="elementor-screen-only">Whatsapp</span>
							<svg class="e-font-icon-svg e-fab-whatsapp" viewBox="0 0 448 512" xmlns="http://www.w3.org/2000/svg"><path d="M380.9 97.1C339 55.1 283.2 32 223.9 32c-122.4 0-222 99.6-222 222 0 39.1 10.2 77.3 29.6 111L0 480l117.7-30.9c32.4 17.7 68.9 27 106.1 27h.1c122.3 0 224.1-99.6 224.1-222 0-59.3-25.2-115-67.1-157zm-157 341.6c-33.2 0-65.7-8.9-94-25.7l-6.7-4-69.8 18.3L72 359.2l-4.4-7c-18.5-29.4-28.2-63.3-28.2-98.2 0-101.7 82.8-184.5 184.6-184.5 49.3 0 95.6 19.2 130.4 54.1 34.8 34.9 56.2 81.2 56.1 130.5 0 101.8-84.9 184.6-186.6 184.6zm101.2-138.2c-5.5-2.8-32.8-16.2-37.9-18-5.1-1.9-8.8-2.8-12.5 2.8-3.7 5.6-14.3 18-17.6 21.8-3.2 3.7-6.5 4.2-12 1.4-32.6-16.3-54-29.1-75.5-66-5.7-9.8 5.7-9.1 16.3-30.3 1.8-3.7.9-6.9-.5-9.7-1.4-2.8-12.5-30.1-17.1-41.2-4.5-10.8-9.1-9.3-12.5-9.5-3.2-.2-6.9-.2-10.6-.2-3.7 0-9.7 1.4-14.8 6.9-5.1 5.6-19.4 19-19.4 46.3 0 27.3 19.9 53.7 22.6 57.4 2.8 3.7 39.1 59.7 94.8 83.8 35.2 15.2 49 16.5 66.6 13.9 10.7-1.6 32.8-13.4 37.4-26.4 4.6-13 4.6-24.1 3.2-26.4-1.3-2.5-5-3.9-10.5-6.6z"></path></svg>						</a>
					</li>
								</ul>
		</div>
						</div>
				</div>
				<div class="elementor-element elementor-element-45808f0 elementor-list-item-link-full_width elementor-widget elementor-widget-icon-list" data-id="45808f0" data-element_type="widget" data-e-type="widget" data-widget_type="icon-list.default">
				<div class="elementor-widget-container">
							<ul class="elementor-icon-list-items">
							<li class="elementor-icon-list-item">
											<a href="/privacy-policy">

											<span class="elementor-icon-list-text">  Privacy Policy</span>
											</a>
									</li>
								<li class="elementor-icon-list-item">
											<a href="/terms-and-condition">

											<span class="elementor-icon-list-text">Terms and Conditions</span>
											</a>
									</li>
								<li class="elementor-icon-list-item">
											<a href="/refund-and-return">

											<span class="elementor-icon-list-text">Refund and Return</span>
											</a>
									</li>
						</ul>
						</div>
				</div>
				</div>
		<div class="elementor-element elementor-element-3d0bc2db e-con-full e-flex wcf-starter-animations-none e-con e-child" data-id="3d0bc2db" data-element_type="container" data-e-type="container" data-settings="{&quot;background_background&quot;:&quot;classic&quot;,&quot;wcf_enable_cursor_hover_effect_text&quot;:&quot;View&quot;}">
				<div class="elementor-element elementor-element-2b63802b wcf-starter-animations-none elementor-widget elementor-widget-wcf--title" data-id="2b63802b" data-element_type="widget" data-e-type="widget" data-settings="{&quot;wcf_starter_animations&quot;:&quot;none&quot;,&quot;wcf_anim_duration&quot;:1000,&quot;wcf_anim_delay&quot;:0,&quot;wcf_anim_ease&quot;:&quot;ease&quot;}" data-widget_type="wcf--title.default">
				<div class="elementor-widget-container">
					<h4 class="wcf--title">Newsletter</h4>				</div>
				</div>
				<div class="elementor-element elementor-element-8a68bcc elementor-widget__width-initial wcf-starter-animations-none elementor-widget elementor-widget-wcf--text" data-id="8a68bcc" data-element_type="widget" data-e-type="widget" data-settings="{&quot;wcf_starter_animations&quot;:&quot;none&quot;,&quot;wcf_anim_duration&quot;:1000,&quot;wcf_anim_delay&quot;:0,&quot;wcf_anim_ease&quot;:&quot;ease&quot;}" data-widget_type="wcf--text.default">
				<div class="elementor-widget-container">
					<div class="wcf--text">Digital moves that matter <br>— join the journey.</div>				</div>
				</div>
				<div class="elementor-element elementor-element-13afc7b elementor-widget elementor-widget-wpforms" data-id="13afc7b" data-element_type="widget" data-e-type="widget" data-widget_type="wpforms.default">
				<div class="elementor-widget-container">
					<style id="wpforms-css-vars-elementor-widget-13afc7b">
				.elementor-widget-wpforms.elementor-element-13afc7b {
				--wpforms-label-color: #FFFFFF;
--wpforms-button-border-radius: 5px;
--wpforms-button-background-color: #292929;
--wpforms-button-size-font-size: 14px;
--wpforms-button-size-height: 37px;
--wpforms-button-size-padding-h: 15px;
--wpforms-button-size-margin-top: 5px;
			}
			</style><div class="wpforms-container wpforms-container-full wpforms-render-modern" id="wpforms-23882"><form id="wpforms-form-23882" class="wpforms-validate wpforms-form wpforms-ajax-form" data-formid="23882" method="post" enctype="multipart/form-data" action="/blog/" data-token="e847f649913d92d2497bef7f6b57e0a2" data-token-time="1788866842"><noscript class="wpforms-error-noscript">Please enable JavaScript in your browser to complete this form.</noscript><div id="wpforms-error-noscript" style="display: none;">Please enable JavaScript in your browser to complete this form.</div><div class="wpforms-field-container">		<div id="wpforms-23882-field_1-container"
			class="wpforms-field wpforms-field-text"
			data-field-type="text"
			data-field-id="1"
			>
			<label class="wpforms-field-label" for="wpforms-23882-field_1" >Email</label>
			<input type="text" id="wpforms-23882-field_1" class="wpforms-field-medium" name="wpforms[fields][1]" >
		</div>
		<div id="wpforms-23882-field_2-container" class="wpforms-field wpforms-field-email" data-field-id="2"><label class="wpforms-field-label" for="wpforms-23882-field_2">Email <span class="wpforms-required-label" aria-hidden="true">*</span></label><input type="email" id="wpforms-23882-field_2" class="wpforms-field-large wpforms-field-required" name="wpforms[fields][2]" placeholder="Email" spellcheck="false" aria-errormessage="wpforms-23882-field_2-error" required></div></div><!-- .wpforms-field-container --><div class="wpforms-recaptcha-container wpforms-is-hcaptcha" ><div class="h-captcha" data-sitekey="f11a35a2-4886-4d72-b832-9ef2634232da"></div><input type="text" name="g-recaptcha-hidden" class="wpforms-recaptcha-hidden" style="position:absolute!important;clip:rect(0,0,0,0)!important;height:1px!important;width:1px!important;border:0!important;overflow:hidden!important;padding:0!important;margin:0!important;" data-rule-hcaptcha="1"></div><div class="wpforms-submit-container" ><input type="hidden" name="wpforms[id]" value="23882"><input type="hidden" name="page_title" value="Blog"><input type="hidden" name="page_url" value="/blog/"><input type="hidden" name="url_referer" value=""><input type="hidden" name="page_id" value="19887"><input type="hidden" name="wpforms[post_id]" value="19887"><button type="submit" name="wpforms[submit]" id="wpforms-submit-23882" class="wpforms-submit" data-alt-text="Sending..." data-submit-text="Submit" aria-live="assertive" value="wpforms-submit">Submit</button><img loading="lazy" decoding="async" class="wpforms-submit-spinner" style="display: none;" width="26" height="26" alt="Loading" src="/img/submit-spin.svg"></div></form></div>  <!-- .wpforms-container -->				</div>
				</div>
				</div>
		<div class="elementor-element elementor-element-13ef23df e-con-full e-flex wcf-starter-animations-none e-con e-child" data-id="13ef23df" data-element_type="container" data-e-type="container" data-settings="{&quot;wcf_enable_cursor_hover_effect_text&quot;:&quot;View&quot;}">
				<div class="elementor-element elementor-element-234e1291 wcf-starter-animations-none elementor-widget elementor-widget-wcf--title" data-id="234e1291" data-element_type="widget" data-e-type="widget" data-settings="{&quot;wcf_starter_animations&quot;:&quot;none&quot;,&quot;wcf_anim_duration&quot;:1000,&quot;wcf_anim_delay&quot;:0,&quot;wcf_anim_ease&quot;:&quot;ease&quot;}" data-widget_type="wcf--title.default">
				<div class="elementor-widget-container">
					<h4 class="wcf--title">SERVICES</h4>				</div>
				</div>
				<div class="elementor-element elementor-element-17fab581 elementor-align-start elementor-icon-list--layout-traditional elementor-list-item-link-full_width elementor-widget elementor-widget-icon-list" data-id="17fab581" data-element_type="widget" data-e-type="widget" data-widget_type="icon-list.default">
				<div class="elementor-widget-container">
							<ul class="elementor-icon-list-items">
							<li class="elementor-icon-list-item">
											<a href="/search-engine-optimization">

											<span class="elementor-icon-list-text">SEO</span>
											</a>
									</li>
								<li class="elementor-icon-list-item">
											<a href="/digital-marketing">

											<span class="elementor-icon-list-text">Digital Marketing</span>
											</a>
									</li>
								<li class="elementor-icon-list-item">
											<a href="/web-development">

											<span class="elementor-icon-list-text">Web Development</span>
											</a>
									</li>
								<li class="elementor-icon-list-item">
											<a href="/cgi-videos">

											<span class="elementor-icon-list-text">CGI Videos</span>
											</a>
									</li>
								<li class="elementor-icon-list-item">
											<a href="/online-reputation-management">

											<span class="elementor-icon-list-text">ORM</span>
											</a>
									</li>
								<li class="elementor-icon-list-item">
											<a href="/email-marketing">

											<span class="elementor-icon-list-text">Email Marketing</span>
											</a>
									</li>
						</ul>
						</div>
				</div>
				</div>
		<div class="elementor-element elementor-element-20d1018e e-con-full e-flex wcf-starter-animations-none e-con e-child" data-id="20d1018e" data-element_type="container" data-e-type="container" data-settings="{&quot;wcf_enable_cursor_hover_effect_text&quot;:&quot;View&quot;}">
				<div class="elementor-element elementor-element-5ff57893 wcf-starter-animations-none elementor-widget elementor-widget-wcf--title" data-id="5ff57893" data-element_type="widget" data-e-type="widget" data-settings="{&quot;wcf_starter_animations&quot;:&quot;none&quot;,&quot;wcf_anim_duration&quot;:1000,&quot;wcf_anim_delay&quot;:0,&quot;wcf_anim_ease&quot;:&quot;ease&quot;}" data-widget_type="wcf--title.default">
				<div class="elementor-widget-container">
					<h4 class="wcf--title">Contact Us</h4>				</div>
				</div>
				<div class="elementor-element elementor-element-ef3e567 elementor-widget__width-initial wcf-starter-animations-none elementor-widget elementor-widget-wcf--text" data-id="ef3e567" data-element_type="widget" data-e-type="widget" data-settings="{&quot;wcf_starter_animations&quot;:&quot;none&quot;,&quot;wcf_anim_duration&quot;:1000,&quot;wcf_anim_delay&quot;:0,&quot;wcf_anim_ease&quot;:&quot;ease&quot;}" data-widget_type="wcf--text.default">
				<div class="elementor-widget-container">
					<div class="wcf--text"><p><span class="LrzXr">30 Kimbercroft Ct, Scarborough, ON M1S 4K9, Canada (Markham Corners)</span></p></div>				</div>
				</div>
				<div class="elementor-element elementor-element-4f0c2c9e elementor-list-item-link-full_width elementor-widget elementor-widget-icon-list" data-id="4f0c2c9e" data-element_type="widget" data-e-type="widget" data-widget_type="icon-list.default">
				<div class="elementor-widget-container">
							<ul class="elementor-icon-list-items">
							<li class="elementor-icon-list-item">
											<a href="tel:+14376039004">

											<span class="elementor-icon-list-text">+1 437-603-9004</span>
											</a>
									</li>
						</ul>
						</div>
				</div>
				<div class="elementor-element elementor-element-4858f99f elementor-list-item-link-full_width elementor-widget elementor-widget-icon-list" data-id="4858f99f" data-element_type="widget" data-e-type="widget" data-widget_type="icon-list.default">
				<div class="elementor-widget-container">
							<ul class="elementor-icon-list-items">
							<li class="elementor-icon-list-item">
											<a href="mailto:info@13utopia.com">

											<span class="elementor-icon-list-text">info@13utopia.com</span>
											</a>
									</li>
						</ul>
						</div>
				</div>
				</div>
				</div>
				</div>
		<div class="elementor-element elementor-element-49f74ea e-con-full elementor-hidden-widescreen elementor-hidden-desktop elementor-hidden-laptop elementor-hidden-tablet_extra elementor-hidden-tablet elementor-hidden-mobile_extra e-flex wcf-starter-animations-none e-con e-parent" data-id="49f74ea" data-element_type="container" data-e-type="container" data-settings="{&quot;background_background&quot;:&quot;classic&quot;,&quot;wcf_enable_cursor_hover_effect_text&quot;:&quot;View&quot;}">
		<div class="elementor-element elementor-element-be5d338 e-con-full e-flex wcf-starter-animations-none e-con e-child" data-id="be5d338" data-element_type="container" data-e-type="container" data-settings="{&quot;wcf_enable_cursor_hover_effect_text&quot;:&quot;View&quot;}">
		<div class="elementor-element elementor-element-7b03cf1 e-con-full e-flex wcf-starter-animations-none e-con e-child" data-id="7b03cf1" data-element_type="container" data-e-type="container" data-settings="{&quot;wcf_enable_cursor_hover_effect_text&quot;:&quot;View&quot;}">
				<div class="elementor-element elementor-element-117b99a elementor-widget elementor-widget-wcf--site-logo" data-id="117b99a" data-element_type="widget" data-e-type="widget" data-widget_type="wcf--site-logo.default">
				<div class="elementor-widget-container">
										<div class="elementor-image">
															<a href="/"						aria-label="Site Logo">
										<img loading="lazy" decoding="async" width="768" height="305" class="attachment-full size-full wp-image-8655" alt="13 UTOPiA" srcset="/wp-content/uploads/2024/06/13-utopia-logo-012.png 1691w, /wp-content/uploads/2024/06/13-utopia-logo-012-350x139.png 350w, /wp-content/uploads/2024/06/13-utopia-logo-012-300x119.png 300w, /wp-content/uploads/2024/06/13-utopia-logo-012-768x305.png 768w, /wp-content/uploads/2024/06/13-utopia-logo-012-1024x406.png 1024w, /wp-content/uploads/2024/06/13-utopia-logo-012-1536x609.png 1536w" sizes="(max-width: 768px) 48vw, 220px" src="/wp-content/uploads/2024/06/13-utopia-logo-012-768x305.png">										</a>
																		</div>
						</div>
				</div>
				</div>
		<div class="elementor-element elementor-element-e34a3a5 e-con-full e-flex wcf-starter-animations-none e-con e-child" data-id="e34a3a5" data-element_type="container" data-e-type="container" data-settings="{&quot;background_background&quot;:&quot;classic&quot;,&quot;wcf_enable_cursor_hover_effect_text&quot;:&quot;View&quot;}">
				<div class="elementor-element elementor-element-9adfccc elementor-widget__width-initial wcf-starter-animations-none elementor-widget elementor-widget-wcf--title" data-id="9adfccc" data-element_type="widget" data-e-type="widget" data-widget_type="wcf--title.default">
				<div class="elementor-widget-container">
					<h4 class="wcf--title" style="text-align: center">Newsletter</h4>				</div>
				</div>
				<div class="elementor-element elementor-element-9adfccc elementor-widget__width-initial wcf-starter-animations-none elementor-widget elementor-widget-wcf--text" data-id="9adfccc" data-element_type="widget" data-e-type="widget" data-settings="{&quot;wcf_starter_animations&quot;:&quot;none&quot;,&quot;wcf_anim_duration&quot;:1000,&quot;wcf_anim_delay&quot;:0,&quot;wcf_anim_ease&quot;:&quot;ease&quot;}" data-widget_type="wcf--text.default">
				<div class="elementor-widget-container">
					<div class="wcf--text"><p style="text-align: center">Digital moves that matter — join the journey.</p></div>				</div>
				</div>
				<div class="elementor-element elementor-element-449b258 elementor-widget-mobile__width-initial elementor-button-align-stretch elementor-widget elementor-widget-form" data-id="449b258" data-element_type="widget" data-e-type="widget" data-settings="{&quot;step_next_label&quot;:&quot;Next&quot;,&quot;step_previous_label&quot;:&quot;Previous&quot;,&quot;button_width&quot;:&quot;100&quot;,&quot;step_type&quot;:&quot;number_text&quot;,&quot;step_icon_shape&quot;:&quot;circle&quot;}" data-widget_type="form.default">
				<div class="elementor-widget-container">
							<form class="elementor-form" method="post" name="New Form" aria-label="New Form">
			<input type="hidden" name="post_id" value="1386"/>
			<input type="hidden" name="form_id" value="449b258"/>
			<input type="hidden" name="referer_title" value="Page Not Found - 13 UTOPIA" />

			
			<div class="elementor-form-fields-wrapper elementor-labels-above">
								<div class="elementor-field-type-email elementor-field-group elementor-column elementor-field-group-email elementor-col-100 elementor-field-required">
													<input size="1" type="email" name="form_fields[email]" id="form-field-email" class="elementor-field elementor-size-sm  elementor-field-textual" placeholder="Email" required="required">
											</div>
								<div class="elementor-field-group elementor-column elementor-field-type-submit elementor-col-100 e-form__buttons">
					<button class="elementor-button elementor-size-sm" type="submit">
						<span class="elementor-button-content-wrapper">
																						<span class="elementor-button-text">Send</span>
													</span>
					</button>
				</div>
			</div>
		</form>
						</div>
				</div>
				</div>
		<div class="elementor-element elementor-element-bb475ec e-con-full e-flex wcf-starter-animations-none e-con e-child" data-id="bb475ec" data-element_type="container" data-e-type="container" data-settings="{&quot;wcf_enable_cursor_hover_effect_text&quot;:&quot;View&quot;}">
				<div class="elementor-element elementor-element-cbbe166 wcf-starter-animations-none elementor-widget elementor-widget-wcf--title" data-id="cbbe166" data-element_type="widget" data-e-type="widget" data-settings="{&quot;wcf_starter_animations&quot;:&quot;none&quot;,&quot;wcf_anim_duration&quot;:1000,&quot;wcf_anim_delay&quot;:0,&quot;wcf_anim_ease&quot;:&quot;ease&quot;}" data-widget_type="wcf--title.default">
				<div class="elementor-widget-container">
					<h4 class="wcf--title">SERVICES</h4>				</div>
				</div>
				<div class="elementor-element elementor-element-de20c35 elementor-align-start elementor-icon-list--layout-traditional elementor-list-item-link-full_width elementor-widget elementor-widget-icon-list" data-id="de20c35" data-element_type="widget" data-e-type="widget" data-widget_type="icon-list.default">
				<div class="elementor-widget-container">
							<ul class="elementor-icon-list-items">
							<li class="elementor-icon-list-item">
											<a href="/search-engine-optimization">

											<span class="elementor-icon-list-text">SEO</span>
											</a>
									</li>
								<li class="elementor-icon-list-item">
											<a href="/digital-marketing">

											<span class="elementor-icon-list-text">Digital Marketing</span>
											</a>
									</li>
								<li class="elementor-icon-list-item">
											<a href="/web-development">

											<span class="elementor-icon-list-text">Web Development</span>
											</a>
									</li>
								<li class="elementor-icon-list-item">
											<a href="/cgi-videos">

											<span class="elementor-icon-list-text">CGI Videos</span>
											</a>
									</li>
								<li class="elementor-icon-list-item">
											<a href="/online-reputation-management">

											<span class="elementor-icon-list-text">ORM</span>
											</a>
									</li>
								<li class="elementor-icon-list-item">
											<a href="/email-marketing">

											<span class="elementor-icon-list-text">Email Marketing</span>
											</a>
									</li>
						</ul>
						</div>
				</div>
				</div>
		<div class="elementor-element elementor-element-dbff959 e-con-full e-flex wcf-starter-animations-none e-con e-child" data-id="dbff959" data-element_type="container" data-e-type="container" data-settings="{&quot;wcf_enable_cursor_hover_effect_text&quot;:&quot;View&quot;}">
				<div class="elementor-element elementor-element-a4b8994 wcf-starter-animations-none elementor-widget elementor-widget-wcf--title" data-id="a4b8994" data-element_type="widget" data-e-type="widget" data-settings="{&quot;wcf_starter_animations&quot;:&quot;none&quot;,&quot;wcf_anim_duration&quot;:1000,&quot;wcf_anim_delay&quot;:0,&quot;wcf_anim_ease&quot;:&quot;ease&quot;}" data-widget_type="wcf--title.default">
				<div class="elementor-widget-container">
					<h4 class="wcf--title">Contact Us</h4>				</div>
				</div>
				<div class="elementor-element elementor-element-53ba325 elementor-widget__width-initial wcf-starter-animations-none elementor-widget elementor-widget-wcf--text" data-id="53ba325" data-element_type="widget" data-e-type="widget" data-settings="{&quot;wcf_starter_animations&quot;:&quot;none&quot;,&quot;wcf_anim_duration&quot;:1000,&quot;wcf_anim_delay&quot;:0,&quot;wcf_anim_ease&quot;:&quot;ease&quot;}" data-widget_type="wcf--text.default">
				<div class="elementor-widget-container">
					<div class="wcf--text"><p>30 Kimbercroft Ct,</p><p>Markham Corners, Scarborough,</p><p>ON M1S 4K9, Canada</p></div>				</div>
				</div>
				<div class="elementor-element elementor-element-687b393 elementor-list-item-link-full_width elementor-widget elementor-widget-icon-list" data-id="687b393" data-element_type="widget" data-e-type="widget" data-widget_type="icon-list.default">
				<div class="elementor-widget-container">
							<ul class="elementor-icon-list-items">
							<li class="elementor-icon-list-item">
											<a href="tel:+14376039004">

											<span class="elementor-icon-list-text">+1 437-603-9004</span>
											</a>
									</li>
						</ul>
						</div>
				</div>
				<div class="elementor-element elementor-element-0bea3e6 elementor-list-item-link-full_width elementor-widget elementor-widget-icon-list" data-id="0bea3e6" data-element_type="widget" data-e-type="widget" data-widget_type="icon-list.default">
				<div class="elementor-widget-container">
							<ul class="elementor-icon-list-items">
							<li class="elementor-icon-list-item">
											<a href="mailto:info@13utopia.com">

											<span class="elementor-icon-list-text">info@13utopia.com</span>
											</a>
									</li>
						</ul>
						</div>
				</div>
				</div>
		<div class="elementor-element elementor-element-827339d e-con-full e-flex wcf-starter-animations-none e-con e-child" data-id="827339d" data-element_type="container" data-e-type="container" data-settings="{&quot;wcf_enable_cursor_hover_effect_text&quot;:&quot;View&quot;}">
				<div class="elementor-element elementor-element-18bfa81 wcf-starter-animations-none elementor-widget elementor-widget-wcf--title" data-id="18bfa81" data-element_type="widget" data-e-type="widget" data-settings="{&quot;wcf_starter_animations&quot;:&quot;none&quot;,&quot;wcf_anim_duration&quot;:1000,&quot;wcf_anim_delay&quot;:0,&quot;wcf_anim_ease&quot;:&quot;ease&quot;}" data-widget_type="wcf--title.default">
				<div class="elementor-widget-container">
					<h4 class="wcf--title">Legal</h4>				</div>
				</div>
				<div class="elementor-element elementor-element-f301f1b elementor-list-item-link-full_width elementor-widget elementor-widget-icon-list" data-id="f301f1b" data-element_type="widget" data-e-type="widget" data-widget_type="icon-list.default">
				<div class="elementor-widget-container">
							<ul class="elementor-icon-list-items">
							<li class="elementor-icon-list-item">
											<a href="/privacy-policy">

											<span class="elementor-icon-list-text">  Privacy Policy</span>
											</a>
									</li>
								<li class="elementor-icon-list-item">
											<a href="/terms-and-condition">

											<span class="elementor-icon-list-text">Terms and Conditions</span>
											</a>
									</li>
								<li class="elementor-icon-list-item">
											<a href="/refund-and-return">

											<span class="elementor-icon-list-text">Refund and Return</span>
											</a>
									</li>
						</ul>
						</div>
				</div>
				<div class="elementor-element elementor-element-38c77ca elementor-widget elementor-widget-wcf--social-icons" data-id="38c77ca" data-element_type="widget" data-e-type="widget" data-widget_type="wcf--social-icons.default">
				<div class="elementor-widget-container">
							<div class="wcf--social-icons">
			<ul>
									<li>
						<a class="elementor-icon wcf-social-icon social-icon- elementor-repeater-item-77237ae" href="https://www.facebook.com/13UTOPIA/" target="_blank">
							<span class="elementor-screen-only">Facebook-f</span>
							<svg class="e-font-icon-svg e-fab-facebook-f" viewBox="0 0 320 512" xmlns="http://www.w3.org/2000/svg"><path d="M279.14 288l14.22-92.66h-88.91v-60.13c0-25.35 12.42-50.06 52.24-50.06h40.42V6.26S260.43 0 225.36 0c-73.22 0-121.08 44.38-121.08 124.72v70.62H22.89V288h81.39v224h100.17V288z"></path></svg>						</a>
					</li>
										<li>
						<a class="elementor-icon wcf-social-icon social-icon- elementor-repeater-item-7fe7168" href="https://www.instagram.com/13_utopia_/" target="_blank">
							<span class="elementor-screen-only">Instagram</span>
							<svg class="e-font-icon-svg e-fab-instagram" viewBox="0 0 448 512" xmlns="http://www.w3.org/2000/svg"><path d="M224.1 141c-63.6 0-114.9 51.3-114.9 114.9s51.3 114.9 114.9 114.9S339 319.5 339 255.9 287.7 141 224.1 141zm0 189.6c-41.1 0-74.7-33.5-74.7-74.7s33.5-74.7 74.7-74.7 74.7 33.5 74.7 74.7-33.6 74.7-74.7 74.7zm146.4-194.3c0 14.9-12 26.8-26.8 26.8-14.9 0-26.8-12-26.8-26.8s12-26.8 26.8-26.8 26.8 12 26.8 26.8zm76.1 27.2c-1.7-35.9-9.9-67.7-36.2-93.9-26.2-26.2-58-34.4-93.9-36.2-37-2.1-147.9-2.1-184.9 0-35.8 1.7-67.6 9.9-93.9 36.1s-34.4 58-36.2 93.9c-2.1 37-2.1 147.9 0 184.9 1.7 35.9 9.9 67.7 36.2 93.9s58 34.4 93.9 36.2c37 2.1 147.9 2.1 184.9 0 35.9-1.7 67.7-9.9 93.9-36.2 26.2-26.2 34.4-58 36.2-93.9 2.1-37 2.1-147.8 0-184.8zM398.8 388c-7.8 19.6-22.9 34.7-42.6 42.6-29.5 11.7-99.5 9-132.1 9s-102.7 2.6-132.1-9c-19.6-7.8-34.7-22.9-42.6-42.6-11.7-29.5-9-99.5-9-132.1s-2.6-102.7 9-132.1c7.8-19.6 22.9-34.7 42.6-42.6 29.5-11.7 99.5-9 132.1-9s102.7-2.6 132.1 9c19.6 7.8 34.7 22.9 42.6 42.6 11.7 29.5 9 99.5 9 132.1s2.7 102.7-9 132.1z"></path></svg>						</a>
					</li>
										<li>
						<a class="elementor-icon wcf-social-icon social-icon- elementor-repeater-item-02b619e" href="https://www.linkedin.com/company/13utopia/" target="_blank">
							<span class="elementor-screen-only">Linkedin</span>
							<svg class="e-font-icon-svg e-fab-linkedin" viewBox="0 0 448 512" xmlns="http://www.w3.org/2000/svg"><path d="M416 32H31.9C14.3 32 0 46.5 0 64.3v383.4C0 465.5 14.3 480 31.9 480H416c17.6 0 32-14.5 32-32.3V64.3c0-17.8-14.4-32.3-32-32.3zM135.4 416H69V202.2h66.5V416zm-33.2-243c-21.3 0-38.5-17.3-38.5-38.5S80.9 96 102.2 96c21.2 0 38.5 17.3 38.5 38.5 0 21.3-17.2 38.5-38.5 38.5zm282.1 243h-66.4V312c0-24.8-.5-56.7-34.5-56.7-34.6 0-39.9 27-39.9 54.9V416h-66.4V202.2h63.7v29.2h.9c8.9-16.8 30.6-34.5 62.9-34.5 67.2 0 79.7 44.3 79.7 101.9V416z"></path></svg>						</a>
					</li>
										<li>
						<a class="elementor-icon wcf-social-icon social-icon- elementor-repeater-item-9cf7620" href="https://api.whatsapp.com/send?phone=919924131397" target="_blank">
							<span class="elementor-screen-only">Whatsapp</span>
							<svg class="e-font-icon-svg e-fab-whatsapp" viewBox="0 0 448 512" xmlns="http://www.w3.org/2000/svg"><path d="M380.9 97.1C339 55.1 283.2 32 223.9 32c-122.4 0-222 99.6-222 222 0 39.1 10.2 77.3 29.6 111L0 480l117.7-30.9c32.4 17.7 68.9 27 106.1 27h.1c122.3 0 224.1-99.6 224.1-222 0-59.3-25.2-115-67.1-157zm-157 341.6c-33.2 0-65.7-8.9-94-25.7l-6.7-4-69.8 18.3L72 359.2l-4.4-7c-18.5-29.4-28.2-63.3-28.2-98.2 0-101.7 82.8-184.5 184.6-184.5 49.3 0 95.6 19.2 130.4 54.1 34.8 34.9 56.2 81.2 56.1 130.5 0 101.8-84.9 184.6-186.6 184.6zm101.2-138.2c-5.5-2.8-32.8-16.2-37.9-18-5.1-1.9-8.8-2.8-12.5 2.8-3.7 5.6-14.3 18-17.6 21.8-3.2 3.7-6.5 4.2-12 1.4-32.6-16.3-54-29.1-75.5-66-5.7-9.8 5.7-9.1 16.3-30.3 1.8-3.7.9-6.9-.5-9.7-1.4-2.8-12.5-30.1-17.1-41.2-4.5-10.8-9.1-9.3-12.5-9.5-3.2-.2-6.9-.2-10.6-.2-3.7 0-9.7 1.4-14.8 6.9-5.1 5.6-19.4 19-19.4 46.3 0 27.3 19.9 53.7 22.6 57.4 2.8 3.7 39.1 59.7 94.8 83.8 35.2 15.2 49 16.5 66.6 13.9 10.7-1.6 32.8-13.4 37.4-26.4 4.6-13 4.6-24.1 3.2-26.4-1.3-2.5-5-3.9-10.5-6.6z"></path></svg>						</a>
					</li>
								</ul>
		</div>
						</div>
				</div>
				</div>
				</div>
				</div>
		<div class="elementor-element elementor-element-23b11d2 e-con-full e-flex wcf-starter-animations-none e-con e-parent" data-id="23b11d2" data-element_type="container" data-e-type="container" data-settings="{&quot;background_background&quot;:&quot;classic&quot;,&quot;wcf_enable_cursor_hover_effect_text&quot;:&quot;View&quot;}">
		<div class="elementor-element elementor-element-44fb7d3 e-con-full e-flex wcf-starter-animations-none e-con e-child" data-id="44fb7d3" data-element_type="container" data-e-type="container" data-settings="{&quot;wcf_enable_cursor_hover_effect_text&quot;:&quot;View&quot;}">
				<div class="elementor-element elementor-element-a4cd6b5 wcf-starter-animations-none elementor-widget elementor-widget-text-editor" data-id="a4cd6b5" data-element_type="widget" data-e-type="widget" data-settings="{&quot;wcf_starter_animations&quot;:&quot;none&quot;,&quot;wcf_anim_duration&quot;:1000,&quot;wcf_anim_delay&quot;:0,&quot;wcf_anim_ease&quot;:&quot;ease&quot;}" data-widget_type="text-editor.default">
				<div class="elementor-widget-container">
									<p><span data-mce-type="bookmark" style="display: inline-block; width: 0px; overflow: hidden; line-height: 0;" class="mce_SELRES_start">﻿</span>© 2026 <span style="color: #ffffff;"><a style="color: #ffffff;" href="/"><strong>13UTOPiA</strong> </a>.</span> All Rights Reserved</p>								</div>
				</div>
				</div>
				</div>
				</div>
		</div><!-- #page -->

<div class='wcf-scroll-to-top scroll-to-circle'><svg class="progress-circle svg-content" width="100%" height="100%" viewBox="-1 -1 102 102"><path d="M50,1 a49,49 0 0,1 0,98 a49,49 0 0,1 0,-98" /></svg><svg aria-hidden="true" class="e-font-icon-svg e-fas-arrow-up" viewBox="0 0 448 512" xmlns="http://www.w3.org/2000/svg"><path d="M34.9 289.5l-22.2-22.2c-9.4-9.4-9.4-24.6 0-33.9L207 39c9.4-9.4 24.6-9.4 33.9 0l194.3 194.3c9.4 9.4 9.4 24.6 0 33.9L413 289.4c-9.5 9.5-25 9.3-34.3-.4L264 168.6V456c0 13.3-10.7 24-24 24h-32c-13.3 0-24-10.7-24-24V168.6L69.2 289.1c-9.3 9.8-24.8 10-34.3.4z"></path></svg></div><div class="wcf-cursor"></div><div class="wcf-cursor-follower"></div>		<!-- Click to Chat - https://holithemes.com/plugins/click-to-chat/  v4.43 -->
			<style id="ht-ctc-entry-animations">.ht_ctc_entry_animation{animation-duration:0.4s;animation-fill-mode:both;animation-delay:0s;animation-iteration-count:1;}			@keyframes ht_ctc_anim_corner {0% {opacity: 0;transform: scale(0);}100% {opacity: 1;transform: scale(1);}}.ht_ctc_an_entry_corner {animation-name: ht_ctc_anim_corner;animation-timing-function: cubic-bezier(0.25, 1, 0.5, 1);transform-origin: bottom var(--side, right);}
			</style><style id="ht-ctc-animations">.ht_ctc_animation{animation-duration:1s;animation-fill-mode:both;animation-delay:0s;animation-iteration-count:1;}		@keyframes bounce{from,20%,53%,to{animation-timing-function:cubic-bezier(0.215,0.61,0.355,1);transform:translate3d(0,0,0)}40%,43%{animation-timing-function:cubic-bezier(0.755,0.05,0.855,0.06);transform:translate3d(0,-30px,0) scaleY(1.1)}70%{animation-timing-function:cubic-bezier(0.755,0.05,0.855,0.06);transform:translate3d(0,-15px,0) scaleY(1.05)}80%{transition-timing-function:cubic-bezier(0.215,0.61,0.355,1);transform:translate3d(0,0,0) scaleY(0.95)}90%{transform:translate3d(0,-4px,0) scaleY(1.02)}}.ht_ctc_an_bounce{animation-name:bounce;transform-origin:center bottom}
			</style>						<div class="ht-ctc ht-ctc-chat ctc-analytics ctc_wp_desktop style-99  ht_ctc_entry_animation ht_ctc_an_entry_corner " id="ht-ctc-chat"  
				style="display: none;  position: fixed; bottom: 50px; right: 20px;"   >
												<div class="ht_ctc_style ht_ctc_chat_style">
								
<img loading="lazy" decoding="async" class="own-img ctc-analytics ctc_s_99 ctc_cta" title="WhatsApp us" id="style-99" style="height: 50px; " alt="whatsapp-logo" src="/wp-content/plugins/click-to-chat-for-whatsapp/./new/inc/assets/img/whatsapp-logo.svg">
								</div>
							</div>
							<span class="ht_ctc_chat_data" data-settings="{&quot;number&quot;:&quot;919924131397&quot;,&quot;pre_filled&quot;:&quot;&quot;,&quot;dis_m&quot;:&quot;show&quot;,&quot;dis_d&quot;:&quot;show&quot;,&quot;css&quot;:&quot;cursor: pointer; z-index: 99999999;&quot;,&quot;pos_d&quot;:&quot;position: fixed; bottom: 50px; right: 20px;&quot;,&quot;pos_m&quot;:&quot;position: fixed; bottom: 50px; right: 20px;&quot;,&quot;side_d&quot;:&quot;right&quot;,&quot;side_m&quot;:&quot;right&quot;,&quot;schedule&quot;:&quot;no&quot;,&quot;se&quot;:150,&quot;ani&quot;:&quot;ht_ctc_an_bounce&quot;,&quot;page_id&quot;:19887,&quot;url_target_d&quot;:&quot;popup&quot;,&quot;ga&quot;:&quot;yes&quot;,&quot;gtm&quot;:&quot;1&quot;,&quot;fb&quot;:&quot;yes&quot;,&quot;g_init&quot;:&quot;default&quot;,&quot;g_an_event_name&quot;:&quot;click to chat&quot;,&quot;gtm_event_name&quot;:&quot;Click to Chat&quot;,&quot;pixel_event_name&quot;:&quot;Click to Chat by HoliThemes&quot;}" data-rest="93f936c613"></span>
				        <div class="wcf-image-generator-popup">
            <div class="wcf-image-generator-popup-wrapper">
                <div class="image-generator-post-wrapper">

                </div>
            </div>
        </div>
					
				
	<link rel='stylesheet' id='wc-blocks-style-css' href='https://c0.wp.com/p/woocommerce/11.0.1/assets/client/blocks/wc-blocks.css' media='all' />
<style id="wcf-preloader-inline-css">
.wcf-preloader { }
.wcf-preloader { }
.wcf-preloader { }
/*# sourceURL=wcf-preloader-inline-css */
</style>
<link rel='stylesheet' id='widget-nav-menu-css' href='/wp-content/uploads/elementor/css/custom-pro-widget-nav-menu.min.css?ver=1788497237' media='all' />
<link rel='stylesheet' id='e-apple-webkit-css' href='/wp-content/uploads/elementor/css/custom-apple-webkit.min.css?ver=1788497236' media='all' />
<link rel='stylesheet' id='elementor-gf-local-kanit-css' href='/wp-content/uploads/elementor/google-fonts/css/kanit.css?ver=1743831533' media='all' />
<link rel='stylesheet' id='widget-icon-list-css' href='/wp-content/uploads/elementor/css/custom-widget-icon-list.min.css?ver=1788497236' media='all' />
<style id="wcf-scroll-to-top-inline-css">

            .wcf-scroll-to-top {
                bottom: 30px;
                right: 15px;
                width: 50px;
                height: 50px;
                z-index: 9999;
                background-color: #121212;
                border-radius: 5px;
                font-size: 16px;
                color: #FFFFFF;
                fill: #FFFFFF;
                mix-blend-mode: normal;
            }
            .wcf-scroll-to-top.scroll-to-circle {
                width: 50px;
                height: 50px;
            }
        
/*# sourceURL=wcf-scroll-to-top-inline-css */
</style>
<style id="wcf-cursor-inline-css">
.wcf-cursor {width: px;height: px;border-color: #FFFFFF;mix-blend-mode: difference;}.wcf-cursor-follower {width: px;height: px;background-color: #FFFFFF;mix-blend-mode: difference;}
/*# sourceURL=wcf-cursor-inline-css */
</style>
<style id="wpforms-modern-full-inline-css">
:root {
				--wpforms-field-border-radius: 3px;
--wpforms-field-border-style: solid;
--wpforms-field-border-size: 1px;
--wpforms-field-background-color: #ffffff;
--wpforms-field-border-color: rgba( 0, 0, 0, 0.25 );
--wpforms-field-border-color-spare: rgba( 0, 0, 0, 0.25 );
--wpforms-field-text-color: rgba( 0, 0, 0, 0.7 );
--wpforms-field-menu-color: #ffffff;
--wpforms-label-color: rgba( 0, 0, 0, 0.85 );
--wpforms-label-sublabel-color: rgba( 0, 0, 0, 0.55 );
--wpforms-label-error-color: #d63637;
--wpforms-button-border-radius: 3px;
--wpforms-button-border-style: none;
--wpforms-button-border-size: 1px;
--wpforms-button-background-color: #066aab;
--wpforms-button-border-color: #066aab;
--wpforms-button-text-color: #ffffff;
--wpforms-page-break-color: #066aab;
--wpforms-background-image: none;
--wpforms-background-position: center center;
--wpforms-background-repeat: no-repeat;
--wpforms-background-size: cover;
--wpforms-background-width: 100px;
--wpforms-background-height: 100px;
--wpforms-background-color: rgba( 0, 0, 0, 0 );
--wpforms-background-url: none;
--wpforms-container-padding: 0px;
--wpforms-container-border-style: none;
--wpforms-container-border-width: 1px;
--wpforms-container-border-color: #000000;
--wpforms-container-border-radius: 3px;
--wpforms-field-size-input-height: 43px;
--wpforms-field-size-input-spacing: 15px;
--wpforms-field-size-font-size: 16px;
--wpforms-field-size-line-height: 19px;
--wpforms-field-size-padding-h: 14px;
--wpforms-field-size-checkbox-size: 16px;
--wpforms-field-size-sublabel-spacing: 5px;
--wpforms-field-size-icon-size: 1;
--wpforms-label-size-font-size: 16px;
--wpforms-label-size-line-height: 19px;
--wpforms-label-size-sublabel-font-size: 14px;
--wpforms-label-size-sublabel-line-height: 17px;
--wpforms-button-size-font-size: 17px;
--wpforms-button-size-height: 41px;
--wpforms-button-size-padding-h: 15px;
--wpforms-button-size-margin-top: 10px;
--wpforms-container-shadow-size-box-shadow: none;
			}
/*# sourceURL=wpforms-modern-full-inline-css */
</style>

























































<!-- scc90561-89f12b -->
		
		`,
        }}
      />
    </>
  );
}
