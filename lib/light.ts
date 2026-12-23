// Align the beam to the portrait texture so it follows responsive cover crops.
const vertex = `
attribute vec2 p;
varying vec2 uv;
void main() {
  uv = vec2(0.5 + p.x * 0.5, 0.5 - p.y * 0.5);
  gl_Position = vec4(p,0.,1.);
}`;

const fragment = `
precision highp float;
uniform sampler2D portrait;
uniform vec4 signal;
varying vec2 uv;
void main() {
  float pointer = signal.x, kick = signal.y, treble = signal.z, time = signal.w;
  vec2 point = uv - vec2(.78,.46);
  vec2 st = uv - point * (.009 * kick + .012 * abs(pointer));
  st.x += pointer * .009;
  // Displace only the shutter trails behind the artist.
  float trail = smoothstep(.23,.47,uv.x)*(1.0-smoothstep(.54,.68,uv.x));
  st.x += trail * kick * (.014 + .006*sin(st.y*83.0 + time*4.));
  vec3 c = texture2D(portrait, st).rgb;
  float rim = max(0., c.r-c.g);
  c.r += rim*kick*.51;
  c.gb += rim*kick*kick*vec2(.13,.058);

  // The monogram's slash becomes a silver glint across the glasses.
  float axis = st.x + .23*(st.y-.27) - .813 - pointer*.14 - .018*sin(time*2.);
  float d = abs(axis);
  float band = .003 + .011*kick;
  float beam = 1.-smoothstep(0.,band,d);
  float haze = 1.-smoothstep(.001,band*5.,d);
  float glasses = 1.-smoothstep(.015,.092,abs(st.y-.28));
  float strength=min(1.,abs(pointer)*1.4 + kick + treble);
  c += vec3(.87,.93,1.) * glasses * strength *
    (beam*(.26+.3*treble) + .11*haze + .18*beam*beam);
  gl_FragColor=vec4(c,1.);
}`;

export function createLight(
  canvas: HTMLCanvasElement,
  image: HTMLImageElement,
) {
  const gl = canvas.getContext("webgl", {
    alpha: false,
    antialias: false,
    depth: false,
    powerPreference: "low-power",
  });
  if (!gl) return null;
  const program = gl.createProgram();
  if (!program) return null;
  for (const [source, type] of [
    [vertex, gl.VERTEX_SHADER],
    [fragment, gl.FRAGMENT_SHADER],
  ] as const) {
    const shader = gl.createShader(type);
    if (!shader) {
      gl.deleteProgram(program);
      return null;
    }
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
    gl.deleteShader(shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    gl.deleteProgram(program);
    return null;
  }
  const ratio = Math.min(
    1,
    (innerWidth < 700 ? 1152 : 1800) / image.naturalWidth,
  );
  canvas.width = Math.round(image.naturalWidth * ratio);
  canvas.height = Math.round(image.naturalHeight * ratio);
  gl.viewport(0, 0, canvas.width, canvas.height);
  gl.useProgram(program);
  const buffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(
    gl.ARRAY_BUFFER,
    new Float32Array([-1, -1, 3, -1, -1, 3]),
    gl.STATIC_DRAW,
  );
  const p = gl.getAttribLocation(program, "p");
  gl.enableVertexAttribArray(p);
  gl.vertexAttribPointer(p, 2, gl.FLOAT, false, 0, 0);
  const tex = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, tex);
  for (const dir of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T])
    gl.texParameteri(gl.TEXTURE_2D, dir, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image);
  const loc = gl.getUniformLocation(program, "signal");
  return {
    render(x: number, bass: number, high: number, time: number) {
      gl.uniform4f(loc, x, bass, high, time);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
    dispose() {
      gl.deleteBuffer(buffer);
      gl.deleteTexture(tex);
      gl.deleteProgram(program);
    },
  };
}
