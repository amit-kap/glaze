import * as THREE from "three"

import { boxStack } from "./factory-boxes"
import { put, type Kit } from "./factory-machines"
import type { Depth, Role } from "./factory-materials"
import { bend, CYCLE, loose, TAU, type Beat } from "./factory-motion"
import { steam } from "./factory-steam"

/** Where its smoke comes out. */
export const EXHAUST = new THREE.Vector3(-2.35, 0.55, 0.62)

/**
 * The delivery scooter, facing x with its wheels on y = 0, boxes on the back.
 * One that drives has its stand up, and leaves its smoke to its scene, where the
 * puffs stay behind.
 */
export function scooter(kit: Kit, depth: Depth, { parked = true } = {}) {
  const whole = new THREE.Group()
  const group = put(whole, loose(new THREE.Group()))
  const add = (
    geometry: THREE.BufferGeometry,
    role: Role,
    x = 0,
    y = 0,
    z = 0,
    ink = 1
  ) => put(group, kit.mesh(geometry, role, { depth, ink }), x, y, z)
  const at = (x: number, y: number, z = 0) => new THREE.Vector3(x, y, z)
  const ball = (x: number, y: number, z: number) =>
    new THREE.SphereGeometry(1, 40, 28).scale(x, y, z)

  for (const x of [1.95, -1.5]) {
    add(new THREE.TorusGeometry(0.52, 0.24, 20, 48), "leg", x, 0.76)
    add(new THREE.TorusGeometry(0.5, 0.085, 12, 48), "box", x, 0.76, 0.21, 0)
    add(
      kit
        .drum(0.32, 0.36, 0.08)
        .translate(0, -0.18, 0)
        .rotateX(Math.PI / 2),
      "box",
      x,
      0.76
    )
  }
  // The front: fork, mudguard, leg shield and its nose.
  add(kit.pipe([at(1.95, 0.72), at(1.36, 3)], 0.13), "metal")
  add(
    new THREE.TorusGeometry(0.76, 0.2, 16, 40, Math.PI * 0.72)
      .rotateZ(Math.PI * 0.12)
      .scale(1, 1, 1.5),
    "paint",
    1.95,
    0.74
  )
  add(kit.box(0.24, 2.15, 1.6, 0.12), "paint", 1.5, 1.82).rotation.z = 0.25
  add(kit.box(0.2, 1.5, 0.42, 0.1), "box", 1.66, 1.95, 0, 0.7).rotation.z = 0.25
  // The floor, and the round body over the back wheel.
  add(kit.box(2.4, 0.24, 1.2, 0.12), "metal", 0.62, 0.86)
  add(ball(0.95, 0.72, 0.62), "paint", -0.6, 1.56)
  add(ball(1.3, 0.74, 0.8), "paint", -1.35, 1.68)
  add(kit.box(1.7, 0.36, 1, 0.17), "leg", -0.62, 2.36)
  add(ball(0.12, 0.17, 0.17), "sprinkleRed", -2.6, 1.78, 0, 0.6)
  add(kit.drum(0.17, 1.1, 0.07).rotateZ(Math.PI / 2), "metal", -1.7, 0.5, 0.62)
  // The bars: headset, lamp, grips and a mirror.
  add(ball(0.46, 0.38, 0.46), "paint", 1.3, 3.1)
  add(kit.drum(0.31, 0.24, 0.08).rotateZ(-Math.PI / 2), "box", 1.6, 3.1)
  add(ball(0.12, 0.24, 0.24), "glow", 1.84, 3.1, 0, 0)
  add(kit.pipe([at(1.12, 3.3, -1), at(1.12, 3.3, 1)], 0.09), "metal")
  for (const side of [-1, 1])
    add(
      kit.pipe([at(1.12, 3.3, side * 0.62), at(1.12, 3.3, side * 1.08)], 0.14),
      "rubber"
    )
  add(kit.pipe([at(1.1, 3.35, 0.72), at(1, 3.95, 0.9)], 0.05), "metal")
  add(ball(0.09, 0.27, 0.27), "glassMark", 1, 4.12, 0.92)
  // The rack and its load.
  add(kit.box(1.7, 0.14, 1.3, 0.07), "metal", -1.9, 2.5)
  put(group, boxStack(kit, 1.9, 3, depth), -1.95, 2.58)
  // Leaning on its stand.
  if (parked)
    add(kit.pipe([at(0.1, 0.8, 0.3), at(-0.05, 0.05, 0.85)], 0.07), "metal")
  kit.bake(group)

  // Its engine idles: it puffs, and trembles just enough to see.
  const beats = 8
  const puffs = steam(
    kit,
    Array.from({ length: beats }, (_, i) => ({
      at: (i * CYCLE) / beats,
      from: EXHAUST,
      go: at(-1.7, 0.75 + (i % 3) * 0.25, 0.25),
      size: 0.24 + (i % 2) * 0.07,
      life: 1,
    })),
    { depth }
  )
  if (parked) whole.add(puffs.group)
  return {
    group: whole,
    act({ time }: Pick<Beat, "time">) {
      const hum = Math.sin((time * TAU * 34) / CYCLE)
      const kick = ((time / CYCLE) * beats) % 1
      bend(group, {
        tall: 1 + 0.005 * hum - 0.009 * Math.exp(-kick * 7),
        lean: 0.003 * hum,
      })
      puffs.act(({ at }) => (time - at + CYCLE) % CYCLE)
    },
  }
}
