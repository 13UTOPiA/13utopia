'use client';

import { useEffect } from 'react';
import '@/app/pixel.css';
import './article.css';
import { ensurePixelSheets } from '@/lib/ensurePixelSheets';
import { PIXEL_BODY_CLASSES, PIXEL_FOOTER, PIXEL_HEADER, PIXEL_PAGE_CSS } from './pixelChrome';

/** Article body inside the same Elementor header and footer as every other page. */
export default function BlogArticle({ html }: { html: string }) {
  useEffect(() => {
    const classes = PIXEL_BODY_CLASSES.split(' ').filter(Boolean);
    document.body.classList.add(...classes);
    document.body.classList.remove('wcf-preloader-active');
    document.documentElement.classList.remove('wcf-preloader-active');
    ensurePixelSheets();

    // Desktop footer newsletter (WPForms markup); the mobile one is handled in SiteShell
    const onSubmit = async (e: SubmitEvent) => {
      const form = e.target as HTMLFormElement | null;
      if (!form?.matches?.('form.wpforms-form')) return;
      e.preventDefault();
      e.stopPropagation();
      const email = form.querySelector<HTMLInputElement>('input[type="email"]')?.value.trim();
      const button = form.querySelector<HTMLElement>('[type="submit"]');
      if (!email || !button) return;
      button.textContent = 'Sending…';
      const ok = await fetch('/api/newsletter', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      })
        .then((res) => res.ok)
        .catch(() => false);
      if (ok) form.reset();
      button.textContent = ok ? 'Subscribed' : 'Try again';
    };
    document.addEventListener('submit', onSubmit, true);

    return () => {
      document.body.classList.remove(...classes);
      document.removeEventListener('submit', onSubmit, true);
    };
  }, []);

  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: PIXEL_PAGE_CSS }} />
      <div dangerouslySetInnerHTML={{ __html: PIXEL_HEADER + html + PIXEL_FOOTER }} />
    </>
  );
}
