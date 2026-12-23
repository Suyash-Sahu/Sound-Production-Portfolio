"use client";
import { ArrowDown, ArrowUpRight, Play } from "lucide-react";
import { clock, usePlayer, Transport, Wave } from "./Audio";
import { artist, reel } from "@/lib/content";
import { Portrait } from "./Portrait";
import { ReelButton } from "./Media";
import { TextReveal } from "./TextReveal";
export function Mark() {
  return (
    <svg
      aria-label="NS"
      role="img"
      viewBox="0 0 80 36"
      width="70"
      fill="currentColor"
    >
      <path d="M0 35 10 1h10l10 18 6-18h10L35 35H25L15 17l-5 18ZM50 1h30l-3 9H55l-1 4h22l-7 21H38l3-9h21l1-4H41L46 5Z" />
    </svg>
  );
}
export function Equalizer() {
  return (
    <span className="equalizer" aria-hidden>
      {[8, 17, 25, 13, 21, 10, 6].map((height, i) => (
        <i key={i} style={{ height, animationDelay: -i * 0.32 + "s" }} />
      ))}
    </span>
  );
}

export function Hero() {
  const p = usePlayer();
  return (
    <section id="home" aria-label={artist.name} className="hero">
      <Portrait />
      <div className="heroCopy">
        <div className="eyebrow">
          <Equalizer />
          {artist.role}
        </div>
        <h1 aria-label={artist.name}>
          <TextReveal delay={0.18}>{artist.name}</TextReveal>
        </h1>
        <div className="tagline">
          From silence <span aria-hidden /> to sound
        </div>
      </div>
      <div className="heroFoot">
        <div className="featured">
          <Transport />
          <div className="track-info">
            <small>
              {p.playing
                ? "Now playing"
                : artist.demo
                  ? "Featured demo"
                  : "Featured track"}
            </small>
            <a href="#sound">{p.track.title}</a>
          </div>
          <div className="hero-meter">
            <Wave small />
            <span>
              {clock(p.time)} <i>/</i> {clock(p.track.duration)}
            </span>
          </div>
        </div>
        <a href="#artist" className="scrollCue">
          <ArrowDown size={17} /> Scroll to explore
        </a>
        <ReelButton className="reel-link">
          <span className="reel-image">
            <img src={reel.image} alt="" width={112} height={68} />
            <span>
              <Play size={14} fill="currentColor" />
            </span>
          </span>
          <span className="reel-label">
            <small>
              {artist.demo ? "Concept film" : "Live edit"} · {reel.duration}
            </small>
            <span>
              Watch reel <ArrowUpRight size={18} />
            </span>
          </span>
        </ReelButton>
      </div>
    </section>
  );
}
