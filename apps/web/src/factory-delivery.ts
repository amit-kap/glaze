import * as THREE from "three"

import { createKit } from "./factory-machines"
import { createPalette } from "./factory-materials"
import { bend, mix, slowDown, speedUp, track } from "./factory-motion"
import { EXHAUST, scooter } from "./factory-scooter"
import {
  aim,
  canvasIn,
  ground,
  inkFor,
  KEY,
  longLens,
  play,
  sunlight,
} from "./factory-stage"
import { steam, type Puff } from "./factory-steam"

/*
 * The delivery on the footer's line: the factory's scooter rides in with its
 * boxes, waits with its engine running, and rides off. It goes at once when the
 * install command is copied.
 */

const PITCH = THREE.MathUtils.degToRad(12)
/** Pixels to a unit, and how far under the picture's foot its road is. */
const UNIT = 38
export const ROAD = 28

/** Seconds of a ride in, a wait, and a ride off; then the road is empty. */
const IN = 2.4
const WAIT = 9
const OFF = 2
const EMPTY = 2.2
const ROUND = IN + WAIT + OFF + EMPTY

// How it leans and squashes as it brakes, and as it sets off.
const brake = track([1.5, 0], [2.1, 0.09], [2.45, 0.13], [2.75, -0.05], [3, 0])
const nod = track([2, 1], [2.45, 0.93], [2.75, 1.03], [3, 1])
const start = track([0, 0], [0.24, 0.06], [0.6, -0.16], [1.6, -0.08], [2, 0])
const crouch = track([0, 1], [0.24, 0.9], [0.5, 1.05], [0.9, 1])

export function createDelivery(host: HTMLElement) {
  const renderer = canvasIn(host)
  if (!renderer) return null
  const camera = longLens()
  const m = createPalette(KEY)
  const kit = createKit(m)
  const scene = new THREE.Scene()
  const ride = scooter(kit, "near", { parked: false })
  const sun = sunlight(16, new THREE.Vector3(), 2048)
  scene.add(ride.group, ground(kit, 90, { strength: 0.6 }), sun, sun.target)
  // Its smoke stays where it came out.
  const puffs: Puff[] = Array.from({ length: 14 }, (_, i) => ({
    at: i * 0.32,
    from: EXHAUST.clone(),
    go: new THREE.Vector3(-0.9, 0.85 + (i % 3) * 0.3, 0.25),
    size: 0.25 + (i % 3) * 0.06,
    life: 1.5,
  }))
  const smoke = steam(kit, puffs)
  scene.add(smoke.group)
  const LOOP = puffs.length * 0.32

  // It may leave early: from then on its clock is ahead.
  let ahead = 0
  let half = 24
  const phase = (time: number) => (((time + ahead) % ROUND) + ROUND) % ROUND
  /** Where it is on the road: 0 is where it waits. */
  const spot = (time: number) => {
    const t = phase(time)
    if (t < IN) return -half * (1 - slowDown(t / IN))
    const off = (t - IN - WAIT - 0.24) / (OFF - 0.24)
    if (off <= 0) return 0
    return off >= 1 ? half : mix(0, half, speedUp(off))
  }

  const loop = play(host, {
    start: 0.4,
    still: IN + 2,
    resize(width, height, ratio) {
      half = width / UNIT / 2 + 5
      renderer.setPixelRatio(ratio)
      renderer.setSize(width, height, false)
      aim(camera, width, height, {
        at: new THREE.Vector3(0, 0, 0),
        pitch: PITCH,
        unit: UNIT,
        x: width / 2,
        y: height - ROAD,
      })
      m.resolution.set(width * ratio, height * ratio)
      inkFor(m, UNIT * 1.15, ratio)
    },
    recolour: () => m.read(host),
    draw(time) {
      const t = phase(time)
      const off = t - IN - WAIT
      const x = spot(time)
      ride.act({ time })
      bend(ride.group, {
        x,
        lean: off > 0 ? start(off) : brake(t),
        tall: off > 0 ? crouch(off) : nod(t),
      })
      ride.group.visible = Math.abs(x) < half
      sun.target.position.x = x
      sun.position.copy(sun.target.position).addScaledVector(KEY, 32)
      smoke.act((puff) => {
        const ago = (((time - puff.at) % LOOP) + LOOP) % LOOP
        const was = spot(time - ago)
        puff.from.x = EXHAUST.x + was
        // None while the road is empty.
        return Math.abs(was) >= half ? puff.life : ago
      })
      renderer.render(scene, camera)
    },
  })

  return {
    show: loop.show,
    /** Off it goes, wherever it was in its wait. */
    leave() {
      const t = phase(loop.now())
      if (t > IN * 0.8 && t < IN + WAIT) ahead += IN + WAIT - t
    },
    dispose() {
      loop.stop()
      kit.dispose()
      m.dispose()
      sun.shadow.map?.dispose()
      renderer.dispose()
      renderer.domElement.remove()
    },
  }
}
