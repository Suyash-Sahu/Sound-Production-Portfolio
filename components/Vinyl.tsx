"use client";

import { useEffect, useRef } from "react";
import * as T from "three";
import { tracks } from "@/lib/content";
import { usePlayer } from "./Audio";

// Radial grooves catch paired softboxes. Limit groove contrast at subpixel
// widths to keep a stationary disc crisp without generating moiré in motion.
const grooveShader = {
  vertexShader: `
    varying vec2 disc;
    void main() {
      disc = uv * 2.0 - 1.0;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.);
    }`,
  fragmentShader: `
    varying vec2 disc;
    uniform float angle, bass, sheen;
    void main() {
      float r = length(disc);
      vec2 radial = disc / max(r, .0001);
      float ray = dot(radial,vec2(cos(angle), sin(angle)));
      float streak = pow(abs(ray),12.)*.26 + pow(abs(ray),78.)*.14;
      streak *= 1.0 + ray*.25 + bass*.32;
      float fill = pow(abs(dot(radial,vec2(.87,-.493))),22.) * (.068+sheen*.1);
      float grooves = sin(r*735.) * (1.-smoothstep(.002,.006,fwidth(r)));
      float detail = .84 + .16*grooves + .06*sin(r*196.) + .035*cos(r*535.);
      float light = (.078 + streak + fill) * detail;
      float gaps = min(abs(r-.553), abs(r-.778));
      if (r<.419 || r>.97 || gaps<.006) light = .046 + streak*.54;
      if (r<.356 || r>.992 || gaps<.0018) light = .16 + streak;
      float noise = fract(52.982 * fract(dot(gl_FragCoord.xy,vec2(.067,.00583))));
      light += (noise-.5)*.032;
      gl_FragColor = vec4(light*vec3(.98,1.,1.055),1.);
    }`,
};

function paintLabel(ctx: CanvasRenderingContext2D, index: number) {
  const track = tracks[index];
  ctx.fillStyle = ["#ff402d", "#f1ece0", "#b8bcc2"][index % 3];
  ctx.fillRect(0, 0, 512, 512);
  ctx.fillStyle = "#080808";
  ctx.textAlign = "center";
  ctx.save();
  ctx.translate(125, 75);
  ctx.scale(3.27, 3.27);
  ctx.fill(
    new Path2D(
      "M0 35 10 1h10l10 18 6-18h10L35 35H25L15 17l-5 18ZM50 1h30l-3 9H55l-1 4h22l-7 21H38l3-9h21l1-4H41L46 5Z",
    ),
  );
  ctx.restore();
  ctx.font = "bold 21px monospace";
  ctx.fillText("NS / 0" + (index + 1), 99, 264);
  ctx.fillText(track.bpm + " BPM", 413, 264);
  ctx.font = "bold 45px Arial";
  ctx.fillText(track.title.toUpperCase(), 256, 379, 364);
  ctx.font = "bold 19px monospace";
  ctx.fillText("33 ⅓ RPM", 256, 418);
  ctx.strokeStyle = "#0006";
  for (const radius of [66, 71, 239]) {
    ctx.beginPath();
    ctx.arc(256, 256, radius, 0, Math.PI * 2);
    ctx.stroke();
  }
}

export default function Vinyl() {
  const ref = useRef<HTMLCanvasElement>(null);
  const { analyser, playing, index } = usePlayer();
  const playback = useRef({ playing, index });
  const invalidate = useRef<() => void>(() => {});

  // Track changes repaint one small texture, without rebuilding the scene.
  useEffect(() => {
    playback.current = { playing, index };
    invalidate.current();
  }, [playing, index]);

  useEffect(() => {
    const canvas = ref.current!;
    const surface = document.createElement("canvas");
    surface.width = surface.height = 512;
    const ctx = surface.getContext("2d");
    const context = canvas.getContext("webgl2", {
      alpha: true,
      antialias: true,
      powerPreference: "low-power",
    });
    if (!ctx || !context) return;

    const renderer = new T.WebGLRenderer({
      canvas,
      context,
      alpha: true,
      antialias: true,
    });
    const camera = new T.PerspectiveCamera(30, 1, 0.1, 10);
    camera.position.z = 4;
    const scene = new T.Scene();
    const group = new T.Group();
    scene.add(group, new T.AmbientLight(0xffffff, 0.6));
    const key = new T.DirectionalLight(0xffffff, 3.5);
    key.position.set(-1, 2, 2);
    scene.add(key);
    const uniform = {
      angle: { value: 0.82 },
      bass: { value: 0 },
      sheen: { value: 0 },
    };
    const face = new T.Mesh(
      new T.CircleGeometry(1, 180),
      new T.ShaderMaterial({ ...grooveShader, uniforms: uniform }),
    );
    const rim = new T.Mesh(
      new T.CylinderGeometry(1, 1, 0.022, 180),
      new T.MeshPhongMaterial({ color: 0x0c0c0c, shininess: 40 }),
    );
    rim.rotation.x = Math.PI / 2;
    rim.position.z = -0.012;
    const texture = new T.CanvasTexture(surface);
    texture.colorSpace = T.SRGBColorSpace;
    const label = new T.Mesh(
      new T.CircleGeometry(0.34, 128),
      new T.MeshBasicMaterial({ map: texture }),
    );
    label.position.z = 0.002;
    const pin = new T.Mesh(
      new T.SphereGeometry(0.023),
      new T.MeshPhongMaterial({ color: 0x939393, specular: 0xffffff }),
    );
    pin.position.z = 0.005;
    group.add(rim, face, label, pin);

    let frame = 0,
      last = 0,
      visible = false,
      active = -1,
      tx = 0,
      ty = 0;
    const levels = new Uint8Array(256);
    const wake = () => {
      if (visible && !frame && !context.isContextLost())
        frame = requestAnimationFrame(draw);
    };
    const draw = (time: number) => {
      frame = 0;
      const { index, playing } = playback.current;
      const motion = !document.body.classList.contains("still");
      if (active !== index) {
        paintLabel(ctx, index);
        label.rotation.z = 0;
        texture.needsUpdate = true;
        active = index;
      }
      // Use elapsed time for 33⅓ RPM on both 60 and 120 Hz displays.
      if (playing && motion) {
        label.rotation.z -= (Math.min(50, time - last) * Math.PI) / 900;
        analyser.current?.getByteFrequencyData(levels);
      } else levels.fill(0);
      last = time;
      uniform.bass.value = levels[1] / 255;
      uniform.sheen.value = levels[24] / 255;
      const dx = (motion ? tx : 0) - group.rotation.y,
        dy = (motion ? ty : 0) - group.rotation.x;
      group.rotation.y += dx * (motion ? 0.13 : 1);
      group.rotation.x += dy * (motion ? 0.13 : 1);
      uniform.angle.value = 0.82 + group.rotation.y - group.rotation.x * 0.55;
      renderer.render(scene, camera);
      if (!canvas.dataset.ready) canvas.dataset.ready = "true";
      if (motion && (playing || Math.abs(dx) + Math.abs(dy) > 0.001)) wake();
    };
    const resize = new ResizeObserver(([entry]) => {
      const size = Math.min(
        1024,
        Math.ceil(
          entry.contentRect.width * Math.min(window.devicePixelRatio, 1.5),
        ),
      );
      if (size > 0) renderer.setSize(size, size, false);
      wake();
    });
    const sight = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      wake();
    });
    const preferences = new MutationObserver(wake);
    function move(e: PointerEvent) {
      if (
        e.pointerType === "touch" ||
        document.body.classList.contains("still")
      )
        return;
      const r = canvas.getBoundingClientRect();
      tx = ((e.clientX - r.left) / r.width - 0.5) * 0.55;
      ty = ((e.clientY - r.top) / r.height - 0.5) * 0.55;
      wake();
    }
    function reset() {
      tx = ty = 0;
      wake();
    }
    function lost() {
      delete canvas.dataset.ready;
    }
    canvas.addEventListener("pointermove", move);
    canvas.addEventListener("pointerleave", reset);
    canvas.addEventListener("webglcontextlost", lost);
    canvas.addEventListener("webglcontextrestored", wake);
    resize.observe(canvas);
    sight.observe(canvas);
    preferences.observe(document.body, { attributeFilter: ["class"] });
    invalidate.current = wake;
    return () => {
      invalidate.current = () => {};
      cancelAnimationFrame(frame);
      sight.disconnect();
      resize.disconnect();
      preferences.disconnect();
      canvas.removeEventListener("pointermove", move);
      canvas.removeEventListener("pointerleave", reset);
      canvas.removeEventListener("webglcontextlost", lost);
      canvas.removeEventListener("webglcontextrestored", wake);
      for (const mesh of [face, rim, label, pin]) {
        mesh.material.dispose();
        mesh.geometry.dispose();
      }
      texture.dispose();
      renderer.dispose();
    };
  }, [analyser]);
  return <canvas ref={ref} />;
}
