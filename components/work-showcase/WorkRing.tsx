"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { BrandLogo } from "@/components/ui/BrandLogo";
import type { PortfolioRing } from "./PortfolioRing";
import { PROJECTS } from "./projects";
import WorkIndex from "./WorkIndex";
import styles from "./WorkRing.module.css";

const COUNT = PROJECTS.length;
const ITEMS = PROJECTS.map(({ title, logo, still, cardVideo }) => ({ title, logo, still, video: cardVideo }));

/**
 * /work: the projects stand in a ring of screens. It opens by itself, keeps
 * turning until someone steps in, then lands on one card at a time.
 */
export default function WorkRing() {
  const rootRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const router = useRouter();
  const ringRef = useRef<PortfolioRing | null>(null);
  const opened = useRef(0);
  const [active, setActive] = useState(0);
  const [entered, setEntered] = useState(false);
  const [indexOpen, setIndexOpen] = useState(false);
  const project = PROJECTS[active];

  useEffect(() => {
    const stage = stageRef.current;
    const canvas = canvasRef.current;
    if (!stage || !canvas) return;
    let ring: PortfolioRing | null = null;
    let cancelled = false;
    import("./PortfolioRing")
      .then(({ PortfolioRing: Ring }) => {
        if (cancelled) return;
        ring = new Ring(canvas, stage, ITEMS);
        ringRef.current = ring;
        const from = PROJECTS.findIndex((item) => `#${item.slug}` === window.location.hash);
        if (from >= 0) ring.jump(from);
        ring.start();
      })
      // No WebGL: the names, links and project pages still work.
      .catch(() => {});

    const move = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      const box = stage.getBoundingClientRect();
      ring?.point(((e.clientX - box.left) / box.width) * 2 - 1, ((e.clientY - box.top) / box.height) * 2 - 1);
    };
    window.addEventListener("pointermove", move, { passive: true });
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) ring?.stop();
      else ring?.start();
    });
    observer.observe(stage);
    return () => {
      window.removeEventListener("pointermove", move);
      observer.disconnect();
      cancelled = true;
      ring?.dispose();
      ringRef.current = null;
    };
  }, []);

  // The ring is driven here, not by the page scroll.
  useEffect(() => {
    let frame = 0;
    let last = performance.now();
    const settle = (now: number) => {
      frame = requestAnimationFrame(settle);
      const ring = ringRef.current;
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      if (!ring) return;
      ring.overhead += ((entered ? 0 : 1) - ring.overhead) * (1 - Math.exp(-dt * 3.2));
      ring.screen = 1;
      ring.show = 1;
      // Opens by itself on arrival, then keeps turning until someone steps in.
      opened.current = Math.min(1, opened.current + dt / 2.4);
      ring.gather = opened.current;
      ring.turn = ring.overhead;
      ring.playing = entered ? active : -1;
    };
    frame = requestAnimationFrame(settle);
    return () => cancelAnimationFrame(frame);
  }, [entered, active]);

  const step = useCallback((by: number) => {
    const ring = ringRef.current;
    // Keep turning the same way round, past the last card to the first.
    if (ring) ring.target = Math.round(ring.target) + by;
    setActive((index) => (index + by + COUNT) % COUNT);
  }, []);

  // Coming back from a project, /work#zersey stands in front of its card again.
  useEffect(() => {
    const index = PROJECTS.findIndex((item) => `#${item.slug}` === window.location.hash);
    if (index < 0) return;
    const frame = requestAnimationFrame(() => {
      ringRef.current?.jump(index);
      setActive(index);
      setEntered(true);
    });
    return () => cancelAnimationFrame(frame);
  }, []);

  useEffect(() => {
    const root = rootRef.current;
    if (!root || indexOpen) return;
    let turnedAt = 0;
    const turn = (by: number) => {
      if (entered) {
        if (by < 0 && active === 0) setEntered(false);
        else step(by);
      } else if (by > 0) setEntered(true);
    };
    const wheel = (e: WheelEvent) => {
      e.preventDefault();
      const delta = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
      if (Math.abs(delta) < 12 || e.timeStamp - turnedAt < 480) return;
      turnedAt = e.timeStamp;
      turn(Math.sign(delta));
    };
    const key = (e: KeyboardEvent) => {
      const onControl = (e.target as HTMLElement).closest("a, button");
      if (onControl && (e.key === "Enter" || e.key === " ")) return;
      if (["ArrowRight", "ArrowDown", " ", "Enter"].includes(e.key)) turn(1);
      else if (["ArrowLeft", "ArrowUp"].includes(e.key)) turn(-1);
      else if (e.key === "Escape") setEntered(false);
    };
    let from: { x: number; y: number } | null = null;
    const down = (e: PointerEvent) => {
      const onControl = (e.target as HTMLElement).closest("a, button");
      from = onControl ? null : { x: e.clientX, y: e.clientY };
    };
    const up = (e: PointerEvent) => {
      if (!from) return;
      const [dx, dy] = [e.clientX - from.x, e.clientY - from.y];
      from = null;
      const travel = Math.abs(dx) > Math.abs(dy) ? dx : dy;
      if (Math.abs(travel) > 40) return turn(-Math.sign(travel));
      // A plain click on the card in front opens it.
      if (!entered || Math.abs(travel) > 6) return;
      const card = ringRef.current?.frontCard();
      if (!card) return;
      const x = Math.abs(e.clientX / window.innerWidth - 0.5 - card.x);
      const y = Math.abs(e.clientY / window.innerHeight - 0.5 - card.y);
      if (x < card.width / 2 && y < card.height / 2) router.push(`/work/${PROJECTS[active].slug}`);
    };
    root.addEventListener("wheel", wheel, { passive: false });
    window.addEventListener("keydown", key);
    root.addEventListener("pointerdown", down);
    window.addEventListener("pointerup", up);
    return () => {
      root.removeEventListener("wheel", wheel);
      window.removeEventListener("keydown", key);
      root.removeEventListener("pointerdown", down);
      window.removeEventListener("pointerup", up);
    };
  }, [entered, active, step, router, indexOpen]);

  // The front project is one click away: have its page ready.
  useEffect(() => {
    if (entered) router.prefetch(`/work/${PROJECTS[active].slug}`);
  }, [entered, active, router]);

  // The ring rests while the list of projects covers it.
  useEffect(() => {
    const ring = ringRef.current;
    if (!ring) return;
    if (indexOpen) ring.stop();
    else ring.start();
  }, [indexOpen]);

  return (
    <div ref={rootRef} className={styles.root} data-entered={entered || undefined}>
      <div ref={stageRef} className={styles.stage} aria-hidden="true">
        <canvas ref={canvasRef} className={styles.canvas} />
      </div>

      <header className={styles.header}>
        <Link href="/" className={styles.brand} aria-label="13 UTOPiA home">
          <BrandLogo variant="official" priority />
        </Link>
        <div className={styles.headerRight}>
          <button
            type="button"
            className={styles.headerLink}
            onClick={() => setIndexOpen(true)}
            aria-controls="work-index"
            aria-expanded={indexOpen}
          >
            All projects
          </button>
          <Link href="/contact-us" className={styles.start}>
            Start a project
          </Link>
        </div>
      </header>

      <div className={styles.verse}>
        <h1 className={styles.verseTitle}>
          UTOPiANVERSE
          <span className={styles.srOnly}>: the 13 UTOPiA portfolio of branding, websites, video and marketing work</span>
        </h1>
      </div>
      <button type="button" className={styles.enter} onClick={() => setEntered(true)} tabIndex={entered ? -1 : 0}>
        Enter the work <span aria-hidden="true">↓</span>
      </button>

      <div className={styles.panel}>
        <div key={project.slug} className={styles.caption}>
          <h2 className={styles.title}>{project.title}</h2>
          <p className={styles.role}>{project.role}</p>
        </div>
        <div className={styles.controls}>
          <Link href={`/work/${project.slug}`} className={styles.open}>
            See the project
          </Link>
          <button type="button" className={styles.arrow} onClick={() => step(-1)} aria-label="Previous project">
            ←
          </button>
          <button type="button" className={styles.arrow} onClick={() => step(1)} aria-label="Next project">
            →
          </button>
        </div>
      </div>

      <WorkIndex projects={PROJECTS} open={indexOpen} onClose={() => setIndexOpen(false)} />
    </div>
  );
}
