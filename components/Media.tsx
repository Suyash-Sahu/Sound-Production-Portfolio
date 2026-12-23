"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { ArrowLeft, ArrowRight, ArrowUpRight, Play } from "lucide-react";
import {
  artist,
  gallery,
  reel,
  liveSets,
  type Film,
  type MediaItem,
} from "@/lib/content";
import { usePlayer } from "./Audio";
import { Overlay } from "./Experience";
import { Lens } from "./Lens";
import { Chapter } from "./Story";
import { TextReveal } from "./TextReveal";

const number = (index: number) => String(index).padStart(2, "0");

function FullFrame({ item, play }: { item: MediaItem; play: boolean }) {
  const [failed, setFailed] = useState(false);
  const { pause } = usePlayer();
  if (failed) {
    return (
      <div className="media-failure" role="alert">
        This file couldn’t load.
        <button className="pill" onClick={() => setFailed(false)}>
          Try again
        </button>
      </div>
    );
  }
  // Only a direct Play click authorizes sound. Swiping to a video leaves it paused.
  return item.video ? (
    <video
      controls
      playsInline
      preload="none"
      autoPlay={play}
      src={item.video}
      poster={item.image}
      onPlay={pause}
      aria-label={item.title}
      onError={() => setFailed(true)}
    >
      {item.captions && (
        <track
          src={item.captions}
          kind="captions"
          label="English"
          srcLang="en"
          default
        />
      )}
    </video>
  ) : (
    <img src={item.image} alt={item.title} onError={() => setFailed(true)} />
  );
}

function Viewer({
  initial,
  film = reel,
  close,
}: {
  initial?: number;
  film?: Film;
  close: () => void;
}) {
  const [index, setIndex] = useState(initial ?? 0);
  const solo = initial === undefined;
  const item = solo ? film : gallery[index];
  const swipe = useRef<{ x: number; y: number } | null>(null);
  const step = (delta: number) =>
    setIndex((i) => (i + delta + gallery.length) % gallery.length);

  useEffect(() => {
    if (solo) return;
    function navigate(event: KeyboardEvent) {
      // Leave native scrubbing and volume keys with the video.
      if (
        event.target instanceof HTMLVideoElement ||
        event.altKey ||
        event.metaKey ||
        event.ctrlKey
      )
        return;
      if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
        event.preventDefault();
        step(event.key === "ArrowRight" ? 1 : -1);
      }
    }
    document.addEventListener("keydown", navigate);
    return () => document.removeEventListener("keydown", navigate);
  }, [solo]);

  return (
    <Overlay label={solo ? film.title : "Gallery viewer"} close={close}>
      <div className="media-viewer">
        <div
          className="media-frame"
          onTouchStart={(event) => {
            const touch = event.touches[0];
            swipe.current =
              !solo &&
              event.touches.length === 1 &&
              !(event.target instanceof HTMLVideoElement)
                ? { x: touch.clientX, y: touch.clientY }
                : null;
          }}
          onTouchEnd={(event) => {
            if (!swipe.current) return;
            const touch = event.changedTouches[0];
            const dx = touch.clientX - swipe.current.x;
            const dy = touch.clientY - swipe.current.y;
            swipe.current = null;
            if (Math.abs(dx) > Math.max(58, Math.abs(dy) * 1.5))
              step(dx < 0 ? 1 : -1);
          }}
        >
          <FullFrame key={index} item={item} play={solo} />
        </div>
        <div className="media-nav">
          {!solo && (
            <button aria-label="Previous image" onClick={() => step(-1)}>
              <ArrowLeft />
            </button>
          )}
          <span aria-live="polite" aria-atomic="true">
            {!solo && (
              <b>
                {number(index + 1)} / {number(gallery.length)}{" "}
              </b>
            )}
            {item.title}
          </span>
          {!solo && (
            <button aria-label="Next image" onClick={() => step(1)}>
              <ArrowRight />
            </button>
          )}
        </div>
      </div>
    </Overlay>
  );
}

export function ReelButton({
  children,
  className,
  film = reel,
}: {
  film?: Film;
  children: ReactNode;
  className?: string;
}) {
  const [open, setOpen] = useState(false);
  const { pause } = usePlayer();
  return (
    <>
      <button
        className={className}
        aria-haspopup="dialog"
        onClick={() => {
          pause();
          setOpen(true);
        }}
      >
        {children}
      </button>
      {open && <Viewer film={film} close={() => setOpen(false)} />}
    </>
  );
}

// Defer the decorative loop until visible. Data-saving and reduced-motion
// visitors see the still even if they arrive directly on the live section.
function Backdrop() {
  const ref = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const video = ref.current!;
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    const network = (
      navigator as Navigator & { connection?: { saveData: boolean } }
    ).connection;
    let visible = false;
    function sync() {
      if (
        !visible ||
        motion.matches ||
        network?.saveData ||
        document.hidden ||
        document.body.classList.contains("still") ||
        video.parentElement?.querySelector("dialog")
      ) {
        video.pause();
        return;
      }
      if (!video.src) video.src = "/loop.mp4";
      void video.play().catch(() => {});
    }
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    });
    const changes = new MutationObserver(sync);
    changes.observe(document.body, { attributeFilter: ["class"] });
    changes.observe(video.parentElement!, { childList: true, subtree: true });
    observer.observe(video);
    document.addEventListener("visibilitychange", sync);
    motion.addEventListener("change", sync);
    return () => {
      changes.disconnect();
      observer.disconnect();
      document.removeEventListener("visibilitychange", sync);
      motion.removeEventListener("change", sync);
      video.pause();
    };
  }, []);
  return (
    <video
      ref={ref}
      className="stage-loop"
      muted
      loop
      playsInline
      preload="none"
      poster={reel.image}
      aria-hidden
    />
  );
}

export function Live() {
  return (
    <section id="live" aria-labelledby="live-title">
      <div className="film-scroll">
        <div className="stage">
          <Backdrop />
          <Chapter n="04">Live sets</Chapter>
          <h2 id="live-title">
            <TextReveal>Live</TextReveal>
          </h2>
          <div className="stage-caption">
            <ReelButton className="pill">
              <Play aria-hidden size={17} fill="currentColor" />
              {artist.demo ? "Play concept reel" : "Play showreel"}
            </ReelButton>
            {artist.demo && <p>Photo edit · Live footage pending</p>}
          </div>
        </div>
      </div>
      {!!liveSets.length && (
        <div className="live-sets">
          {liveSets.map((film) => (
            <ReelButton key={film.video} film={film} className="live-set">
              <img src={film.image} alt="" loading="lazy" />
              <Play size={16} fill="currentColor" aria-hidden />
              {film.title}
              <small>{film.duration}</small>
            </ReelButton>
          ))}
        </div>
      )}
    </section>
  );
}

export function Archive() {
  const strip = useRef<HTMLDivElement>(null);
  const drag = useRef({ x: 0, left: 0, moved: false });
  const [index, setIndex] = useState(-1);

  function scrollItem(direction: number) {
    const rail = strip.current!;
    const max = rail.scrollWidth - rail.clientWidth;
    // Follow actual edges so portrait and landscape images can alternate.
    const items = Array.from(rail.querySelectorAll("button"));
    const offsets = items.map((item) =>
      Math.min(item.offsetLeft - items[0].offsetLeft, max),
    );
    const target =
      direction > 0
        ? (offsets.find((x) => x > rail.scrollLeft + 2) ?? 0)
        : (offsets.reverse().find((x) => x < rail.scrollLeft - 2) ?? max);
    rail.scrollTo({ left: target });
  }

  return (
    <section id="archive" className="pad" aria-labelledby="gallery-title">
      <Chapter n="06">
        {artist.demo ? "Concept imagery" : "Photography & film"}
      </Chapter>
      <div className="archive-heading">
        <h2 id="gallery-title">
          <TextReveal>Gallery</TextReveal>
        </h2>
        <div className="media-nav">
          <span>Drag to explore</span>
          <button aria-label="Previous" onClick={() => scrollItem(-1)}>
            <ArrowLeft />
          </button>
          <button aria-label="Next" onClick={() => scrollItem(1)}>
            <ArrowRight />
          </button>
        </div>
      </div>
      <div
        className="strip"
        ref={strip}
        onPointerDown={(e) => {
          drag.current = {
            x: e.clientX,
            left: e.currentTarget.scrollLeft,
            moved: false,
          };
        }}
        onPointerMove={(e) => {
          if (!(e.buttons & 1) || e.pointerType !== "mouse") return;
          const delta = drag.current.x - e.clientX;
          if (!drag.current.moved && Math.abs(delta) < 6) return;
          drag.current.moved = true;
          const rail = e.currentTarget;
          if (!rail.hasPointerCapture(e.pointerId))
            rail.setPointerCapture(e.pointerId);
          rail.scrollTo({
            left: drag.current.left + delta,
            behavior: "instant",
          });
        }}
        onDragStart={(e) => e.preventDefault()}
        onKeyDown={(event) => {
          if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
          event.preventDefault();
          const items = Array.from(
            event.currentTarget.querySelectorAll("button"),
          );
          const current = items.indexOf(
            document.activeElement as HTMLButtonElement,
          );
          items[
            (current + (event.key === "ArrowLeft" ? -1 : 1) + items.length) %
              items.length
          ].focus();
        }}
      >
        {gallery.map((item, i) => (
          <button
            key={item.image + item.title}
            aria-haspopup="dialog"
            onClick={(event) => {
              if (event.detail && drag.current.moved) return;
              setIndex(i);
            }}
          >
            <div className="archive-exposure">
              <Lens lazy src={item.image} alt="" />
              {item.video && (
                <span aria-label="Video" role="img">
                  <Play size={19} fill="currentColor" />
                </span>
              )}
            </div>
            <span className="archive-caption">
              <b>{number(i + 1)}</b>
              {item.title}
              <ArrowUpRight size={17} aria-hidden />
            </span>
          </button>
        ))}
      </div>
      {index >= 0 && <Viewer initial={index} close={() => setIndex(-1)} />}
    </section>
  );
}
