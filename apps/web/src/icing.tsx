import * as React from "react"

/*
 * The top bar's bottom edge, built as metaballs: every piece (the bar, a few
 * lumps along its edge, three drips) gives off a soft field that fades with
 * distance, the fields add up, and the glaze is wherever the sum passes one
 * half. Where pieces meet they flow into each other with soft necks and
 * fillets, the way paint does, with no curve placed by hand.
 *
 * Flat: one fill in the bar's colour. Only the drips' round tips carry a
 * small, crisp highlight. Drawn once per size by a fragment shader.
 */

const vertex = `
attribute vec2 position;
void main() { gl_Position = vec4(position, 0.0, 1.0); }
`

export type Drip = {
  on: boolean
  /** Distance from the right edge, px. */
  offset: number
  /** How far below the bar it hangs from, px. */
  start: number
  length: number
  /** Radius where it leaves the edge. */
  top: number
  /** Radius just above the tip. */
  neck: number
  /** How far down the drip it reaches the neck width, 0..1. */
  taper: number
  /** The round tip's radius. */
  tip: number
  /** How far the tip swings sideways, px. */
  lean: number
}

export type IcingSettings = {
  /** The top bar's height, px. */
  barHeight: number
  /** The edge's depth below the bar. */
  depth: number
  /** How tall the edge's swells are. */
  wave: number
  /** How long the swells are; 1 is the default. */
  waveLength: number
  /** Slides the swells along the edge. */
  wavePhase: number
  /** How much a second, shorter wave roughens the first. */
  ripple: number
  /** How soft the edge is. */
  softness: number
  /** Where the fields count as glaze: lower merges pieces into fatter blobs. */
  threshold: number
  /** Size of the lumps along the edge; 0 removes them. */
  lumps: number
  /** How far the lumps sit below the bar. */
  lumpDepth: number
  /** Drip size on desktop. */
  scale: number
  /** The smallest drip size on phones, as a share of desktop. */
  phoneScale: number
  /** Highlight strength on the tips; 0 removes it. */
  shine: number
  shineSize: number
  /** The highlight's tilt, degrees. */
  shineAngle: number
  /** The highlight's place on the tip, as a share of the tip's radius. */
  shineX: number
  shineY: number
  /** How long the highlight is against its width. */
  shineStretch: number
  drips: Drip[]
}

export const maxDrips = 5

const drip = (
  on: boolean,
  offset: number,
  length: number,
  top: number,
  neck: number,
  tip: number,
  lean: number
): Drip => ({
  on,
  offset,
  start: 8,
  length,
  top,
  neck,
  taper: 0.8,
  tip,
  lean,
})

export const defaultIcing: IcingSettings = {
  barHeight: 64,
  depth: 12,
  wave: 4,
  waveLength: 1,
  wavePhase: 0,
  ripple: 0.6,
  softness: 2.5,
  threshold: 0.5,
  lumps: 1,
  lumpDepth: 0,
  scale: 1,
  phoneScale: 0.6,
  shine: 0.85,
  shineSize: 1,
  shineAngle: 37,
  shineX: -0.32,
  shineY: -0.28,
  shineStretch: 1.9,
  drips: [
    drip(true, 92, 58, 34, 15, 20, -4),
    drip(true, 196, 104, 40, 15, 22, 5),
    drip(true, 282, 36, 32, 17, 20, 0),
    drip(false, 400, 70, 30, 13, 18, -6),
    drip(false, 30, 44, 26, 12, 16, 3),
  ],
}

const fragment = `
precision highp float;
uniform vec2 size;    // CSS px
uniform float ratio;  // device px per CSS px
uniform vec3 glaze;
uniform vec4 edgeShape;  // depth, wave, wave length, softness
uniform vec4 edgeMore;   // phase, ripple, threshold, phone scale
uniform vec4 look;       // lumps, scale, shine, shine size
uniform float lumpDepth;
uniform vec4 shineShape; // angle (rad), x, y, stretch
uniform vec4 dripShape[${maxDrips}]; // offset, length, top, neck
uniform vec4 dripTip[${maxDrips}];   // tip, lean, on, start
uniform float dripTaper[${maxDrips}];

// A soft ball: 1 at its centre, one half at 0.83 r.
float ball(vec2 p, vec2 c, float r) {
  vec2 d = (p - c) / max(r, 0.01);
  return exp(-dot(d, d));
}

// A drip: a tube hanging from (x, top) that narrows from r0 to r1 over its
// length and leans, ending in a round tip of radius rt.
float drip(vec2 p, float x, float top, float len, float r0, float r1, float taper, float rt, float lean) {
  len = max(len, 1.0);
  float t = clamp((p.y - top) / len, 0.0, 1.0);
  float cx = x + lean * t * t;
  float r = max(mix(r0, r1, smoothstep(0.0, max(taper, 0.01), t)), 0.5);
  float tube = exp(-pow((p.x - cx) / r, 2.0)) * smoothstep(top + len + r1, top + len - r1, p.y);
  return tube + ball(p, vec2(x + lean, top + len), rt);
}

float edge(float x) {
  float k = 1.0 / max(edgeShape.z, 0.05);
  return edgeShape.x + edgeShape.y * (sin(x * 0.0071 * k + 0.4 + edgeMore.x)
    + edgeMore.y * sin(x * 0.0173 * k + 2.0 + edgeMore.x * 2.4));
}

// Phones get smaller drips, scaled from the desktop size.
float unit() {
  return look.y * clamp(size.x / 1100.0, edgeMore.w, 1.0);
}

float field(vec2 p) {
  float s = unit();
  float u = size.x;
  float f = 1.0 / (1.0 + exp((p.y - edge(p.x)) / max(edgeShape.w, 0.1))) * 2.0 * edgeMore.z;

  // Lumps along the edge, like paint pushing over a rim.
  float l = look.x;
  f += ball(p, vec2(u - 470.0 * s, 4.0 + lumpDepth), 40.0 * s * l);
  f += ball(p, vec2(u - 340.0 * s, 6.0 + lumpDepth), 36.0 * s * l);
  f += ball(p, vec2(u - 20.0 * s, 2.0 + lumpDepth), 34.0 * s * l);
  f += ball(p, vec2(size.x * 0.42, -6.0 + lumpDepth), 42.0 * l);
  f += ball(p, vec2(size.x * 0.16, -8.0 + lumpDepth), 38.0 * l);

  for (int i = 0; i < ${maxDrips}; i++) {
    vec4 a = dripShape[i] * s;
    vec4 b = dripTip[i];
    if (b.z > 0.5) {
      f += drip(p, u - a.x, b.w, a.y, a.z, a.w, dripTaper[i], b.x * s, b.y * s);
    }
  }
  return f;
}

// The highlight on a tip: a small tilted oval near its top left.
float shine(vec2 p, float x, float y, float r) {
  vec2 d = p - vec2(x + shineShape.y * r, y + shineShape.z * r);
  float c = cos(shineShape.x), sn = sin(shineShape.x);
  vec2 radii = vec2(0.18 * shineShape.w * r, 0.18 * r) * look.w;
  d = vec2(c * d.x + sn * d.y, -sn * d.x + c * d.y) / radii;
  return clamp((1.0 - length(d)) * radii.y * ratio + 0.5, 0.0, 1.0);
}

void main() {
  vec2 p = vec2(gl_FragCoord.x, size.y * ratio - gl_FragCoord.y) / ratio;
  float threshold = edgeMore.z;
  float f = field(p);
  const float e = 0.5;
  vec2 grad = vec2(field(p + vec2(e, 0.0)) - field(p - vec2(e, 0.0)),
                   field(p + vec2(0.0, e)) - field(p - vec2(0.0, e))) / (2.0 * e);
  // Distance to the threshold in CSS px, for a crisp anti-aliased edge.
  float d = (f - threshold) / max(length(grad), 1e-4);
  float coverage = clamp(d * ratio + 0.5, 0.0, 1.0);

  float s = unit();
  float light = 0.0;
  for (int i = 0; i < ${maxDrips}; i++) {
    vec4 a = dripShape[i] * s;
    vec4 b = dripTip[i];
    if (b.z > 0.5) {
      light = max(light, shine(p, size.x - a.x + b.y * s, b.w + a.y, b.x * s));
    }
  }

  vec3 colour = mix(glaze, vec3(1.0), light * look.z * coverage);
  gl_FragColor = vec4(colour * coverage, coverage);
}
`

/**
 * A colour token on <html> as RGB in 0..1. Themes write colours in any CSS
 * syntax (oklch included), so a 1px canvas paints it and reads it back.
 */
function token(name: string) {
  const value = getComputedStyle(document.documentElement)
    .getPropertyValue(name)
    .trim()
  const swatch = document.createElement("canvas").getContext("2d")
  if (!swatch) return [0, 0, 0]
  swatch.fillStyle = value || "#000"
  swatch.fillRect(0, 0, 1, 1)
  const [r, g, b] = swatch.getImageData(0, 0, 1, 1).data
  return [r / 255, g / 255, b / 255]
}

function compile(gl: WebGLRenderingContext) {
  const program = gl.createProgram()
  for (const [type, source] of [
    [gl.VERTEX_SHADER, vertex],
    [gl.FRAGMENT_SHADER, fragment],
  ] as const) {
    const shader = gl.createShader(type)
    if (!shader) return null
    gl.shaderSource(shader, source)
    gl.compileShader(shader)
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
      console.error(gl.getShaderInfoLog(shader))
      return null
    }
    gl.attachShader(program, shader)
  }
  gl.linkProgram(program)
  return gl.getProgramParameter(program, gl.LINK_STATUS) ? program : null
}

export function Icing({
  settings = defaultIcing,
  colour = "--color-glaze-frosting",
}: {
  settings?: IcingSettings
  /** The colour token on <html> it's drawn in; it follows theme changes. */
  colour?: string
}) {
  const ref = React.useRef<HTMLCanvasElement>(null)
  const redraw = React.useRef<(settings: IcingSettings) => void>(null)

  React.useEffect(() => {
    const canvas = ref.current
    const gl = canvas?.getContext("webgl", {
      premultipliedAlpha: true,
      // Keeps the frame for view-transition snapshots (the theme reveal).
      preserveDrawingBuffer: true,
    })
    if (!canvas || !gl) return
    const program = compile(gl)
    if (!program) return
    gl.useProgram(program)

    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]),
      gl.STATIC_DRAW
    )
    const position = gl.getAttribLocation(program, "position")
    gl.enableVertexAttribArray(position)
    gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0)

    const uniform = (name: string) => gl.getUniformLocation(program, name)
    const paint = () => gl.uniform3fv(uniform("glaze"), token(colour))
    paint()

    let current = settings
    const draw = () => {
      const c = current
      const { drips } = c
      gl.uniform4f(
        uniform("edgeShape"),
        c.depth,
        c.wave,
        c.waveLength,
        c.softness
      )
      gl.uniform4f(
        uniform("edgeMore"),
        c.wavePhase,
        c.ripple,
        c.threshold,
        c.phoneScale
      )
      gl.uniform4f(uniform("look"), c.lumps, c.scale, c.shine, c.shineSize)
      gl.uniform1f(uniform("lumpDepth"), c.lumpDepth)
      gl.uniform4f(
        uniform("shineShape"),
        (c.shineAngle * Math.PI) / 180,
        c.shineX,
        c.shineY,
        c.shineStretch
      )
      gl.uniform4fv(
        uniform("dripShape"),
        drips.flatMap((d) => [d.offset, d.length, d.top, d.neck])
      )
      gl.uniform4fv(
        uniform("dripTip"),
        drips.flatMap((d) => [d.tip, d.lean, d.on ? 1 : 0, d.start])
      )
      gl.uniform1fv(
        uniform("dripTaper"),
        drips.map((d) => d.taper)
      )
      const ratio = Math.min(devicePixelRatio, 2)
      const { width, height } = canvas.getBoundingClientRect()
      canvas.width = Math.round(width * ratio)
      canvas.height = Math.round(height * ratio)
      gl.viewport(0, 0, canvas.width, canvas.height)
      gl.uniform2f(uniform("size"), width, height)
      gl.uniform1f(uniform("ratio"), ratio)
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4)
    }

    draw()
    redraw.current = (next) => {
      current = next
      draw()
    }
    const observer = new ResizeObserver(draw)
    observer.observe(canvas)
    // A flavour change can change the colour: repaint with it.
    const themeWatch = new MutationObserver(() => {
      paint()
      draw()
    })
    themeWatch.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class", "data-theme"],
    })
    return () => {
      observer.disconnect()
      themeWatch.disconnect()
      redraw.current = null
    }
    // The first settings draw on mount; later ones go through redraw.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  React.useEffect(() => {
    redraw.current?.(settings)
  }, [settings])

  return <canvas ref={ref} aria-hidden="true" className="icing" />
}
