import * as THREE from "three"

import { archShape, put, slab, type Kit } from "./factory-machines"

/** The oven's length along the belt; its mouth is at half of it. */
export const OVEN = 3.6

/** The oven at the head of the belt. Fresh donuts ride out of its mouth, to x. */
export function oven(kit: Kit) {
  const group = new THREE.Group()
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
  const chimney = put(group, new THREE.Group(), 0, foot + h + 0.15, 0)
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
  const cap = new THREE.ConeGeometry(0.82, 0.52, 48)
  put(chimney, kit.mesh(cap, "metal"), 0, 2.9)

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
  put(
    mouth,
    kit.mesh(new THREE.ShapeGeometry(archShape(2.5, 2.05), 32), "glow", flat),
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
  put(
    group,
    kit.mesh(new THREE.CircleGeometry(0.66, 48), "glow", flat),
    -0.05,
    2.75,
    side + 0.03
  )
  put(
    group,
    kit.mesh(
      new THREE.TorusGeometry(0.33, 0.17, 16, 40).scale(1, 0.9, 0.3),
      "dough",
      { ink: 0.6, cast: false }
    ),
    -0.05,
    2.66,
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
  return group
}

/** A slumped sack of flour, tied at the neck. */
export function sack(kit: Kit) {
  const group = new THREE.Group()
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
  return group
}
