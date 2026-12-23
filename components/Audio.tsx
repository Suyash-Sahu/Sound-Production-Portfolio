"use client";
import { createContext, useContext, useEffect, useRef, useState } from "react";
import { Pause, Play } from "lucide-react";
import { tracks } from "@/lib/content";
import peaks from "@/lib/peaks.json";
function useEngine() {
  const element = useRef<HTMLAudioElement | null>(null),
    graph = useRef<AudioContext | null>(null),
    analyser = useRef<AnalyserNode | null>(null);
  const [index, setIndex] = useState(0),
    [playing, setPlaying] = useState(false),
    [time, setTime] = useState(0),
    [error, setError] = useState(""),
    [preview, setPreview] = useState(false),
    [volume, setVolume] = useState(1);
  const saved = useRef<{ index: number; time: number } | null>(null),
    current = useRef(0);
  useEffect(
    () => () => {
      graph.current?.close();
    },
    [],
  );
  const track = tracks[index];
  function init() {
    const audio = element.current!;
    if (!graph.current && window.AudioContext) {
      try {
        const ctx = (graph.current = new AudioContext());
        const meter = ctx.createAnalyser();
        meter.fftSize = 512;
        ctx
          .createMediaElementSource(audio)
          .connect(meter)
          .connect(ctx.destination);
        analyser.current = meter;
      } catch {
        analyser.current = null;
      }
    }
    void graph.current?.resume().catch(() => {});
  }
  function pause() {
    element.current?.pause();
  }
  function seek(t: number) {
    element.current!.currentTime = t;
    setTime(t);
  }
  function select(i: number, t = 0) {
    const a = element.current!;
    if (current.current !== i || a.error) {
      a.src = tracks[i].url;
      current.current = i;
      setIndex(i);
    }
    seek(t);
  }
  function restore() {
    const old = saved.current;
    if (old) {
      pause();
      select(old.index, old.time);
      saved.current = null;
      setPreview(false);
    }
  }
  function play(i = current.current, sample = false) {
    const a = element.current!;
    init();
    setError("");
    if (sample) {
      if (saved.current && i === current.current) {
        restore();
        return;
      }
      saved.current ??= { index: current.current, time: a.currentTime };
      setPreview(true);
      select(i, 15);
    } else {
      if (i !== current.current || a.error || saved.current) select(i);
      saved.current = null;
      setPreview(false);
    }
    a.play().catch((e) => {
      if (e.name !== "AbortError")
        setError("Audio unavailable. Press play to retry.");
    });
  }
  function toggle() {
    if (saved.current) restore();
    else if (playing) pause();
    else play();
  }
  function changeVolume(v: number) {
    element.current!.volume = v;
    setVolume(v);
  }
  return {
    index,
    track,
    time,
    playing,
    play,
    pause,
    toggle,
    seek,
    volume,
    changeVolume,
    init,
    analyser,
    preview,
    audio: (
      <>
        <audio
          ref={element}
          src={tracks[0].url}
          preload="none"
          onPlaying={() => setPlaying(true)}
          onPause={() => setPlaying(false)}
          onTimeUpdate={(e) => {
            const t = e.currentTarget.currentTime;
            if (saved.current && t >= 27) restore();
            else setTime(t);
          }}
          onEnded={() => {
            setPlaying(false);
            restore();
          }}
          onError={() => setError("Track unavailable. Try another selection.")}
        />
        {error && (
          <div role="alert" className="notice">
            {error} <button onClick={() => setError("")}>Dismiss</button>
          </div>
        )}
      </>
    ),
  };
}
const Player = createContext<ReturnType<typeof useEngine> | null>(null);
export function AudioProvider({ children }: { children: React.ReactNode }) {
  const engine = useEngine();
  return (
    <Player.Provider value={engine}>
      {engine.audio}
      {children}
    </Player.Provider>
  );
}
export const usePlayer = () => useContext(Player)!;
export function Transport() {
  const p = usePlayer();
  const Icon = p.playing ? Pause : Play;
  return (
    <button
      className="transport"
      aria-label={(p.playing ? "Pause " : "Play ") + p.track.title}
      onClick={p.toggle}
    >
      <Icon size={20} fill="currentColor" />
    </button>
  );
}
export const clock = (t: number) =>
  Math.floor(t / 60) + ":" + String(Math.floor(t % 60)).padStart(2, "0");
export function Wave({ small = false }: { small?: boolean }) {
  const p = usePlayer();
  return (
    <div className="wave">
      <div aria-hidden="true">
        {peaks[p.index]
          .filter((_, i) => !small || i % 3 === 0)
          .map((v, i, all) => (
            <i
              className={
                i / all.length < p.time / p.track.duration ? "lit" : ""
              }
              style={{ height: Math.max(8, Math.pow(v / 100, 5) * 120) + "%" }}
              key={i}
            />
          ))}
      </div>
      <input
        aria-label="Seek track"
        type="range"
        min={0}
        max={p.track.duration}
        value={p.time}
        step=".1"
        onChange={(e) => p.seek(+e.target.value)}
      />
    </div>
  );
}
