import * as THREE from "three"
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js"

import { random, sprinkleRoles } from "./factory-donut"
import {
  addHull,
  type Deform,
  type Depth,
  type Dye,
  type Palette,
  type Role,
} from "./factory-materials"
import {
  arc,
  bend,
  between,
  bump,
  clamp,
  cue,
  emptied,
  loose,
  mix,
  refill,
  ring,
  slowDown,
  smooth,
  speedUp,
  steady,
  swallow,
  TAU,
  TEMPER,
  track,
  type Beat,
} from "./factory-motion"

/*
 * The factory's working parts: the kit they are built with, the belt, the pipes,
 * the nozzle and the jar of sprinkles. Every edge is rounded. World units: x
 * right, y up, z to the viewer. Each part has an `act` that poses it for a
 * moment.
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
  /** Moves its shape as it is drawn. */
  deform?: Deform
  /** Colours it by where it is. */
  dye?: Dye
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
      deform,
      dye,
    }: Options = {}
  ) {
    addHull(own(geometry))
    const look = { shadowed: receive, edged, deform, dye }
    const solid = new THREE.Mesh(geometry, m.toon(role, depth, look))
    solid.castShadow = cast
    solid.receiveShadow = receive
    if (ink) solid.add(new THREE.Mesh(geometry, m.ink(depth, ink, { deform })))
    return deform ? loose(solid) : solid
  }

  const crowds: THREE.InstancedMesh[] = []
  /**
   * One shape many times over, copy i in the i-th role, drawn in a few calls.
   * Copies are nowhere until `set` places them.
   */
  function many(
    geometry: THREE.BufferGeometry,
    roles: Role[],
    {
      depth = "near",
      ink = 1,
      cast = false,
      receive = false,
      edged = false,
      soft = false,
      dye,
    }: Options & { soft?: boolean } = {}
  ) {
    addHull(own(geometry))
    const group = loose(new THREE.Group())
    const crowd = (material: THREE.Material, count: number) => {
      const copies = new THREE.InstancedMesh(geometry, material, count)
      copies.instanceMatrix.setUsage(THREE.DynamicDrawUsage)
      copies.instanceMatrix.array.fill(0)
      copies.frustumCulled = false
      crowds.push(copies)
      group.add(copies)
      return copies
    }
    const look = { shadowed: receive, edged, many: true, dye }
    const kinds = new Map<Role, { copies: THREE.InstancedMesh; used: number }>()
    const slots = roles.map((role) => {
      let kind = kinds.get(role)
      if (!kind) {
        const count = roles.filter((r) => r === role).length
        const copies = crowd(m.toon(role, depth, look), count)
        copies.castShadow = cast
        copies.receiveShadow = receive
        kind = { copies, used: 0 }
        kinds.set(role, kind)
      }
      return { copies: kind.copies, at: kind.used++ }
    })
    const line = ink
      ? crowd(m.ink(depth, ink, { soft, many: true }), roles.length)
      : null
    return {
      group,
      count: roles.length,
      set(i: number, matrix: THREE.Matrix4) {
        const { copies, at } = slots[i]
        copies.setMatrixAt(at, matrix)
        copies.instanceMatrix.needsUpdate = true
        if (!line) return
        line.setMatrixAt(i, matrix)
        line.instanceMatrix.needsUpdate = true
      },
    }
  }

  /**
   * Joins everything in `part` that never moves against the rest of it into one
   * mesh per material, so a machine draws in a few calls. What is `loose` stays
   * as it is.
   */
  function bake<T extends THREE.Object3D>(part: T) {
    part.updateMatrixWorld(true)
    const home = part.matrixWorld.clone().invert()
    const found: THREE.Mesh[] = []
    const visit = (object: THREE.Object3D) => {
      for (const child of object.children) {
        if (child.userData.loose) continue
        if (child instanceof THREE.Mesh) found.push(child)
        visit(child)
      }
    }
    visit(part)
    const sets = new Map<string, THREE.Mesh[]>()
    for (const mesh of found) {
      const { uuid } = mesh.material as THREE.Material
      const id = `${uuid}:${mesh.castShadow}:${mesh.receiveShadow}`
      sets.set(id, [...(sets.get(id) ?? []), mesh])
      mesh.removeFromParent()
    }
    for (const meshes of sets.values()) {
      const joined = new THREE.Mesh(own(join(meshes, home)), meshes[0].material)
      joined.castShadow = meshes[0].castShadow
      joined.receiveShadow = meshes[0].receiveShadow
      part.add(joined)
    }
    return part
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

  /**
   * A fat pipe through the points, with rounded elbows. Its `run` attribute is
   * its direction and the distance along it, counted from `start`.
   */
  function pipe(
    points: THREE.Vector3[],
    radius: number,
    elbow = 0.55,
    start = 0
  ) {
    const path = new THREE.CurvePath<THREE.Vector3>()
    let from = points[0]
    for (let i = 1; i < points.length - 1; i++) {
      const at = points[i]
      const into = points[i - 1].clone().sub(at).setLength(elbow).add(at)
      const out = points[i + 1].clone().sub(at).setLength(elbow).add(at)
      path.add(new THREE.LineCurve3(from, into))
      path.add(new THREE.QuadraticBezierCurve3(into, at, out))
      from = out
    }
    path.add(new THREE.LineCurve3(from, points[points.length - 1]))
    const length = path.getLength()
    const rows = Math.round(clamp(length * 14, 48, 240))
    const sides = 24
    const geometry = new THREE.TubeGeometry(path, rows, radius, sides, false)
    const run = new Float32Array((rows + 1) * (sides + 1) * 4)
    for (let i = 0; i <= rows; i++) {
      const { x, y, z } = path.getTangentAt(i / rows)
      const at = start + (i / rows) * length
      for (let j = 0; j <= sides; j++)
        run.set([x, y, z, at], (i * (sides + 1) + j) * 4)
    }
    geometry.setAttribute("run", new THREE.BufferAttribute(run, 4))
    return geometry
  }

  return {
    m,
    own,
    mesh,
    many,
    bake,
    box,
    turned,
    spun,
    dome,
    drum,
    pipe,
    dispose() {
      for (const copies of crowds) copies.dispose()
      for (const geometry of owned) geometry.dispose()
    },
  }
}

/** One geometry out of many, each where its mesh stands in `home`. */
function join(meshes: THREE.Mesh[], home: THREE.Matrix4) {
  let points = 0
  let corners = 0
  for (const { geometry } of meshes) {
    const { count } = geometry.getAttribute("position")
    points += count
    corners += geometry.index?.count ?? count
  }
  const position = new Float32Array(points * 3)
  const normal = new Float32Array(points * 3)
  const hull = new Float32Array(points * 3)
  const index = new Uint32Array(corners)
  const place = new THREE.Matrix4()
  const turn = new THREE.Matrix3()
  const v = new THREE.Vector3()
  let point = 0
  let corner = 0
  for (const { geometry, matrixWorld } of meshes) {
    place.multiplyMatrices(home, matrixWorld)
    turn.getNormalMatrix(place)
    const from = geometry.getAttribute("position")
    const facing = geometry.getAttribute("normal")
    const outward = geometry.getAttribute("hull")
    for (let i = 0; i < from.count; i++) {
      const at = (point + i) * 3
      v.fromBufferAttribute(from, i).applyMatrix4(place).toArray(position, at)
      v.fromBufferAttribute(facing, i)
        .applyMatrix3(turn)
        .normalize()
        .toArray(normal, at)
      // Without a hull there is nothing to push out, and it stays at 0.
      if (outward)
        v.fromBufferAttribute(outward, i)
          .applyMatrix3(turn)
          .normalize()
          .toArray(hull, at)
    }
    const order = geometry.index
    const count = order?.count ?? from.count
    for (let i = 0; i < count; i++)
      index[corner + i] = point + (order ? order.getX(i) : i)
    point += from.count
    corner += count
  }
  const joined = new THREE.BufferGeometry()
  joined.setAttribute("position", new THREE.BufferAttribute(position, 3))
  joined.setAttribute("normal", new THREE.BufferAttribute(normal, 3))
  joined.setAttribute("hull", new THREE.BufferAttribute(hull, 3))
  joined.setIndex(new THREE.BufferAttribute(index, 1))
  return joined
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

let hoses = 0
/** The most lumps a pipe can show at once. */
const LUMPS = 6

/**
 * Pipes that bulge as lumps run through them, and whose foot moves with the
 * machine it stands on.
 */
export function hose() {
  const lumps = Array.from({ length: LUMPS }, () => new THREE.Vector2(-99, 0))
  const foot = new THREE.Vector4(0, 0, 0, 1)
  return {
    id: `hose${hoses++}`,
    uniforms: { lumps: { value: lumps }, foot: { value: foot } },
    glsl: /* glsl */ `
      // The pipe's direction here, and the distance along it.
      attribute vec4 run;
      // Each lump's distance along the pipe, and how far it bulges.
      uniform vec2 lumps[${LUMPS}];
      // How far the foot has moved, and where the pipe stands still again.
      uniform vec4 foot;
      void deform(inout vec3 at, inout vec3 side) {
        float high = 0.0;
        float steep = 0.0;
        for (int i = 0; i < ${LUMPS}; i++) {
          float x = (run.w - lumps[i].x) / 0.6;
          float b = lumps[i].y * exp(-x * x);
          high += b;
          steep -= 2.0 * x / 0.6 * b;
        }
        at += side * high
          + foot.xyz * (1.0 - smoothstep(0.2, foot.w, run.w));
        side = normalize(side - run.xyz * steep);
      }
    `,
    foot,
    /** Puts the lumps at these distances; `size` is each one's bulge. */
    fill(places: number[], size: (at: number) => number) {
      lumps.forEach((lump, i) => {
        const at = places[i] ?? -99
        lump.set(at, at < -90 ? 0 : size(at))
      })
    },
    /** How much of the foot's move is left at a distance along it. */
    carried: (at: number) => 1 - smooth(between(at, 0.2, foot.w)),
    /** How much wider the pipe is at a distance along it. */
    swollen: (at: number) =>
      lumps.reduce((sum, lump) => sum + lump.y * bump(at - lump.x, 0.6), 0),
  }
}

export type Hose = ReturnType<typeof hose>

/**
 * How far a valve's wheel is turned, on the round's clock: open by the time the
 * first lump comes past, shut after the last.
 */
export const valve = (open: number, shut: number) =>
  track(
    [open - 0.6, 0],
    [open - 0.12, 1.06],
    [open, 1],
    [shut, 1],
    [shut + 0.42, -0.06],
    [shut + 0.56, 0]
  )

/** The ring a ceiling pipe stands in, on a lid at y = 0. */
export const collar = (kit: Kit, radius: number) =>
  kit.mesh(kit.drum(radius * 1.9, radius * 0.9, radius * 0.35), "metal")

/**
 * A pipe that comes down from the ceiling to y = 0: a straight or stepped run
 * with couplings, and a valve wheel facing the viewer. `sight` shows what runs
 * through it, in a glass length near its foot.
 */
export function feed(
  kit: Kit,
  radius: number,
  { step = 0, sight }: { step?: number; sight?: Role } = {}
) {
  const group = new THREE.Group()
  const line = hose()
  const plain = { cast: false } as const
  type Fitting = { object: THREE.Object3D; at: number; home: THREE.Vector3 }
  const couplings: Fitting[] = []
  const marks: Fitting[] = []
  const coupling = (x: number, y: number, at = y) => {
    const drum = kit.drum(radius * 1.45, radius, radius * 0.3)
    const object = loose(new THREE.Group())
    object.add(kit.mesh(drum.translate(0, -radius / 2, 0), "metal", plain))
    put(group, object, x, y + radius / 2)
    couplings.push({ object, at, home: object.position.clone() })
  }
  const high = sight ? 3.6 : 4.4
  const long = 40
  // Up, and on some of them across and up again.
  const turn = 2.6
  const path = [new THREE.Vector3(0, 0.1, 0)]
  if (step)
    path.push(new THREE.Vector3(0, turn, 0), new THREE.Vector3(step, turn, 0))
  path.push(new THREE.Vector3(step, long, 0))
  const run = kit.pipe(path, radius, 0.6)
  put(group, kit.mesh(run, "pipe", { ...plain, deform: line }))
  if (sight) {
    const ends = [0.9, 2.1].map((y) => new THREE.Vector3(0, y, 0))
    const tube = kit.pipe(ends, radius * 1.12, 0.6, 0.8)
    put(group, kit.mesh(tube, sight, { ...plain, deform: line }))
    const shine = new THREE.CapsuleGeometry(0.05, 0.6, 6, 16)
    const mark = kit.mesh(shine, "glassMark", { ink: 0, cast: false })
    const x = -radius * 0.7
    put(group, loose(mark), x, 1.55, radius * 0.88)
    marks.push({ object: mark, at: 1.55, home: mark.position.clone() })
    coupling(0, 0.75)
    coupling(0, 2)
  }
  for (const y of [high, high + 5, high + 10]) coupling(step, y, y + step - 0.4)
  // The valve, between the first two couplings.
  const valve = put(group, new THREE.Group(), step, high + 1.6)
  const stem = kit.drum(radius * 0.4, radius + 0.45, 0.05).rotateX(Math.PI / 2)
  put(valve, kit.mesh(stem, "metal", plain))
  const wheel = put(valve, loose(new THREE.Group()), 0, 0, radius + 0.45)
  const rim = radius * 1.35
  put(
    wheel,
    kit.mesh(new THREE.TorusGeometry(rim, 0.09, 14, 40), "paint", plain)
  )
  for (const a of [0.4, 0.4 + Math.PI / 2]) {
    const spoke = new THREE.CylinderGeometry(0.06, 0.06, rim * 2, 12)
    put(wheel, kit.mesh(spoke.rotateZ(a), "paint", { ...plain, ink: 0.6 }))
  }
  kit.bake(wheel)
  kit.bake(group)
  return {
    group,
    line,
    /** Where the valve is, for steam to come out of. */
    valve: new THREE.Vector3(step, high + 1.6, 0),
    /** Lumps at these distances up the pipe, and the wheel turned this far. */
    act(places: number[], turned: number) {
      line.fill(places, () => radius * 0.62)
      for (const { object, at, home } of [...couplings, ...marks]) {
        const share = line.carried(at)
        object.position.x = home.x + line.foot.x * share
        object.position.y = home.y + line.foot.y * share
      }
      for (const { object, at } of couplings) {
        const wide = 1 + (line.swollen(at) / radius) * 0.75
        object.scale.set(wide, 1 + (wide - 1) * 0.4, wide)
      }
      wheel.rotation.z = turned
    },
  }
}

const place = new THREE.Matrix4()
const nowhere = new THREE.Matrix4().makeScale(0, 0, 0)

/**
 * A belt from x = from to x = to in its own frame, with rollers and legs. Its
 * slats are `pitch` apart.
 */
export function belt(kit: Kit, from: number, to: number, pitch: number) {
  const group = new THREE.Group()
  const length = to - from
  const middle = (from + to) / 2
  const w = BELT_WIDTH
  put(
    group,
    kit.mesh(kit.box(length, 0.44, w, 0.2), "frame"),
    middle,
    BELT - 0.36
  )
  put(
    group,
    kit.mesh(kit.box(length + 0.1, 0.18, w - 0.34, 0.09), "rubber", {
      receive: true,
    }),
    middle,
    BELT - 0.09
  )
  const pins: THREE.Object3D[] = []
  for (const x of [from, to]) {
    const roller = kit
      .drum(0.4, w + 0.16, 0.14)
      .translate(0, -(w + 0.16) / 2, 0)
      .rotateX(Math.PI / 2)
    put(group, kit.mesh(roller, "metal"), x, BELT - 0.34)
    for (const side of [-1, 1]) {
      const hub = kit.drum(0.17, 0.14, 0.06).rotateX(Math.PI / 2)
      const z = side > 0 ? w / 2 + 0.05 : -w / 2 - 0.19
      put(group, kit.mesh(hub, "pipe", { ink: 0.7 }), x, BELT - 0.34, z)
    }
    // A pin across the hub, so it can be seen to turn.
    const pin = kit.mesh(kit.box(0.5, 0.13, 0.1, 0.04), "pipe", { ink: 0.6 })
    pins.push(put(group, loose(pin), x, BELT - 0.34, w / 2 + 0.13))
  }
  const pairs = Math.max(2, Math.round(length / 3.2) + 1)
  const legs = Array.from(
    { length: pairs },
    (_, i) => from + 0.55 + ((length - 1.1) * i) / (pairs - 1)
  )
  for (const x of legs) {
    for (const z of [-w / 2 + 0.28, w / 2 - 0.28]) {
      put(group, kit.mesh(kit.drum(0.19, 0.62, 0.08), "leg"), x, 0, z)
      put(group, kit.mesh(kit.drum(0.3, 0.17, 0.08), "metal"), x, 0, z)
    }
    put(group, kit.mesh(kit.box(0.18, 0.18, w - 0.6, 0.09), "leg"), x, 0.36)
  }
  const slats = kit.many(
    kit.box(0.18, 0.07, w - 0.5, 0.035),
    Array<Role>(Math.ceil(length / pitch)).fill("slat"),
    { ink: 0, receive: true }
  )
  group.add(slats.group)
  kit.bake(group)
  return {
    group,
    /** Where its legs stand, along x. */
    legs,
    /** The belt has moved this far since the start, and is this tall. */
    act(travelled: number, tall: number) {
      const over = ((travelled % pitch) + pitch) % pitch
      for (let i = 0; i < slats.count; i++) {
        const x = from + over + i * pitch
        // The last one goes under the roller.
        const gone = x > to - 0.1
        slats.set(i, gone ? nowhere : place.makeTranslation(x, BELT - 0.025, 0))
      }
      for (const pin of pins) pin.rotation.z = -travelled / 0.4
      bend(group, { tall })
    },
  }
}

/** The stream of glaze: a strand between two heights, its loose ends fat. */
export function strand() {
  const shape = new THREE.Vector4(0, 0, 0.14, 0)
  const ends = new THREE.Vector2()
  return {
    id: "strand",
    uniforms: { shape: { value: shape }, ends: { value: ends } },
    glsl: /* glsl */ `
      // Its top and foot, its radius, and the phase of the lumps in it.
      uniform vec4 shape;
      // How round its top and its foot are; at 0 it runs straight on.
      uniform vec2 ends;
      float girth(float v) {
        float tall = max(shape.x - shape.y, 1e-3);
        float low = clamp(v * tall / 0.26, 0.0, 1.0);
        float high = clamp((1.0 - v) * tall / 0.26, 0.0, 1.0);
        vec2 near = vec2(1.0 - high, 1.0 - low);
        vec2 drop = sqrt(1.0 - near * near) * (1.0 + 0.8 * near * (1.0 - near) * 4.0);
        vec2 r = mix(vec2(1.0), drop, ends);
        return shape.z * r.x * r.y * (1.0 + 0.14 * sin(9.0 * v * tall + shape.w));
      }
      void deform(inout vec3 at, inout vec3 side) {
        float v = at.y + 0.5;
        float tall = max(shape.x - shape.y, 1e-3);
        float steep = (girth(v + 0.01) - girth(v - 0.01)) / (0.02 * tall);
        vec3 way = vec3(at.x, 0.0, at.z);
        at = way * girth(v) + vec3(0.0, mix(shape.y, shape.x, v), 0.0);
        side = normalize(way - vec3(0.0, steep, 0.0));
      }
    `,
    shape,
    ends,
  }
}

// How far the nozzle is pulled up: out of the way, then down to pour.
export const dip = track(
  [0, 0.66],
  [0.98, 0.66],
  [1.14, 0.75, slowDown],
  [1.32, 0.48, speedUp],
  [1.42, 0.61],
  [1.54, 0.56],
  [2.56, 0.56],
  [2.66, 0.48],
  [2.86, 0.75, slowDown],
  [3.02, 0.6],
  [3.18, 0.69],
  [3.34, 0.66]
)

/**
 * The pipe that takes glaze from the tank's wall, `from` behind the belt, to a
 * nozzle over the belt; the stream lands at height `land`.
 */
export function glazeLine(kit: Kit, from: number, land: number) {
  const group = new THREE.Group()
  const line = hose()
  const deform = line
  // Up from the bottom of the tank like a straw, out over the belt, and down.
  // Distances along it count from where it turns out of the tank.
  const reach = -from - 1.25
  const deep = 2.8
  const elbow = 0.5
  const run = [
    new THREE.Vector3(0, deep, -reach),
    new THREE.Vector3(0, HEADER, -reach),
    new THREE.Vector3(0, HEADER, 0),
  ]
  const start = deep - HEADER + 0.38 * elbow
  const drop = [new THREE.Vector3(0, HEADER, 0), new THREE.Vector3(0, 3.4, 0)]
  put(group, kit.mesh(kit.pipe(run, 0.32, elbow, start), "pipe", { deform }))
  put(group, kit.mesh(kit.pipe(drop, 0.27, 0, reach), "pipe", { deform }))
  const wall = new THREE.Vector3(0, HEADER, from + TANK_RADIUS + 0.02)
  const flange = kit.mesh(
    kit.drum(0.5, 0.34, 0.14).rotateX(Math.PI / 2),
    "frame"
  )
  put(group, loose(flange))
  const knee = put(group, loose(new THREE.Group()), 0, HEADER)
  put(knee, kit.mesh(new THREE.SphereGeometry(0.47, 32, 20), "frame"))
  // The tee where it leaves the header.
  put(knee, kit.mesh(kit.drum(0.42, 0.36, 0.14), "frame"), 0, -0.62)
  kit.bake(knee)

  // The head slides on the pipe. It stands on its tip.
  const tip = 2.4
  const head = put(group, loose(new THREE.Group()))
  put(
    head,
    kit.mesh(
      kit.turned(
        [
          [0, 0.1],
          [0.27, 0.1],
          [0.34, 0.32],
          [0.6, 0.62],
          [0.6, 0.9],
          [0, 0.9],
        ],
        0.1
      ),
      "metal"
    )
  )
  put(head, kit.mesh(kit.drum(0.3, 0.17, 0.07), "frame"))
  kit.bake(head)
  kit.bake(group)

  const flow = strand()
  const glaze = new THREE.CylinderGeometry(1, 1, 1, 32, 48, true)
  const stream = kit.mesh(glaze, "glaze", {
    ink: 0.9,
    cast: false,
    deform: flow,
  })
  stream.traverse((part) => (part.frustumCulled = false))
  group.add(stream)

  // Drops that fly off where it first lands.
  const next = random(5)
  const drops = kit.many(
    new THREE.SphereGeometry(1, 16, 12),
    Array<Role>(9).fill("glaze"),
    { ink: 0.7 }
  )
  group.add(drops.group)
  const flights = Array.from({ length: drops.count }, (_, i) => ({
    a: (i / drops.count) * TAU + next() * 0.5,
    far: 0.9 + next() * 0.9,
    high: 0.7 + next() * 0.9,
    size: 0.07 + next() * 0.07,
    life: 0.38 + next() * 0.16,
  }))
  const thick = 0.19
  return {
    group,
    /**
     * `moved` is how far the tank has carried the pipe's end on its wall, and
     * `sunk` how much of that is sag, which the nozzle makes up for.
     */
    act({ t, time }: Beat, moved: THREE.Vector3, sunk: number) {
      const { x, y: lift, z } = moved
      group.position.y = lift
      line.foot.set(x, 0, z, reach)
      flange.position.set(wall.x + x, wall.y, wall.z + z)
      const places = cue.glugs.map((at) => ((t - at) / cue.glugged) * 4.8)
      line.fill(
        places.filter((at) => at > start && at < 5.6).slice(-LUMPS),
        (at) => 0.24 * between(at, start, start + 0.7)
      )
      const wide = 1 + line.swollen(reach) * 0.9
      knee.scale.setScalar(wide)

      // The head swells with every lump, spits it out and trembles.
      const down = dip(t) + sunk
      let swell = 0
      for (const at of cue.glugs) {
        const age = t - at - cue.glugged
        swell += bump(age + 0.03, 0.07) - 0.5 * bump(age - 0.1, 0.07)
      }
      const flowing = t > cue.pour - 0.06 && t < cue.cut
      const shiver = flowing ? 0.03 * Math.sin(time * 60) : 0
      const pull = track([2.66, 0], [2.8, 0.3], [2.92, -0.18], [3.06, 0.06])(t)
      const tall = 1 - swell * 0.3 + shiver + (t < 3.2 && t > 2.66 ? pull : 0)
      bend(head, { y: tip + down, tall })

      // The stream shoots out, stretches as the nozzle leaves, and snaps.
      const mouth = tip + down + 0.06
      const foot = land - lift
      const snap = cue.cut + 0.2
      stream.visible = t > cue.pour - 0.07 && t < snap + 0.14
      if (stream.visible) {
        const shot = between(t, cue.pour - 0.07, cue.pour)
        const fall = between(t, snap, snap + 0.14)
        const thin = between(t, cue.cut, snap)
        flow.shape.set(
          mix(mouth, foot + 0.02, speedUp(fall)),
          mix(mouth - 0.02, foot, shot),
          thick * (1 + 0.35 * clamp(swell, -0.4, 1)) * mix(1, 0.38, thin),
          -time * 26
        )
        flow.ends.set(fall > 0 ? 1 : 0, 1 - shot)
      }
      flights.forEach(({ a, far, high, size, life }, i) => {
        const x = (t - cue.pour) / life
        if (x <= 0 || x >= 0.9) return drops.set(i, nowhere)
        place.makeScale(size, size, size).scale(at.setScalar(1 - x ** 3))
        place.setPosition(
          Math.cos(a) * (0.3 + far * x),
          foot - 0.1 + TEMPER * high * 4 * x * (1 - x) - 0.7 * x * x,
          Math.sin(a) * (0.3 + far * x)
        )
        drops.set(i, place)
      })
    },
  }
}

const at = new THREE.Vector3()
const size = new THREE.Vector3()
const facing = new THREE.Quaternion()
const angles = new THREE.Euler()
const UP = new THREE.Vector3(0, 1, 0)

/** A loose sprinkle; those on the donuts are smaller still. */
const pill = () => new THREE.CapsuleGeometry(0.1125, 0.225, 8, 20)
/** The size of one that misses the donut, against those in the jar. */
const STRAY = 0.75

/**
 * Sprinkles that missed, on the floor round x = 0: under the belt's front edge
 * and before it, clear of the belt's legs.
 */
export function spill(kit: Kit, seed: number, legs: number[]) {
  const next = random(seed)
  const edge = BELT_WIDTH / 2
  const spots: THREE.Vector2[] = []
  for (let i = 0; i < 4000 && spots.length < 26; i++) {
    // Most lie where they fell; a few rolled away.
    const far = next() ** 0.8
    const a = next() * TAU
    const spot = new THREE.Vector2(
      3.1 * far * Math.cos(a),
      edge + 0.45 + 1.8 * far * Math.sin(a)
    )
    const free =
      spot.y > edge - 0.9 &&
      spots.every((other) => other.distanceTo(spot) > 0.38) &&
      legs.every((x) => Math.hypot(spot.x - x, spot.y - edge + 0.28) > 0.52)
    if (free) spots.push(spot)
  }
  const pills = kit.many(
    pill(),
    spots.map((_, i) => sprinkleRoles[i % 4]),
    { ink: 0.7, cast: true, receive: true }
  )
  spots.forEach(({ x, y }, i) => {
    angles.set(Math.PI / 2, next() * TAU, 0, "YXZ")
    at.set(x, 0.1125 * STRAY, y)
    facing.setFromEuler(angles)
    pills.set(i, place.compose(at, facing, size.setScalar(STRAY)))
  })
  angles.order = "XYZ"
  return pills.group
}

// How hard the jar shakes, and how it winds up and slams down first.
const fury = track(
  [1.12, 0],
  [cue.shake, 1],
  [2.2, 1],
  [cue.still + 0.1, 0, steady]
)
const heave = track(
  [0.92, 0],
  [1.12, 0.62, slowDown],
  [1.26, -0.14, speedUp],
  [1.36, 0.05],
  [1.46, 0],
  [2.4, 0],
  [2.56, 0.3],
  [2.72, -0.1],
  [2.84, 0],
  [2.99, 0.5, slowDown],
  [3.22, -0.08, speedUp],
  [3.34, 0]
)

const jarValve = valve(refill.sprinkles[0] - 0.7, refill.sprinkles[3] + 0.05)
// The heap in the jar: where it lies on the funnel, how high it is when full,
// and how far three donuts bring it down.
const BED = 4.56
const HEAP = 5.8
const SINK = 1.14

/**
 * The jar of sprinkles: glass, on an arm over the belt, fed from the ceiling.
 * Its heap runs out over three donuts and is then filled up again.
 */
export function shaker(kit: Kit, seed: number, turn: number) {
  const group = new THREE.Group()
  const back = -BELT_WIDTH / 2 - 0.7
  const ARM = 4.28
  // The post behind the belt, and its arm.
  put(group, kit.mesh(kit.drum(0.32, 4.9, 0.14), "frame"), 0, 0, back)
  put(group, kit.mesh(kit.drum(0.58, 0.28, 0.1), "metal"), 0, 0, back)
  const arm = [new THREE.Vector3(0, ARM, back), new THREE.Vector3(0, ARM, -0.8)]
  put(group, kit.mesh(kit.pipe(arm, 0.22), "pipe"))

  // The jar swings about the arm's end; its parts count from the floor.
  const jar = put(group, loose(new THREE.Group()))
  const hung = put(jar, new THREE.Group(), 0, -ARM)
  const add = (
    geometry: THREE.BufferGeometry,
    role: Role,
    y = 0,
    z = 0,
    options: Options = {}
  ) => put(hung, kit.mesh(geometry, role, options), 0, y, z)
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
  const LID = 7.02
  put(hung, collar(kit, 0.26), 0, LID)

  // The glass: its far wall seen from inside, and a line round its edges.
  const glass = new THREE.CylinderGeometry(1.28, 1.28, 1.8, 64, 1, true)
  const line = new THREE.Mesh(addHull(kit.own(glass)), kit.m.ink())
  put(hung, line, 0, 5.32)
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
  kit.bake(jar)

  const pipe = feed(kit, 0.26, { step: 1.5 })
  put(group, pipe.group, 0, LID).rotation.y = turn
  pipe.line.foot.w = 2.4
  kit.bake(group)

  // The heap in it: sprinkles against the glass on the side that shows, more
  // lying on top. No two neighbours look alike.
  const next = random(seed)
  const heap: {
    at: THREE.Vector3
    turn: THREE.Euler
    role: Role
    phase: number
  }[] = []
  const lay = (x: number, y: number, z: number, turn: THREE.Euler) => {
    const at = new THREE.Vector3(x, y, z)
    const near = heap.filter((s) => s.at.distanceTo(at) < 0.38)
    const order = sprinkleRoles.map(
      (_, i) => sprinkleRoles[(heap.length + i) % 4]
    )
    const role = order.find((r) => near.every((s) => s.role !== r)) ?? order[0]
    heap.push({ at, turn, role, phase: next() * TAU })
  }
  /** Spots scattered over a patch, no two closer than `apart`. */
  const scatter = (apart: number, spot: () => [number, number] | undefined) => {
    const spots: [number, number][] = []
    for (let i = 0; i < 4000; i++) {
      const at = spot()
      if (
        at &&
        spots.every((b) => Math.hypot(b[0] - at[0], b[1] - at[1]) > apart)
      )
        spots.push(at)
    }
    return spots
  }
  const wide = 1.05
  for (const [a, y] of scatter(0.22, () => [
    (next() - 0.5) * 3.4,
    next() * (HEAP - BED - 0.12),
  ]))
    lay(
      Math.sin(turn + a) * wide,
      BED + y,
      Math.cos(turn + a) * wide,
      new THREE.Euler((next() - 0.5) * 0.8, turn + a, next() * Math.PI, "YXZ")
    )
  for (const [x, z] of scatter(0.235, () => {
    const x = (next() - 0.5) * 2 * wide
    const z = (next() - 0.5) * 2 * wide
    return Math.hypot(x, z) < wide ? [x, z] : undefined
  }))
    lay(
      x,
      HEAP - 0.14 * (x * x + z * z),
      z,
      new THREE.Euler(Math.PI / 2 + (next() - 0.5) * 0.8, 0, next() * Math.PI)
    )
  const pills = kit.many(
    pill(),
    heap.map((s) => s.role),
    { edged: true, ink: 0 }
  )
  hung.add(pills.group)

  // What comes in falls from the lid onto the heap.
  const each = 12
  const fresh = kit.many(
    pill(),
    Array.from(
      { length: refill.sprinkles.length * each },
      (_, i) => sprinkleRoles[(i + Math.floor(i / 4)) % 4]
    ),
    { ink: 0.7 }
  )
  hung.add(fresh.group)
  const drops = Array.from({ length: fresh.count }, (_, i) => {
    // By the front of the glass, where they can be seen.
    const across = (next() - 0.5) * 1.5
    const near = 0.3 + next() * 0.55
    return {
      start: refill.sprinkles[Math.floor(i / each)] + next() * 0.14,
      x: across * Math.cos(turn) + near * Math.sin(turn),
      z: near * Math.cos(turn) - across * Math.sin(turn),
      spin: (next() - 0.5) * 24,
      turn: next() * TAU,
    }
  })

  // Some miss the donut, bounce on the belt and are gone.
  const strays = kit.many(
    pill(),
    Array.from({ length: 16 }, (_, i) => sprinkleRoles[i % 4]),
    { ink: 0.7 }
  )
  group.add(strays.group)
  const falls = Array.from({ length: strays.count }, (_, i) => {
    const a = (i * 0.618 + next() * 0.1) * TAU
    return {
      start: mix(cue.shake, cue.still - 0.25, (i + next()) / strays.count),
      x: Math.cos(a) * (1.5 + next() * 0.7),
      z: Math.sin(a) * 1.25,
      spin: (next() - 0.5) * 24,
      turn: next() * TAU,
    }
  })

  return {
    group,
    /** Where steam escapes: at the bend in its pipe. */
    elbow: new THREE.Vector3(0.75, LID + 2.95, 0).applyAxisAngle(UP, turn),
    act(now: Beat) {
      const { r, t, time } = now
      const rage = TEMPER * fury(t)
      const up = TEMPER * heave(t)
      let fed = 0
      let stir = 0
      let filled = 0
      for (const at of refill.sprinkles) {
        fed += swallow(r - at)
        const since = r - at - refill.drop
        stir += between(since, 0, 0.04) * Math.exp(-7 * Math.max(0, since))
        filled += slowDown(between(since, 0, 0.22)) / refill.sprinkles.length
      }
      const low = emptied(now, between(t, cue.shake, cue.still), filled)
      const pose = {
        x: 0.2 * rage * Math.sin(time * TAU * 5.4 + 0.6),
        y:
          ARM +
          up +
          0.16 * rage * Math.abs(Math.sin(time * TAU * 5.4)) +
          1.2 * TEMPER * fed,
        tall:
          1 +
          0.07 * rage * Math.sin(time * TAU * 10.8) +
          0.16 * up * between(t, 1.26, 1.14) +
          fed +
          0.008 * Math.sin(time * 2.3),
        roll:
          0.17 * rage * Math.sin(time * TAU * 5.4) +
          0.12 * TEMPER * ring(t - 2.5, 2.4, 5),
      }
      bend(jar, pose)
      // The hose follows the lid.
      at.set(0, LID - ARM, 0).applyMatrix4(jar.matrix)
      at.y -= LID
      at.applyAxisAngle(UP, -turn)
      pipe.line.foot.set(at.x, at.y, at.z, 2.4)
      const lumps = refill.sprinkles.map((end) => (end - r) * 10)
      pipe.act(
        lumps.filter((at) => at > -0.6 && at < 16),
        1.2 * Math.sin(time * TAU * 1.8) * rage + TAU * jarValve(r)
      )

      // The heap jumps about as it is shaken and as more lands on it, the top of
      // it most. What sinks out of the glass stays in the funnel.
      const level = -SINK * low
      heap.forEach((s, i) => {
        const swing = Math.sin(time * 31 + s.phase)
        const jump = Math.abs(Math.sin(time * 23 + s.phase * 3))
        at.copy(s.at)
        at.x += rage * 0.07 * swing
        at.z += rage * 0.07 * Math.cos(time * 27 + s.phase * 2)
        const free = between(s.at.y, HEAP - 0.9, HEAP)
        at.y += level + (0.3 * rage + 0.1 * stir) * jump * free
        at.y = Math.max(at.y, BED - 0.3)
        angles.copy(s.turn)
        angles.z += rage * 0.7 * swing
        place.compose(at, facing.setFromEuler(angles), size.setScalar(1))
        pills.set(i, place)
      })
      drops.forEach(({ start, x, z, spin, turn }, i) => {
        const down = (r - start) / 0.26
        if (down <= 0 || down >= 1) return fresh.set(i, nowhere)
        const heap = HEAP + level - 0.14 * (x * x + z * z)
        angles.set(turn, turn, spin * (r - start))
        place.compose(
          at.set(x, mix(6.3, heap - 0.1, down ** 1.5), z),
          facing.setFromEuler(angles),
          size.setScalar(1)
        )
        fresh.set(i, place)
      })
      falls.forEach(({ start, x, z, spin, turn }, i) => {
        const age = t - start
        if (age <= 0 || age > 0.86) return strays.set(i, nowhere)
        const down = 0.27
        const far = between(age, 0, 0.8)
        const y =
          age < down
            ? mix(3.3, BELT + 0.08, (age / down) ** 2)
            : BELT +
              0.08 +
              TEMPER *
                (0.62 * arc(age, down, down + 0.32) +
                  0.2 * arc(age, down + 0.32, down + 0.52))
        const shrink = STRAY * (1 - speedUp(between(age, 0.62, 0.86)))
        angles.set(turn + spin * age * 0.6, turn, spin * age)
        place.compose(
          at.set(mix(x * 0.2, x, far), y, mix(z * 0.2, z, far)),
          facing.setFromEuler(angles),
          size.setScalar(shrink)
        )
        strays.set(i, place)
      })
    },
  }
}
