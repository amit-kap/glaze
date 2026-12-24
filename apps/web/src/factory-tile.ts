import * as THREE from "three"

import { random } from "./factory-donut"
import type { Kit } from "./factory-machines"
import {
  blend,
  color,
  coloursOf,
  inkFragment,
  inkGlsl,
} from "./factory-materials"
import { between, smooth, TAU } from "./factory-motion"

/*
 * A tile that rides the belt with a real component on its front. The front is a
 * hole in the picture: the page shows through it, and the glaze runs down over
 * it. The glaze is a field over the tile, as on the donuts: a sheet that spreads
 * from where it lands, runs down, drains away and leaves a coat with drips on
 * top.
 */

/** Width, height and depth in units; the front is `PX` pixels to a unit. */
export const TILE = { w: 5.4, h: 3.4, d: 0.86 }
export const PX = 50
const BEVEL = 0.11
const CORNER = 0.3

const COAT = 0.13
const LIP = 0.2
const DRIPS = 7
/** Seconds from the sheet's front to its tail. */
const SHEET = 0.8

/**
 * How far down the glaze has run, x seconds after it landed, at a distance from
 * the middle. The shader below has the same.
 */
const down = (u: number, x: number) => {
  const late = x - 0.15 * (Math.hypot(u, 1.1) - 1.1) - 0.012 * u * u
  return -1.1 + 2.5 * late + 0.35 * Math.max(0, late) ** 2
}

const fieldGlsl = /* glsl */ `
  #define TAU 6.28318530718
  // Each drip: how far along it is, how far down it ends, the radius of its neck
  // and of its end.
  uniform vec4 drips[${DRIPS}];
  // How far down the coat reaches, and the phase of its waves.
  uniform vec2 edge;
  // Seconds since the glaze landed; below 0 the tile is bare.
  uniform float ran;
  // The pile where it lands: its radius and height.
  uniform vec2 mound;

  // Joins two shapes with a round fillet of radius r, as liquids do.
  float joined(float a, float b, float r) {
    return length(max(vec2(a, b) + r, 0.0)) + min(max(a, b), -r);
  }

  float down(float u, float x) {
    float late = x - 0.15 * (length(vec2(u, 1.1)) - 1.1) - 0.012 * u * u;
    return -1.1 + 2.5 * late + 0.35 * pow(max(late, 0.0), 2.0);
  }

  // How far inside the glaze a spot is; below 0 is the tile itself.
  float inside(vec2 at) {
    if (ran <= 0.0) return -1.0;
    float u = at.x;
    float s = at.y;
    float loose = smoothstep(0.2, 0.9, ran);
    // Fat fingers run ahead of the rest.
    float lead = down(u, ran) - s + loose * (0.26 * sin(2.5 * u + edge.y)
      + 0.13 * sin(5.3 * u - 1.7 * edge.y));
    float d = edge.x - s + 0.06 * sin(1.7 * u + edge.y)
      + 0.035 * sin(3.4 * u - 1.3 * edge.y);
    for (int i = 0; i < ${DRIPS}; i++) {
      vec4 drip = drips[i];
      float top = edge.x - 0.3;
      float low = clamp((s - top) / max(drip.y - top, 0.01), 0.0, 1.0);
      float r = mix(drip.z, drip.w, smoothstep(0.4, 1.0, low));
      vec2 q = vec2(u - drip.x, s - clamp(s, top, max(drip.y, top)));
      d = joined(d, r - length(q), 0.36);
    }
    float tail = s - down(u, ran - ${SHEET.toFixed(2)})
      + 0.12 * sin(1.9 * u - 2.0 * edge.y);
    return -joined(-joined(d, tail, 0.3), -lead, 0.3);
  }

  float coat(vec2 at, float lip) {
    float x = clamp(inside(at) / ${LIP.toFixed(2)}, 0.0, 1.0);
    if (x <= 0.0) return 0.0;
    // The sheet that still runs has slow rolls in it.
    float rolls = 0.03 * sin(3.1 * at.y - 9.0 * ran + 1.4 * at.x)
      * smoothstep(0.3, 0.9, at.y);
    vec2 q = vec2(at.x, at.y + ${(TILE.d / 2).toFixed(2)});
    float landing = mound.y * exp(-length(q) / mound.x);
    return (${COAT.toFixed(2)} + rolls) * pow(x * (2.0 - x), lip) + landing;
  }

  // A spot on the coat. It lies almost flat on the front, where only the light
  // shows how thick it is: a coarse mesh would step along every edge there.
  vec3 raised(vec3 spot, vec3 out3, vec2 at) {
    float flat3 = smoothstep(0.75, 1.0, out3.z) * smoothstep(0.0, 0.3, at.y);
    return spot + out3 * coat(at, 1.0) * mix(1.0, 0.2, flat3);
  }
`

const tileVertex = /* glsl */ `
  attribute vec2 at;
  varying vec2 vAt;
  varying vec3 vNormalObject;
  varying vec3 vWorld;
  varying mat3 vTurn;
  ${fieldGlsl}
  void main() {
    vAt = at;
    vNormalObject = normal;
    vTurn = transpose(inverse(mat3(modelMatrix)));
    vec4 world = modelMatrix * vec4(raised(position, normal, at), 1.0);
    vWorld = world.xyz;
    gl_Position = projectionMatrix * viewMatrix * world;
  }
`

const tileFragment = /* glsl */ `
  uniform vec3 key;
  uniform vec3 plain[3];
  uniform vec3 themed[3];
  uniform vec3 glazeTones[3];
  uniform vec3 shine;
  uniform vec3 ink;
  uniform float width;
  varying vec2 vAt;
  varying vec3 vNormalObject;
  varying vec3 vWorld;
  varying mat3 vTurn;
  ${fieldGlsl}
  float over(float cut, float x) {
    return clamp((x - cut) / max(fwidth(x), 1e-4) + 0.5, 0.0, 1.0);
  }
  void main() {
    vec3 out3 = normalize(vNormalObject);
    // Along the tile and down it, also round its corners.
    vec3 along3 = normalize(vec3(out3.z + step(0.999, out3.y) + 1e-3, 0.0, -out3.x));
    vec3 down3 = cross(along3, out3);

    // The tile takes its theme where the glaze has passed.
    float done = step(vAt.y, down(vAt.x, ran - ${(SHEET / 2).toFixed(2)}));
    float bare = dot(normalize(vTurn * out3), key);
    vec3 dark = mix(plain[0], themed[0], done);
    vec3 base = mix(plain[1], themed[1], done);
    vec3 light = mix(plain[2], themed[2], done);
    vec4 tone = vec4(mix(mix(dark, base, over(0.3, bare)), light, over(0.9, bare)), 1.0);

    float d = inside(vAt);
    // The front is a hole, with the coat's shadow on what shows through it.
    float hole = over(0.996, out3.z);
    float shade = 0.2 * over(0.0, inside(vAt - vec2(0.09, 0.13)));
    tone = mix(tone, vec4(ink * shade, shade), hole);

    const float e = 0.014;
    float h = coat(vAt, 0.5);
    float slopeAlong = (coat(vAt + vec2(e, 0.0), 0.5) - h) / e;
    float slopeDown = (coat(vAt + vec2(0.0, e), 0.5) - h) / e;
    vec3 n = normalize(vTurn * (out3 - slopeAlong * along3 - slopeDown * down3));
    vec3 glaze = mix(glazeTones[0], glazeTones[1], over(0.16, dot(n, key)));
    vec3 eye = normalize(cameraPosition - vWorld);
    glaze = mix(glaze, shine, over(0.968, dot(n, normalize(key + eye))));

    // Pixels in from the glaze's edge; the ink sits just outside it.
    float px = d / max(length(vec2(dFdx(d), dFdy(d))), 1e-5);
    tone = mix(tone, vec4(ink, 1.0), clamp(px + width + 0.5, 0.0, 1.0));
    tone = mix(tone, vec4(glaze, 1.0), clamp(px + 0.5, 0.0, 1.0));
    gl_FragColor = vec4(tone.rgb / max(tone.a, 1e-4), 1.0);
    #include <colorspace_fragment>
    gl_FragColor *= tone.a;
  }
`

const tileInkVertex = /* glsl */ `
  attribute vec2 at;
  ${fieldGlsl}
  ${inkGlsl}
  void main() {
    vec4 clip = projectionMatrix * modelViewMatrix * vec4(raised(position, normal, at), 1.0);
    gl_Position = inked(clip, normalize(mat3(modelViewMatrix) * normal));
  }
`

/** A slab with rounded corners and edges, standing on y = 0. */
function slabGeometry() {
  const { w, h, d } = TILE
  const around = 240
  const r = CORNER - BEVEL
  const half = { x: w / 2 - BEVEL - r, y: h / 2 - BEVEL - r }
  // Its outline from the front, evenly spaced: a side, a corner, a side...
  const corner = (Math.PI / 2) * r
  const sides = [half.y, half.x, half.y, half.x].map((x) => 2 * x)
  const length = sides.reduce((sum, side) => sum + side + corner, 0)
  const spot = (far: number) => {
    for (let i = 0; i < 4; i++) {
      // Round the corners' middles, from the right side up and to the left.
      const turn = (i * Math.PI) / 2
      const [cx, cy] = [
        [half.x, half.y],
        [-half.x, half.y],
        [-half.x, -half.y],
        [half.x, -half.y],
      ][i]
      if (far <= sides[i]) {
        const back = sides[i] - far
        const [nx, ny] = [Math.cos(turn), Math.sin(turn)]
        return {
          x: cx + r * nx + back * ny * 1,
          y: cy + r * ny - back * nx,
          nx,
          ny,
        }
      }
      far -= sides[i]
      if (far <= corner || i === 3) {
        const a = turn + Math.min(far, corner) / r
        const [nx, ny] = [Math.cos(a), Math.sin(a)]
        return { x: cx + r * nx, y: cy + r * ny, nx, ny }
      }
      far -= corner
    }
    throw new Error("unreachable")
  }
  const ring = Array.from({ length: around + 1 }, (_, i) =>
    spot(((i % around) / around) * length)
  )

  type Row = { reach: number; out: number; z: number; face: number }
  const rows: Row[] = []
  // The front from its middle, over the edge, back along the sides, and behind.
  for (let i = 0; i <= 28; i++)
    rows.push({ reach: i / 28, out: 0, z: d / 2, face: 1 })
  for (let i = 1; i <= 5; i++) {
    const a = (i / 5) * (Math.PI / 2)
    const z = d / 2 - BEVEL + BEVEL * Math.cos(a)
    rows.push({ reach: 1, out: BEVEL * Math.sin(a), z, face: Math.cos(a) })
  }
  for (let i = 1; i <= 8; i++) {
    const z = (d / 2 - BEVEL) * (1 - i / 4)
    rows.push({ reach: 1, out: BEVEL, z, face: 0 })
  }
  for (let i = 1; i <= 5; i++) {
    const a = (i / 5) * (Math.PI / 2)
    const z = -d / 2 + BEVEL - BEVEL * Math.sin(a)
    rows.push({ reach: 1, out: BEVEL * Math.cos(a), z, face: -Math.sin(a) })
  }
  rows.push({ reach: 0, out: 0, z: -d / 2, face: -1 })

  const count = rows.length * (around + 1)
  const position = new Float32Array(count * 3)
  const normal = new Float32Array(count * 3)
  const at = new Float32Array(count * 2)
  const index: number[] = []
  rows.forEach(({ reach, out, z, face }, j) => {
    const side = Math.sqrt(Math.max(0, 1 - face * face))
    ring.forEach(({ x, y, nx, ny }, i) => {
      const n = j * (around + 1) + i
      const px = reach * x + out * nx
      const py = h / 2 + reach * y + out * ny
      position.set([px, py, z], n * 3)
      normal.set([side * nx, side * ny, face], n * 3)
      // Round the sides, the way along goes on; over the top, the way down
      // began further back.
      const behind = d / 2 - z
      at.set([px + nx * behind, h - py - Math.max(ny, 0) * behind], n * 2)
      if (i === around || j === rows.length - 1) return
      const next = n + around + 1
      index.push(n, next, n + 1, next, next + 1, n + 1)
    })
  })
  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute("position", new THREE.BufferAttribute(position, 3))
  geometry.setAttribute("normal", new THREE.BufferAttribute(normal, 3))
  geometry.setAttribute("at", new THREE.BufferAttribute(at, 2))
  geometry.setIndex(index)
  return geometry
}

/** Makes the tiles; they share their shape and colours. */
export function tileMaker(kit: Kit) {
  const { m } = kit
  const slab = kit.own(slabGeometry())
  const materials: THREE.Material[] = []
  const tones = () => [0, 1, 2].map(() => new THREE.Color())
  const paint = {
    key: { value: m.key },
    plain: { value: tones() },
    themed: { value: tones() },
    glazeTones: { value: tones() },
    shine: { value: new THREE.Color() },
    ink: { value: new THREE.Color() },
    width: m.inkWidth("near"),
    resolution: { value: m.resolution },
  }
  m.onPaint(() => {
    const glaze = m.tones("glaze", "near")
    paint.glazeTones.value.forEach((c, i) => c.copy(glaze[i]))
    paint.shine.value.copy(m.tones("glazeShine", "near")[1])
    paint.ink.value.copy(m.outline("near"))
  })

  function tile(seed: number) {
    const next = random(seed * 517 + 3)
    // Drips along the front, and one round its right corner.
    const set = [-2.35, -1.45, -0.5, 0.55, 1.5, 2.35, 3.15].map((u, i) => {
      const long = (i + seed) % 3 === 0
      const neck = 0.13 + next() * 0.03
      return {
        u: u + (next() - 0.5) * 0.36,
        reach: long ? 0.62 + next() * 0.1 : 0.3 + next() * 0.18,
        neck,
        end: neck + (long ? 0.08 : 0.05),
      }
    })
    const drips = set.map((d) => new THREE.Vector4(d.u, 0, d.neck, d.end))
    const edge = new THREE.Vector2(0.2, next() * TAU)
    const ran = { value: -1 }
    const mound = new THREE.Vector2(0.3, 0)
    const uniforms = {
      ...paint,
      drips: { value: drips },
      edge: { value: edge },
      ran,
      mound: { value: mound },
    }
    const skin = new THREE.ShaderMaterial({
      uniforms,
      vertexShader: tileVertex,
      fragmentShader: tileFragment,
    })
    const line = new THREE.ShaderMaterial({
      uniforms,
      vertexShader: tileInkVertex,
      fragmentShader: inkFragment,
      side: THREE.BackSide,
    })
    materials.push(skin, line)
    const group = new THREE.Group()
    const solid = new THREE.Mesh(slab, skin)
    solid.castShadow = true
    group.add(solid, new THREE.Mesh(slab, line))
    for (const part of group.children) part.frustumCulled = false
    return {
      group,
      /** `since` the glaze landed on it, for `stop` seconds; below 0 it is bare. */
      glaze(since: number, stop: number) {
        ran.value = since
        // The coat's drips hang down as the sheet drains away from them.
        set.forEach(({ u, reach }, i) => {
          const x = Math.max(0, since - SHEET - 0.13 * Math.abs(u) - 0.2)
          const fall = 1 - Math.exp(-3 * x) * Math.cos(3.6 * x)
          drips[i].y = edge.x + reach * fall
        })
        const pile = smooth(between(since, 0.02, 0.26))
        const sunk = smooth(between(since, stop + 0.1, stop + 0.5))
        const pulse = 0.12 * Math.sin(since * 26) * (1 - sunk)
        mound.set(0.3 + 0.3 * sunk, 0.62 * pile * (1 - sunk) * (1 + pulse))
      },
    }
  }

  return {
    tile,
    /** Takes the tiles' two colours from the cards that show through them. */
    read(plain: HTMLElement, themed: HTMLElement) {
      const card = (element: HTMLElement, into: THREE.Color[]) => {
        const { get } = coloursOf(element)
        const base = get("--card", "#ffffff")
        const dark = blend(base, get("--foreground", "#370277"), 0.34)
        into[0].copy(color(dark))
        into[1].copy(color(base))
        into[2].copy(color(blend(base, [1, 1, 1], 0.7)))
      }
      card(plain, paint.plain.value)
      card(themed, paint.themed.value)
    },
    dispose() {
      for (const material of materials) material.dispose()
    },
  }
}

/** Where a tile's front has its theme, as a clip path in pixels, or null. */
export function glazed(since: number): string | null {
  const points: string[] = []
  let least = Infinity
  let most = -Infinity
  for (let i = 0; i <= 24; i++) {
    const u = (i / 24 - 0.5) * TILE.w
    const s = down(u, since - SHEET / 2)
    least = Math.min(least, s)
    most = Math.max(most, s)
    points.push(
      `${((u + TILE.w / 2) * PX).toFixed(1)}px ${(s * PX).toFixed(1)}px`
    )
  }
  if (since <= 0 || most <= 0) return null
  if (least >= TILE.h) return "none"
  return `polygon(0 0, 100% 0, ${points.reverse().join(", ")})`
}
