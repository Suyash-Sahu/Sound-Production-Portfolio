"use client";
import { useEffect, useRef } from "react";
// A single texture, drawn only during pointer movement or drag inertia.
export function Lens({
  src,
  alt,
  lazy = false,
}: {
  src: string;
  alt: string;
  lazy?: boolean;
}) {
  const plane = useRef<HTMLCanvasElement>(null),
    image = useRef<HTMLImageElement>(null);
  useEffect(() => {
    const canvas = plane.current!,
      img = image.current!,
      host = canvas.parentElement!;
    if (
      !matchMedia("(pointer:fine) and (prefers-reduced-motion:no-preference)")
        .matches
    )
      return;
    let dispose = () => {};
    const observer = new IntersectionObserver(([entry]) => {
      dispose();
      if (!entry.isIntersecting) return;
      const gl = canvas.getContext("webgl", { alpha: false, antialias: false });
      if (!gl) return;
      const program = gl.createProgram()!;
      function shader(type: number, code: string) {
        const s = gl!.createShader(type)!;
        gl!.shaderSource(s, code);
        gl!.compileShader(s);
        gl!.attachShader(program, s);
        gl!.deleteShader(s);
      }
      shader(
        gl.VERTEX_SHADER,
        "attribute vec2 pos;varying vec2 uv;void main(){uv=vec2(.5+.5*pos.x,.5-.5*pos.y);gl_Position=vec4(pos,0.,1.);}",
      );
      shader(
        gl.FRAGMENT_SHADER,
        `precision mediump float;
 varying vec2 uv; uniform sampler2D photo; uniform vec2 center; uniform float strength;
 void main(){
 vec2 p=uv-center;
 float d=length(p);
 float ripple=exp(-d*13.)*strength;
 vec2 st=uv+p*ripple*.5;
 st.x+=sin(p.y*95.)*.009*ripple;
 gl_FragColor=texture2D(photo,st);
 }`,
      );
      gl.linkProgram(program);
      if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
        gl.deleteProgram(program);
        return;
      }
      gl.useProgram(program);
      const buf = gl.createBuffer(),
        tex = gl.createTexture();
      gl.bindBuffer(gl.ARRAY_BUFFER, buf);
      gl.bufferData(
        gl.ARRAY_BUFFER,
        new Float32Array([-1, -1, 3, -1, -1, 3]),
        gl.STATIC_DRAW,
      );
      const pos = gl.getAttribLocation(program, "pos");
      gl.enableVertexAttribArray(pos);
      gl.vertexAttribPointer(pos, 2, gl.FLOAT, false, 0, 0);
      gl.bindTexture(gl.TEXTURE_2D, tex);
      for (const key of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T])
        gl.texParameteri(gl.TEXTURE_2D, key, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      let frame = 0,
        strength = 0,
        x = 0,
        y = 0,
        ready = false;
      function render() {
        if (!gl) return;
        strength *= 0.92;
        gl.uniform2f(gl.getUniformLocation(program, "center"), x, y);
        gl.uniform1f(gl.getUniformLocation(program, "strength"), strength);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
        canvas.style.opacity = strength > 0.03 ? "1" : "0";
        frame = strength > 0.03 ? requestAnimationFrame(render) : 0;
      }
      function move(e: PointerEvent) {
        if (
          !gl ||
          !img.naturalWidth ||
          document.body.classList.contains("still")
        )
          return;
        if (!ready) {
          canvas.width = img.naturalWidth;
          canvas.height = img.naturalHeight;
          gl.viewport(0, 0, canvas.width, canvas.height);
          gl.texImage2D(
            gl.TEXTURE_2D,
            0,
            gl.RGBA,
            gl.RGBA,
            gl.UNSIGNED_BYTE,
            img,
          );
          ready = true;
        }
        const r = canvas.getBoundingClientRect();
        x = (e.clientX - r.left) / r.width;
        y = (e.clientY - r.top) / r.height;
        strength = Math.min(
          1.6,
          strength + Math.abs(e.movementX) * 0.025 + 0.08,
        );
        host.style.setProperty("--depth", (x - 0.5) * 12 + "px");
        if (!frame) render();
      }
      host.addEventListener("pointermove", move);
      dispose = () => {
        cancelAnimationFrame(frame);
        canvas.style.opacity = "0";
        host.removeEventListener("pointermove", move);
        gl.deleteBuffer(buf);
        gl.deleteTexture(tex);
        gl.deleteProgram(program);
      };
    });
    observer.observe(host);
    return () => {
      observer.disconnect();
      dispose();
    };
  }, []);
  return (
    <div className="lens">
      <img
        ref={image}
        loading={lazy ? "lazy" : "eager"}
        fetchPriority={lazy ? "auto" : "high"}
        src={src}
        alt={alt}
      />
      <canvas ref={plane} aria-hidden />
    </div>
  );
}
