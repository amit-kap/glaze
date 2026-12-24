import * as THREE from "three"

import { archShape, hose, put, slab, type Kit } from "./factory-machines"
import {
  arc,
  bend,
  between,
  bump,
  cue,
  CYCLE,
  loose,
  ring,
  smooth,
  speedUp,
  TAU,
  TEMPER,
  track,
  type Beat,
} from "./factory-motion"

/** The oven's length along the belt; its mouth is at half of it. */
export const OVEN = 3.6

/** Two lumps of dough reach the oven's back at these times. */
export const dough = [2.98, 3.42]

// It holds its breath, swells up and spits.
const breath = track(
  [0, 0],
  [0.12, -0.05],
  [0.4, 0.14],
  [cue.spit, 0.18],
  [cue.spit + 0.07, -0.2, speedUp],
  [cue.spit + 0.22, 0.1],
  [cue.spit + 0.37, -0.05],
  [cue.spit + 0.5, 0]
)

/** The oven at the head of the belt. Fresh donuts fly out of its mouth, to x. */
export function oven(kit: Kit) {
  const whole = new THREE.Group()
  const group = put(whole, loose(new THREE.Group()))
  const w = OVEN
  const h = 3.7
  const d = 4.1
  const foot = 0.3
  for (const x of [-1.3, 1.3])
    for (const z of [-1.5, 1.5])
      put(group, kit.mesh(kit.drum(0.32, 0.4, 0.1), "leg"), x, 0, z)
  put(group, kit.mesh(kit.box(w, h, d, 0.55), "frame"), 0, foot + h / 2)
  put(
    group,
    kit.mesh(kit.box(w + 0.28, 0.5, d + 0.28, 0.2), "metal"),
    0,
    foot + 0.3
  )
  put(
    group,
    kit.mesh(kit.box(w + 0.24, 0.42, d + 0.24, 0.2), "metal"),
    0,
    foot + h
  )
  // The chimney: a wide foot on the roof, a short stack and a rain cap.
  const roof = foot + h + 0.15
  const chimney = put(group, loose(new THREE.Group()), 0, roof)
  const stack = (
    radius: number,
    height: number,
    y: number,
    role: "pipe" | "metal"
  ) => put(chimney, kit.mesh(kit.drum(radius, height, 0.12), role), 0, y)
  stack(0.74, 0.34, 0, "metal")
  stack(0.45, 2.2, 0.2, "pipe")
  stack(0.62, 0.32, 2.1, "metal")
  stack(0.26, 0.5, 2.25, "pipe")
  const cap = put(chimney, loose(new THREE.Group()), 0, 2.9)
  put(cap, kit.mesh(new THREE.ConeGeometry(0.82, 0.52, 48), "metal"))
  kit.bake(cap)
  kit.bake(chimney)

  // The mouth, glowing.
  const mouth = new THREE.Group()
  mouth.rotation.y = Math.PI / 2
  mouth.position.set(w / 2, 0.85, 0)
  group.add(mouth)
  const flat = { ink: 0, cast: false }
  put(
    mouth,
    kit.mesh(new THREE.ShapeGeometry(archShape(3.1, 2.5, 0.1), 32), "ember", {
      ...flat,
    }),
    0,
    0,
    0.03
  )
  const fire = put(
    mouth,
    loose(
      kit.mesh(new THREE.ShapeGeometry(archShape(2.5, 2.05), 32), "glow", flat)
    ),
    0,
    0,
    0.05
  )
  const rim = archShape(3.4, 2.75)
  rim.holes.push(archShape(3.4, 2.75, 0.32))
  put(mouth, kit.mesh(slab(rim, 0.42, 0.1), "metal"))

  // A round window on its side, a donut baking behind it, and the knobs.
  const side = d / 2
  put(
    group,
    kit.mesh(new THREE.CircleGeometry(0.82, 48), "ember", flat),
    -0.05,
    2.75,
    side + 0.02
  )
  const heat = put(
    group,
    loose(kit.mesh(new THREE.CircleGeometry(0.66, 48), "glow", flat)),
    -0.05,
    2.75,
    side + 0.03
  )
  // The next donut rises behind it.
  const baking = put(
    group,
    loose(
      kit.mesh(
        new THREE.TorusGeometry(0.33, 0.17, 16, 40).scale(1, 0.9, 0.3),
        "dough",
        { ink: 0.6, cast: false }
      )
    ),
    -0.05,
    2.72,
    side + 0.06
  )
  put(
    group,
    kit.mesh(new THREE.TorusGeometry(0.84, 0.17, 20, 56), "metal"),
    -0.05,
    2.75,
    side + 0.05
  )
  for (const x of [-0.75, -0.05, 0.65])
    put(
      group,
      kit.mesh(kit.drum(0.19, 0.2, 0.07).rotateX(Math.PI / 2), "box", {
        ink: 0.8,
      }),
      x,
      1.35,
      side - 0.02
    )
  kit.bake(group)
  const top = roof + 2.9
  return {
    group: whole,
    /** The chimney's mouth, over the oven's middle. */
    top,
    /** The pose at a moment, and how tall it stands against its own height. */
    act({ t, time }: Beat) {
      let tall = 1 + breath(t) + 0.01 * Math.sin((time * TAU * 4) / CYCLE)
      let jump = 0
      let puff = 0
      for (const at of cue.chugs) {
        const hard = at === cue.spit ? 1.5 : 0.8
        jump +=
          hard *
          (0.55 * arc(t, at, at + 0.26) + 0.12 * arc(t, at + 0.26, at + 0.38))
        puff +=
          hard * (0.14 * bump(t - at + 0.1, 0.06) - 0.2 * ring(t - at, 3.4, 7))
        if (at !== cue.spit) tall -= 0.05 * ring(t - at, 3, 6)
      }
      for (const at of dough) tall += 0.09 * ring(t - at, 3, 6)
      const rumble = between(t, 0.12, 0.42) * between(t, 0.56, 0.5)
      const stands = bend(group, {
        x: 0.05 * TEMPER * rumble * Math.sin(time * 74),
        tall,
        // It rears back as it spits.
        lean:
          0.05 * rumble * Math.sin(time * 61) -
          0.11 * ring(t - cue.spit, 1.9, 4.5),
      })
      bend(chimney, { y: roof, tall: 1 + puff, lean: 0.06 * puff })
      cap.position.y = 2.9 + TEMPER * jump
      cap.rotation.z = 0.22 * TEMPER * jump * Math.sin(t * 13)
      const flare = 0.12 * bump(t - cue.spit, 0.16) + 0.03 * Math.sin(time * 19)
      fire.scale.set(1 + flare, 1 + flare * 0.8, 1)
      heat.scale.setScalar(1 + 0.05 * Math.sin(time * 17 + 1))
      // Out it goes, and a lump of dough starts to swell into the next.
      const rise = smooth(between(t, cue.spit + 0.35, CYCLE))
      baking.scale.setScalar(
        t < cue.spit ? 1.1 : (0.35 + 0.75 * rise) * between(t, 0.8, 0.95)
      )
      baking.rotation.z = 0.16 * Math.sin((time * TAU * 3) / CYCLE)
      return stands
    },
  }
}

/**
 * The pipe that brings dough up out of the floor, `far` behind the oven's back,
 * and in at height `y`. x = 0 is the oven's back.
 */
export function doughLine(kit: Kit, far: number, y: number) {
  const group = new THREE.Group()
  const line = hose()
  const path = [
    new THREE.Vector3(0.3, y, 0),
    new THREE.Vector3(-far, y, 0),
    new THREE.Vector3(-far, -0.2, 0),
  ]
  const radius = 0.5
  put(group, kit.mesh(kit.pipe(path, radius, 0.9), "pipe", { deform: line }))
  put(group, kit.mesh(kit.drum(0.9, 0.3, 0.12), "metal"), -far, 0)
  const rings: { object: THREE.Object3D; at: number }[] = []
  const collar = (size: number, long: number, at: number) => {
    const object = put(group, loose(new THREE.Group()))
    object.add(
      kit.mesh(kit.drum(size, long, 0.12).translate(0, -long / 2, 0), "metal")
    )
    rings.push({ object, at })
    return object
  }
  collar(0.68, 0.4, far + 0.3 + y - 1.15).position.set(-far, 1.15, 0)
  const inlet = collar(0.75, 0.36, 0.4)
  for (const [object, x] of [
    [inlet, -0.1],
    [collar(0.68, 0.36, 3), -2.72],
  ] as const) {
    object.position.set(x, y, 0)
    object.rotation.z = Math.PI / 2
  }
  kit.bake(group)
  return {
    group,
    /** Where steam escapes: at the oven's back, and by the floor. */
    leaks: [
      new THREE.Vector3(-0.2, y + 0.5, 0),
      new THREE.Vector3(-far, 1.3, 0),
    ],
    act({ t }: Beat, tall: number) {
      // The oven's back moves as it breathes, and takes the pipe with it.
      const back = (-OVEN / 2) * (1 / Math.sqrt(tall) - 1)
      const up = y * (tall - 1)
      line.foot.set(back, up, 0, 2.6)
      inlet.position.set(back - 0.1, y + up, 0)
      line.fill(
        dough.map((end) => 0.3 + (end - t) * 8.5).filter((x) => x > 0 && x < 9),
        (at) => 0.36 * between(at, 0, 0.8)
      )
      for (const { object, at } of rings) {
        const wide = 1 + line.swollen(at) * 1.1
        object.scale.set(wide, 1, wide)
      }
    },
  }
}

/** A slumped sack of flour, tied at the neck. */
export function sack(kit: Kit) {
  const whole = new THREE.Group()
  const group = put(whole, loose(new THREE.Group()))
  put(
    group,
    kit.mesh(
      kit
        .spun([
          [0.72, 0],
          [1.02, 0.5],
          [0.93, 1.15],
          [0.52, 1.62],
          [0.24, 1.84],
        ])
        .scale(1, 1, 0.8),
      "sack",
      { depth: "mid" }
    )
  )
  put(
    group,
    kit.mesh(
      kit.spun([
        [0.24, 1.74],
        [0.34, 1.92],
        [0.54, 2.2],
        [0.3, 2.14],
        [0, 2.04],
      ]),
      "sack",
      { depth: "mid" }
    )
  )
  put(
    group,
    kit.mesh(
      new THREE.TorusGeometry(0.27, 0.09, 12, 32).rotateX(Math.PI / 2),
      "paint",
      { depth: "mid", ink: 0.8 }
    ),
    0,
    1.76
  )
  kit.bake(group)
  return {
    group: whole,
    /** Shaken by a knock this hard. */
    act: (knock: number) =>
      bend(group, { tall: 1 - 0.16 * knock, lean: 0.1 * knock }),
  }
}
