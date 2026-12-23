"use client";

import { useState, useRef, useEffect } from "react";
import dynamic from "next/dynamic";
import {
  SkipBack,
  SkipForward,
  Volume2,
  VolumeX,
  Play,
  Square,
  ArrowUpRight,
  Pause,
} from "lucide-react";
import { artist, tracks } from "@/lib/content";
import { clock, usePlayer, Transport, Wave } from "./Audio";
import { TextReveal } from "./TextReveal";

const Vinyl = dynamic(() => import("./Vinyl"), { ssr: false });

export function Chapter({
  n,
  children,
}: {
  n: string;
  children: React.ReactNode;
}) {
  return (
    <div className="chapter">
      <i />
      {n} / 08 <span>{children}</span>
    </div>
  );
}

function Excerpts() {
  const p = usePlayer();
  return (
    <div className="excerpts">
      <div className="music-meta">
        <span>{artist.demo ? "Demo excerpts" : "Sample the sound"}</span>
        <span>
          {p.preview
            ? clock(Math.max(0, p.time - 15)) + " / 0:12"
            : "12 sec each"}
        </span>
      </div>
      <div className="excerpt-options">
        {tracks.map((t, i) => {
          const active = p.preview && p.index === i;
          const Icon = active ? Square : Play;
          return (
            <button
              className="pill"
              key={t.url}
              aria-pressed={active}
              aria-label={(active ? "Stop " : "Preview ") + t.genre}
              onClick={() => p.play(i, true)}
            >
              <Icon size={12} fill="currentColor" />
              {t.genre}
            </button>
          );
        })}
      </div>
    </div>
  );
}

export function Artist() {
  return (
    <section id="artist" aria-labelledby="artist-title" className="paper pad">
      <Chapter n="02">About</Chapter>
      <div className="artist-spread">
        <h2 id="artist-title">
          <TextReveal>The artist</TextReveal>
        </h2>
        <figure className="press-photos">
          <img
            loading="lazy"
            src="/photo0.webp"
            alt="DJ in headphones at the decks"
          />
          <img
            loading="lazy"
            src="/photo2.webp"
            alt="Fingers adjusting the mixer"
          />
          <figcaption>
            {artist.demo ? "Concept photography" : artist.name}
          </figcaption>
        </figure>
        <div>
          <div className="music-meta">
            <span>{artist.name}</span>
            {artist.demo && <span>Draft bio</span>}
          </div>
          <p className="artist-bio">
            {artist.bio.split(" ").map((word, i, words) => (
              <span
                key={i}
                style={{
                  animationRangeStart: "entry " + (80 * i) / words.length + "%",
                }}
              >
                {word}{" "}
              </span>
            ))}
          </p>
          {artist.highlights.length ? (
            <ul className="artist-highlights" aria-label="Career highlights">
              {artist.highlights.map((credit) => (
                <li key={credit}>{credit}</li>
              ))}
            </ul>
          ) : (
            <div className="artist-highlights music-meta">
              Career highlights · Pending
            </div>
          )}
          <Excerpts />
        </div>
      </div>
    </section>
  );
}

// Keep a lightweight grooved disc underneath WebGL for slow connections or lost contexts.
function Record() {
  const ref = useRef<HTMLDivElement>(null);
  const [ready, setReady] = useState(false);
  const { track, index } = usePlayer();
  useEffect(() => {
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    const connection = (
      navigator as Navigator & { connection?: { saveData?: boolean } }
    ).connection;
    if (connection?.saveData || !window.WebGL2RenderingContext) return;
    let near = false;
    const update = () => setReady(near && !reduced.matches);
    const observer = new IntersectionObserver(
      ([entry]) => {
        // Load once as the player approaches. The renderer pauses itself offscreen.
        if (entry.isIntersecting) {
          near = true;
          observer.disconnect();
          update();
        }
      },
      { rootMargin: "300px" },
    );
    observer.observe(ref.current!);
    reduced.addEventListener("change", update);
    return () => {
      observer.disconnect();
      reduced.removeEventListener("change", update);
    };
  }, []);
  return (
    <div className="record" ref={ref} aria-hidden="true">
      <div className="record-fallback" data-index={index}>
        <b>NS</b>
        <span>{track.title}</span>
      </div>
      {ready && <Vinyl />}
    </div>
  );
}

function Streaming() {
  return (
    <div className="streaming music-meta">
      {["Spotify", "SoundCloud"].map((name) => {
        const profile = artist.socials.find(
          (s) => s.name.toLowerCase() === name.toLowerCase(),
        );
        return profile?.url ? (
          <a key={name} href={profile.url}>
            {name} <ArrowUpRight size={15} />
          </a>
        ) : (
          <span key={name}>{name} · Pending</span>
        );
      })}
    </div>
  );
}

function TrackList() {
  const p = usePlayer();
  const lastVolume = useRef(1);
  return (
    <div className="music-console">
      <div className="music-meta">
        <span>{artist.demo ? "Original demos" : "Selected tracks"}</span>
        <span>
          {p.index + 1} / {tracks.length}
        </span>
      </div>
      <div className="tracks">
        {tracks.map((t, i) => {
          const selected = i === p.index;
          const playing = selected && p.playing && !p.preview;
          const Icon = playing ? Pause : Play;
          return (
            <button
              key={t.url}
              aria-current={selected ? "true" : undefined}
              aria-label={(playing ? "Pause " : "Play ") + t.title}
              onClick={() => (selected && !p.preview ? p.toggle() : p.play(i))}
            >
              <span className="track-index">
                {selected ? (
                  <Icon size={15} fill="currentColor" />
                ) : (
                  String(i + 1).padStart(2, "0")
                )}
              </span>
              {t.title}
              <span className="track-tempo">{t.bpm} BPM</span>
              <span className="track-length">{clock(t.duration)}</span>
            </button>
          );
        })}
      </div>
      <Wave />
      <div className="music-meta">
        <span>{clock(p.time)}</span>
        <span>
          {p.preview && "Preview · "}
          {p.track.title}
        </span>
        <span>−{clock(Math.max(0, p.track.duration - p.time))}</span>
      </div>
      <div className="controls">
        <button
          aria-label="Previous track"
          onClick={() => p.play((p.index + tracks.length - 1) % tracks.length)}
        >
          <SkipBack size={19} fill="currentColor" />
        </button>
        <Transport />
        <button
          aria-label="Next track"
          onClick={() => p.play((p.index + 1) % tracks.length)}
        >
          <SkipForward size={19} fill="currentColor" />
        </button>
        <button
          className="mute"
          aria-label={p.volume ? "Mute" : "Unmute"}
          onClick={() => {
            if (p.volume) lastVolume.current = p.volume;
            p.changeVolume(p.volume ? 0 : lastVolume.current);
          }}
        >
          {p.volume ? <Volume2 size={20} /> : <VolumeX size={20} />}
        </button>
        <input
          aria-label="Volume"
          type="range"
          value={p.volume}
          max="1"
          step=".01"
          onChange={(e) => p.changeVolume(+e.target.value)}
        />
      </div>
      <Streaming />
    </div>
  );
}

export function Sound() {
  return (
    <section id="sound" aria-labelledby="sound-title" className="pad">
      <Chapter n="03">Music</Chapter>
      <div className="music-spread">
        <h2 id="sound-title">
          <TextReveal>The sound</TextReveal>
        </h2>
        <Record />
        <TrackList />
      </div>
    </section>
  );
}
