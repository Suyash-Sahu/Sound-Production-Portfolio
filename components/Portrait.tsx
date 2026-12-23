"use client";

import { useEffect, useRef } from "react";
import { usePlayer } from "./Audio";
import { createLight } from "@/lib/light";

// The photo paints first. The shader sleeps while idle, offscreen or motion-free.
export function Portrait() {
  const { analyser } = usePlayer();
  const mount = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = mount.current!;
    const img = el.querySelector("img")!;
    const canvas = el.querySelector("canvas")!;
    const audio = document.querySelector("audio")!;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    const bins = new Uint8Array(256);
    let visible = false,
      frame = 0,
      clock = 0,
      previous = 0,
      x = 0,
      aim = 0,
      bass = 0,
      high = 0;
    let shader: ReturnType<typeof createLight> | undefined;
    function wake() {
      if (
        !frame &&
        visible &&
        !reduced.matches &&
        !document.hidden &&
        !document.body.classList.contains("still") &&
        img.naturalWidth &&
        shader !== null
      ) {
        frame = requestAnimationFrame(draw);
      }
    }
    function move(e: PointerEvent) {
      if (e.pointerType !== "mouse") return;
      aim = e.clientX / innerWidth - 0.5;
      wake();
    }
    function reset() {
      aim = 0;
      wake();
    }
    function sync() {
      if (
        !visible ||
        reduced.matches ||
        document.hidden ||
        document.body.classList.contains("still")
      ) {
        cancelAnimationFrame(frame);
        frame = 0;
        x = aim = bass = high = 0;
        canvas.style.opacity = "0";
        return;
      }
      if (!audio.paused) wake();
    }
    function draw(now: number) {
      frame = 0;
      const dt = Math.min(48, now - previous) / 1000;
      previous = now;
      const meter = analyser.current;
      const active = !audio.paused && !audio.ended && !!meter;
      if (active) {
        meter.getByteFrequencyData(bins);
        clock += dt;
      }
      // A short envelope follows the kick. High frequencies move only the highlight.
      const low = active ? (bins[0] + bins[1]) / 510 : 0;
      const treble = active ? (bins[34] + bins[45] + bins[58]) / 620 : 0;
      bass += (low - bass) * (1 - Math.exp(-dt * 16));
      high += (treble - high) * (1 - Math.exp(-dt * 12));
      x += (aim - x) * (1 - Math.exp(-dt * 7));
      if (!active && Math.abs(x) + Math.abs(aim) + bass + high < 0.002) {
        canvas.style.opacity = "0";
        return;
      }
      if (shader === undefined) shader = createLight(canvas, img);
      if (!shader) return;
      shader.render(x, bass, high, clock);
      canvas.style.opacity = "1";
      if (active || Math.abs(aim - x) > 0.001 || bass + high > 0.002) wake();
    }
    // Loss of the graphics context must leave the static photograph visible.
    function lost(event: Event) {
      event.preventDefault();
      cancelAnimationFrame(frame);
      frame = 0;
      shader = null;
      canvas.style.opacity = "0";
    }
    function restored() {
      shader = undefined;
      sync();
    }
    canvas.addEventListener("webglcontextlost", lost);
    canvas.addEventListener("webglcontextrestored", restored);
    const obs = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    });
    obs.observe(el);
    const motion = new MutationObserver(sync);
    motion.observe(document.body, { attributeFilter: ["class"] });
    const hero = el.parentElement!;
    hero.addEventListener("pointermove", move);
    hero.addEventListener("pointerleave", reset);
    audio.addEventListener("playing", sync);
    document.addEventListener("visibilitychange", sync);
    img.addEventListener("load", sync);
    reduced.addEventListener("change", sync);
    return () => {
      obs.disconnect();
      motion.disconnect();
      cancelAnimationFrame(frame);
      hero.removeEventListener("pointermove", move);
      hero.removeEventListener("pointerleave", reset);
      document.removeEventListener("visibilitychange", sync);
      audio.removeEventListener("playing", sync);
      img.removeEventListener("load", sync);
      reduced.removeEventListener("change", sync);
      canvas.removeEventListener("webglcontextlost", lost);
      canvas.removeEventListener("webglcontextrestored", restored);
      shader?.dispose();
    };
  }, [analyser]);
  return (
    <div className="portrait" ref={mount}>
      <img
        src="/frequency.webp"
        width="1672"
        height="941"
        fetchPriority="high"
        alt="Concept portrait in black and white with a trail of red light"
      />
      <canvas aria-hidden />
    </div>
  );
}
