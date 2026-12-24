import * as THREE from "three"

import { closedBox } from "./factory-boxes"
import { createKit, put } from "./factory-machines"
import { createPalette } from "./factory-materials"
import { canvasIn, ground, inkFor, KEY, play, sunlight } from "./factory-stage"

/*
 * Stacks of donut boxes: one for each `data-stack` in the page and, in it, a box
 * for every `data-box`, the first on top. They stand still; only the one pointed at
 * slides out, just a bit.
 */

/** How far down the camera looks, and what that does to a unit up or towards it. */
const PITCH = THREE.MathUtils.degToRad(30)
const RISE = Math.cos(PITCH)
const NEAR = Math.sin(PITCH)

const SIZE = 3.2
/** How wide a lid is: on screen, as wide as its `data-stack`. */
const LID = SIZE + 0.16
/**
 * How much higher each box stands than the one under it: a quarter of a lid's width
 * on screen. They are a bit flatter than the hero's.
 */
const STEP = LID / 4 / RISE
const FLAT = STEP / (SIZE * 0.335)
/** How far a box slides out: 10 pixels. */
const OUT = 0.14

// None stands quite straight. All turn the same way: the other way, a lid's front edge
// would catch a light too thin to draw.
const askew = [0.06, 0.005, 0.11, 0.03, 0.09, 0.015]
const aside = [0, 0.07, -0.06, 0.04, -0.03, 0.05]

export function createStacks(host: HTMLElement) {
  const renderer = canvasIn(host)
  if (!renderer) return null
  Object.assign(renderer.domElement.style, {
    ...{ position: "absolute", inset: "0" },
    pointerEvents: "none",
  })
  const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 240)
  const scene = new THREE.Scene()
  const m = createPalette(KEY)
  const kit = createKit(m)
  const sun = sunlight(17, new THREE.Vector3(0, 3.3, 0), 2048)
  // Close enough for a lid to cast its thin shadow on its own box.
  Object.assign(sun.shadow, { bias: -0.0002, normalBias: 0.004 })
  const spot = new THREE.Vector4(0, 0.1, 9.6, 3.3)
  const floor = ground(kit, 90, { spot, strength: 0.6 })
  // Under the ink round the lowest boxes, or it would hide it.
  floor.position.y = -0.06
  scene.add(floor, sun, sun.target)

  const model = new THREE.Group()
  put(model, closedBox(kit, SIZE, "near", 0)).scale.y = FLAT
  kit.bake(model)
  const lists = [...host.querySelectorAll<HTMLElement>("[data-stack]")]
  const stacks = lists.map((list, s) => {
    const group = put(scene, new THREE.Group())
    const count = list.querySelectorAll("[data-box]").length
    // The last one's boxes come out to its left, where there is room.
    const side = s === lists.length - 1 ? -1 : 1
    const boxes = Array.from({ length: count }, (_, row) => {
      const level = count - 1 - row
      const nth = (level + 2 * s) % askew.length
      const body = put(group, model.clone(), aside[nth], level * STEP)
      body.rotation.y = askew[nth]
      return { body, side, x: aside[nth], out: 0 }
    })
    return { list, group, boxes }
  })
  const all = stacks.flatMap(({ boxes }) => boxes)
  let on: (typeof all)[number] | undefined
  const reduced = matchMedia("(prefers-reduced-motion: reduce)")

  const loop = play(host, {
    resize(width, height, ratio) {
      renderer.setPixelRatio(ratio)
      renderer.setSize(width, height, false)
      const area = host.getBoundingClientRect()
      const middle = area.left + area.width / 2
      const { width: lid, bottom } = lists[0].getBoundingClientRect()
      const unit = lid / LID
      for (const { list, group } of stacks) {
        const { left } = list.getBoundingClientRect()
        group.position.x = (left + lid / 2 - middle) / unit
      }
      // The camera looks at the floor under the middle of the boxes.
      const floor = bottom - (SIZE / 2) * NEAR * unit
      Object.assign(camera, {
        left: (area.left - middle) / unit,
        right: (area.right - middle) / unit,
        top: (floor - area.top) / unit,
        bottom: (floor - area.bottom) / unit,
      })
      camera.position.set(0, NEAR * 120, RISE * 120)
      camera.lookAt(0, 0, 0)
      camera.updateProjectionMatrix()
      m.resolution.set(width * ratio, height * ratio)
      inkFor(m, unit, ratio)
    },
    recolour: () => m.read(host),
    draw(_, by) {
      let moving = false
      for (const box of all) {
        const to = box === on ? OUT * box.side : 0
        const way = to - box.out
        if (!way) continue
        moving = true
        const there = reduced.matches || Math.abs(way) < 0.002
        box.out = there ? to : box.out + way * (1 - Math.exp(-11 * by))
        box.body.position.x = box.x + box.out
      }
      // While nothing moves there is nothing to draw.
      if (moving || !by) renderer.render(scene, camera)
    },
  })

  return {
    show: loop.show,
    /** Slides this box out and the one before it back, or that one only. */
    pick(index: number | null) {
      on = index === null ? undefined : all[index]
      if (reduced.matches) loop.redraw()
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
