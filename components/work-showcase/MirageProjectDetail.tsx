"use client";

import { useEffect, useRef, useCallback, useState, useMemo } from "react";
import type {
  MediaFormat,
  PortfolioMediaItem,
  PortfolioProject,
} from "./MiragePortfolioExperience";
import styles from "./MirageProjectDetail.module.css";

type MirageProjectDetailProps = {
  project: PortfolioProject;
  projects: PortfolioProject[];
  onClose: () => void;
  onSelect: (index: number) => void;
};

function isVideoSrc(src: string): boolean {
  return /\.(mp4|webm|mov|m4v)(\?|$)/i.test(src);
}

function isLogoSrc(src: string): boolean {
  return /logo|brand\//i.test(src) && !isVideoSrc(src);
}

/** Video poster: prefer a real frame, never a black-on-black logo. */
function videoPosterFor(project: PortfolioProject, src: string): string | undefined {
  if (/Utopia\.mp4/i.test(src)) return "/videos/Utopia-poster.jpg";
  if (project.image && !isVideoSrc(project.image) && !isLogoSrc(project.image)) {
    return project.image;
  }
  return undefined;
}

/** Build full media list: primary clip first, then extras (deduped). */
function allProjectMedia(project: PortfolioProject): PortfolioMediaItem[] {
  const items: PortfolioMediaItem[] = [];
  const seen = new Set<string>();

  const push = (item: PortfolioMediaItem) => {
    if (!item.src || seen.has(item.src)) return;
    seen.add(item.src);
    const fit =
      item.fit ??
      (item.type === "image" && isLogoSrc(item.src) ? "contain" : undefined);
    items.push(fit ? { ...item, fit } : item);
  };

  if (project.video) {
    push({
      src: project.video,
      type: isVideoSrc(project.video) ? "video" : "image",
      format: project.videoFormat ?? "wide",
    });
  }

  if (project.media?.length) {
    project.media.forEach(push);
  } else if (project.gallery?.length) {
    project.gallery.forEach((src) =>
      push({
        src,
        type: isVideoSrc(src) ? "video" : "image",
        format: "wide",
      })
    );
  }

  // Cover/logo still — only if not already in media (and keep logos contain-fitted)
  if (project.image) {
    push({
      src: project.image,
      type: isVideoSrc(project.image) ? "video" : "image",
      format: "wide",
      fit: isLogoSrc(project.image) ? "contain" : undefined,
    });
  }

  return items;
}

export function MirageProjectDetail({
  project,
  projects,
  onClose,
  onSelect,
}: MirageProjectDetailProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const galleryVideoRefs = useRef<(HTMLVideoElement | null)[]>([]);
  const [muted, setMuted] = useState(true);
  const [playing, setPlaying] = useState(true);
  const [activeMedia, setActiveMedia] = useState(0);

  const index = projects.findIndex((p) => p.id === project.id);
  const prev = projects[(index - 1 + projects.length) % projects.length];
  const next = projects[(index + 1) % projects.length];

  const mediaItems = useMemo(() => allProjectMedia(project), [project]);
  const active = mediaItems[activeMedia] ?? mediaItems[0];
  const heroIsVideo = active?.type === "video";
  const heroFormat: MediaFormat = active?.format ?? "wide";
  const heroIsLogo = !heroIsVideo && active?.fit === "contain";
  const heroPoster = active
    ? videoPosterFor(project, active.src)
    : undefined;

  const goPrev = useCallback(() => {
    if (index < 0) return;
    onSelect((index - 1 + projects.length) % projects.length);
  }, [index, onSelect, projects.length]);

  const goNext = useCallback(() => {
    if (index < 0) return;
    onSelect((index + 1) % projects.length);
  }, [index, onSelect, projects.length]);

  useEffect(() => {
    setActiveMedia(0);
    setPlaying(true);
    setMuted(true);
  }, [project.id]);

  useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onClose();
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        goPrev();
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        goNext();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKey);
    };
  }, [onClose, goPrev, goNext]);

  useEffect(() => {
    const v = videoRef.current;
    if (!v || !heroIsVideo || !active) return;
    v.load();
    v.muted = muted;
    v.play().catch(() => {});
    setPlaying(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- mute handled separately
  }, [project.id, activeMedia, active?.src, heroIsVideo]);

  useEffect(() => {
    const v = videoRef.current;
    if (v) v.muted = muted;
  }, [muted]);

  useEffect(() => {
    // Don't autoplay every gallery clip — only show metadata frames (mobile lag fix)
    galleryVideoRefs.current.forEach((gv) => {
      if (!gv) return;
      gv.muted = true;
      gv.pause();
      try {
        gv.currentTime = 0.1;
      } catch {
        /* ignore seek before metadata */
      }
    });
  }, [project.id, mediaItems]);

  const togglePlay = () => {
    const v = videoRef.current;
    if (!v) return;
    if (v.paused) {
      v.play().catch(() => {});
      setPlaying(true);
    } else {
      v.pause();
      setPlaying(false);
    }
  };

  const selectMedia = (i: number) => {
    setActiveMedia(i);
    setPlaying(true);
  };

  return (
    <div
      className={styles.overlay}
      role="dialog"
      aria-modal="true"
      aria-labelledby="mirage-detail-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <article className={styles.sheet}>
        <header className={styles.sheetHeader}>
          <div className={styles.sheetMetaTop}>
            <span className={styles.indexTag}>
              {String(Math.max(index, 0) + 1).padStart(2, "0")}
              <i> / </i>
              {String(projects.length).padStart(2, "0")}
            </span>
            {project.year ? <span className={styles.yearTag}>{project.year}</span> : null}
          </div>
          <button
            type="button"
            className={styles.closeBtn}
            onClick={onClose}
            aria-label="Close project detail"
            data-cursor="hover"
          >
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        </header>

        <div className={styles.sheetBody}>
          <div className={styles.infoCol}>
            <p className={styles.client}>{project.client || "Featured work"}</p>
            <h2 id="mirage-detail-title" className={styles.title}>
              {project.title}
            </h2>
            {project.role ? <p className={styles.role}>{project.role}</p> : null}

            {project.description ? (
              <div className={styles.copyBlock}>
                <p className={styles.copyLabel}>What we solved</p>
                <p className={styles.description}>{project.description}</p>
              </div>
            ) : null}

            {project.about ? (
              <div className={styles.copyBlock}>
                <p className={styles.copyLabel}>About the client</p>
                <p className={styles.description}>{project.about}</p>
              </div>
            ) : null}

            {project.links && project.links.length > 0 ? (
              <div className={styles.linksBlock}>
                <p className={styles.copyLabel}>Links</p>
                <div className={styles.linkRow}>
                  {project.links.map((item) => (
                    <a
                      key={`${item.label}-${item.url}`}
                      href={item.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={styles.linkChip}
                      data-cursor="hover"
                    >
                      {item.label}
                      <svg viewBox="0 0 24 24" aria-hidden="true">
                        <line x1="7" y1="17" x2="17" y2="7" />
                        <polyline points="7 7 17 7 17 17" />
                      </svg>
                    </a>
                  ))}
                </div>
              </div>
            ) : project.link ? (
              <div className={styles.actions}>
                <a
                  href={project.link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={styles.visitBtn}
                  data-cursor="hover"
                >
                  Visit project
                  <svg viewBox="0 0 24 24" aria-hidden="true">
                    <line x1="7" y1="17" x2="17" y2="7" />
                    <polyline points="7 7 17 7 17 17" />
                  </svg>
                </a>
              </div>
            ) : null}

            <nav className={styles.sheetNav} aria-label="Project navigation">
              <button
                type="button"
                className={`${styles.sheetNavBtn} ${styles.sheetNavPrev}`}
                onClick={goPrev}
                data-cursor="hover"
                aria-label={`Previous: ${prev.title}`}
              >
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <polyline points="15 18 9 12 15 6" />
                </svg>
                <span>
                  <small>PREV</small>
                  {prev.title}
                </span>
              </button>
              <button
                type="button"
                className={`${styles.sheetNavBtn} ${styles.sheetNavNext}`}
                onClick={goNext}
                data-cursor="hover"
                aria-label={`Next: ${next.title}`}
              >
                <span>
                  <small>NEXT</small>
                  {next.title}
                </span>
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <polyline points="9 18 15 12 9 6" />
                </svg>
              </button>
            </nav>
          </div>

          <div className={styles.mediaCol}>
            {active ? (
              <div
                className={`${styles.videoStage} ${
                  heroIsLogo
                    ? styles.videoStageLogo
                    : heroFormat === "reel"
                      ? styles.videoStageReel
                      : styles.videoStageWide
                }`}
              >
                {heroIsVideo ? (
                  <video
                    key={active.src}
                    ref={videoRef}
                    className={styles.video}
                    src={active.src}
                    poster={heroPoster}
                    playsInline
                    loop
                    muted={muted}
                    autoPlay
                    preload="auto"
                    aria-label={`${project.title} media`}
                  />
                ) : (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    className={`${styles.video} ${styles.logoStill}`}
                    src={active.src}
                    alt={`${project.title} logo`}
                  />
                )}
                {heroIsVideo ? (
                  <div className={styles.videoControls}>
                    <button
                      type="button"
                      className={styles.controlBtn}
                      onClick={togglePlay}
                      data-cursor="hover"
                      aria-label={playing ? "Pause video" : "Play video"}
                    >
                      {playing ? "Pause" : "Play"}
                    </button>
                    <button
                      type="button"
                      className={styles.controlBtn}
                      onClick={() => setMuted((m) => !m)}
                      data-cursor="hover"
                      aria-label={muted ? "Unmute video" : "Mute video"}
                    >
                      {muted ? "Unmute" : "Sound on"}
                    </button>
                  </div>
                ) : null}
              </div>
            ) : null}

            {mediaItems.length > 1 ? (
              <div>
                <p className={styles.galleryLabel}>Reels & stills</p>
                <div
                  className={`${styles.galleryGrid} ${
                    mediaItems.some((m) => m.format === "reel")
                      ? styles.galleryGridReel
                      : ""
                  }`}
                >
                  {mediaItems.map((item, i) => {
                    const isLogoThumb = item.fit === "contain" && item.type === "image";
                    return (
                      <button
                        key={`${item.src}-${i}`}
                        type="button"
                        className={`${styles.galleryItem} ${
                          isLogoThumb
                            ? styles.galleryItemLogo
                            : item.format === "reel"
                              ? styles.galleryItemReel
                              : styles.galleryItemWide
                        } ${i === activeMedia ? styles.galleryItemActive : ""}`}
                        onClick={() => selectMedia(i)}
                        data-cursor="hover"
                        aria-label={
                          isLogoThumb
                            ? `View ${project.title} logo`
                            : `Play media ${i + 1}`
                        }
                        aria-pressed={i === activeMedia}
                      >
                        {item.type === "video" ? (
                          <video
                            ref={(el) => {
                              galleryVideoRefs.current[i] = el;
                            }}
                            className={styles.galleryVideo}
                            src={item.src}
                            playsInline
                            muted
                            preload="metadata"
                            aria-hidden
                          />
                        ) : (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            className={isLogoThumb ? styles.galleryLogoImg : undefined}
                            src={item.src}
                            alt=""
                            loading="lazy"
                          />
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            ) : null}
          </div>
        </div>
      </article>
    </div>
  );
}

export default MirageProjectDetail;
