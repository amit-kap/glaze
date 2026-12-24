import * as THREE from "three"

import { sheet } from "./factory-donut"
import {
  collar,
  feed,
  HEADER,
  TANK_RADIUS,
  put,
  valve,
  type Kit,
} from "./factory-machines"
import {
  bend,
  between,
  clamp,
  CYCLE,
  cue,
  emptied,
  loose,
  mix,
  refill,
  ring,
  slowDown,
  smooth,
  speedUp,
  swallow,
  TAU,
  TEMPER,
  track,
  type Beat,
} from "./factory-motion"

/*
 * The tank of glaze: a glass drum on chunky legs with metal bands, sloshing
 * glaze, bubbles and a domed lid. It leans into every pour like a teapot, and
 * sags as it empties over three donuts. Then lumps come down from the ceiling,
 * and each squeezes the tank as it lands and fills it a step.
 */

// The glaze stands on the bowl; this is its level when full, how far three
// donuts bring it down, and how much lower the tank stands then.
const FLOOR = 2.3
const LEVEL = 6.2
const DROP = 3
const SAG = 0.055

/** Moves the top of anything made for a flat `level` over a `floor`. */
export function slosh(inner: number, floor: number, level: number) {
  const tilt = new THREE.Vector4(0, 0, level, 0.15)
  const phase = { value: 0 }
  return {
    id: "slosh",
    uniforms: { tilt: { value: tilt }, phase },
    glsl: /* glsl */ `
      // How far the surface leans along x and z, its level, and its waves.
      uniform vec4 tilt;
      uniform float phase;
      void deform(inout vec3 at, inout vec3 side) {
        vec2 p = at.xz / ${inner.toFixed(3)};
        float a = atan(p.x, p.y);
        float now = tilt.z + dot(tilt.xy, p)
          + tilt.w * dot(p, p) * (sin(3.0 * a + phase) + 0.47 * sin(5.0 * a - 2.0 * phase));
        now = max(now, ${(floor + 0.3).toFixed(2)});
        float k = (at.y - ${floor.toFixed(2)}) / ${(level - floor).toFixed(2)};
        at.y = mix(${floor.toFixed(2)}, now, k);
      }
    `,
    tilt,
    phase,
  }
}

// How far it leans into the pour, and upright again.
const tip = track([0.8, 0], [1.35, 1], [2.45, 1], [2.86, 0])

const wheel = valve(refill.glaze[0] - 0.5, refill.glaze[4] + 0.05)

/** Curved, round-ended shine on the tank's glass, centred at angle a. */
export function shine(
  a: number,
  half: number,
  y0: number,
  y1: number,
  r: number
) {
  return sheet(
    24,
    6,
    (u, v, out) => {
      const x = u * 2 - 1
      const w = half * Math.sqrt(Math.max(0, 1 - x ** 6))
      const angle = a + (v * 2 - 1) * w
      out.set(Math.sin(angle) * r, y0 + (y1 - y0) * u, Math.cos(angle) * r)
    },
    false
  )
}

/** The tank of glaze that feeds every belt. */
export function tank(kit: Kit) {
  const { m } = kit
  const whole = new THREE.Group()
  // All but the pipe it hangs from is one jelly.
  const group = put(whole, loose(new THREE.Group()))
  const R = TANK_RADIUS

  for (const a of [-0.75, 0.75, -2.4, 2.4]) {
    const x = Math.sin(a) * 1.55
    const z = Math.cos(a) * 1.55
    put(group, kit.mesh(kit.drum(0.3, 1.8, 0.14), "frame"), x, 0, z)
    put(group, kit.mesh(kit.drum(0.46, 0.3, 0.13), "metal"), x, 0, z)
  }
  // The bowl under the glass.
  put(
    group,
    kit.mesh(
      kit.turned(
        [
          [0, 1.15],
          [1.3, 1.25],
          [R + 0.14, 1.95],
          [R + 0.14, 2.45],
          [0, 2.45],
        ],
        0.35,
        64
      ),
      "metal"
    )
  )

  // The back of the glass, seen from inside.
  const back = new THREE.CylinderGeometry(
    R * 0.985,
    R * 0.985,
    4.6,
    64,
    1,
    true
  )
  back.index!.array.reverse()
  const normal = back.getAttribute("normal")
  for (let i = 0; i < normal.count; i++)
    normal.setXYZ(i, -normal.getX(i), -normal.getY(i), -normal.getZ(i))
  put(group, kit.mesh(back, "glassBack", { ink: 0, cast: false }), 0, 4.5)

  // The glaze: a wall with a wavy top, its surface, and a line between them.
  const inner = R * 0.91
  const wave = slosh(inner, FLOOR, LEVEL)
  const wet = { ink: 0, deform: wave }
  const wall = sheet(96, 1, (u, v, out) => {
    const a = -u * TAU
    const y = FLOOR + (LEVEL - FLOOR) * v
    out.set(Math.sin(a) * inner, y, Math.cos(a) * inner)
  })
  put(group, kit.mesh(wall, "glaze", wet))
  const top = sheet(96, 8, (u, v, out) => {
    const a = -u * TAU
    const r = inner * (1 - v)
    out.set(Math.sin(a) * r, LEVEL, Math.cos(a) * r)
  })
  put(group, kit.mesh(top, "glaze", { ...wet, cast: false }))
  const edge = kit.own(new THREE.TorusGeometry(inner, 0.04, 8, 192))
  edge.rotateX(Math.PI / 2).translate(0, LEVEL, 0)
  group.add(loose(new THREE.Mesh(edge, m.line("near", wave))))

  // Bubbles that climb the glass and pop at the top. Each goes round a whole
  // number of times a cycle.
  const bubbles = kit.many(
    new THREE.SphereGeometry(1, 24, 16),
    Array.from({ length: 9 }, () => "glazeShine" as const),
    { ink: 0.6 }
  )
  group.add(bubbles.group)
  const climbs = Array.from({ length: bubbles.count }, (_, i) => ({
    a: -0.95 + ((i * 0.618) % 1) * 1.9,
    r: [0.24, 0.13, 0.1, 0.17][i % 4],
    turns: [1, 2, 3, 2][i % 4],
    start: (i * 0.381) % 1,
  }))
  // A lump falls in from the lid as a blob, with two drops behind it.
  const blobs = kit.many(
    new THREE.SphereGeometry(1, 24, 16),
    Array.from({ length: refill.glaze.length * 3 }, () => "glaze" as const),
    { ink: 0.8 }
  )
  group.add(blobs.group)
  const place = new THREE.Matrix4()
  const nowhere = new THREE.Matrix4().makeScale(0, 0, 0)
  const at = new THREE.Vector3()
  const size = new THREE.Vector3()
  const facing = new THREE.Quaternion()
  const UP = new THREE.Vector3(0, 1, 0)

  // Shine on the glass, and a faint sheen over all of it.
  for (const s of [
    shine(-0.72, 0.13, 5.4, 6.5, R + 0.01),
    shine(-0.72, 0.13, 2.85, 4.5, R + 0.01),
    shine(-0.42, 0.035, 3.7, 4.5, R + 0.01),
    shine(-0.42, 0.035, 5.4, 5.7, R + 0.01),
  ])
    put(group, kit.mesh(s, "glassMark", { ink: 0, cast: false }))
  const sheenMaterial = new THREE.MeshBasicMaterial({
    color: 0xffffff,
    transparent: true,
    opacity: 0.07,
    depthWrite: false,
  })
  const sheen = new THREE.Mesh(
    kit.own(new THREE.CylinderGeometry(R, R, 4.6, 64, 1, true)),
    sheenMaterial
  )
  put(group, sheen, 0, 4.5)
  // Ink down the glass's two sides, which the hull can't draw.
  group.add(
    new THREE.Mesh(
      kit.own(new THREE.CylinderGeometry(R, R, 4.6, 64, 1, true)),
      m.ink()
    ).translateY(4.5)
  )

  const band = (y: number, h: number, out: number) => {
    const ring = kit.turned(
      [
        [R - 0.12, 0],
        [R + out, 0],
        [R + out, h],
        [R - 0.12, h],
        [R - 0.12, 0],
      ],
      0.14,
      64
    )
    put(group, kit.mesh(ring, "metal"), 0, y)
    for (let i = -4; i <= 4; i++) {
      const a = i * 0.36
      put(
        group,
        kit.mesh(new THREE.SphereGeometry(0.075, 12, 8), "pipe", { ink: 0.6 }),
        Math.sin(a) * (R + out),
        y + h / 2,
        Math.cos(a) * (R + out)
      )
    }
  }
  band(2.2, 0.42, 0.18)
  band(HEADER - 0.24, 0.48, 0.14)
  band(6.6, 0.48, 0.18)

  // The domed lid: one smooth curve, a little fuller than an ellipse.
  const dome = [new THREE.Vector2(0, 7)]
  for (let i = 0; i <= 48; i++) {
    const t = (i / 48) * (Math.PI / 2)
    dome.push(
      new THREE.Vector2(
        i === 48 ? 0 : R * Math.cos(t) ** 0.83,
        7 + 1.05 * Math.sin(t) ** 0.83
      )
    )
  }
  put(group, kit.mesh(new THREE.LatheGeometry(dome, 96), "frame"))
  const LID = 7.9
  put(group, collar(kit, 0.42), 0, LID)
  kit.bake(group)
  const pipe = feed(kit, 0.42, { sight: "glaze" })
  put(whole, pipe.group, 0, LID)

  // How far it has carried the pipe on its wall, and how much of that is sag.
  const moved = new THREE.Vector3()
  let sunk = 0
  return {
    group: whole,
    materials: [sheenMaterial],
    /** Where steam escapes: round the pipe on its lid. */
    lid: new THREE.Vector3(0, LID + 0.2, 0),
    valve: pipe.valve.clone().setY(pipe.valve.y + LID),
    moved,
    get sunk() {
      return sunk
    },
    act(now: Beat) {
      const { r, t, time } = now
      let squeezed = 0
      let hit = 0
      let filled = 0
      for (const at of refill.glaze) {
        squeezed += swallow(r - at)
        // It drops in, the glaze leaps, and its level is up a step.
        const since = r - at - refill.drop
        hit += ring(since, 2.6, 4.2)
        filled += slowDown(between(since, 0, 0.3)) / refill.glaze.length
      }
      const out = smooth(between(t, cue.glugs[0], cue.cut - 0.2))
      const low = emptied(now, out, filled)
      sunk = HEADER * TEMPER * SAG * low

      const pouring = tip(t)
      const rock = pouring * Math.sin((t - 0.8) * TAU * 1.5)
      const bob = pouring * Math.sin((t - 0.8) * TAU * 3)
      const last = refill.glaze[4]
      const lean = 0.028 * hit - 0.034 * pouring - 0.011 * rock
      const stands = bend(group, {
        // After the last gulp it wobbles till it has settled.
        tall:
          1 +
          squeezed -
          SAG * low +
          0.008 * bob -
          0.035 * ring(r - last - 0.18, 2.3, 4),
        lean,
      })
      const across = lean * TEMPER * stands
      moved
        .set(across * HEADER, HEADER * (stands - 1), 0)
        .applyAxisAngle(UP, whole.rotation.y)
      wave.phase.value = (time * TAU * 5) / CYCLE
      wave.tilt.set(
        0.16 * Math.sin((time * TAU * 4) / CYCLE) + 0.3 * hit,
        0.11 * Math.sin((time * TAU * 3) / CYCLE + 1),
        LEVEL - DROP * low + 0.14 * hit,
        0.12 + 0.11 * Math.abs(hit) + 0.03 * low
      )
      climbs.forEach(({ a, r, turns, start }, i) => {
        const x = (time / CYCLE) * turns + start
        const up = x - Math.floor(x)
        const y = FLOOR + 0.5 + (wave.tilt.z - FLOOR - 0.55) * up
        const sway = a + 0.07 * Math.sin(up * 14 + i)
        const pop = 1 + 0.7 * between(up, 0.93, 0.97)
        const now = r * slowDown(between(up, 0, 0.25)) * pop * (1 - 0.45 * low)
        at.set(Math.sin(sway) * inner, y, Math.cos(sway) * inner)
        facing.setFromAxisAngle(UP, sway)
        size.set(now, now, now * 0.5).multiplyScalar(up > 0.97 ? 0 : 1)
        bubbles.set(i, place.compose(at, facing, size))
      })

      for (let i = 0; i < blobs.count; i++) {
        const part = i % 3
        const start = refill.glaze[(i - part) / 3] + part * 0.07
        const x = (r - start) / refill.drop
        if (x <= 0 || x >= 1.2) {
          blobs.set(i, nowhere)
          continue
        }
        const big = [0.52, 0.27, 0.17][part]
        const y = mix(7, wave.tilt.z - big, speedUp(clamp(x)))
        at.set([0, 0.22, -0.18][part], y, 0.3)
        // Drawn out by the fall.
        size.set(big * 0.9, big * (1.15 + 0.5 * x), big * 0.9)
        blobs.set(i, place.compose(at, facing.identity(), size))
      }

      pipe.line.foot.set(across * LID, LID * (stands - 1), 0, 2.4)
      const lumps = refill.glaze.map((end) => (end - r) * 11)
      pipe.act(
        lumps.filter((at) => at > -0.4 && at < 18),
        TAU * wheel(r)
      )
    },
  }
}
