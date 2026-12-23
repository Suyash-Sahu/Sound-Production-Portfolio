"use client";
import { TextReveal } from "./TextReveal";
import { useEffect, useRef, useState } from "react";
import { ArrowUpRight, X, SkipForward } from "lucide-react";
import { AudioProvider, Transport, usePlayer } from "./Audio";
import { Mark, Equalizer } from "./Hero";
import { chapters, tracks } from "@/lib/content";
export function Overlay({
  label,
  close,
  children,
}: {
  label: string;
  close: () => void;
  children: React.ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const action = useRef(close);
  useEffect(() => {
    action.current = close;
  });
  useEffect(() => {
    const d = ref.current!;
    d.showModal();
    let active = true;
    queueMicrotask(() => {
      if (active) history.pushState({ overlay: true }, "");
    });
    function back() {
      action.current();
    }
    window.addEventListener("popstate", back);
    return () => {
      active = false;
      d.close();
      window.removeEventListener("popstate", back);
      if (history.state?.overlay) history.back();
    };
  }, []);
  return (
    <dialog
      ref={ref}
      aria-label={label}
      onCancel={(e) => {
        e.preventDefault();
        history.back();
      }}
    >
      <button
        aria-label="Close"
        className="close"
        onClick={() => history.back()}
      >
        <X />
      </button>
      {children}
    </dialog>
  );
}
function Intro() {
  const [progress, setProgress] = useState(0),
    [done, setDone] = useState(false);

  useEffect(() => {
    let active = true;
    function finish() {
      if (active) setDone(true);
    }
    let entered = false;
    try {
      entered = !!sessionStorage.getItem("entered");
    } catch {}
    if (
      location.hash ||
      entered ||
      matchMedia("(prefers-reduced-motion:reduce)").matches
    ) {
      queueMicrotask(finish);
      return;
    }
    const timeout = setTimeout(finish, 3000);
    const image = document.querySelector<HTMLImageElement>(".portrait img")!;
    const assets = [
      image.decode(),
      document.fonts.load("100px Anton"),
      document.fonts.load('16px "Inter Variable"'),
    ];
    let count = 0;
    Promise.allSettled(
      assets.map((a) =>
        a.finally(() => {
          if (active) setProgress(Math.round((++count * 100) / assets.length));
        }),
      ),
    ).then(finish);
    return () => {
      active = false;
      clearTimeout(timeout);
    };
  }, []);
  useEffect(() => {
    if (done) {
      try {
        sessionStorage.setItem("entered", "1");
      } catch {}
    }
  }, [done]);
  return (
    <div
      inert={done}
      className={"intro " + (done ? "gone" : "")}
      aria-hidden={done}
    >
      <Mark />
      <Equalizer />
      {progress}%
      <div className="flex gap-8">
        <button onClick={() => setDone(true)}>Skip</button>
      </div>
    </div>
  );
}
function Navigation() {
  const [menu, setMenu] = useState(false),
    [motion, setMotion] = useState(true),
    [chapter, setChapter] = useState(0);
  const p = usePlayer();
  useEffect(() => {
    const sections = chapters.map((c) => document.getElementById(c.id)!);
    const progress = document.querySelector<HTMLElement>(".progress")!;
    const header = document.querySelector<HTMLElement>("header")!;
    const bounds = sections.map(() => 0);
    function measure() {
      sections.forEach((s, i) => {
        bounds[i] = s.getBoundingClientRect().top + scrollY;
      });
      scroll();
    }
    function scroll() {
      let active = 0;
      bounds.forEach((top, i) => {
        if (top < scrollY + innerHeight * 0.4) active = i;
      });
      setChapter(active);
      header.classList.toggle("solid", scrollY > 56);
      progress.style.transform =
        "scaleX(" +
        Math.max(
          0,
          scrollY / (document.documentElement.scrollHeight - innerHeight),
        ) +
        ")";
    }
    const sizes = new ResizeObserver(measure);
    sections.forEach((s) => sizes.observe(s));
    measure();
    window.addEventListener("scroll", scroll, { passive: true });
    return () => {
      sizes.disconnect();
      window.removeEventListener("scroll", scroll);
    };
  }, []);
  function jump(c: string) {
    window.addEventListener(
      "popstate",
      () =>
        requestAnimationFrame(() => {
          location.hash = c;
          document.getElementById(c)?.scrollIntoView();
        }),
      { once: true },
    );
    history.back();
  }
  return (
    <>
      <header>
        <a href="#home" aria-label="Home">
          <Mark />
        </a>
        <nav aria-label="Chapters">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <a
              key={i}
              aria-current={chapter === i ? "location" : undefined}
              href={"#" + chapters[i].id}
            >
              {chapters[i].label}
            </a>
          ))}
        </nav>
        <div className="actions">
          <a href="#booking" className="pill">
            Book now <ArrowUpRight size={17} />
          </a>
          <button
            aria-label="Open menu"
            aria-expanded={menu}
            aria-haspopup="dialog"
            onClick={() => setMenu(true)}
            className="hamb"
          >
            <i />
            <i />
          </button>
        </div>
      </header>
      {menu && (
        <Overlay label="Navigation" close={() => setMenu(false)}>
          <div className="menu">
            {chapters.map((c, i) => (
              <button
                key={c.id}
                aria-current={chapter === i ? "location" : undefined}
                onClick={() => jump(c.id)}
              >
                <small>0{i + 1}</small>
                <TextReveal delay={i * 0.035}>{c.label}</TextReveal>
              </button>
            ))}
            <button
              className="motion"
              aria-pressed={motion}
              onClick={() => {
                document.body.classList.toggle("still");
                setMotion(!motion);
              }}
            >
              Motion {motion ? "on" : "off"}
            </button>
            <small className="motion-note">
              Reduced motion · System setting
            </small>
          </div>
        </Overlay>
      )}
      {chapter !== 0 && chapter !== 2 && (
        <div className="mini" data-playing={p.playing}>
          <Transport />
          <a href="#sound">{p.track.title}</a>
          <Equalizer />
          <button
            className="mini-next"
            aria-label="Next track"
            onClick={() => p.play((p.index + 1) % tracks.length)}
          >
            <SkipForward size={15} />
          </button>
        </div>
      )}

      <div className="progress" />
    </>
  );
}
export function Experience({ children }: { children: React.ReactNode }) {
  return (
    <AudioProvider>
      <Intro />
      <a href="#main" className="skip">
        Skip to content
      </a>
      <Navigation />
      {children}
    </AudioProvider>
  );
}
