import * as THREE from "three"

/*
 * The factory's clock and its cartoon moves. Every cycle the belt takes a step
 * and a donut is made; after every third one it waits while the tank and the jar
 * are filled again. Everything is posed straight from the time, never from the
 * frame before, so any moment can be drawn on its own.
 */

/** Seconds from one step of the belt to the next, by the factory's clock. */
export const CYCLE = 4.2
/** How long the belt waits while the tank and the jar are filled. */
export const REST = 1.7
/**
 * Three donuts and the wait. A round starts with the last donut of a filling, so
 * a refill is soon seen.
 */
export const ROUND = 3 * CYCLE + REST
/** How fast that clock runs: a cycle takes five real seconds. */
export const PACE = 1 / 1.2
/** How much of every squash, lean and jump is played; 1 is wild. */
export const TEMPER = 0.8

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
  /** The oven puffs, faster and faster; the first is the spit. */
  chugs: [0.5, 1.45, 2.1, 2.7, 3.25, 3.7],
}

/** The refill, in seconds into a round: it comes as the last pour ends. */
export const refill = {
  /** Lumps of glaze reach the tank's lid from the ceiling. */
  glaze: [3.6, 3.95, 4.28, 4.59, 4.88],
  /** Lumps of sprinkles reach the jar's, right behind them. */
  sprinkles: [4.46, 4.7, 4.94, 5.18],
  /** How long either takes to drop from the lid. */
  drop: 0.18,
}

/** Where the clock starts. */
export const START = 0.9
/** A moment that shows every machine at work, for a still. */
export const STILL = CYCLE + REST + 1.98

export type Beat = {
  /** Seconds since the start, and into the round. */
  time: number
  r: number
  /** Which donut of the round is being made: 0, 1 or 2. */
  nth: number
  /**
   * How many steps the belt has taken, and the seconds since it took the last;
   * they stand still at CYCLE while it waits.
   */
  n: number
  t: number
}

export function beat(time: number): Beat {
  const round = Math.floor(time / ROUND)
  const r = time - round * ROUND
  const later = r - CYCLE - REST
  if (later < 0) return { time, r, nth: 0, n: 3 * round, t: Math.min(r, CYCLE) }
  const nth = later < CYCLE ? 1 : 2
  return { time, r, nth, n: 3 * round + nth, t: later - (nth - 1) * CYCLE }
}

/**
 * Seconds since a cue last came: one in every donut's cycle or, if it is `rare`,
 * one in the round.
 */
export function ago({ r, nth }: Beat, at: number, rare = false) {
  const first = CYCLE + REST
  const since = rare || !nth ? r : r - first - (nth - 1) * CYCLE
  const before = rare ? ROUND : nth === 1 ? first : CYCLE
  return since < at ? since - at + before : since - at
}

/**
 * How empty the tank or the jar is, 0 to 1: a third goes into every donut.
 * `given` is how much of this one's share is out, `filled` how much of the
 * round's refill is in.
 */
export const emptied = ({ nth }: Beat, given: number, filled: number) =>
  (2 + nth + given) / 3 - filled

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

/** How far the belt has gone, of one step: back a bit, off, and past it. */
export const go = track(
  [0, 0],
  [0.12, -0.024],
  [0.78, 1.028],
  [0.92, 0.994],
  [1.04, 1]
)
/** What that does to whatever rides it: which way it leans and tips. */
export const leans = track(
  [0, 0],
  [0.12, 0.12],
  [0.3, -0.4],
  [0.56, -0.12],
  [0.82, 0.46],
  [1, -0.2],
  [1.16, 0.09],
  [1.3, 0]
)
export const tips = track(
  [0.1, 0],
  [0.3, 0.2],
  [0.58, 0.03],
  [0.8, -0.24],
  [0.98, 0.05],
  [1.08, 0]
)
export const heights = track(
  [0, 1],
  [0.12, 0.88],
  [0.3, 1.06],
  [0.6, 1],
  [0.82, 0.92],
  [1, 1.1],
  [1.16, 0.95],
  [1.3, 1]
)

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

/**
 * What a lump does to the one that swallows it: it reaches up, is pushed down
 * and wide, and comes back.
 */
export const swallow = track(
  [-0.17, 0],
  [-0.05, 0.05, slowDown],
  [0.06, -0.09, speedUp],
  [0.18, 0.03],
  [0.29, 0]
)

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

/**
 * Bends an object like jelly, its foot where it stands, as far as the factory's
 * temper goes. Returns how tall it came out.
 */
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
  const high = 1 + (tall - 1) * TEMPER
  const far = 1 + (long - 1) * TEMPER
  const wide = 1 / Math.sqrt(high)
  const m = object.matrix.set(
    ...[wide * far, lean * TEMPER * high, 0, 0],
    ...[0, high, 0, -middle],
    ...[0, 0, wide / Math.sqrt(far), 0],
    ...[0, 0, 0, 1]
  )
  if (roll) m.premultiply(turned.makeRotationZ(roll))
  m.premultiply(moved.makeTranslation(x, y + middle, z))
  object.matrixAutoUpdate = false
  object.matrixWorldNeedsUpdate = true
  return high
}
