import * as THREE from "three"
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js"

import type { Kit } from "./factory-machines"
import type { Depth, Role } from "./factory-materials"
import { between, slowDown, smooth, speedUp, TAU } from "./factory-motion"

/*
 * Cartoon steam: fat puffs that burst out, swell, slow down, and shrink away
 * instead of fading. Each comes again and again.
 */

export type Puff = {
  /**
   * Seconds into the cycle when it bursts out, or into the round if it is rare,
   * and how long it lasts.
   */
  at: number
  rare?: boolean
  life: number
  from: THREE.Vector3
  /** How far it drifts in its life. */
  go: THREE.Vector3
  size: number
}

/** A cloud: a big ball with smaller ones round it, about 1 in radius. */
function cloud() {
  const lobes: [x: number, y: number, z: number, r: number][] = [
    [0, 0, 0, 0.78],
    [0.56, 0.02, 0.12, 0.56],
    [-0.52, 0.12, 0.14, 0.58],
    [0.06, 0.5, 0.02, 0.56],
    [0.05, -0.44, 0.16, 0.5],
  ]
  return mergeGeometries(
    lobes.map(([x, y, z, r]) =>
      new THREE.SphereGeometry(r, 24, 16).translate(x, y, z)
    )
  )
}

export function steam(
  kit: Kit,
  puffs: Puff[],
  { role = "steam", depth = "near" }: { role?: Role; depth?: Depth } = {}
) {
  const clouds = kit.many(
    cloud(),
    puffs.map(() => role),
    { depth, ink: 0.85 }
  )
  const place = new THREE.Matrix4()
  const at = new THREE.Vector3()
  const size = new THREE.Vector3()
  const facing = new THREE.Quaternion()
  const angles = new THREE.Euler()
  return {
    group: clouds.group,
    /** `ago` says how long it is since a puff last burst out. */
    act(ago: (puff: Puff) => number) {
      puffs.forEach((puff, i) => {
        const x = between(ago(puff), 0, puff.life)
        // Pops to full size, swells on, and shrinks away.
        const grown =
          x >= 1
            ? 0
            : (slowDown(between(x, 0, 0.22)) + 0.3 * x) *
              (1 - speedUp(between(x, 0.5, 1)))
        const far = 0.65 * slowDown(x) + 0.35 * x
        const curl = Math.sin(x * 5 + i * 2) * 0.14 * puff.size * smooth(x)
        at.copy(puff.from).addScaledVector(puff.go, far)
        at.x += curl
        const now = puff.size * grown
        // Drawn out along its way at first, then round.
        size.set(now, now * (1 + 0.35 * between(x, 0.2, 0)), now)
        angles.set(0, 0, ((i * 2.4) % TAU) + x * (i % 2 ? 0.9 : -0.9))
        clouds.set(i, place.compose(at, facing.setFromEuler(angles), size))
      })
    },
  }
}
