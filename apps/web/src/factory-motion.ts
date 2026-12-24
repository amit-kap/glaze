import * as THREE from "three"

/*
 * The factory's clock and its cartoon moves. The line repeats once a cycle, and
 * everything is posed straight from the time, never from the frame before, so
 * any moment can be drawn on its own.
 */

/** Seconds from one step of the belt to the next. */
export const CYCLE = 4.2

/** What happens when, in seconds into a cycle. The belt goes at 0. */
export const cue = {
  /** The oven spits out a donut as the belt brakes. */
  spit: 0.5,
  /** The finished donut leaves the belt, and lands in its box. */
  leap: 0.42,
  caught: 1.06,
  /** Lumps of glaze leave the tank, and reach the end of the nozzle later. */
  glugs: [0.95, 1.23, 1.51, 1.79, 2.07],
  glugged: 0.42,
  /** The first glaze lands; the last leaves the nozzle. */
  pour: 1.42,
  cut: 2.62,
  /** The jar shakes. */
  shake: 1.24,
  still: 2.45,
  /** The sprinkled donut jumps for joy. */
  joy: 2.86,
  /** The lid shuts, the box goes, an empty one lands and opens. */
  shut: 2.4,
  go: 2.8,
  gone: 3.2,
  land: 3.5,
  /** Two gulps of glaze reach the tank from the ceiling. */
  gulps: [2.95, 3.22],
  /** The oven puffs, faster and faster; the first is the spit. */
  chugs: [0.5, 1.45, 2.1, 2.7, 3.25, 3.7],
}

/** A moment that shows every machine at work, for a still. */
export const STILL = 1.98

export type Beat = {
  /** Seconds since the start. */
  time: number
  /** The cycle, and the seconds into it. */
  n: number
  t: number
}

export function beat(time: number): Beat {
  const n = Math.floor(time / CYCLE)
  return { time, n, t: time - n * CYCLE }
}

export const TAU = Math.PI * 2

export const clamp = (x: number, low = 0, high = 1) =>
  Math.min(high, Math.max(low, x))
export const mix = (a: number, b: number, x: number) => a + (b - a) * x
/** How far t is on its way from a to b, 0 to 1. */
export const between = (t: number, a: number, b: number) =>
  clamp((t - a) / (b - a))

type Ease = (x: number) => number
export const smooth: Ease = (x) => x * x * (3 - 2 * x)
export const speedUp: Ease = (x) => x * x
export const slowDown: Ease = (x) => 1 - (1 - x) ** 3
export const steady: Ease = (x) => x

type Key = [at: number, value: number, reached?: Ease]

/** A value that goes from key to key; each says how it is reached. */
export function track(...keys: Key[]) {
  return (t: number) => {
    let last = keys[0]
    for (const key of keys) {
      if (t < key[0]) {
        if (key === last) break
        const x = (t - last[0]) / (key[0] - last[0])
        return mix(last[1], key[1], (key[2] ?? smooth)(x))
      }
      last = key
    }
    return last[1]
  }
}

/** Up and down again between a and b, as a ball flies: 1 at the top. */
export const arc = (t: number, a: number, b: number) => {
  const x = between(t, a, b)
  return 4 * x * (1 - x)
}

/** A knock that rings out: nothing before it, then ever smaller swings. */
export const ring = (age: number, hz: number, fade: number) =>
  age <= 0 ? 0 : Math.sin(age * hz * TAU) * Math.exp(-age * fade)

/** A round bump, 1 in its middle. */
export const bump = (x: number, width: number) => Math.exp(-((x / width) ** 2))

/** Marks a part that moves on its own, so it is never joined to the rest. */
export const loose = <T extends THREE.Object3D>(object: T) => {
  object.userData.loose = true
  return object
}

export type Pose = {
  x?: number
  y?: number
  z?: number
  /** Height against its own. Taller is thinner: nothing gains weight. */
  tall?: number
  /** Length along x against its own, thinner across. */
  long?: number
  /** How far its top leans along x, for each unit of height. */
  lean?: number
  /** Turned over in the plane of the belt, about `middle` above its foot. */
  roll?: number
  middle?: number
}

const turned = new THREE.Matrix4()
const moved = new THREE.Matrix4()

/** Bends an object like jelly, its foot where it stands. */
export function bend(
  object: THREE.Object3D,
  {
    x = 0,
    y = 0,
    z = 0,
    tall = 1,
    long = 1,
    lean = 0,
    roll = 0,
    middle = 0,
  }: Pose
) {
  const wide = 1 / Math.sqrt(tall)
  const m = object.matrix.set(
    ...[wide * long, lean * tall, 0, 0],
    ...[0, tall, 0, -middle],
    ...[0, 0, wide / Math.sqrt(long), 0],
    ...[0, 0, 0, 1]
  )
  if (roll) m.premultiply(turned.makeRotationZ(roll))
  m.premultiply(moved.makeTranslation(x, y + middle, z))
  object.matrixAutoUpdate = false
  object.matrixWorldNeedsUpdate = true
}

/** Thrown up by a knock at `at`: how high it is, and how squashed. */
export function tossed(t: number, at: number, high: number) {
  const down = at + 0.3
  return {
    y: high * (arc(t, at, down) + 0.2 * arc(t, down, down + 0.16)),
    tall: 1 + high * (0.35 * arc(t, at, down) - 0.75 * ring(t - down, 3.2, 7)),
  }
}
