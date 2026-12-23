"use client";

import { Fragment, useLayoutEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { tracks } from "@/lib/content";

gsap.registerPlugin(ScrollTrigger);

// Time the cascade in sixteenth notes, even when the player is silent.
const beat = 60 / tracks[0].bpm;

export function TextReveal({
  children,
  delay = 0,
}: {
  children: string;
  delay?: number;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  useLayoutEffect(() => {
    const node = ref.current!;
    const intro = node.closest("h1") && document.querySelector(".intro");
    const onScroll = !node.closest("h1, .menu");
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    let context: gsap.Context | undefined;
    let timeline: gsap.core.Timeline | undefined;

    function sync() {
      if (reduced.matches || document.body.classList.contains("still")) {
        context?.revert();
        context = undefined;
        timeline = undefined;
        return;
      }

      if (!context) {
        context = gsap.context(() => {
          timeline = gsap.timeline({
            paused: !onScroll,
            scrollTrigger: onScroll
              ? {
                  trigger: node,
                  start: "top 96%",
                  end: "bottom 80%",
                  toggleActions: "play none none reverse",
                }
              : undefined,
          });
          timeline.fromTo(
            ".animated-word",
            {
              opacity: 0,
              yPercent: 78,
              z: -100,
              rotationX: -65,
              rotationY: (i) => (i % 2 ? 18 : -18),
              transformPerspective: 850,
              transformOrigin: "50% 90%",
            },
            {
              opacity: 1,
              yPercent: 0,
              z: 0,
              rotationX: 0,
              rotationY: 0,
              duration: beat * 1.75,
              stagger: beat / 4,
              ease: "power3.out",
            },
            delay,
          );
        }, node);
      }
      if (!onScroll && (!intro || intro.classList.contains("gone"))) {
        timeline?.play();
      }
    }

    sync();
    const changes = new MutationObserver(sync);
    const options = { attributeFilter: ["class"] };
    changes.observe(document.body, options);
    if (intro) changes.observe(intro, options);
    reduced.addEventListener("change", sync);
    return () => {
      changes.disconnect();
      reduced.removeEventListener("change", sync);
      context?.revert();
    };
  }, [children, delay]);

  return (
    <span className="reveal-text" ref={ref}>
      {children.split(" ").map((word, i) => (
        <Fragment key={i}>
          {i > 0 && " "}
          <span className="animated-word">{word}</span>
        </Fragment>
      ))}
    </span>
  );
}
