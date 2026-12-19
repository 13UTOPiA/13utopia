import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'Page not found',
  robots: { index: false, follow: true },
};

export default function NotFound() {
  return (
    <div
      style={{
        minHeight: '100vh',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 20,
        padding: 24,
        textAlign: 'center',
        background: '#000',
        color: '#fff',
        fontFamily: 'var(--font-kanit), sans-serif',
      }}
    >
      <Link href="/" aria-label="13 UTOPiA home">
        <img
          src="/wp-content/uploads/2024/06/13-utopia-logo-012-768x305.png"
          alt="13 UTOPiA"
          width={220}
          height={87}
        />
      </Link>
      <h1 style={{ fontSize: 'clamp(28px, 6vw, 48px)', color: '#fff', margin: 0 }}>Page not found</h1>
      <p style={{ color: '#cfcfcf', margin: 0, maxWidth: 420 }}>
        This page has moved or no longer exists. Try one of these instead.
      </p>
      <nav style={{ display: 'flex', flexWrap: 'wrap', gap: 12, justifyContent: 'center' }}>
        {[
          ['/', 'Home'],
          ['/work', 'Work'],
          ['/blog', 'Blog'],
          ['/contact-us', 'Contact us'],
        ].map(([href, label]) => (
          <Link
            key={href}
            href={href}
            style={{ border: '1px solid #fff', borderRadius: 8, padding: '10px 20px', color: '#fff' }}
          >
            {label}
          </Link>
        ))}
      </nav>
    </div>
  );
}
