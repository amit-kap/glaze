import * as THREE from "three"

import {
  addHull,
  inkFragment,
  inkGlsl,
  type Depth,
  type Palette,
  type Role,
} from "./factory-materials"

/*
 * The donut, shaped like the footer's (scripts/footer-donut/donut.py): a
 * chunky superellipse ring with pill sprinkles. Its glaze is a field over the
 * ring's surface, like the top bar's icing: a soft edge and a few drips that
 * flow into each other, worked out for every pixel. The coat's thickness,
 * outline and shine all come from that field, so every edge is a curve.
 */

const RING = 1.54
const HALF_W = 0.6
// Squashed a little from donut.py's 0.92: these lie flat on a belt.
const HALF_H = 0.8
const CHUNK = 2.3
/** The coat's thickness, and how far in from its edge it reaches that. */
const GLAZE = 0.13
const ROUND = 0.2
const DRIPS = 7
// The ring's outer radius, in donut units.
const OUTER = RING + HALF_W

const TAU = Math.PI * 2

/** A small seeded random generator, so every donut stays put. */
export function random(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/*
 * A point on the tube: t round the ring (0 is +x, pi/2 faces the camera), p
 * round the tube (0 outside, pi/2 top, pi in the hole).
 */
function surface(t: number, p: number, grow = 0, out = new THREE.Vector3()) {
  const e = 2 / CHUNK
  const c = Math.cos(p)
  const s = Math.sin(p)
  const radius = RING + (HALF_W + grow) * Math.sign(c) * Math.abs(c) ** e
  return out.set(
    radius * Math.cos(t),
    (HALF_H + grow) * Math.sign(s) * Math.abs(s) ** e,
    radius * Math.sin(t)
  )
}

/** A closed strip mesh over (rows round the ring) x (columns across). */
export function sheet(
  rows: number,
  columns: number,
  point: (i: number, j: number, out: THREE.Vector3) => void,
  closed = true
) {
  const positions = new Float32Array((rows + 1) * (columns + 1) * 3)
  const index: number[] = []
  const v = new THREE.Vector3()
  for (let i = 0; i <= rows; i++)
    for (let j = 0; j <= columns; j++) {
      point(closed ? (i % rows) / rows : i / rows, j / columns, v)
      v.toArray(positions, (i * (columns + 1) + j) * 3)
    }
  for (let i = 0; i < rows; i++)
    for (let j = 0; j < columns; j++) {
      const a = i * (columns + 1) + j
      const b = a + columns + 1
      index.push(a, a + 1, b, b, a + 1, b + 1)
    }
  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3))
  geometry.setIndex(index)
  geometry.computeVertexNormals()
  return addHull(geometry)
}

type Spot = { radius: number; y: number; out: number; up: number; s: number }

/*
 * The tube's outline, evenly spaced along its length. `s` is the distance over
 * the surface from the top: positive down the outside, negative into the hole.
 */
const outline = (() => {
  const steps = 4000
  const fine: Spot[] = []
  const e = 2 / CHUNK
  for (let i = 0; i <= steps; i++) {
    const a = (i / steps - 0.5) * TAU
    const x = Math.sign(Math.sin(a)) * Math.abs(Math.sin(a)) ** e
    const y = Math.sign(Math.cos(a)) * Math.abs(Math.cos(a)) ** e
    const out = (Math.sign(x) * Math.abs(x) ** (CHUNK - 1)) / HALF_W
    const up = (Math.sign(y) * Math.abs(y) ** (CHUNK - 1)) / HALF_H
    const size = Math.hypot(out, up) || 1
    const spot = {
      radius: RING + HALF_W * x,
      y: HALF_H * y,
      out: out / size,
      up: up / size,
      s: 0,
    }
    const last = fine[i - 1]
    if (last)
      spot.s = last.s + Math.hypot(spot.radius - last.radius, spot.y - last.y)
    fine.push(spot)
  }
  const half = fine[steps].s / 2
  for (const spot of fine) spot.s -= half
  return { fine, half }
})()

/** The spot at distance `s` over the tube. */
function across(s: number): Spot {
  const { fine } = outline
  let low = 0
  let high = fine.length - 1
  while (high - low > 1) {
    const middle = (low + high) >> 1
    if (fine[middle].s <= s) low = middle
    else high = middle
  }
  return fine[low]
}

/** The bare ring. `at` is (angle round it, distance over the tube). */
function ringGeometry(rows = 256, columns = 128) {
  const count = (rows + 1) * (columns + 1)
  const position = new Float32Array(count * 3)
  const normal = new Float32Array(count * 3)
  const at = new Float32Array(count * 2)
  const index: number[] = []
  for (let j = 0; j <= columns; j++) {
    const s = (j / columns - 0.5) * 2 * outline.half
    const spot = across(s)
    for (let i = 0; i <= rows; i++) {
      const t = (i / rows) * TAU
      const n = i * (columns + 1) + j
      const c = Math.cos(t)
      const d = Math.sin(t)
      position.set([spot.radius * c, spot.y, spot.radius * d], n * 3)
      normal.set([spot.out * c, spot.up, spot.out * d], n * 3)
      at.set([t, s], n * 2)
      if (i === rows || j === columns) continue
      const next = n + columns + 1
      index.push(n, next, n + 1, next, next + 1, n + 1)
    }
  }
  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute("position", new THREE.BufferAttribute(position, 3))
  geometry.setAttribute("normal", new THREE.BufferAttribute(normal, 3))
  geometry.setAttribute("at", new THREE.BufferAttribute(at, 2))
  geometry.setIndex(index)
  return geometry
}

const fieldGlsl = /* glsl */ `
  #define TAU 6.28318530718
  // Each drip: its angle, how far down its round end sits, the radius of its
  // neck and of its end. An end of 0 is no drip.
  uniform vec4 drips[${DRIPS}];
  // The coat's outer edge, its edge in the hole, and the wave's phase.
  uniform vec3 edge;
  // Where the glaze lands: angle, distance over the tube, radius, height.
  uniform vec4 mound;

  float turned(float a) {
    return mod(a + 0.5 * TAU, TAU) - 0.5 * TAU;
  }

  // Joins two shapes with a round fillet of radius r, as liquids do.
  float joined(float a, float b, float r) {
    return length(max(vec2(a, b) + r, 0.0)) + min(max(a, b), -r);
  }

  // How far inside the glaze a spot is; below 0 is bare dough.
  float inside(vec2 at) {
    float t = at.x;
    float s = at.y;
    float d = edge.x - s
      + 0.07 * sin(2.0 * t + edge.z) + 0.045 * sin(3.0 * t - 1.7 * edge.z);
    for (int i = 0; i < ${DRIPS}; i++) {
      vec4 drip = drips[i];
      if (drip.w <= 0.0) continue;
      float top = edge.x - 0.4;
      float down = clamp((s - top) / (drip.y - top), 0.0, 1.0);
      float r = mix(drip.z, drip.w, smoothstep(0.4, 1.0, down));
      vec2 q = vec2(${OUTER.toFixed(2)} * turned(t - drip.x), s - clamp(s, top, drip.y));
      d = joined(d, r - length(q), 0.52);
    }
    float hole = s + edge.y + 0.05 * sin(2.0 * t + 2.3 * edge.z);
    return min(d, hole);
  }

  // The glaze's height over the dough: a round lip, then an almost even coat
  // with the slow swell of something that ran and set. The lip is rounder for
  // the light than for the mesh, whose edge would step on a steeper wall.
  float coat(vec2 at, float lip) {
    float x = clamp(inside(at) / ${ROUND.toFixed(2)}, 0.0, 1.0);
    if (x <= 0.0) return 0.0;
    float swell = 0.022 * sin(3.0 * at.x + 2.0 * edge.z) * cos(1.9 * at.y + edge.z);
    vec2 q = vec2(${RING.toFixed(2)} * turned(at.x - mound.x), at.y - mound.y);
    // It climbs the stream that feeds it, as liquids do.
    float landing = mound.w * exp(-length(q) / mound.z);
    return (${GLAZE.toFixed(2)} + swell) * pow(x * (2.0 - x), lip) + landing;
  }
`

const donutVertex = /* glsl */ `
  attribute vec2 at;
  varying vec2 vAt;
  varying vec3 vNormalObject;
  varying vec3 vWorld;
  varying float vRadius;
  ${fieldGlsl}
  void main() {
    vAt = at;
    vNormalObject = normal;
    vRadius = length(position.xz);
    vec4 world = modelMatrix * vec4(position + normal * coat(at, 1.0), 1.0);
    vWorld = world.xyz;
    gl_Position = projectionMatrix * viewMatrix * world;
  }
`

const donutFragment = /* glsl */ `
  uniform mat4 modelMatrix;
  uniform vec3 key;
  uniform vec3 doughTones[3];
  uniform vec3 glazeTones[3];
  uniform vec3 shine;
  uniform vec3 ink;
  uniform float width;
  varying vec2 vAt;
  varying vec3 vNormalObject;
  varying vec3 vWorld;
  varying float vRadius;
  ${fieldGlsl}
  // A hard step at cut, one pixel soft, so toon edges are never jagged.
  float over(float cut, float x) {
    return clamp((x - cut) / max(fwidth(x), 1e-4) + 0.5, 0.0, 1.0);
  }
  void main() {
    // The surface's own directions: out, round the ring and down the tube.
    vec3 out3 = normalize(vNormalObject);
    vec3 radial = vec3(cos(vAt.x), 0.0, sin(vAt.x));
    vec3 round3 = vec3(-radial.z, 0.0, radial.x);
    vec3 down3 = radial * out3.y - vec3(0.0, dot(out3, radial), 0.0);
    mat3 turn = mat3(modelMatrix);

    float bare = dot(normalize(turn * out3), key);
    vec3 dough = mix(doughTones[0], doughTones[1], over(0.3, bare));
    dough = mix(dough, doughTones[2], over(0.9, bare));

    const float e = 0.014;
    float h = coat(vAt, 0.5);
    float slopeRound = (coat(vAt + vec2(e / vRadius, 0.0), 0.5) - h) / e;
    float slopeDown = (coat(vAt + vec2(0.0, e), 0.5) - h) / e;
    vec3 n = normalize(turn * (out3 - slopeRound * round3 - slopeDown * down3));
    vec3 glaze = mix(glazeTones[0], glazeTones[1], over(0.16, dot(n, key)));
    vec3 eye = normalize(cameraPosition - vWorld);
    glaze = mix(glaze, shine, over(0.968, dot(n, normalize(key + eye))));

    // Pixels in from the glaze's edge; the ink sits just outside it.
    float d = inside(vAt);
    float px = d / max(length(vec2(dFdx(d), dFdy(d))), 1e-5);
    vec3 tone = mix(dough, ink, clamp(px + width + 0.5, 0.0, 1.0));
    tone = mix(tone, glaze, clamp(px + 0.5, 0.0, 1.0));
    gl_FragColor = vec4(tone, 1.0);
    #include <colorspace_fragment>
  }
`

const donutInkVertex = /* glsl */ `
  attribute vec2 at;
  ${fieldGlsl}
  ${inkGlsl}
  void main() {
    vec4 clip = projectionMatrix * modelViewMatrix * vec4(position + normal * coat(at, 1.0), 1.0);
    gl_Position = inked(clip, normalize(mat3(modelViewMatrix) * normal));
  }
`

/*
 * The glaze's shape. `flow` is how far it has run: 1 is set. Three or four
 * drips run down the front, apart and of different lengths.
 */
function pour(seed: number, flow: number, landing?: number) {
  const next = random(seed * 977 + 13)
  const front = Math.PI / 2
  const long = 1 + Math.floor(next() * 2)
  const drips = [-1.15, -0.4, 0.42, 1.2, 2.2, 3.1, 4.0].map((offset, n) => {
    const reach = n === long ? 1.7 : 0.98 + next() * 0.5
    const neck = 0.12 + next() * 0.04
    return new THREE.Vector4(
      front + offset + (next() - 0.5) * 0.34,
      0.68 + (reach - 0.68) * flow,
      neck,
      neck + (n === long ? 0.1 : 0.06)
    )
  })
  return {
    drips: { value: drips },
    edge: {
      value: new THREE.Vector3(0.58 + 0.24 * flow, 0.66, next() * TAU),
    },
    mound: {
      value:
        landing === undefined
          ? new THREE.Vector4(0, 0, 1, 0)
          : new THREE.Vector4(landing, 0, 0.26, 0.8),
    },
  }
}

const sprinkleRoles: Role[] = [
  "sprinkleYellow",
  "sprinkleRed",
  "sprinkleLavender",
  "sprinkleWhite",
]

export type DonutState = "plain" | "pouring" | "glazed" | "sprinkled"

/** Geometries shared by every donut, and the donuts made from them. */
export function donutMaker(m: Palette) {
  const owned: THREE.BufferGeometry[] = []
  const keep = <T extends THREE.BufferGeometry>(g: T) => {
    owned.push(g)
    return g
  }

  const dough = keep(
    sheet(128, 56, (u, v, out) => surface(u * TAU, v * TAU, 0, out))
  )
  const ring = keep(ringGeometry())
  const materials: THREE.Material[] = []

  /** The colours and ink every coated donut at a depth shares. */
  const painted = new Map<Depth, ReturnType<typeof makePaint>>()
  function makePaint(depth: Depth) {
    const tones = () => [0, 1, 2].map(() => new THREE.Color())
    const uniforms = {
      key: { value: m.key },
      doughTones: { value: tones() },
      glazeTones: { value: tones() },
      shine: { value: new THREE.Color() },
      ink: { value: new THREE.Color() },
      width: m.inkWidth(depth),
      resolution: { value: m.resolution },
    }
    m.onPaint(() => {
      const dough = m.tones("dough", depth)
      const glaze = m.tones("glaze", depth)
      uniforms.doughTones.value.forEach((c, i) => c.copy(dough[i]))
      uniforms.glazeTones.value.forEach((c, i) => c.copy(glaze[i]))
      uniforms.shine.value.copy(m.tones("glazeShine", depth)[1])
      uniforms.ink.value.copy(m.outline(depth))
    })
    return uniforms
  }
  function paint(depth: Depth) {
    const uniforms = painted.get(depth) ?? makePaint(depth)
    painted.set(depth, uniforms)
    return uniforms
  }

  const sprinkle = keep(addHull(new THREE.CapsuleGeometry(0.145, 0.29, 8, 20)))

  /*
   * `radius` is the outer radius in scene units; the donut sits on y = 0 and
   * `turn` spins it so its long drip can face anywhere.
   */
  function build(
    seed: number,
    state: DonutState,
    radius: number,
    depth: Depth,
    turn = 0
  ) {
    const group = new THREE.Group()
    const body = new THREE.Group()
    const scale = radius / OUTER
    body.scale.setScalar(scale)
    body.position.y = HALF_H * scale
    body.rotation.y = turn
    group.add(body)

    const add = (
      geometry: THREE.BufferGeometry,
      role: Role,
      weight = 1,
      shadow = false,
      soft = false
    ) => {
      const mesh = new THREE.Mesh(geometry, m.toon(role, depth))
      mesh.castShadow = shadow
      body.add(mesh)
      if (weight) mesh.add(new THREE.Mesh(geometry, m.ink(depth, weight, soft)))
      return mesh
    }
    if (state === "plain") {
      add(dough, "dough", 1, true)
      return group
    }

    // The stream lands on the ring's left side, whichever way it is turned.
    const pouring = state === "pouring"
    const uniforms = {
      ...paint(depth),
      ...pour(seed, pouring ? 0.5 : 1, pouring ? Math.PI + turn : undefined),
    }
    const skin = new THREE.ShaderMaterial({
      uniforms,
      vertexShader: donutVertex,
      fragmentShader: donutFragment,
    })
    const line = new THREE.ShaderMaterial({
      uniforms,
      vertexShader: donutInkVertex,
      fragmentShader: inkFragment,
      side: THREE.BackSide,
    })
    materials.push(skin, line)
    const solid = new THREE.Mesh(ring, skin)
    solid.castShadow = true
    body.add(solid, new THREE.Mesh(ring, line))

    if (state === "sprinkled") {
      const next = random(seed * 31 + 7)
      const normal = new THREE.Vector3()
      const along = new THREE.Vector3()
      const side = new THREE.Vector3()
      const basis = new THREE.Matrix4()
      const away = new THREE.Vector3()
      // Evenly round the ring, scattered across the top.
      const count = 17
      for (let n = 0; n < count; n++) {
        const t = ((n + next() * 0.6) / count) * TAU
        const p = 0.78 + ((n * 7) % 5) * 0.32 + next() * 0.15
        const at = surface(t, p, GLAZE)
        normal
          .copy(at)
          .sub(surface(t, p, -0.2))
          .normalize()
        along
          .set(next() - 0.5, 0, next() - 0.5)
          .projectOnPlane(normal)
          .normalize()
        side.crossVectors(along, normal)
        basis.makeBasis(side, along, normal)
        // Pressed a little into the glaze, with a shadow on it. A donut faces
        // the camera give or take, so the light's direction holds.
        away.copy(m.key).negate().projectOnPlane(normal)
        const shade = add(sprinkle, "glazeShade", 0)
        shade.position.copy(at).addScaledVector(away, 0.2)
        shade.quaternion.setFromRotationMatrix(basis)
        shade.scale.set(1.05, 1.02, 0.3)
        const mesh = add(sprinkle, sprinkleRoles[n % 4], 0.35, false, true)
        mesh.position.copy(at).addScaledVector(normal, 0.08)
        mesh.quaternion.setFromRotationMatrix(basis)
      }
    }
    return group
  }

  // Donuts that look the same share their geometry.
  const built = new Map<string, THREE.Group>()
  function donut(
    ...[seed, state, radius, depth, turn]: Parameters<typeof build>
  ) {
    const id = `${state === "plain" ? 0 : seed}:${state}:${radius}:${depth}`
    let first = built.get(id)
    if (!first) {
      first = build(seed, state, radius, depth, turn)
      built.set(id, first)
    }
    const copy = first.clone()
    copy.children[0].rotation.y = turn ?? 0
    return copy
  }

  return {
    donut,
    /** Top of a donut of this radius, above where it sits. */
    height: (radius: number) => (2 * HALF_H + GLAZE) * (radius / OUTER),
    /** Distance from its middle to the middle of the ring. */
    ring: (radius: number) => (RING / OUTER) * radius,
    dispose() {
      for (const geometry of owned) geometry.dispose()
      for (const material of materials) material.dispose()
    },
  }
}

export type DonutMaker = ReturnType<typeof donutMaker>
