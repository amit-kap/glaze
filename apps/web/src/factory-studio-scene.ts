import * as THREE from "three"

import { browser, glazeOf, type Glaze } from "./factory-browser"
import { letter } from "./factory-lettering"
import { createKit } from "./factory-machines"
import { coloursOf, createPalette, hex } from "./factory-materials"
import { bend, between, ring, smooth } from "./factory-motion"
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

/*
 * The Studio section's picture: a browser with a theme editor in it. It picks one
 * colour after another, and the theme in it follows.
 */

const PITCH = THREE.MathUtils.degToRad(31)
/** The browser leans back, and faces the words beside it. */
const LEAN = -THREE.MathUtils.degToRad(9)
const TURN = -THREE.MathUtils.degToRad(11)

/** The colours after the page's own: lavender, lemon, mint. */
const others = ["#b58cf4", "#f7de70", "#7fdcb4"]
/** How round every colour's corners are; the page's own comes first. */
const corners = [0.5, 0.95, 0.09, 0.3]

/** Seconds from one colour to the next, and what happens when in them. */
const COLOUR = 4.6
const PICK = [0, 0.35] as const
const SWEEP = [0.35, 1.45] as const
/**
 * How the whole browser takes it, like jelly on its foot: the ring lands on the
 * colour with a knock, which rings out while the colour runs across.
 */
const wobble = (since: number) => ({
  tall: 1 - 0.035 * ring(since - PICK[1], 2.2, 3),
  lean: 0.052 * ring(since - PICK[1], 1.45, 1.5),
})

export function createStudio(host: HTMLElement) {
  const renderer = canvasIn(host)
  if (!renderer) return null
  const camera = longLens()
  const m = createPalette(KEY)
  const kit = createKit(m)
  const scene = new THREE.Scene()

  const { fontFamily } = getComputedStyle(host)
  const turned = new THREE.Euler(LEAN, TURN, 0, "YXZ")
  const towards = new THREE.Vector3(0, Math.sin(PITCH), Math.cos(PITCH))
  const screen = browser(kit, {
    colours: corners.length,
    towards: towards.applyQuaternion(
      new THREE.Quaternion().setFromEuler(turned).invert()
    ),
    font: fontFamily,
  })
  const stand = new THREE.Group()
  stand.add(screen.group)
  stand.position.set(0, 0, -0.6)
  stand.rotation.copy(turned)
  const sun = sunlight(22, new THREE.Vector3(0, 3.6, 0), 4096)
  const spot = new THREE.Vector4(0, 0.5, 7.2, 3.4)
  const floor = ground(kit, 60, { spot, strength: 0.6 })
  floor.position.y = -0.04
  scene.add(stand, floor, sun, sun.target)

  let glazes: Glaze[] = []
  const loop = play(host, {
    // In its own colour at first, soon to pick the next.
    start: COLOUR - 0.9,
    resize(width, height, ratio) {
      renderer.setPixelRatio(ratio)
      renderer.setSize(width, height, false)
      const unit = width / 18.2
      aim(camera, width, height, {
        at: new THREE.Vector3(0, 0, 0),
        pitch: PITCH,
        unit,
        x: width / 2,
        y: height - unit * 2.6,
      })
      m.resolution.set(width * ratio, height * ratio)
      inkFor(m, unit, ratio)
    },
    recolour() {
      m.read(host)
      const { get } = coloursOf(host)
      const deep = get("--brand-ink", "#370277")
      glazes = [get("--brand", "#fe6ccb"), ...others.map(hex)].map((c) =>
        glazeOf(c, deep)
      )
      screen.paint(glazes)
    },
    draw(time) {
      const nth = Math.floor(time / COLOUR)
      const count = glazes.length
      const [last, now] = [nth - 1, nth].map(
        (i) => ((i % count) + count) % count
      )
      const since = time - nth * COLOUR
      bend(screen.group, wobble(since))
      scene.updateMatrixWorld()
      screen.act(
        [glazes[last], glazes[now]],
        [last, now],
        smooth(between(since, ...PICK)),
        between(since, ...SWEEP),
        [corners[last], corners[now]]
      )
      renderer.render(scene, camera)
    },
  })

  letter([[fontFamily, 500]], () => {
    screen.write()
    loop.redraw()
  })

  return {
    show: loop.show,
    dispose() {
      loop.stop()
      screen.dispose()
      kit.dispose()
      m.dispose()
      sun.shadow.map?.dispose()
      renderer.dispose()
      renderer.domElement.remove()
    },
  }
}
