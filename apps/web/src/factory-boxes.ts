import * as THREE from "three"

import type { DonutMaker } from "./factory-donut"
import { DONUT, put, type Kit } from "./factory-machines"
import type { Depth } from "./factory-materials"

/* Donut boxes, one donut in each: the open one at the belt's end, closed ones. */

export const BOX = 3
const TABLE = 0.32

/** An open box on a low table, a finished donut in it. */
export function openBox(kit: Kit, donuts: DonutMaker, turn: number) {
  const group = new THREE.Group()
  const size = BOX
  const receive = true
  put(
    group,
    kit.mesh(kit.box(size + 0.5, 0.24, size + 0.5, 0.12), "table", { receive }),
    0,
    TABLE - 0.12
  )
  const foot = size / 2 - 0.15
  for (const x of [-foot, foot])
    for (const z of [-foot, foot])
      put(group, kit.mesh(kit.drum(0.2, 0.16, 0.05), "leg"), x, 0, z)
  put(
    group,
    kit.mesh(kit.box(size, 0.14, size, 0.07), "boxInside", { receive }),
    0,
    TABLE + 0.07
  )
  // Its rim is just below the belt, so a donut can ride in.
  const h = 0.76
  const t = 0.17
  for (const s of [-1, 1]) {
    const edge = (s * (size - t)) / 2
    put(
      group,
      kit.mesh(kit.box(t, h, size, 0.08), "box", { receive }),
      edge,
      TABLE + h / 2
    )
    put(
      group,
      kit.mesh(kit.box(size, h, t, 0.08), "box", { receive }),
      0,
      TABLE + h / 2,
      edge
    )
  }
  put(group, label(kit, size, "near"), 0, TABLE + h * 0.46, size / 2 + 0.01)
  put(
    group,
    donuts.donut(12, "sprinkled", DONUT, "near", turn - 0.2),
    0,
    TABLE + 0.14
  )
  // The lid, a shallow tray hinged at the back, leaning well past upright.
  const lid = new THREE.Group()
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
  lid.position.set(0, TABLE + h, -size / 2)
  lid.rotation.x = -2.1
  group.add(lid)
  return group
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
  for (let i = 0; i < count; i++) {
    const box = closedBox(kit, size, depth)
    put(group, box, [0, 0.08, -0.06, 0.05][i % 4], i * size * 0.335)
    box.rotation.y = [0.04, -0.12, 0.09, -0.05][i % 4]
  }
  return group
}
