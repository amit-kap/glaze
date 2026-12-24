import * as THREE from "three"

import { BOX, boxStack, openBox, TRAY } from "./factory-boxes"
import { donutMaker } from "./factory-donut"
import {
  BELT,
  DONUT,
  belt,
  createKit,
  glazeLine,
  put,
  shaker,
  spill,
} from "./factory-machines"
import { createPalette } from "./factory-materials"
import {
  ago,
  arc,
  beat,
  bend,
  between,
  clamp,
  cue,
  CYCLE,
  mix,
  PACE,
  refill,
  ring,
  slowDown,
  smooth,
  START,
  STILL,
  steady,
  TAU,
  TEMPER,
  track,
} from "./factory-motion"
import { dough, doughLine, OVEN, oven, sack } from "./factory-oven"
import { onFloor, onWall, type Item, type Layout } from "./factory-layout"
import { createRoom } from "./factory-room"
import { scooter } from "./factory-scooter"
import { steam, type Puff } from "./factory-steam"
import { tank } from "./factory-tank"

/*
 * The donut factory behind the home page's hero. The oven spits a donut onto the
 * belt; it gets its glaze, then its sprinkles, leaps into a box of its own and is
 * gone. Three donuts empty the tank and the jar; then the belt waits while they
 * are filled from the ceiling. Behind the line are the room, more boxes and the
 * scooter that delivers them. It runs while it is on screen. With reduced motion
 * it is a still.
 */

// Camera: a long lens, looking down into a corner of the room.
const FOV = 13
const PITCH = THREE.MathUtils.degToRad(29)
// Which way the light comes from: upper left, in front.
const KEY = new THREE.Vector3(-0.55, 0.72, 0.45).normalize()
// How far the room is turned from the camera. Everything is placed in the
// room's own frame: x along the belt, z towards the viewer.
const TURN = THREE.MathUtils.degToRad(27)

// The line: one donut at each machine, a step apart. The last step is the box.
const NOZZLE = 3.7
const STEP = 6
const TANK = new THREE.Vector3(NOZZLE, 0, -4.2)
// The donuts that go round: always one at each step.
const looks = [
  { seed: 1, spin: 0.24 },
  { seed: 2, spin: -0.2 },
  { seed: 12, spin: 0.1 },
  { seed: 4, spin: -0.1 },
]

/** How far the belt has gone, of one step: back a bit, off, and past it. */
const go = track(
  [0, 0],
  [0.12, -0.024],
  [0.78, 1.028],
  [0.92, 0.994],
  [1.04, 1]
)
// What that does to whatever rides it: which way it leans and tips.
const leans = track(
  [0, 0],
  [0.12, 0.12],
  [0.3, -0.4],
  [0.56, -0.12],
  [0.82, 0.46],
  [1, -0.2],
  [1.16, 0.09],
  [1.3, 0]
)
const tips = track(
  [0.1, 0],
  [0.3, 0.2],
  [0.58, 0.03],
  [0.8, -0.24],
  [0.98, 0.05],
  [1.08, 0]
)
const heights = track(
  [0, 1],
  [0.12, 0.88],
  [0.3, 1.06],
  [0.6, 1],
  [0.82, 0.92],
  [1, 1.1],
  [1.16, 0.95],
  [1.3, 1]
)

// What rattles the lamp: lumps in the two ceiling pipes, as they go past it and
// as they land.
const rattles = [
  ...refill.glaze.map((at) => at - 0.6),
  ...refill.sprinkles.map((at) => at - 0.88),
  ...refill.glaze,
  ...refill.sprinkles,
]
const rattled = (r: number) =>
  clamp(
    rattles.reduce(
      (sum, at) =>
        sum + 0.75 * between(r, at, at + 0.05) * Math.exp(-5 * (r - at)),
      0
    )
  )

/** Points of the scene, in world space, that decide how it is framed. */
type Marks = {
  middle: THREE.Vector3
  tank: THREE.Vector3
  box: THREE.Vector3[]
}

/**
 * The tank stands mid view and the box near the frame's foot, moved by the
 * layout. Zooming keeps the tank in place.
 */
function frame(
  camera: THREE.PerspectiveCamera,
  width: number,
  height: number,
  marks: Marks,
  layout: Layout["scene"]
) {
  // Drawn for 1440 by 900.
  const scale = Math.min(
    height / 900,
    width < 1024 ? width / 900 : (Math.min(width, 1280) / 2 - 32) / 536
  )
  const unit = 34.65 * scale * layout.zoom
  const lens = 2 * Math.tan(THREE.MathUtils.degToRad(FOV) / 2)
  const back = new THREE.Vector3(0, Math.sin(PITCH), Math.cos(PITCH))
  camera.aspect = width / height
  camera.clearViewOffset()
  camera.position
    .copy(marks.middle)
    .addScaledVector(back, height / (lens * unit))
  camera.lookAt(marks.middle)
  camera.updateProjectionMatrix()
  camera.updateMatrixWorld()
  const flat = (p: THREE.Vector3) => {
    const v = p.clone().project(camera)
    return { x: ((v.x + 1) / 2) * width, y: ((1 - v.y) / 2) * height }
  }
  const tank = flat(marks.tank)
  const foot = Math.max(...marks.box.map((p) => flat(p).y)) - tank.y
  const x = tank.x - width / 2 - layout.x * scale
  const y = tank.y - (height * 0.965 - foot / layout.zoom) - layout.y * scale
  camera.setViewOffset(width, height, x, y, width, height)
  camera.updateProjectionMatrix()
  return { unit, scale }
}

/** What the test page's panel hears when the scene is dragged. */
export type Hands = {
  pick(item: Item): void
  moveItem(item: Item, to: { x: number; y: number; z: number }): void
  moveScene(x: number, y: number): void
}

export function createFactory(host: HTMLElement, first: Layout, hands: Hands) {
  let layout = first
  let renderer: THREE.WebGLRenderer
  try {
    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true })
  } catch {
    // No WebGL: the page's plain background stays.
    return { place() {}, show() {}, dispose() {} }
  }
  renderer.shadowMap.enabled = true
  // Hard-edged shadows, as a cartoon has them.
  renderer.shadowMap.type = THREE.BasicShadowMap
  const canvas = renderer.domElement
  canvas.setAttribute("aria-hidden", "true")
  Object.assign(canvas.style, {
    display: "block",
    width: "100%",
    height: "100%",
    // The room fades out at the very bottom, into the next section.
    maskImage: "linear-gradient(to bottom, black 96%, transparent)",
  })
  host.append(canvas)

  const scene = new THREE.Scene()
  const camera = new THREE.PerspectiveCamera(FOV, 1, 20, 800)

  const m = createPalette(KEY)
  const kit = createKit(m)
  const donuts = donutMaker(kit)

  const factory = new THREE.Group()
  factory.rotation.y = -TURN
  scene.add(factory)
  const room = createRoom(kit)
  factory.add(room.group)

  // The tank faces the camera; its pipe runs square across the belt.
  const glaze = tank(kit)
  glaze.group.position.copy(TANK)
  glaze.group.rotation.y = TURN
  factory.add(glaze.group)

  // The line itself.
  const half = donuts.ring(DONUT)
  const high = donuts.height(DONUT)
  const spot = (step: number) => NOZZLE + half + step * STEP
  const box = spot(2)
  const line = belt(kit, spot(-1) - DONUT, box - BOX / 2 - 0.65, STEP / 9)
  factory.add(line.group)
  const pour = glazeLine(kit, TANK.z, BELT + high - 0.06)
  put(factory, pour.group, NOZZLE)
  const jar = shaker(kit, 2, TURN)
  put(factory, jar.group, spot(1))
  put(
    factory,
    spill(
      kit,
      5,
      line.legs.map((x) => x - spot(1))
    ),
    spot(1)
  )
  // Fresh donuts come out of the oven's mouth.
  const mouth = spot(-1) - 0.7
  const heat = oven(kit)
  put(factory, heat.group, mouth - OVEN / 2)
  // Its pipe: up out of the floor behind it, then into its back.
  const supply = doughLine(kit, 5, 2.5)
  put(factory, supply.group, mouth - OVEN)
  const crate = openBox(kit)
  put(factory, crate.group, box)
  const riders = looks.map(({ seed, spin }) => {
    const rider = donuts.rider(seed, DONUT, TURN + spin)
    factory.add(rider.group)
    return rider
  })

  // Around it: flour by the oven, boxes waiting, the scooter by the door.
  const stack = boxStack(kit, 2.8, 4, "mid")
  const wheels = scooter(kit, "mid")
  const sacks = [sack(kit), sack(kit)]
  const items: Record<Item, THREE.Object3D> = {
    ...room.items,
    boxes: stack,
    scooter: wheels.group,
    backSack: sacks[0].group,
    frontSack: sacks[1].group,
  }
  items.scooter.scale.setScalar(1.16)
  items.backSack.rotation.y = 0.5
  items.frontSack.rotation.set(0, 0.1, -0.06)
  const each = Object.entries(items) as [Item, THREE.Object3D][]
  const own = each.map(([, o]) => ({ s: o.scale.x, r: o.rotation.y }))
  for (const [, object] of each) factory.add(object)
  const arrange = () => {
    each.forEach(([name, object], i) => {
      const { x, y, z, size, turn, hidden } = layout.items[name]
      object.position.set(x, y, onWall.includes(name) ? layout.back : z)
      object.scale.setScalar(own[i].s * size)
      object.rotation.y = own[i].r + THREE.MathUtils.degToRad(turn)
      object.visible = !hidden
    })
    room.setCorner(host.clientWidth < 1024 ? -60 : layout.wall, layout.back)
  }
  arrange()

  factory.updateMatrixWorld()
  const at = (x: number, y: number, z: number) =>
    factory.localToWorld(new THREE.Vector3(x, y, z))
  const edge = BOX / 2 + 0.25
  const marks: Marks = {
    middle: at(7, 2.6, -2),
    tank: at(TANK.x, 4, TANK.z),
    box: [at(box + edge, 0.5, -edge), at(box + edge, 0, edge)],
  }

  const sun = new THREE.DirectionalLight(0xffffff, 1)
  sun.target.position.copy(marks.middle)
  sun.position.copy(marks.middle).addScaledVector(KEY, 60)
  sun.castShadow = true
  sun.shadow.mapSize.set(4096, 4096)
  Object.assign(sun.shadow.camera, {
    left: -34,
    right: 34,
    top: 34,
    bottom: -34,
    near: 1,
    far: 130,
  })
  sun.shadow.bias = -0.001
  sun.shadow.normalBias = 0.03
  scene.add(sun, sun.target)

  // Steam. Away from the words it goes up and to the right; behind them it is
  // darker.
  const right = new THREE.Vector3(Math.cos(TURN), 0, -Math.sin(TURN))
  const drift = (across: number, up: number) =>
    right.clone().multiplyScalar(across).setY(up)
  const from = (group: THREE.Object3D, point: THREE.Vector3) =>
    point.clone().applyMatrix4(group.matrix)
  for (const { group } of [glaze, jar, heat, supply]) group.updateMatrix()
  const puffs: Puff[] = []
  const chimney = from(heat.group, new THREE.Vector3(0, heat.top - 0.1, 0))
  cue.chugs.forEach((at, i) => {
    const big = i ? 1 : 1.35
    puffs.push(
      {
        ...{ at, life: 2.1, from: chimney },
        ...{ go: drift(3.6 + (i % 3) * 0.5, 4.4 * big), size: 0.92 * big },
      },
      {
        ...{ at: at + 0.09, life: 1.5, from: chimney },
        ...{ go: drift(i % 2 ? 3.2 : 1.9, 3 * big), size: 0.6 * big },
      }
    )
  })
  // It only simmers while the belt waits.
  for (const [i, at] of [4.3, 4.85, 5.4].entries())
    puffs.push({
      ...{ at, rare: true, life: 1.9, from: chimney },
      ...{ go: drift(3.7 - i * 0.4, 3.9), size: 0.66 },
    })
  // The mouth blows out hot air with the donut.
  for (const [i, z] of [-1.25, 1.35, -0.55, 0.7, 1.75].entries())
    puffs.push({
      ...{ at: cue.spit + i * 0.035, life: 0.95 + (i % 3) * 0.12 },
      from: new THREE.Vector3(mouth, i % 2 ? 1.6 : 3, z),
      go: new THREE.Vector3(2.4 - (i % 2) * 0.6, 1.4 + (i % 3) * 0.6, z * 0.9),
      size: 0.4 + (i % 3) * 0.12,
    })
  // The fresh donut is still hot.
  for (let i = 0; i < 9; i++)
    puffs.push({
      ...{ at: 1.2 + i * 0.48, life: 1.3, size: 0.27 + (i % 2) * 0.09 },
      // The last ones only while the belt waits.
      rare: i > 5,
      from: new THREE.Vector3(spot(-1) + 0.2 + (i % 3) * 0.3, BELT + 0.6, -0.9),
      go: drift(0.5, 1.9 + (i % 2) * 0.4),
    })
  // Joints hiss as lumps are swallowed.
  const hiss = (
    list: Puff[],
    at: number,
    point: THREE.Vector3,
    size: number,
    ways: [across: number, up: number][],
    rare = false
  ) =>
    ways.forEach(([across, up], i) =>
      list.push({
        ...{ at: at + i * 0.04, rare, life: 0.7 + (i % 2) * 0.15, from: point },
        ...{ go: drift(across, up), size: size * (i % 2 ? 0.8 : 1) },
      })
    )
  const lid = from(glaze.group, glaze.lid)
  const valve = from(glaze.group, glaze.valve)
  // To one side and the other, and a last long breath once it is full.
  refill.glaze.forEach((at, i) => {
    const side = i % 2 ? -1 : 1
    const ways: [number, number][] = [
      [2.2 * side, 0.8],
      [-1.2 * side, 1.7],
    ]
    hiss(puffs, at, lid, 0.44, ways, true)
  })
  puffs.push({
    ...{ at: refill.glaze[4] + 0.42, rare: true, life: 1.2, from: lid },
    ...{ go: drift(0.6, 2.9), size: 0.66 },
  })
  const opened: [number, number][] = [
    [1.6, 0.5],
    [-1.6, 0.5],
  ]
  hiss(puffs, 2.62, valve, 0.3, opened, true)
  const elbow = from(jar.group, jar.elbow)
  const leaks: [number, number][] = [
    [1.6, 0.9],
    [0.9, 1.5],
  ]
  for (const at of refill.sprinkles)
    hiss(puffs, at - 0.12, elbow, 0.32, leaks, true)
  const white = steam(kit, puffs)
  const faint: Puff[] = []
  dough.forEach((at, i) => {
    hiss(faint, at, from(supply.group, supply.leaks[0]), 0.4, [
      [-1.3, 1.5],
      [0.2, 2],
    ])
    hiss(faint, at - 0.75, from(supply.group, supply.leaks[1]), 0.36, [
      [1.5, 0.5 + i * 0.4],
      [-1.5, 0.6],
    ])
  })
  const dim = steam(kit, faint, { role: "fume" })
  factory.add(white.group, dim.group)

  /** Poses everything for a moment. */
  const pose = (time: number) => {
    const now = beat(time)
    const { n, r, t } = now
    const far = STEP * go(t)
    // Two knocks shake the flour: the oven's spit and the next box's landing.
    const spat = ring(t - cue.spit, 3, 4.5)
    const landed = ring(t - cue.land, 3, 4.5)

    glaze.act(now)
    pour.act(now, glaze.moved, glaze.sunk)
    jar.act(now)
    supply.act(now, heat.act(now))
    crate.act(now)
    line.act(
      n * STEP + far,
      1 - 0.05 * ring(t - cue.spit - 0.32, 3.4, 6) - 0.04 * ring(t - 0.8, 3, 6)
    )
    room.act(now, rattled(r))
    wheels.act(now)
    sacks.forEach((s, i) => s.act(spat * (i ? 1 : 0.8) + 0.4 * landed))
    white.act(({ at, rare }) => ago(now, at, rare))
    dim.act(({ at, rare }) => ago(now, at, rare))

    // The donuts. Each is a step further on than the one after it.
    riders.forEach((rider, i) => {
      const step = (((n - i) % 4) + 4) % 4
      const { group } = rider
      // Whatever rides the belt is thrown about a little later than the last.
      const late = t - 0.03 * (3 - step)
      const roll = TEMPER * tips(late)
      const ride = {
        x: spot(step - 2) + far,
        y: BELT + DONUT * 0.86 * Math.abs(Math.sin(roll)),
        lean: leans(late),
        tall: heights(late),
        roll,
        middle: 0.3,
      }
      group.visible = true
      rider.spin(0)
      if (step === 0) {
        // Shot out of the oven, down on the belt, and steaming.
        const out = t - cue.spit
        group.visible = out > -0.02
        rider.glaze(-1, 1)
        rider.sprinkle(-1, 0)
        const x = track(
          [0, mouth - 1.75],
          [0.24, spot(-1) + 0.5, slowDown],
          [0.4, spot(-1) - 0.14],
          [0.54, spot(-1)]
        )(out)
        const tall = track(
          [0, 0.72],
          [0.2, 1.16],
          [0.3, 1.1],
          [0.37, 0.58],
          [0.5, 1.24],
          [0.64, 0.88],
          [0.78, 1.05],
          [0.92, 1]
        )(out)
        const hot = 0.018 * Math.sin((time * TAU * 7) / CYCLE)
        bend(group, {
          x,
          y:
            BELT +
            TEMPER * (0.95 * arc(out, 0, 0.32) + 0.16 * arc(out, 0.42, 0.56)),
          tall: tall + (out > 0.9 ? hot : 0),
          long: 1 + 0.4 * between(out, 0.26, 0.04),
          roll: 0.35 * TEMPER * between(out, 0.3, 0),
          middle: 0.3,
        })
      } else if (step === 1) {
        // Under the nozzle: it shivers, soaks and shakes itself.
        const since = t - cue.pour
        const wet = since > 0 && t < cue.cut + 0.2
        rider.glaze(since, cue.cut + 0.2 - cue.pour)
        rider.sprinkle(-1, 0)
        bend(group, {
          ...ride,
          tall:
            ride.tall -
            0.2 * ring(since, 2.3, 4) +
            (wet ? 0.02 * Math.sin(time * 52) : 0) +
            0.2 * ring(t - cue.cut - 0.2, 2.4, 4.2),
          lean: ride.lean + 0.1 * ring(t - cue.cut - 0.2, 1.8, 3.4),
        })
      } else if (step === 2) {
        // Under the jar: pelted with sprinkles, then a jump for joy.
        rider.glaze(CYCLE + t - cue.pour, cue.cut + 0.2 - cue.pour)
        rider.sprinkle(t - cue.shake, 3.3 - BELT)
        const pelt = between(t, 1.5, 1.65) * between(t, 2.5, 2.35)
        const top = cue.joy + 0.27
        const down = cue.joy + 0.54
        rider.spin(-TAU * smooth(between(t, cue.joy, down)))
        bend(group, {
          ...ride,
          y:
            ride.y +
            TEMPER *
              (0.95 * arc(t, cue.joy, down) + 0.14 * arc(t, down, down + 0.17)),
          tall:
            ride.tall -
            0.055 * pelt * Math.abs(Math.sin(time * 33)) +
            track(
              [cue.joy - 0.24, 0],
              [cue.joy - 0.04, -0.34],
              [cue.joy + 0.08, 0.3],
              [top, 0.05],
              [down, 0.22],
              [down + 0.08, -0.36],
              [down + 0.2, 0.18],
              [down + 0.34, -0.07],
              [down + 0.48, 0]
            )(t),
          lean: ride.lean + 0.05 * pelt * Math.sin(time * 21),
        })
      } else {
        // Off the end of the belt, head over heels, and into its box.
        rider.glaze(99, 1)
        rider.sprinkle(99, 0)
        const x = between(t, cue.leap, cue.caught)
        const start = spot(1) + STEP * go(cue.leap)
        const caught = ring(t - cue.caught, 3, 5.5)
        // The lid is a bit low for it, and presses it down.
        const squeezed = between(t, cue.shut + 0.1, cue.shut + 0.19)
        group.visible = t < cue.shut + 0.2
        if (!x) bend(group, ride)
        else
          bend(group, {
            x: mix(start, box, x),
            y:
              mix(BELT, TRAY, x) +
              3.3 * TEMPER * (4 * x * (1 - x)) -
              0.38 * squeezed,
            tall:
              track(
                [0, 1.08],
                [0.12, 1.3],
                [0.5, 0.95],
                [0.9, 1.25],
                [1, 1.1, steady]
              )(x) -
              0.34 * caught -
              0.35 * squeezed,
            roll: ride.roll * (1 - x) - TAU * smooth(between(x, 0.08, 0.95)),
            middle: high / 2,
          })
      }
    })
  }

  const still = matchMedia("(prefers-reduced-motion: reduce)")
  let time = still.matches ? STILL : START
  const render = () => {
    pose(time)
    renderer.render(scene, camera)
  }

  // It runs only while it can be seen, and picks up where it left off.
  let seen = false
  let frozen = false
  let last = 0
  let frameId = 0
  const tick = (now: number) => {
    time += PACE * Math.min(0.1, (now - last) / 1000)
    last = now
    render()
    frameId = requestAnimationFrame(tick)
  }
  const run = () => {
    cancelAnimationFrame(frameId)
    if (still.matches || frozen) {
      if (still.matches && !frozen) time = STILL
      return render()
    }
    if (!seen) return
    last = performance.now()
    frameId = requestAnimationFrame(tick)
  }
  const watched = new IntersectionObserver(([entry]) => {
    seen = entry.isIntersecting
    run()
  })

  // The frame's size against 1440 by 900, for drags.
  let frameScale = 1
  const resize = () => {
    const { width, height } = host.getBoundingClientRect()
    if (!width || !height) return
    const ratio = Math.min(devicePixelRatio, 2)
    renderer.setPixelRatio(ratio)
    renderer.setSize(width, height, false)
    const { unit, scale } = frame(camera, width, height, marks, layout.scene)
    frameScale = scale
    arrange()
    renderer.getDrawingBufferSize(m.resolution)
    // Ink is measured on a 900px tall frame and follows the scene's scale.
    m.setInkScale(ratio * THREE.MathUtils.clamp(unit / 52, 0.5, 1.35))
    render()
  }

  const recolour = () => {
    m.read(host)
    render()
  }
  m.read(host)
  const resized = new ResizeObserver(resize)
  resized.observe(host)
  resize()
  watched.observe(host)
  still.addEventListener("change", run)
  const themed = new MutationObserver(recolour)
  themed.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["class", "data-theme"],
  })

  // Dragging: a thing slides along the floor or its wall, anything else moves
  // the whole picture.
  const ray = new THREE.Raycaster()
  const aim = (event: PointerEvent) => {
    const { left, top, width, height } = host.getBoundingClientRect()
    ray.setFromCamera(
      new THREE.Vector2(
        ((event.clientX - left) / width) * 2 - 1,
        1 - ((event.clientY - top) / height) * 2
      ),
      camera
    )
  }
  const under = () => {
    const shown = each.filter(([, object]) => object.visible)
    const [hit] = ray.intersectObjects(shown.map(([, object]) => object))
    if (!hit) return null
    let object: THREE.Object3D | null = hit.object
    while (object) {
      const found = shown.find(([, o]) => o === object)
      if (found) return { name: found[0], point: hit.point }
      object = object.parent
    }
    return null
  }
  let drag: ((event: PointerEvent) => void) | null = null
  const down = (event: PointerEvent) => {
    if (event.button) return
    canvas.setPointerCapture(event.pointerId)
    aim(event)
    const hit = under()
    if (!hit) {
      const { x, y } = layout.scene
      drag = (e) =>
        hands.moveScene(
          Math.round(x + (e.clientX - event.clientX) / frameScale),
          Math.round(y + (e.clientY - event.clientY) / frameScale)
        )
      return
    }
    const { name, point } = hit
    hands.pick(name)
    const start = layout.items[name]
    const normal = onFloor.includes(name)
      ? new THREE.Vector3(0, 1, 0)
      : new THREE.Vector3(0, 0, 1).transformDirection(factory.matrixWorld)
    const plane = new THREE.Plane().setFromNormalAndCoplanarPoint(normal, point)
    const from = factory.worldToLocal(point.clone())
    drag = (e) => {
      aim(e)
      const to = ray.ray.intersectPlane(plane, new THREE.Vector3())
      if (!to) return
      const by = factory.worldToLocal(to).sub(from)
      const round = (n: number) => Math.round(n * 100) / 100
      hands.moveItem(name, {
        x: round(start.x + by.x),
        y: round(start.y + by.y),
        z: round(start.z + by.z),
      })
    }
  }
  const move = (event: PointerEvent) => {
    if (drag) return drag(event)
    aim(event)
    canvas.style.cursor = under() ? "move" : "grab"
  }
  const up = () => {
    drag = null
  }
  canvas.style.touchAction = "none"
  canvas.addEventListener("pointerdown", down)
  canvas.addEventListener("pointermove", move)
  canvas.addEventListener("pointerup", up)
  canvas.addEventListener("pointercancel", up)

  return {
    /** Puts everything where a new layout says. */
    place(next: Layout) {
      layout = next
      resize()
    },
    /** Stops at a moment, to look at it; without one it runs again. */
    show(moment?: number) {
      frozen = moment !== undefined
      if (moment !== undefined) time = moment
      run()
    },
    dispose() {
      cancelAnimationFrame(frameId)
      watched.disconnect()
      still.removeEventListener("change", run)
      resized.disconnect()
      themed.disconnect()
      kit.dispose()
      donuts.dispose()
      room.dispose()
      for (const material of glaze.materials) material.dispose()
      m.dispose()
      sun.shadow.map?.dispose()
      renderer.dispose()
      canvas.remove()
    },
  }
}
