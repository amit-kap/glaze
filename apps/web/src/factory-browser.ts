import * as THREE from "three"
import { toCreasedNormals } from "three/examples/jsm/utils/BufferGeometryUtils.js"

import { donutMaker, sprinkleRoles } from "./factory-donut"
import { lettering } from "./factory-lettering"
import { put, slab, type Kit } from "./factory-machines"
import {
  blend,
  color,
  type Deform,
  type Dye,
  type Rgb,
  type Role,
} from "./factory-materials"
import { arc, between, loose, mix, smooth } from "./factory-motion"

/*
 * A web browser with a theme editor in it, as a cartoon: chunky shapes that stand
 * for a palette, sliders and components, and for no screen in particular. Pick a
 * colour in it and a wavy line runs across, giving every shape that colour and
 * its own corners.
 */

/** Its size, and the border round the page in it. */
const BROWSER = { w: 13.4, h: 9.7, thick: 0.9 }
const EDGE = 0.42
const BAR = 1.6
/** How far back the page lies in the frame. */
const PAGE = 0.4

const { w: W, h: H, thick: THICK } = BROWSER
const LEFT = -W / 2 + EDGE
const RIGHT = W / 2 - EDGE
const TOP = H - BAR

/** The most any corner is rounded, and how sharp the sharpest is. */
const ROUND = 0.95
const SHARP = 0.09

/** A rectangle round the origin with round corners. */
function rounded(w: number, h: number, r: number) {
  const [x, y] = [w / 2 - r, h / 2 - r]
  const shape = new THREE.Shape()
  shape.absarc(x, y, r, 0, Math.PI / 2, false)
  shape.absarc(-x, y, r, Math.PI / 2, Math.PI, false)
  shape.absarc(-x, -y, r, Math.PI, 1.5 * Math.PI, false)
  shape.absarc(x, -y, r, 1.5 * Math.PI, 2 * Math.PI, false)
  shape.closePath()
  return shape
}

/** A slab whose round edges are shaded as one curve, and whose faces are flat. */
function smoothSlab(shape: THREE.Shape, thick: number, round: number) {
  const geometry = toCreasedNormals(slab(shape, thick, round), 0.75)
  const at = geometry.getAttribute("position")
  const normal = geometry.getAttribute("normal")
  for (let i = 0; i < at.count; i += 3) {
    const [a, b, c] = [0, 1, 2].map((k) => at.getZ(i + k))
    if (Math.max(a, b, c) - Math.min(a, b, c) > 1e-5) continue
    const side = Math.sign(normal.getZ(i))
    for (let k = 0; k < 3; k++) normal.setXYZ(i + k, 0, 0, side)
  }
  return geometry
}

/**
 * A plate whose corners can be sharpened as it is drawn: `square` is the way
 * from each point to the sharp corner, and how round the corner is made.
 */
function plate(w: number, h: number, thick: number) {
  const r = 0.98 * Math.min(w / 2, h / 2, ROUND)
  const geometry = smoothSlab(
    rounded(w, h, r),
    thick,
    Math.min(0.07, thick / 3)
  )
  const at = geometry.getAttribute("position")
  const square = new Float32Array(at.count * 3)
  for (let i = 0; i < at.count; i++) {
    const [x, y] = [at.getX(i), at.getY(i)]
    const [sx, sy] = [Math.sign(x), Math.sign(y)]
    const dx = x - sx * (w / 2 - r)
    const dy = y - sy * (h / 2 - r)
    const far = Math.hypot(dx, dy) || 1
    square.set([sx - dx / far, sy - dy / far, r], i * 3)
  }
  geometry.setAttribute("square", new THREE.BufferAttribute(square, 3))
  return geometry
}

/** A colour's dark, base and light tones, its shine, and a sprinkle's shade. */
export type Glaze = [Rgb, Rgb, Rgb, Rgb, Rgb]

export const glazeOf = (brand: Rgb, deep: Rgb): Glaze => [
  blend(brand, deep, 0.24),
  brand,
  blend(brand, [1, 1, 1], 0.42),
  blend(brand, [1, 1, 1], 0.62),
  blend(brand, deep, 0.36),
]

/** The line that runs across the page, and what is on either side of it. */
function sweep() {
  const tones = () => Array.from({ length: 5 }, () => new THREE.Color())
  const uniforms = {
    /** From the scene to the browser's own directions. */
    home: { value: new THREE.Matrix4() },
    cut: { value: -99 },
    was: { value: tones() },
    next: { value: tones() },
    corner: { value: new THREE.Vector2(0.4, 0.4) },
  }
  const front = /* glsl */ `
    uniform mat4 home;
    uniform float cut;
    float front(vec2 p) {
      return cut - p.x + 0.28 * p.y - 0.2 * sin(p.y * 1.7);
    }
  `
  const dye = (id: string, body: string): Dye => ({
    id,
    uniforms,
    glsl: /* glsl */ `
      ${front}
      uniform vec3 was[5];
      uniform vec3 next[5];
      void dye(vec3 at, inout vec3 low, inout vec3 mid, inout vec3 high, inout vec3 shine) {
        float x = front((home * vec4(at, 1.0)).xy);
        float now = clamp(x / max(fwidth(x), 1e-4) + 0.5, 0.0, 1.0);
        ${body}
      }
    `,
  })
  const corners: Deform = {
    id: "corners",
    uniforms,
    glsl: /* glsl */ `
      attribute vec3 square;
      uniform vec2 corner;
      ${front}
      void deform(inout vec3 at, inout vec3 side) {
        vec2 middle = (home * modelMatrix * vec4(0.0, 0.0, 0.0, 1.0)).xy;
        float now = smoothstep(-0.6, 1.4, front(middle));
        float r = clamp(mix(corner.x, corner.y, now), ${SHARP}, square.z);
        at.xy += (square.z - r) * square.xy;
      }
    `,
  }
  return {
    uniforms,
    corners,
    glaze: dye(
      "glaze",
      /* glsl */ `
        low = mix(was[0], next[0], now);
        mid = mix(was[1], next[1], now);
        high = mix(was[2], next[2], now);
        shine = mix(was[3], next[3], now);
      `
    ),
    shade: dye(
      "shade",
      "low = mid = high = shine = mix(was[4], next[4], now);"
    ),
    /** The same line as in the shader, for what is moved from here. */
    passed: (x: number, y: number) =>
      smooth(
        between(
          uniforms.cut.value - x + 0.28 * y - 0.2 * Math.sin(y * 1.7),
          -0.6,
          1.4
        )
      ),
  }
}

/**
 * `colours` is how many the palette holds, `towards` the way to whoever looks at
 * it, in its own directions, and `font` the page's.
 */
export function browser(
  kit: Kit,
  {
    colours,
    towards,
    font,
  }: { colours: number; towards: THREE.Vector3; font: string }
) {
  const group = new THREE.Group()
  const line = sweep()
  // Shadows follow the corners too.
  const depth = new THREE.MeshDepthMaterial({
    depthPacking: THREE.RGBADepthPacking,
  })
  depth.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, line.uniforms)
    shader.vertexShader = shader.vertexShader
      .replace("void main() {", `${line.corners.glsl}\nvoid main() {`)
      .replace(
        "#include <begin_vertex>",
        `#include <begin_vertex>
        vec3 side = vec3(0.0);
        deform(transformed, side);`
      )
  }

  /** A plate on what lies at `z`, its corners following the theme. */
  const piece = (
    [x, y, z]: [number, number, number],
    [w, h, thick]: [number, number, number],
    role: Role | null
  ) => {
    const mesh = kit.mesh(plate(w, h, thick), role ?? "glaze", {
      receive: true,
      deform: line.corners,
      dye: role ? undefined : line.glaze,
    })
    mesh.customDepthMaterial = depth
    return put(group, mesh, x, y, z)
  }
  /** One that stays as it is: a line of text, a track. Thin ones have no ink. */
  const pill = (
    [x, y, z]: [number, number, number],
    [w, h, thick]: [number, number, number],
    role: Role
  ) => {
    const shape = rounded(w, h, 0.98 * Math.min(w / 2, h / 2))
    const mesh = kit.mesh(
      smoothSlab(shape, thick, Math.min(0.06, thick / 3)),
      role,
      {
        receive: true,
        ink: thick > 0.2 ? 0.7 : 0,
      }
    )
    return put(group, mesh, x, y, z)
  }

  // The frame, with its page set back in it.
  const frame = rounded(W, H, 0.95)
  const [w, h] = [RIGHT - LEFT, TOP - EDGE]
  const hole = rounded(w, h, 0.5).getPoints(24)
  const middle = (TOP + EDGE) / 2
  frame.holes.push(
    new THREE.Path(hole.map((p) => p.add(new THREE.Vector2(0, middle - H / 2))))
  )
  put(
    group,
    kit.mesh(smoothSlab(frame, THICK, 0.16), "box", { receive: true }),
    0,
    H / 2
  )
  const back = kit.box(w + 0.3, h + 0.3, PAGE, 0.02)
  put(
    group,
    kit.mesh(back, "glassBack", { receive: true, ink: 0 }),
    0,
    middle,
    PAGE / 2
  )

  // Its bar: three buttons and an address. Whatever is round stands a little off
  // what it lies on, or its ink would be lost in it.
  const bar = TOP + (H - TOP) / 2 - 0.06
  const dots: Role[] = ["sprinkleRed", "sprinkleYellow", "sprinkleLavender"]
  dots.forEach((role, i) => {
    const dot = new THREE.SphereGeometry(0.27, 32, 24).scale(1, 1, 0.7)
    put(group, kit.mesh(dot, role), LEFT + 0.62 + i * 0.82, bar, THICK + 0.17)
  })
  const address = { x: 0.9, w: 7.6, h: 0.9 }
  pill(
    [address.x, bar, THICK - 0.02],
    [address.w, address.h, 0.24],
    "sprinkleWhite"
  )
  const words = lettering(kit, [address.w, address.h], {
    ...{ unit: 40, font },
    lines: [
      { text: "glaze.amitkap.com/studio", weight: 500, size: 17, foot: 0.66 },
    ],
  })
  put(group, words.mesh, address.x, bar, THICK + 0.225)

  // The editor's side: a palette, and settings to slide and switch.
  const panel = { x: LEFT + 0.35 + 1.95, w: 3.9 }
  const inner = TOP - EDGE - 0.7
  const mid = (TOP + EDGE) / 2
  piece([panel.x, mid, PAGE], [panel.w, inner, 0.16], "table")
  const on = PAGE + 0.16
  const spots = [
    [-0.86, 0.84],
    [0.86, 0.84],
    [0.86, -0.84],
    [-0.86, -0.84],
  ].map(([x, y]) => new THREE.Vector3(panel.x + x, TOP - 2.22 + y, on + 0.15))
  const blobs = Array.from({ length: colours }, (_, i) => {
    const tones = Array.from({ length: 5 }, () => new THREE.Color())
    const own: Dye = {
      id: `blob${i}`,
      uniforms: { [`blob${i}`]: { value: tones } },
      glsl: /* glsl */ `
        uniform vec3 blob${i}[5];
        void dye(vec3 at, inout vec3 low, inout vec3 mid, inout vec3 high, inout vec3 shine) {
          low = blob${i}[0]; mid = blob${i}[1]; high = blob${i}[2]; shine = blob${i}[3];
        }
      `,
    }
    const drop = kit.dome(0.54, 0.4).rotateX(Math.PI / 2)
    const mesh = loose(kit.mesh(drop, "glaze", { dye: own }))
    return { tones, mesh: put(group, mesh, ...spots[i].toArray()) }
  })
  const halo = loose(
    kit.mesh(new THREE.TorusGeometry(0.67, 0.09, 14, 56), "sprinkleWhite", {
      ink: 0.7,
    })
  )
  group.add(halo)

  const slide = { x: panel.x, y: 3.1, w: 2.9 }
  pill([slide.x, slide.y, on], [slide.w, 0.32, 0.12], "pipe")
  const knob = loose(
    kit.mesh(new THREE.SphereGeometry(0.36, 36, 24), "sprinkleWhite")
  )
  group.add(knob)
  pill([panel.x - 0.75, 1.68, on], [1.4, 0.36, 0.1], "pipe")
  piece([panel.x + 0.85, 1.68, on], [1.3, 0.74, 0.18], null)
  const nub = new THREE.SphereGeometry(0.29, 32, 24)
  put(
    group,
    kit.mesh(nub, "sprinkleWhite", { ink: 0.7 }),
    panel.x + 1.14,
    1.68,
    on + 0.24
  )

  // The components it is tried on: words and a button, a chart, a donut.
  const from = panel.x + panel.w / 2 + 0.35
  const to = RIGHT - 0.35
  const head = TOP - 0.92
  pill([from + 1.5, head + 0.24, PAGE], [3, 0.44, 0.14], "sprinkleWhite")
  pill([from + 0.95, head - 0.36, PAGE], [1.9, 0.3, 0.12], "pipe")
  piece([to - 1.25, head, PAGE], [2.5, 1.08, 0.3], null)
  pill([to - 1.25, head, PAGE + 0.28], [1.3, 0.24, 0.08], "sprinkleWhite")

  const gap = 0.35
  const wide = (to - from - gap) / 2
  const card = { y: 4.1, h: 4.1 }
  const chart = to - wide
  piece([chart + wide / 2, card.y, PAGE], [wide, card.h, 0.18], "table")
  const bars = [1.25, 2.1, 1.65, 2.9]
  const step = (wide - 0.9) / bars.length
  bars.forEach((tall, i) => {
    const x = chart + 0.45 + step * (i + 0.5)
    const foot = card.y - card.h / 2 + 0.45
    piece(
      [x, foot + tall / 2, PAGE + 0.18],
      [step * 0.66, tall, 0.28],
      i % 2 ? null : "pipe"
    )
  })
  const plateX = from + wide / 2
  piece([plateX, card.y, PAGE], [wide, card.h, 0.18], "table")
  const maker = donutMaker(kit, { glaze: line.glaze, shade: line.shade })
  const donut = maker.rider(1, 1.42, 0.2, sprinkleRoles)
  donut.glaze(99, 1)
  donut.sprinkle(99, 0)
  // It lies before its card, so that its drips are seen: brought straight
  // towards the viewer, it is still in the middle of it.
  const lying = put(
    group,
    loose(new THREE.Group()),
    plateX,
    card.y,
    PAGE + 0.18
  )
  lying.position.addScaledVector(towards, 1.75)
  lying.rotation.x = 0.42
  donut.group.position.y = -0.45
  donut.group.traverse((part) => (part.castShadow = false))
  lying.add(donut.group)
  // Its shadow is that of a ring close to the card, which is not seen itself.
  const unseen = new THREE.MeshBasicMaterial({
    ...{ colorWrite: false, depthWrite: false },
  })
  const shape = new THREE.TorusGeometry(0.92, 0.5, 12, 48).scale(1, 0.8, 0.3)
  const ring = loose(new THREE.Mesh(kit.own(shape), unseen))
  ring.castShadow = true
  put(group, ring, plateX, card.y - 0.06, PAGE + 0.5)

  // A field along the foot.
  const foot = 1.36
  piece([(from + to) / 2, foot, PAGE], [to - from, 0.98, 0.16], "table")
  pill([from + 1.6, foot, PAGE + 0.16], [2.2, 0.28, 0.1], "pipe")
  kit.bake(group)

  return {
    group,
    write: words.write,
    /** The colours in the palette; the first is the page's own. */
    paint(all: Glaze[]) {
      blobs.forEach(({ tones }, i) =>
        tones.forEach((tone, k) => tone.copy(color(all[i][k])))
      )
    },
    /**
     * `picked` goes from one colour's place to the next, `cut` is where the line
     * is, 0 to 1, and `corners` how round each side of it is.
     */
    act(
      [was, next]: [Glaze, Glaze],
      [last, now]: [number, number],
      picked: number,
      cut: number,
      corners: [number, number]
    ) {
      const { uniforms } = line
      uniforms.home.value.copy(group.matrixWorld).invert()
      uniforms.cut.value = mix(LEFT - 0.28 * H - 1, RIGHT + 2, cut)
      uniforms.corner.value.set(...corners)
      was.forEach((c, i) => uniforms.was.value[i].copy(color(c)))
      next.forEach((c, i) => uniforms.next.value[i].copy(color(c)))
      halo.position.lerpVectors(spots[last], spots[now], picked)
      halo.position.z = on + 0.17 + 0.45 * arc(picked, 0, 1)
      const along = mix(...corners, line.passed(slide.x, slide.y))
      knob.position.set(
        slide.x + (slide.w - 0.8) * (along / ROUND - 0.5),
        slide.y,
        on + 0.3
      )
    },
    dispose() {
      words.dispose()
      maker.dispose()
      unseen.dispose()
      depth.dispose()
    },
  }
}
