"use client";

import { useEffect, useRef } from "react";

type Props = { src: string; poster?: string; label: string; className?: string; eager?: boolean };

/** A silent loop that loads when it is near and plays only while it can be seen. */
export function Film({ src, poster, label, className, eager = false }: Props) {
  const ref = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const film = ref.current;
    if (!film) return;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    // Without motion the first frame stands, and the controls are there to play it.
    film.controls = still && !poster;
    if (still) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) film.play().catch(() => {});
        else film.pause();
      },
      { rootMargin: "15% 0px" },
    );
    observer.observe(film);
    return () => observer.disconnect();
  }, [poster]);

  return (
    <video
      ref={ref}
      className={className}
      src={src}
      poster={poster}
      muted
      loop
      playsInline
      preload={eager ? "auto" : "metadata"}
      aria-label={label}
    />
  );
}
