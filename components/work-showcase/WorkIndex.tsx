"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import type { Project } from "./projects";
import styles from "./WorkIndex.module.css";

const NAV = [
  { href: "/", label: "Home" },
  { href: "/about-us", label: "About" },
  { href: "/search-engine-optimization", label: "SEO" },
  { href: "/digital-marketing", label: "Digital Marketing" },
  { href: "/web-development", label: "Web Development" },
  { href: "/cgi-videos", label: "CGI Videos" },
  { href: "/blog", label: "Blog" },
  { href: "/contact-us", label: "Contact" },
];

type Props = {
  projects: Project[];
  open: boolean;
  onClose: () => void;
};

/**
 * Text index of every project on /work. Always rendered (so the page carries
 * real, crawlable content) and revealed as a full-screen panel on demand.
 */
export default function WorkIndex({ projects, open, onClose }: Props) {
  const panelRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const el = panelRef.current;
    if (!el) return;
    // inert keeps the closed panel out of tab order and screen readers
    if (open) el.removeAttribute("inert");
    else el.setAttribute("inert", "");
    if (!open) return;
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  return (
    <div
      ref={panelRef}
      id="work-index"
      className={`${styles.panel}${open ? ` ${styles.open}` : ""}`}
      role="dialog"
      aria-modal={open}
      aria-label="All projects"
      aria-hidden={!open}
      onWheel={(e) => e.stopPropagation()}
      onTouchMove={(e) => e.stopPropagation()}
    >
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "ItemList",
            name: "13 UTOPiA portfolio",
            itemListElement: projects.map((p, i) => ({
              "@type": "ListItem",
              position: i + 1,
              item: {
                "@type": "CreativeWork",
                name: p.title,
                url: `https://13utopia.com/work/${p.slug}`,
                description: p.description,
                keywords: p.role?.split(" / ").join(", "),
                creator: { "@type": "Organization", name: "13 UTOPiA", url: "https://13utopia.com" },
                ...(p.client ? { about: { "@type": "Organization", name: p.client } } : {}),
              },
            })),
          }),
        }}
      />
      <div className={styles.inner}>
        <div className={styles.topBar}>
          <nav className={styles.nav} aria-label="Site">
            {NAV.map((n) => (
              <Link key={n.href} href={n.href} className={styles.navLink}>
                {n.label}
              </Link>
            ))}
          </nav>
          <button ref={closeRef} type="button" className={styles.close} onClick={onClose}>
            Close <span aria-hidden>×</span>
          </button>
        </div>

        <header className={styles.intro}>
          <p className={styles.eyebrow}>Portfolio · {projects.length} projects</p>
          <h2 className={styles.heading}>Our work</h2>
          <p className={styles.lede}>
            Brand identities, websites, CGI and video content, social media and performance
            marketing for businesses in manufacturing, fashion, hospitality, healthcare and real
            estate, from our studios in Ahmedabad and Toronto.
          </p>
        </header>

        <ol className={styles.grid}>
          {projects.map((p, i) => (
            <li key={p.slug} className={styles.card}>
              <Link href={`/work/${p.slug}`} className={styles.cardBtn} onClick={onClose}>
                <span className={styles.thumb}>
                  {p.logo || p.still ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={p.logo ?? p.still} alt={`${p.client} logo`} loading="lazy" decoding="async" />
                  ) : (
                    <span className={styles.thumbText}>{p.title}</span>
                  )}
                </span>
                <span className={styles.meta}>
                  <span className={styles.num}>{String(i + 1).padStart(2, "0")}</span>
                  <h3 className={styles.title}>{p.title}</h3>
                  {p.role ? <span className={styles.role}>{p.role.split(" / ").join(" · ")}</span> : null}
                  {p.description ? <span className={styles.desc}>{p.description}</span> : null}
                  <span className={styles.view}>View project →</span>
                </span>
              </Link>
            </li>
          ))}
        </ol>

        <section className={styles.cta}>
          <h2 className={styles.ctaTitle}>Have a project in mind?</h2>
          <p className={styles.ctaText}>Tell us what you need. We reply within one working day.</p>
          <div className={styles.ctaRow}>
            <Link href="/contact-us" className={styles.ctaPrimary}>
              Start a project
            </Link>
            <a
              href="https://api.whatsapp.com/send?phone=919924131397"
              className={styles.ctaGhost}
              target="_blank"
              rel="noopener noreferrer"
            >
              WhatsApp us
            </a>
          </div>
        </section>
      </div>
    </div>
  );
}
