import * as THREE from "three"

import { put, type Kit } from "./factory-machines"
import type { Depth } from "./factory-materials"
import {
  arc,
  bend,
  between,
  cue,
  loose,
  ring,
  slowDown,
  speedUp,
  steady,
  tossed,
  track,
  type Beat,
} from "./factory-motion"

/* Donut boxes, one donut in each: the open one at the belt's end, closed ones. */

export const BOX = 3
const TABLE = 0.32
/** Where a donut in the open box lies. */
export const TRAY = TABLE + 0.14

// The lid's angle: open, slammed shut on the donut, then the next box's.
const OPEN = -2.1
const lidAngle = track(
  [cue.shut, OPEN],
  [cue.shut + 0.08, OPEN - 0.22],
  [cue.shut + 0.2, 0, speedUp],
  [cue.shut + 0.27, -0.24],
  [cue.shut + 0.34, 0],
  [cue.gone, 0],
  [cue.gone + 0.001, -2.6, steady],
  [cue.land, -2.7],
  [cue.land + 0.13, -1.2],
  [cue.land + 0.32, -2.5],
  [cue.land + 0.5, -1.9],
  [cue.land + 0.66, OPEN]
)

// The full box crouches, leans back and shoots off to the right.
const off = track(
  [2.6, 0],
  [2.78, -0.45],
  [cue.gone, 26, speedUp],
  [cue.gone + 0.001, 0, steady]
)
const crouch = track(
  [cue.shut + 0.15, 1],
  [cue.shut + 0.22, 0.82],
  [cue.shut + 0.34, 1.05],
  [2.62, 1],
  [2.78, 0.66],
  [2.86, 1],
  [cue.gone, 0.9],
  [cue.gone + 0.001, 1.3, steady],
  [cue.land, 1.34],
  [cue.land + 0.08, 0.62, speedUp],
  [cue.land + 0.22, 1.18],
  [cue.land + 0.36, 0.92],
  [cue.land + 0.5, 1]
)

/** An open box on a low table, for the finished donut. */
export function openBox(kit: Kit) {
  const group = new THREE.Group()
  const size = BOX
  const receive = true
  const table = put(group, loose(new THREE.Group()))
  put(
    table,
    kit.mesh(kit.box(size + 0.5, 0.24, size + 0.5, 0.12), "table", { receive }),
    0,
    TABLE - 0.12
  )
  const foot = size / 2 - 0.15
  for (const x of [-foot, foot])
    for (const z of [-foot, foot])
      put(table, kit.mesh(kit.drum(0.2, 0.16, 0.05), "leg"), x, 0, z)
  kit.bake(table)

  // The box stands on y = 0, so it can be squashed from its foot.
  const crate = put(group, loose(new THREE.Group()), 0, TABLE)
  put(
    crate,
    kit.mesh(kit.box(size, 0.14, size, 0.07), "boxInside", { receive }),
    0,
    0.07
  )
  // Its rim is just below the belt, so a donut can drop in.
  const h = 0.76
  const t = 0.17
  for (const s of [-1, 1]) {
    const edge = (s * (size - t)) / 2
    put(
      crate,
      kit.mesh(kit.box(t, h, size, 0.08), "box", { receive }),
      edge,
      h / 2
    )
    put(
      crate,
      kit.mesh(kit.box(size, h, t, 0.08), "box", { receive }),
      0,
      h / 2,
      edge
    )
  }
  put(crate, label(kit, size, "near"), 0, h * 0.46, size / 2 + 0.01)
  // The lid, a shallow tray hinged at the back, leaning well past upright.
  const lid = put(crate, loose(new THREE.Group()), 0, h, -size / 2)
  const reach = size * 0.94
  const lip = 0.32
  put(
    lid,
    kit.mesh(kit.box(size, t, reach, 0.08), "boxInside", { receive }),
    0,
    0,
    reach / 2
  )
  for (const s of [-1, 1])
    put(
      lid,
      kit.mesh(kit.box(t, lip, reach, 0.08), "box", { receive }),
      (s * (size - t)) / 2,
      (t - lip) / 2,
      reach / 2
    )
  put(
    lid,
    kit.mesh(kit.box(size, lip, t, 0.08), "box", { receive }),
    0,
    (t - lip) / 2,
    reach - t / 2
  )
  kit.bake(lid)
  kit.bake(crate)
  return {
    group,
    act({ t }: Beat) {
      const caught = ring(t - cue.caught, 3, 5.5)
      const landed = ring(t - cue.land, 3, 6)
      const drop = t < cue.gone ? 0 : 15 * (1 - speedUp(between(t, 3.2, 3.5)))
      const gone = between(t, 2.78, cue.gone) * (t < cue.gone ? 1 : 0)
      bend(crate, {
        x: off(t),
        y:
          TABLE +
          drop +
          0.35 * arc(t, cue.land + 0.1, cue.land + 0.3) +
          0.9 * slowDown(gone),
        tall: crouch(t) - 0.24 * caught,
        long: 1 + 0.55 * gone,
        lean: -0.3 * arc(t, 2.62, 2.92) + 0.14 * caught + 0.12 * landed,
      })
      lid.rotation.x = lidAngle(t) - 0.42 * caught
      bend(table, { tall: 1 - 0.3 * landed - 0.16 * caught })
    },
  }
}

/** The pink label on a box's front. */
const label = (kit: Kit, size: number, depth: Depth) =>
  kit.mesh(kit.box(size * 0.36, size * 0.1, 0.06, 0.03), "paint", {
    depth,
    ink: 0,
    cast: false,
  })

/** A closed box with a pink label, its lid printed with a donut ring. */
export function closedBox(kit: Kit, size: number, depth: Depth) {
  const group = new THREE.Group()
  const h = size * 0.27
  const receive = true
  put(
    group,
    kit.mesh(kit.box(size, h, size, 0.09), "boxInside", { depth, receive }),
    0,
    h / 2
  )
  put(
    group,
    kit.mesh(kit.box(size + 0.16, size * 0.11, size + 0.16, 0.08), "box", {
      depth,
      receive,
    }),
    0,
    h
  )
  put(group, label(kit, size, depth), 0, h * 0.42, size / 2 + 0.01)
  const ring = new THREE.TorusGeometry(size * 0.21, size * 0.095, 16, 48)
    .rotateX(Math.PI / 2)
    .scale(1, 0.3, 1)
  put(
    group,
    kit.mesh(ring, "paint", { depth, ink: 0.6, cast: false }),
    0,
    h + size * 0.055
  )
  return group
}

/** Closed boxes on top of each other, none quite straight. */
export function boxStack(kit: Kit, size: number, count: number, depth: Depth) {
  const group = new THREE.Group()
  const boxes = Array.from({ length: count }, (_, i) => {
    const slot = put(
      group,
      loose(new THREE.Group()),
      [0, 0.08, -0.06, 0.05][i % 4],
      i * size * 0.335
    )
    slot.rotation.y = [0.04, -0.12, 0.09, -0.05][i % 4]
    const box = put(slot, loose(closedBox(kit, size, depth)))
    kit.bake(box)
    return box
  })
  return {
    group,
    /** Thrown up by a knock at `at`: the higher the box, the higher it hops. */
    act(t: number, at: number, hard: number) {
      boxes.forEach((box, i) => {
        const high = hard * (0.1 + 0.16 * i)
        const { y, tall } = tossed(t, at + 0.03 * i, high)
        bend(box, { y, tall, roll: 0.05 * high * Math.sin(t * 20 + i) })
      })
    },
  }
}
