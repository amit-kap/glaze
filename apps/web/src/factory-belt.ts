import * as THREE from "three"

import {
  BELT,
  belt,
  collar,
  createKit,
  dip,
  hose,
  put,
  strand,
  type Kit,
} from "./factory-machines"
import { addHull, createPalette } from "./factory-materials"
import {
  bend,
  between,
  bump,
  clamp,
  cue,
  CYCLE,
  go,
  heights,
  leans,
  loose,
  mix,
  ring,
  smooth,
  speedUp,
  swallow,
  TAU,
} from "./factory-motion"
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
import { shine, slosh } from "./factory-tank"
import { sheet } from "./factory-donut"
import { glazed, PX, TILE, tileMaker } from "./factory-tile"

/*
 * The belt behind the components section. It carries tiles with real components
 * on them: they arrive plain, stop under a jar of glaze, and leave with their
 * theme on. The components are the page's own elements, behind this canvas; the
 * tiles' fronts are holes it shows them through.
 */

const TURN = THREE.MathUtils.degToRad(27)
const PITCH = THREE.MathUtils.degToRad(29)
/** From one tile to the next. */
const STEP = 7.5
/** How many tiles wait before the jar. */
const LEFT = 4
/** A tile being glazed, its last one plain and its next one done. */
const STILL = cue.pour + 1.25

/** Lumps of glaze reach the jar, up its pipe. */
const lumps = [3.35, 3.72]
/** How far one tile brings its level down. */
const SINK = 0.5

/** The jar of glaze over the belt, on the pipe that fills it. */
function jar(kit: Kit) {
  const group = new THREE.Group()
  const TIP = 4.85
  const NECK = 6.45
  const GLASS = 0.72
  const TOP = 2.1
  const R = 1.34

  const line = hose()
  const back = -2.7
  const way = [
    new THREE.Vector3(0, 0.2, back),
    new THREE.Vector3(0, NECK + 0.36, back),
    new THREE.Vector3(0, NECK + 0.36, -0.9),
  ]
  const long = NECK + 0.16 + (-0.9 - back) - 0.3
  put(group, kit.mesh(kit.pipe(way, 0.34, 0.7), "pipe", { deform: line }))
  put(group, kit.mesh(kit.drum(0.95, 0.3, 0.12), "metal"), 0, 0, back)
  put(group, kit.mesh(kit.drum(0.27, 0.9, 0.05), "pipe"), 0, NECK - 0.6)

  // The jar: a funnel, the glass, and a lid. It stands on its neck.
  const pot = put(group, loose(new THREE.Group()), 0, NECK)
  put(
    pot,
    kit.mesh(
      kit.turned(
        [
          [0, 0],
          [0.46, 0],
          [0.56, 0.2],
          [R + 0.24, 0.5],
          [R + 0.24, GLASS + 0.06],
          [0, GLASS + 0.06],
        ],
        0.13,
        64
      ),
      "metal"
    )
  )
  put(pot, kit.mesh(kit.drum(R + 0.24, 0.3, 0.12), "metal"), 0, TOP - 0.02)
  put(pot, kit.mesh(kit.dome(R - 0.06, 0.62), "frame"), 0, TOP + 0.2)
  put(pot, collar(kit, 0.2), 0, TOP + 0.74)
  put(
    pot,
    kit.mesh(new THREE.SphereGeometry(0.3, 32, 20), "paint"),
    0,
    TOP + 1.1
  )

  const height = TOP - GLASS
  const middle = (TOP + GLASS) / 2
  const glass = new THREE.CylinderGeometry(R, R, height, 64, 1, true)
  put(pot, new THREE.Mesh(addHull(kit.own(glass)), kit.m.ink()), 0, middle)
  put(
    pot,
    kit.mesh(glass.clone().scale(-0.985, 1, 0.985), "glassBack", {
      ink: 0,
      cast: false,
    }),
    0,
    middle
  )
  const inner = R * 0.9
  const LEVEL = GLASS + 1.02
  const wave = slosh(inner, GLASS, LEVEL)
  const wet = { ink: 0, cast: false, deform: wave }
  const wall = sheet(96, 1, (u, v, out) => {
    const a = -u * TAU
    out.set(Math.sin(a) * inner, mix(GLASS, LEVEL, v), Math.cos(a) * inner)
  })
  put(pot, kit.mesh(wall, "glaze", wet))
  const top = sheet(96, 8, (u, v, out) => {
    const a = -u * TAU
    const r = inner * (1 - v)
    out.set(Math.sin(a) * r, LEVEL, Math.cos(a) * r)
  })
  put(pot, kit.mesh(top, "glaze", wet))
  const rim = kit.own(new THREE.TorusGeometry(inner, 0.035, 8, 128))
  rim.rotateX(Math.PI / 2).translate(0, LEVEL, 0)
  pot.add(loose(new THREE.Mesh(rim, kit.m.line("near", wave))))
  put(
    pot,
    kit.mesh(
      shine(TURN - 1.02, 0.13, GLASS + 0.24, TOP - 0.2, R + 0.01),
      "glassMark",
      { ink: 0, cast: false }
    )
  )
  kit.bake(pot)

  // The nozzle slides on the neck; it stands on its tip.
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
  const strip = new THREE.CylinderGeometry(1, 1, 1, 32, 48, true)
  const stream = kit.mesh(strip, "glaze", {
    ink: 0.9,
    cast: false,
    deform: flow,
  })
  stream.traverse((part) => (part.frustumCulled = false))
  group.add(stream)

  const land = BELT + TILE.h + 0.12
  return {
    group,
    act(t: number, time: number) {
      let squeezed = 0
      let hit = 0
      let filled = 0
      for (const at of lumps) {
        squeezed += swallow(t - at)
        hit += ring(t - at - 0.05, 2.4, 4.4)
        filled += smooth(between(t, at, at + 0.3)) / lumps.length
      }
      const out = smooth(between(t, cue.glugs[0], cue.cut))
      let swell = 0
      for (const at of cue.glugs) {
        const age = t - at - cue.glugged
        swell += bump(age + 0.03, 0.07) - 0.5 * bump(age - 0.1, 0.07)
      }
      bend(pot, {
        y: NECK,
        tall: 1 + 0.8 * squeezed - 0.035 * swell,
        lean: 0.02 * hit,
      })
      wave.phase.value = (time * TAU * 4) / CYCLE
      wave.tilt.set(
        0.09 * Math.sin((time * TAU * 3) / CYCLE) + 0.16 * hit,
        0.07 * Math.sin((time * TAU * 2) / CYCLE + 1),
        LEVEL - SINK * (out - filled) + 0.08 * hit,
        0.06 + 0.07 * Math.abs(hit)
      )
      line.fill(
        lumps.map((at) => long + (t - at) * 7).filter((at) => at < long + 0.4),
        (at) => 0.2 * between(at, 0, 1) * between(at, long + 0.3, long - 0.5)
      )

      const down = dip(t)
      const flowing = t > cue.pour - 0.06 && t < cue.cut
      const shiver = flowing ? 0.03 * Math.sin(time * 60) : 0
      bend(head, { y: TIP + down, tall: 1 - swell * 0.3 + shiver })
      const mouth = TIP + down + 0.06
      const snap = cue.cut + 0.2
      stream.visible = t > cue.pour - 0.07 && t < snap + 0.14
      if (!stream.visible) return
      const shot = between(t, cue.pour - 0.07, cue.pour)
      const fall = between(t, snap, snap + 0.14)
      const thin = between(t, cue.cut, snap)
      flow.shape.set(
        mix(mouth, land + 0.02, speedUp(fall)),
        mix(mouth - 0.02, land, shot),
        0.24 * (1 + 0.35 * clamp(swell, -0.4, 1)) * mix(1, 0.38, thin),
        -time * 26
      )
      flow.ends.set(fall > 0 ? 1 : 0, 1 - shot)
    },
  }
}

export type Belt = { done(i: number, done: boolean): void }

/**
 * Runs the belt over the elements with `data-tile` in `host`. `done` is told
 * when a component has its theme, and when it is plain again.
 */
export function createBelt(host: HTMLElement, { done }: Belt) {
  const renderer = canvasIn(host)
  if (!renderer) return null
  Object.assign(renderer.domElement.style, { position: "absolute", inset: "0" })
  const camera = longLens()
  const m = createPalette(KEY)
  const kit = createKit(m)
  const maker = tileMaker(kit)
  const scene = new THREE.Scene()
  const line = new THREE.Group()
  line.rotation.y = -TURN
  const sun = sunlight(46, new THREE.Vector3(0, 0, 0), 4096)
  scene.add(line, ground(kit, 80), sun, sun.target)

  const cards = [...host.querySelectorAll<HTMLElement>("[data-tile]")]
  const count = cards.length
  const tiles = cards.map((card, i) => {
    const tile = maker.tile(i + 1)
    line.add(tile.group)
    return {
      ...tile,
      card,
      plain: card.querySelector<HTMLElement>("[data-plain]")!,
      themed: card.querySelector<HTMLElement>("[data-themed]")!,
      done: false,
      clip: "",
    }
  })
  const run = belt(kit, -34, 34, 0.5)
  const pump = jar(kit)
  line.add(run.group, pump.group)

  const size = { width: 0, height: 0 }
  const corner = new THREE.Vector3()
  const onScreen = (object: THREE.Object3D, x: number, y: number) => {
    corner
      .set(x, y, TILE.d / 2)
      .applyMatrix4(object.matrixWorld)
      .project(camera)
    return [
      ((corner.x + 1) / 2) * size.width,
      ((1 - corner.y) / 2) * size.height,
    ]
  }

  const draw = (time: number) => {
    const n = Math.floor(time / CYCLE)
    const t = time - n * CYCLE
    const far = STEP * go(t)
    run.act(n * STEP + far, 1 - 0.03 * ring(t - 0.8, 3, 6))
    pump.act(t, time)
    tiles.forEach((tile, i) => {
      const step = (((n - i) % count) + count) % count
      const since = step < LEFT ? -1 : (step - LEFT) * CYCLE + t - cue.pour
      tile.glaze(since, cue.cut + 0.2 - cue.pour)
      const late = t - 0.03 * (count - step)
      const under = step === LEFT ? t : -9
      bend(tile.group, {
        x: (step - LEFT - 1) * STEP + far,
        y: BELT,
        lean: 0.24 * leans(late),
        tall:
          1 +
          0.45 * (heights(late) - 1) -
          0.06 * ring(under - cue.pour, 2.3, 4) +
          0.07 * ring(under - 3.62, 2.2, 4),
      })
      tile.group.updateWorldMatrix(true, false)

      // The component goes where the tile's front is.
      const [left, top] = onScreen(tile.group, -TILE.w / 2, TILE.h)
      const [right, over] = onScreen(tile.group, TILE.w / 2, TILE.h)
      const [low, foot] = onScreen(tile.group, -TILE.w / 2, 0)
      const { style } = tile.card
      const seen = right > -60 && Math.min(left, low) < size.width + 60
      tile.group.visible = seen
      style.visibility = seen ? "visible" : "hidden"
      const clip = glazed(since)
      if (seen) {
        const wide = TILE.w * PX
        const high = TILE.h * PX
        style.transform = `matrix(${[
          (right - left) / wide,
          (over - top) / wide,
          (low - left) / high,
          (foot - top) / high,
          left,
          top,
        ]
          .map((x) => x.toFixed(5))
          .join()})`
      }
      if (tile.clip !== (clip ?? "bare")) {
        tile.clip = clip ?? "bare"
        tile.themed.style.display = clip ? "" : "none"
        tile.themed.style.clipPath = clip ?? ""
        tile.plain.style.display = clip === "none" ? "none" : ""
      }
      const now = since > 2.2
      if (now !== tile.done) {
        tile.done = now
        done(i, now)
      }
    })
    renderer.render(scene, camera)
  }

  const loop = play(host, {
    start: 2 * CYCLE,
    still: 2 * CYCLE + STILL,
    resize(width, height, ratio) {
      Object.assign(size, { width, height })
      renderer.setPixelRatio(ratio)
      renderer.setSize(width, height, false)
      // On a wide frame, large enough for the last tile to leave it.
      const unit = Math.max(clamp(width / 27.7, 44, 54), width / 39)
      aim(camera, width, height, {
        at: new THREE.Vector3(0, BELT, 0),
        pitch: PITCH,
        unit,
        x: width * 0.56,
        y: 594,
      })
      m.resolution.set(width * ratio, height * ratio)
      inkFor(m, unit, ratio)
    },
    recolour() {
      m.read(host)
      maker.read(tiles[0].plain, tiles[0].themed)
    },
    draw,
  })

  return {
    show: loop.show,
    dispose() {
      loop.stop()
      kit.dispose()
      maker.dispose()
      m.dispose()
      sun.shadow.map?.dispose()
      renderer.dispose()
      renderer.domElement.remove()
    },
  }
}
