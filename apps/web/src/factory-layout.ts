/*
 * Where everything in the factory stands. The test page's panel edits a copy
 * of this in the browser; the numbers that are settled on end up here.
 */

/** A thing's place in the room, its size against its own, and its turn. */
export type Place = {
  x: number
  y: number
  z: number
  size: number
  /** In degrees, from how it first stood. */
  turn: number
  hidden: boolean
}

const place = (x: number, y: number, z: number): Place => ({
  x,
  y,
  z,
  size: 1,
  turn: 0,
  hidden: false,
})

/** The setup for laptops. */
const laptop = {
  /** The whole picture: pixels on a 1440 by 900 frame, and its size. */
  scene: { x: 231, y: -65, zoom: 0.85 },
  /** Where the left wall meets the back wall, and how far back that is. */
  wall: -22,
  back: -27,
  /** The pool of light on the floor, against its own size. */
  light: { width: 0.68, depth: 0.78 },
  items: {
    boxes: { ...place(-11.6, 0, -24.4), size: 1.02, turn: 32 },
    scooter: { ...place(4.4, 0, -24.2), turn: -19 },
    door: place(9.2, 0, -19),
    moonWindow: place(-15.4, 1.95, -19),
    window: place(-0.1, 1.95, -19),
    clock: place(-7.8, 6.2, -19),
    lamp: place(4.8, 13.9, -8),
    backSack: place(-4.7, 0, 3.4),
    frontSack: place(-3, 0, 3.9),
  },
}

export type Layout = typeof laptop

/** Windows at least this wide get the setup for large screens. */
export const LARGE = 2200

export type Screen = "laptop" | "large"
export const defaultLayouts: Record<Screen, Layout> = {
  laptop,
  large: {
    ...laptop,
    scene: { x: 303, y: -148, zoom: 1 },
    light: { width: 0.64, depth: 0.85 },
  },
}

export type Item = keyof Layout["items"]

/** These stand against the back wall, wherever it is. */
export const onWall: Item[] = ["door", "moonWindow", "window", "clock"]

/** Everything on the floor slides along it; the rest moves on its wall. */
export const onFloor: Item[] = ["boxes", "scooter", "backSack", "frontSack"]
