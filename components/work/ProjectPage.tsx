import type { CSSProperties } from "react";
import Link from "next/link";
import { BrandLogo } from "@/components/ui/BrandLogo";
import { storyOf, type Project } from "@/components/work-showcase/projects";
import { Film } from "./Film";
import styles from "./ProjectPage.module.css";

/** The picture a project is known by: a photograph, or its mark on a quiet ground. */
function Face({ project, priority = false }: { project: Project; priority?: boolean }) {
  if (project.still) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={project.still} alt="" className={styles.cover} fetchPriority={priority ? "high" : "auto"} />;
  }
  if (project.logo) {
    return (
      <span className={styles.mark}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={project.logo} alt="" />
      </span>
    );
  }
  return null;
}

/**
 * One project in full. It opens from the size and place its card had in the
 * ring, so the click that brought you here carries straight on.
 */
export function ProjectPage({ project, next }: { project: Project; next: Project }) {
  const { need, answer } = storyOf(project);
  const services = project.role.split(" / ");
  const tall = Boolean(project.cardVideo && !project.cardVideoWide);
  const shown = project.films.length + project.pictures.length;

  return (
    <div className={styles.page}>
      <header className={styles.bar}>
        <Link href="/" className={styles.brand} aria-label="13 UTOPiA home">
          <BrandLogo variant="official" priority />
        </Link>
        <nav className={styles.barRight} aria-label="Work">
          <Link href={`/work#${project.slug}`} className={styles.barLink}>
            All work
          </Link>
          <Link href="/contact-us" className={styles.start}>
            Start a project
          </Link>
        </nav>
      </header>

      <main id="main-content">
        <header className={styles.hero} data-tall={tall || undefined}>
          <div className={styles.picture}>
            <Face project={project} priority />
            {project.cardVideo && (
              <Film src={project.cardVideo} label={`${project.title}, short film`} className={styles.cover} eager />
            )}
          </div>
          <div className={styles.heading}>
            <h1 className={styles.title}>{project.title}</h1>
            <ul className={styles.services} aria-label="What we did">
              {services.map((service) => (
                <li key={service}>{service}</li>
              ))}
            </ul>
          </div>
        </header>

        <section className={styles.story}>
          <p className={styles.need}>{need}</p>
          <div className={styles.columns}>
            <div>
              <h2>What we did</h2>
              <p>{answer}</p>
            </div>
            <div>
              <h2>Who they are</h2>
              <p>{project.about}</p>
            </div>
          </div>
        </section>

        {shown > 0 && (
          <section className={styles.films} aria-label="The work" data-count={shown}>
            {project.films.map((film, i) => (
              <div
                key={film.src}
                className={styles.film}
                data-wide={film.wide || undefined}
                style={{ "--ratio": film.wide ? "16 / 9" : "9 / 16", "--i": i } as CSSProperties}
              >
                <Film src={film.src} label={`${project.title}, film ${i + 1}`} />
              </div>
            ))}
            {project.pictures.map((src, i) => (
              <div
                key={src}
                className={styles.film}
                style={{ "--ratio": "4 / 5", "--i": project.films.length + i } as CSSProperties}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={src} alt={`${project.title}, social post ${i + 1}`} loading="lazy" decoding="async" />
              </div>
            ))}
          </section>
        )}

        <nav className={styles.onward} aria-label="More work">
          <Link href={`/work/${next.slug}`} className={styles.next}>
            <Face project={next} />
            <span className={styles.nextLabel}>Next project</span>
            <span className={styles.nextTitle}>
              {next.title} <span aria-hidden="true">→</span>
            </span>
          </Link>
          <Link href={`/work#${project.slug}`} className={styles.all}>
            Back to all work
          </Link>
        </nav>
      </main>

      <footer className={styles.footer}>
        <div className={styles.footerCta}>
          <p className={styles.footerTitle}>Have a project in mind?</p>
          <div className={styles.footerRow}>
            <Link href="/contact-us" className={styles.start}>
              Start a project
            </Link>
            <a
              href="https://api.whatsapp.com/send?phone=919924131397"
              className={styles.barLink}
              target="_blank"
              rel="noopener noreferrer"
            >
              WhatsApp us
            </a>
          </div>
        </div>
        <div className={styles.offices}>
          <p>
            <strong>Ahmedabad</strong>
            1123, Iconic Shyamal, Shyamal Cross Roads, 132 Feet Ring Rd, Ahmedabad, Gujarat 380015
            <a href="tel:+919924131397">+91 99241 31397</a>
          </p>
          <p>
            <strong>Toronto</strong>
            30 Kimbercroft Ct, Scarborough, ON M1S 4K9, Canada
            <a href="tel:+14376039004">+1 437-603-9004</a>
          </p>
          <p>
            <strong>Email</strong>
            <a href="mailto:info@13utopia.com">info@13utopia.com</a>
          </p>
        </div>
        <p className={styles.legal}>
          © {new Date().getFullYear()} 13 UTOPiA. All rights reserved.{" "}
          <Link href="/privacy-policy">Privacy Policy</Link>
        </p>
      </footer>
    </div>
  );
}
