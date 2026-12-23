import * as THREE from "three"

import { BOX, boxStack, openBox } from "./factory-boxes"
import { donutMaker } from "./factory-donut"
import {
  BELT,
  DONUT,
  HEADER,
  TANK_RADIUS,
  belt,
  createKit,
  nozzle,
  put,
  shaker,
  stream,
} from "./factory-machines"
import { createPalette } from "./factory-materials"
import { OVEN, oven, sack } from "./factory-oven"
import { onFloor, onWall, type Item, type Layout } from "./factory-layout"
import { createRoom } from "./factory-room"
import { scooter } from "./factory-scooter"
import { tank } from "./factory-tank"

/*
 * The donut factory: one still frame for the home page's hero. A donut rides out
 * of the oven, gets its glaze, then its sprinkles, and ends up in a box of its
 * own; behind the line are the room, more boxes and the scooter that delivers
 * them. Nothing moves; it draws once on load, on resize and on a theme change.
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
const steps = [
  { step: -1, state: "plain", seed: 1, spin: 0 },
  { step: 0, state: "pouring", seed: 1, spin: 0.24 },
  { step: 1, state: "sprinkled", seed: 2, spin: -0.2 },
] as const
const TANK = new THREE.Vector3(NOZZLE, 0, -4.2)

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
    return { place() {}, dispose() {} }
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
  const donuts = donutMaker(m)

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
  const pipe = [
    new THREE.Vector3(NOZZLE, HEADER, TANK.z + 1.5),
    new THREE.Vector3(NOZZLE, HEADER, 0),
  ]
  factory.add(kit.mesh(kit.pipe(pipe, 0.32), "pipe"))
  put(
    factory,
    kit.mesh(kit.drum(0.5, 0.34, 0.14).rotateX(Math.PI / 2), "frame"),
    NOZZLE,
    HEADER,
    TANK.z + TANK_RADIUS + 0.02
  )

  // The line itself.
  const ring = donuts.ring(DONUT)
  const spot = (step: number) => NOZZLE + ring + step * STEP
  const box = spot(2)
  const end = box - BOX / 2 - 0.65
  put(factory, belt(kit, spot(-1) - DONUT, end, "near"))
  put(factory, nozzle(kit, "near"), NOZZLE)
  const top = BELT + donuts.height(DONUT)
  put(factory, stream(kit, top - 0.06, "near"), NOZZLE)
  put(factory, shaker(kit, "near", 2, TURN), spot(1))
  for (const { step, state, seed, spin } of steps) {
    const d = donuts.donut(seed, state, DONUT, "near", TURN + spin)
    put(factory, d, spot(step), BELT)
  }
  // A fresh donut is on its way out of the oven's mouth.
  const mouth = spot(-1) - 0.7
  put(factory, oven(kit), mouth - OVEN / 2)
  // Its pipe: up out of the floor behind it, then into its back.
  const ovenBack = mouth - OVEN
  const [pipeX, pipeY] = [ovenBack - 5, 2.5]
  const bend = [
    new THREE.Vector3(pipeX, -0.2, 0),
    new THREE.Vector3(pipeX, pipeY, 0),
    new THREE.Vector3(ovenBack + 0.3, pipeY, 0),
  ]
  factory.add(kit.mesh(kit.pipe(bend, 0.5, 0.9), "pipe"))
  put(factory, kit.mesh(kit.drum(0.9, 0.3, 0.12), "metal"), pipeX, 0)
  put(factory, kit.mesh(kit.drum(0.68, 0.4, 0.12), "metal"), pipeX, 0.95)
  for (const [x, radius] of [
    [0.28, 0.75],
    [2.9, 0.68],
  ]) {
    const collar = kit.drum(radius, 0.36, 0.12).rotateZ(-Math.PI / 2)
    put(factory, kit.mesh(collar, "metal"), ovenBack - x, pipeY)
  }
  put(factory, openBox(kit, donuts, TURN), box)

  // Around it: flour by the oven, boxes waiting, the scooter by the door.
  const items: Record<Item, THREE.Object3D> = {
    ...room.items,
    boxes: boxStack(kit, 2.8, 4, "mid"),
    scooter: scooter(kit, "mid"),
    backSack: sack(kit),
    frontSack: sack(kit),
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
  const half = BOX / 2 + 0.25
  const marks: Marks = {
    middle: at(7, 2.6, -2),
    tank: at(TANK.x, 4, TANK.z),
    box: [at(box + half, 0.5, -half), at(box + half, 0, half)],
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

  const render = () => renderer.render(scene, camera)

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
    dispose() {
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
