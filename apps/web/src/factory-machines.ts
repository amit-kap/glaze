import * as THREE from "three"
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js"

import { random } from "./factory-donut"
import {
  addHull,
  type Depth,
  type Palette,
  type Role,
} from "./factory-materials"

/*
 * The factory's working parts: the kit they are built with, belts, nozzles
 * and shakers. Every edge is rounded. World units: x right, y up, z to the viewer.
 */

/** Top of every belt. */
export const BELT = 1.1
export const BELT_WIDTH = 2.9
/** Height of the pipe that leaves the tank. */
export const HEADER = 5.05
export const TANK_RADIUS = 2
export const TANK_TOP = 8.45
export const DONUT = 1.18

type Options = {
  depth?: Depth
  /** Ink weight; 0 for no outline. */
  ink?: number
  cast?: boolean
  receive?: boolean
  /** Draws its own edge, for things heaped together. */
  edged?: boolean
}

export function createKit(m: Palette) {
  const owned: THREE.BufferGeometry[] = []
  const own = <T extends THREE.BufferGeometry>(g: T) => {
    owned.push(g)
    return g
  }

  function mesh(
    geometry: THREE.BufferGeometry,
    role: Role,
    {
      depth = "near",
      ink = 1,
      cast = true,
      receive = false,
      edged = false,
    }: Options = {}
  ) {
    addHull(own(geometry))
    const solid = new THREE.Mesh(geometry, m.toon(role, depth, receive, edged))
    solid.castShadow = cast
    solid.receiveShadow = receive
    if (ink) solid.add(new THREE.Mesh(geometry, m.ink(depth, ink)))
    return solid
  }

  const box = (w: number, h: number, d: number, round: number) =>
    new RoundedBoxGeometry(
      w,
      h,
      d,
      4,
      Math.min(round, w / 2, h / 2, d / 2) * 0.98
    )

  /** A shape turned round the y axis from [radius, height] corners, each rounded. */
  function turned(corners: [number, number][], round: number, segments = 48) {
    const points = corners.map(([x, y]) => new THREE.Vector2(x, y))
    const outline: THREE.Vector2[] = [points[0]]
    for (let i = 1; i < points.length - 1; i++) {
      const at = points[i]
      const back = points[i - 1].clone().sub(at)
      const on = points[i + 1].clone().sub(at)
      const r = Math.min(round, back.length() / 2, on.length() / 2)
      const from = back.setLength(r).add(at)
      const to = on.setLength(r).add(at)
      outline.push(
        ...new THREE.QuadraticBezierCurve(from, at.clone(), to).getPoints(6)
      )
    }
    outline.push(points[points.length - 1])
    return new THREE.LatheGeometry(outline, segments)
  }

  /** A shape turned from one flowing curve through [radius, height] points. */
  const spun = (points: [number, number][], segments = 64) =>
    new THREE.LatheGeometry(
      [
        new THREE.Vector2(0, points[0][1]),
        ...new THREE.SplineCurve(
          points.map(([x, y]) => new THREE.Vector2(x, y))
        ).getPoints(48),
      ],
      segments
    )

  /** A smooth dome standing on y = 0. */
  const dome = (radius: number, height: number) =>
    spun(
      Array.from({ length: 13 }, (_, i) => {
        const t = (i / 12) * (Math.PI / 2)
        return [radius * Math.cos(t) ** 0.85, height * Math.sin(t) ** 0.95]
      }),
      96
    )

  /** A rounded cylinder standing on y = 0. */
  const drum = (radius: number, height: number, round: number) =>
    turned(
      [
        [0, 0],
        [radius, 0],
        [radius, height],
        [0, height],
      ],
      round
    )

  /** A fat pipe through the points, with rounded elbows. */
  function pipe(points: THREE.Vector3[], radius: number, elbow = 0.55) {
    const path = new THREE.CurvePath<THREE.Vector3>()
    let start = points[0]
    for (let i = 1; i < points.length - 1; i++) {
      const at = points[i]
      const from = points[i - 1].clone().sub(at).setLength(elbow).add(at)
      const to = points[i + 1].clone().sub(at).setLength(elbow).add(at)
      path.add(new THREE.LineCurve3(start, from))
      path.add(new THREE.QuadraticBezierCurve3(from, at, to))
      start = to
    }
    path.add(new THREE.LineCurve3(start, points[points.length - 1]))
    return new THREE.TubeGeometry(path, 160, radius, 24, false)
  }

  return {
    m,
    own,
    mesh,
    box,
    turned,
    spun,
    dome,
    drum,
    pipe,
    dispose() {
      for (const geometry of owned) geometry.dispose()
    },
  }
}

export type Kit = ReturnType<typeof createKit>

export const put = <T extends THREE.Object3D>(
  parent: THREE.Object3D,
  child: T,
  x = 0,
  y = 0,
  z = 0
) => {
  child.position.set(x, y, z)
  parent.add(child)
  return child
}

/** A doorway's outline, w wide and h high with a round head, foot at y = 0. */
export function archShape(w: number, h: number, inset = 0) {
  const r = w / 2 - inset
  const shape = new THREE.Shape()
  shape.moveTo(-r, inset)
  shape.lineTo(r, inset)
  shape.lineTo(r, h - w / 2)
  shape.absarc(0, h - w / 2, r, 0, Math.PI, false)
  shape.lineTo(-r, inset)
  return shape
}

/** A flat shape given thickness, its edges rounded; its back is at z = 0. */
export const slab = (shape: THREE.Shape, thick: number, round: number) =>
  new THREE.ExtrudeGeometry(shape, {
    depth: thick - 2 * round,
    bevelThickness: round,
    bevelSize: round,
    bevelOffset: -round,
    bevelSegments: 3,
    curveSegments: 40,
  }).translate(0, 0, round)

/**
 * A pipe that comes down from the ceiling into a lid at y = 0: a collar, a
 * straight or stepped run with couplings, and a valve wheel facing the viewer.
 * `sight` shows what runs through it, in a glass length above the collar.
 */
export function feed(
  kit: Kit,
  radius: number,
  { step = 0, sight }: { step?: number; sight?: Role } = {}
) {
  const group = new THREE.Group()
  const long = 40
  const plain = { cast: false } as const
  const coupling = (x: number, y: number) =>
    put(
      group,
      kit.mesh(kit.drum(radius * 1.45, radius, radius * 0.3), "metal", plain),
      x,
      y
    )
  put(
    group,
    kit.mesh(kit.drum(radius * 1.9, radius * 0.9, radius * 0.35), "metal")
  )
  const high = sight ? 3.6 : 4.4
  if (step) {
    // Up, across and up again.
    const turn = 2.6
    const path = [
      new THREE.Vector3(0, 0.1, 0),
      new THREE.Vector3(0, turn, 0),
      new THREE.Vector3(step, turn, 0),
      new THREE.Vector3(step, high + 0.1, 0),
    ]
    put(group, kit.mesh(kit.pipe(path, radius, 0.6), "pipe", plain))
  }
  const from = step ? high : 0
  put(
    group,
    kit.mesh(
      new THREE.CylinderGeometry(radius, radius, long, 32),
      "pipe",
      plain
    ),
    step,
    from + long / 2
  )
  if (sight) {
    const r = radius * 1.12
    const tube = new THREE.CylinderGeometry(r, r, 1.2, 40)
    put(group, kit.mesh(tube, sight, plain), 0, 1.5)
    const shine = new THREE.CapsuleGeometry(0.05, 0.6, 6, 16)
    const mark = kit.mesh(shine, "glassMark", { ink: 0, cast: false })
    put(group, mark, -r * 0.62, 1.55, r * 0.78)
    coupling(0, 0.75)
    coupling(0, 2)
  }
  for (const y of [high, high + 5, high + 10]) coupling(step, y)
  // The valve, between the first two couplings.
  const valve = put(group, new THREE.Group(), step, high + 1.6)
  const stem = kit.drum(radius * 0.4, radius + 0.45, 0.05).rotateX(Math.PI / 2)
  put(valve, kit.mesh(stem, "metal", plain))
  const wheel = new THREE.Group()
  put(valve, wheel, 0, 0, radius + 0.45)
  const rim = radius * 1.35
  put(
    wheel,
    kit.mesh(new THREE.TorusGeometry(rim, 0.09, 14, 40), "paint", plain)
  )
  for (const a of [0.4, 0.4 + Math.PI / 2]) {
    const spoke = new THREE.CylinderGeometry(0.06, 0.06, rim * 2, 12)
    put(wheel, kit.mesh(spoke.rotateZ(a), "paint", { ...plain, ink: 0.6 }))
  }
  return group
}

/** A belt from x = from to x = to in its own frame, with rollers and legs. */
export function belt(kit: Kit, from: number, to: number, depth: Depth) {
  const group = new THREE.Group()
  const length = to - from
  const middle = (from + to) / 2
  const w = BELT_WIDTH
  put(
    group,
    kit.mesh(kit.box(length, 0.44, w, 0.2), "frame", { depth }),
    middle,
    BELT - 0.36
  )
  put(
    group,
    kit.mesh(kit.box(length + 0.1, 0.18, w - 0.34, 0.09), "rubber", {
      depth,
      receive: true,
    }),
    middle,
    BELT - 0.09
  )
  for (let x = from + 0.35; x < to - 0.25; x += 0.66)
    put(
      group,
      kit.mesh(kit.box(0.18, 0.07, w - 0.5, 0.035), "slat", {
        depth,
        ink: 0,
        cast: false,
        receive: true,
      }),
      x,
      BELT - 0.025
    )
  for (const x of [from, to]) {
    const roller = kit.mesh(
      kit
        .drum(0.4, w + 0.16, 0.14)
        .translate(0, -(w + 0.16) / 2, 0)
        .rotateX(Math.PI / 2),
      "metal",
      { depth }
    )
    put(group, roller, x, BELT - 0.34)
    for (const side of [-1, 1]) {
      const hub = kit.mesh(
        kit.drum(0.17, 0.14, 0.06).rotateX(Math.PI / 2),
        "pipe",
        { depth, ink: 0.7 }
      )
      put(group, hub, x, BELT - 0.34, side > 0 ? w / 2 + 0.05 : -w / 2 - 0.19)
    }
  }
  const legs = Math.max(2, Math.round(length / 3.2) + 1)
  for (let i = 0; i < legs; i++) {
    const x = from + 0.55 + ((length - 1.1) * i) / (legs - 1)
    for (const z of [-w / 2 + 0.28, w / 2 - 0.28]) {
      put(
        group,
        kit.mesh(kit.drum(0.19, 0.62, 0.08), "leg", { depth }),
        x,
        0,
        z
      )
      put(
        group,
        kit.mesh(kit.drum(0.3, 0.17, 0.08), "metal", { depth }),
        x,
        0,
        z
      )
    }
    put(
      group,
      kit.mesh(kit.box(0.18, 0.18, w - 0.6, 0.09), "leg", { depth }),
      x,
      0.36
    )
  }
  return group
}

/** The nozzle over a belt, hung from the header pipe. */
export function nozzle(kit: Kit, depth: Depth) {
  const group = new THREE.Group()
  put(
    group,
    kit.mesh(
      kit.pipe(
        [new THREE.Vector3(0, HEADER, 0), new THREE.Vector3(0, 3.1, 0)],
        0.27
      ),
      "pipe",
      { depth }
    )
  )
  put(
    group,
    kit.mesh(
      kit.turned(
        [
          [0, 2.5],
          [0.27, 2.5],
          [0.34, 2.72],
          [0.6, 3.02],
          [0.6, 3.3],
          [0, 3.3],
        ],
        0.1
      ),
      "metal",
      { depth }
    )
  )
  put(group, kit.mesh(kit.drum(0.3, 0.17, 0.07), "frame", { depth }), 0, 2.4)
  put(
    group,
    kit.mesh(new THREE.SphereGeometry(0.47, 32, 20), "frame", { depth }),
    0,
    HEADER
  )
  // The tee where it leaves the header.
  put(
    group,
    kit.mesh(kit.drum(0.42, 0.36, 0.14), "frame", { depth }),
    0,
    HEADER - 0.62
  )
  return group
}

/** The stream of glaze from a nozzle, opening into the coat it lands on. */
export function stream(kit: Kit, y: number, depth: Depth) {
  const group = new THREE.Group()
  const top = 2.42
  const points = Array.from({ length: 40 }, (_, i) => {
    const t = i / 39
    const r = 0.13 + 0.01 * t + 0.03 * (1 - t) ** 3
    return new THREE.Vector2(r, y - 0.04 + (top - y + 0.04) * t)
  })
  put(
    group,
    kit.mesh(new THREE.LatheGeometry(points, 32), "glaze", { depth, ink: 0.9 })
  )
  return group
}

/** The sprinkle hopper: a glass jar of sprinkles on an arm over the belt. */
export function shaker(kit: Kit, depth: Depth, seed: number, turn: number) {
  const group = new THREE.Group()
  const back = -BELT_WIDTH / 2 - 0.7
  const add = (
    geometry: THREE.BufferGeometry,
    role: Role,
    y = 0,
    z = 0,
    options: Options = {}
  ) => put(group, kit.mesh(geometry, role, { depth, ...options }), 0, y, z)

  // The post behind the belt, and its arm.
  add(kit.drum(0.32, 4.9, 0.14), "frame", 0, back)
  add(kit.drum(0.58, 0.28, 0.1), "metal", 0, back)
  add(
    kit.pipe(
      [new THREE.Vector3(0, 4.28, back), new THREE.Vector3(0, 4.28, -0.8)],
      0.22
    ),
    "pipe"
  )
  // The rose, the funnel, and a lid like the tank's.
  add(kit.drum(0.6, 0.2, 0.08), "frame", 3.32)
  add(
    kit.turned(
      [
        [0, 3.46],
        [0.48, 3.46],
        [0.6, 3.72],
        [1.44, 4.16],
        [1.44, 4.5],
        [0, 4.5],
      ],
      0.13
    ),
    "metal"
  )
  add(kit.drum(1.44, 0.34, 0.13), "metal", 6.16)
  add(kit.dome(1.2, 0.8), "frame", 6.32)
  put(group, feed(kit, 0.26, { step: 1.5 }), 0, 7.02).rotation.y = turn

  // The glass: its far wall seen from inside, and a line round its edges.
  const glass = new THREE.CylinderGeometry(1.28, 1.28, 1.8, 64, 1, true)
  const line = new THREE.Mesh(addHull(kit.own(glass)), kit.m.ink(depth))
  put(group, line, 0, 5.32)
  add(glass.clone().scale(-1, 1, 1), "glassBack", 5.32, 0, {
    ink: 0,
    cast: false,
  })
  // A light along its left edge.
  const edge = turn - 1.32
  const shine = add(
    new THREE.CapsuleGeometry(0.045, 0.7, 6, 16),
    "glassMark",
    5.2,
    Math.cos(edge) * 1.2,
    { ink: 0, cast: false }
  )
  shine.position.x = Math.sin(edge) * 1.2

  // The heap in it: sprinkles against the glass on the side that shows, more
  // lying on top, and a few on their way down. No two neighbours look alike.
  const pill = new THREE.CapsuleGeometry(0.15, 0.3, 8, 20)
  const roles: Role[] = [
    "sprinkleYellow",
    "sprinkleRed",
    "sprinkleLavender",
    "sprinkleWhite",
  ]
  const next = random(seed)
  const laid: { at: THREE.Vector3; role: Role }[] = []
  const sprinkle = (x: number, y: number, z: number, heaped = true) => {
    const at = new THREE.Vector3(x, y, z)
    const near = laid.filter((s) => s.at.distanceTo(at) < 0.5)
    const order = roles.map((_, i) => roles[(laid.length + i) % 4])
    const role = order.find((r) => near.every((s) => s.role !== r)) ?? order[0]
    laid.push({ at, role })
    const s = add(pill, role, y, z, {
      ink: heaped ? 0 : 0.7,
      edged: heaped,
      cast: false,
    })
    s.position.x = x
    return s
  }
  /** Spots scattered over a patch, no two closer than `apart`. */
  const scatter = (apart: number, spot: () => [number, number] | undefined) => {
    const spots: [number, number][] = []
    for (let i = 0; i < 1200; i++) {
      const at = spot()
      if (
        at &&
        spots.every((b) => Math.hypot(b[0] - at[0], b[1] - at[1]) > apart)
      )
        spots.push(at)
    }
    return spots
  }
  const wide = 0.96
  for (const [a, y] of scatter(0.29, () => [
    (next() - 0.5) * 3.4,
    next() * 0.62,
  ]))
    sprinkle(
      Math.sin(turn + a) * wide,
      4.62 + y,
      Math.cos(turn + a) * wide
    ).rotation.set((next() - 0.5) * 0.8, turn + a, next() * Math.PI, "YXZ")
  for (const [x, z] of scatter(0.31, () => {
    const x = (next() - 0.5) * 2 * wide
    const z = (next() - 0.5) * 2 * wide
    return Math.hypot(x, z) < wide ? [x, z] : undefined
  }))
    sprinkle(x, 5.36 - 0.14 * (x * x + z * z), z).rotation.set(
      Math.PI / 2 + (next() - 0.5) * 0.8,
      0,
      next() * Math.PI
    )
  for (const [x, y, z] of [
    [-0.36, 2.98, 0.3],
    [0.32, 3.02, 0.25],
    [-0.66, 2.56, 0.05],
    [0.7, 2.68, -0.15],
  ]) {
    const s = sprinkle(x, y, z, false)
    s.rotation.set(next() * 3, next() * 3, next() * 3)
    s.scale.setScalar(0.62)
  }
  return group
}
