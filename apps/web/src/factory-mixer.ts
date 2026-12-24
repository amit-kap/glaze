import * as THREE from "three"

import { sheet } from "./factory-donut"
import { createKit, put, type Kit } from "./factory-machines"
import {
  addHull,
  blend,
  color,
  coloursOf,
  createPalette,
  hex,
  type Role,
} from "./factory-materials"
import { bend, between, loose, ring, smooth, TAU } from "./factory-motion"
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
 * The mixer beside the Studio section. It stirs a bowl of glaze: a new colour
 * comes in at the whisk, winds through the old one and takes it over, then the
 * next. The first is always the page's own.
 */

const TURN = THREE.MathUtils.degToRad(24)
const PITCH = THREE.MathUtils.degToRad(31)

/** Seconds for one colour: winding in, then stirred on as it is. */
const COLOUR = 6.5
const WIND = 5
/** Turns of the whisk round the bowl for one colour. */
const ROUNDS = 5

/** The colours after the page's own: lavender, lemon, mint. */
const others = ["#b58cf4", "#f7de70", "#7fdcb4"]

// The bowl: where its middle is, how wide it is inside, and the glaze in it.
const BOWL = -1.15
const RIM = 2.72
const INSIDE = 1.56
const LEVEL = 2.28

/** The glaze in the bowl: a disc, a little hollow where it is stirred. */
function swirl(kit: Kit) {
  const tones = () => [0, 1].map(() => new THREE.Color())
  const uniforms = {
    was: { value: tones() },
    next: { value: tones() },
    shine: { value: new THREE.Color() },
    /** How far the next colour has taken over, and the turn of it all. */
    wound: { value: 0 },
    turned: { value: 0 },
    whisk: { value: new THREE.Vector2() },
  }
  const material = new THREE.ShaderMaterial({
    uniforms,
    vertexShader: /* glsl */ `
      uniform vec2 whisk;
      varying vec2 vAt;
      void main() {
        vAt = position.xz / ${INSIDE.toFixed(2)};
        vec3 at = position;
        float far = length(position.xz - whisk);
        float edge = 1.0 - smoothstep(0.75, 1.0, length(vAt));
        at.y -= edge * (0.16 * exp(-far * far / 0.16) - 0.07 * exp(-pow(far - 0.62, 2.0) / 0.05));
        gl_Position = projectionMatrix * modelViewMatrix * vec4(at, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform vec3 was[2];
      uniform vec3 next[2];
      uniform vec3 shine;
      uniform float wound;
      uniform float turned;
      varying vec2 vAt;
      float over(float cut, float x) {
        return clamp((x - cut) / max(fwidth(x), 1e-4) + 0.5, 0.0, 1.0);
      }
      void main() {
        float r = length(vAt);
        float a = atan(vAt.y, vAt.x);
        // Two arms, wound tighter the longer it is stirred.
        float arms = sin(2.0 * a + turned - r * mix(5.0, 8.5, wound))
          + 0.22 * sin(3.0 * a - turned * 0.5 + 4.0 * r);
        // The new colour grows out of the middle and along the arms.
        float cut = mix(1.4, -1.6, wound) + 0.7 * (r - 0.4) * (1.0 - wound);
        float now = over(cut, arms);
        vec3 tone = mix(was[1], next[1], now);
        // Folds: the lee side of every arm lies in shade.
        float fold = sin(2.0 * a + turned - r * mix(5.0, 8.5, wound) + 1.1);
        float deep = over(0.86, fold) * smoothstep(1.0, 0.8, r) * smoothstep(0.12, 0.3, r);
        tone = mix(tone, mix(was[0], next[0], now), deep);
        float gloss = over(0.93, sin(2.0 * a + turned - r * mix(5.0, 8.5, wound) - 0.7));
        gloss *= over(0.2, sin(a + 2.4)) * smoothstep(0.86, 0.8, r) * smoothstep(0.3, 0.36, r);
        tone = mix(tone, mix(tone, shine, 0.6), gloss);
        gl_FragColor = vec4(tone, 1.0);
        #include <colorspace_fragment>
      }
    `,
  })
  const disc = sheet(72, 24, (u, v, out) => {
    const a = -u * TAU
    const r = INSIDE * (1 - v)
    out.set(Math.sin(a) * r, 0, Math.cos(a) * r)
  })
  const mesh = loose(new THREE.Mesh(kit.own(disc), material))
  return { mesh, material, uniforms }
}

/** A stand mixer with its column on +x and its bowl under the head on -x. */
function mixer(kit: Kit) {
  const group = new THREE.Group()
  const add = (
    parent: THREE.Object3D,
    geometry: THREE.BufferGeometry,
    role: Role,
    x = 0,
    y = 0,
    z = 0,
    ink = 1
  ) => put(parent, kit.mesh(geometry, role, { ink }), x, y, z)
  const ball = (x: number, y: number, z: number) =>
    new THREE.SphereGeometry(1, 56, 40).scale(x, y, z)

  // The foot, with a round end under the bowl.
  add(group, kit.box(3.9, 0.46, 2.3, 0.22), "paint", 0.55, 0.23)
  add(group, kit.drum(1.5, 0.46, 0.2), "paint", BOWL)
  add(group, kit.drum(0.92, 0.2, 0.08), "metal", BOWL, 0.42)
  // The column, leaning in a little.
  add(group, kit.box(1.36, 3.6, 1.62, 0.5), "paint", 1.72, 2.1).rotation.z =
    0.05
  add(
    group,
    kit.drum(0.26, 0.2, 0.08).rotateX(Math.PI / 2),
    "box",
    1.7,
    1.7,
    0.8
  )

  // The bowl: one line down the outside, over the rim and down the inside.
  const bowl = put(group, loose(new THREE.Group()), BOWL, 0.6)
  const side: [number, number][] = [
    [0, 0],
    [0.72, 0],
    [0.86, 0.16],
    [1.34, 0.62],
    [1.62, 1.3],
    [1.68, RIM - 0.6],
    [INSIDE, RIM - 0.6],
    [INSIDE, 0.9],
    [0, 0.9],
  ]
  add(bowl, kit.turned(side, 0.22, 72), "pipe")
  add(
    bowl,
    new THREE.TorusGeometry(1.64, 0.1, 16, 72).rotateX(Math.PI / 2),
    "box",
    0,
    RIM - 0.6
  )
  const glaze = swirl(kit)
  put(bowl, glaze.mesh, 0, LEVEL - 0.6)
  const edge = kit.own(new THREE.TorusGeometry(INSIDE - 0.02, 0.03, 8, 96))
  edge.rotateX(Math.PI / 2)
  put(bowl, loose(new THREE.Mesh(edge, kit.m.line())), 0, LEVEL - 0.6)
  kit.bake(bowl)

  // The head: it nods as it works, about the top of the column.
  const HINGE = 4.35
  const head = put(group, loose(new THREE.Group()), 1.7, HINGE)
  add(head, ball(2.32, 0.98, 1.02), "paint", -1.35, 0.42)
  add(head, ball(0.9, 0.8, 0.94), "paint", 0.1, 0.22)
  // A band round its nose, and the cap on it.
  add(
    head,
    new THREE.TorusGeometry(0.66, 0.09, 16, 64).rotateY(Math.PI / 2),
    "box",
    -3.05,
    0.42
  ).scale.set(1, 0.96, 1)
  add(
    head,
    kit
      .drum(0.36, 0.3, 0.1)
      .rotateZ(Math.PI / 2)
      .translate(0.1, 0, 0),
    "box",
    -3.55,
    0.42
  )
  // A strip along its side, and the dial on it.
  const dial = put(head, new THREE.Group(), -0.5, 0.4, 1.02)
  add(dial, kit.drum(0.3, 0.2, 0.08).rotateX(Math.PI / 2), "box")
  const pointer = add(dial, kit.box(0.09, 0.3, 0.1, 0.04), "leg", 0, 0, 0.2, 0)
  loose(pointer)
  // What the whisk hangs from.
  add(head, kit.drum(0.52, 0.42, 0.14), "box", BOWL - 1.7, -0.78)
  kit.bake(head)

  // The whisk goes round the bowl and round itself.
  const whisk = put(group, loose(new THREE.Group()))
  add(whisk, kit.drum(0.13, 1.1, 0.05), "metal", 0, 1.12)
  const wire = new THREE.TorusGeometry(0.52, 0.05, 10, 48).scale(1, 1.42, 1)
  for (let i = 0; i < 3; i++)
    add(whisk, wire.clone().rotateY((i * Math.PI) / 3), "box", 0, 0.58, 0, 0.7)
  kit.bake(whisk)
  addHull(wire)

  const FOOT = LEVEL - 0.28
  return {
    group,
    glaze,
    act(time: number) {
      const round = (time / COLOUR) * ROUNDS * TAU
      const x = 0.56 * Math.cos(round)
      const z = 0.56 * Math.sin(round)
      whisk.position.set(BOWL + x, FOOT, z)
      whisk.rotation.y = -round * 2.5
      glaze.uniforms.whisk.value.set(x, z)
      glaze.uniforms.turned.value = round * 0.6
      const into = (((time / COLOUR) % 1) + 1) % 1
      glaze.uniforms.wound.value = smooth(between(into * COLOUR, 0, WIND))
      // The dial clicks on to the next colour, and the head feels it.
      const since = into * COLOUR
      const nth = Math.floor(time / COLOUR)
      pointer.rotation.z =
        -0.9 * (nth - 1 + smooth(between(since, 0, 0.35))) -
        0.14 * ring(since - 0.3, 3, 6)
      bend(head, {
        x: 1.7,
        y: HINGE + 0.02 * Math.sin(round * 2),
        lean: 0.012 * Math.cos(round),
        tall:
          1 + 0.012 * Math.sin(round * 2 + 0.6) - 0.05 * ring(since, 2.4, 5),
      })
      bend(bowl, {
        x: BOWL,
        y: 0.6,
        lean: 0.014 * Math.cos(round + 0.7),
        tall: 1 + 0.01 * Math.sin(round * 2),
      })
    },
  }
}

export function createMixer(host: HTMLElement) {
  const renderer = canvasIn(host)
  if (!renderer) return null
  const camera = longLens()
  const m = createPalette(KEY)
  const kit = createKit(m)
  const scene = new THREE.Scene()
  const stand = new THREE.Group()
  stand.rotation.y = TURN
  const machine = mixer(kit)
  stand.add(machine.group)
  const sun = sunlight(14, new THREE.Vector3(0, 2, 0), 2048)
  scene.add(stand, ground(kit, 30, { strength: 0.5 }), sun, sun.target)

  // Every colour's shade and base, the page's own first.
  let colours: [THREE.Color, THREE.Color][] = []
  const read = (page: HTMLElement) => {
    const { get } = coloursOf(page)
    const deep = get("--brand-ink", "#370277")
    colours = [get("--brand", "#fe6ccb"), ...others.map(hex)].map((c) => [
      color(blend(c, deep, 0.22)),
      color(c),
    ])
  }

  const loop = play(host, {
    start: COLOUR + 0.6,
    still: COLOUR + 2.6,
    resize(width, height, ratio) {
      renderer.setPixelRatio(ratio)
      renderer.setSize(width, height, false)
      // The width leaves room for its shadow.
      const unit = width / 14
      aim(camera, width, height, {
        at: new THREE.Vector3(0, 0, 0),
        pitch: PITCH,
        unit,
        x: width * 0.31,
        y: height - unit * 1.5,
      })
      m.resolution.set(width * ratio, height * ratio)
      inkFor(m, unit, ratio)
    },
    recolour() {
      m.read(host)
      read(host)
    },
    draw(time) {
      const nth = Math.floor(time / COLOUR)
      const { was, next, shine } = machine.glaze.uniforms
      const count = colours.length
      const [a, b] = [nth - 1, nth].map(
        (i) => colours[((i % count) + count) % count]
      )
      was.value.forEach((c, i) => c.copy(a[i]))
      next.value.forEach((c, i) => c.copy(b[i]))
      shine.value.set(0xffffff)
      machine.act(time)
      renderer.render(scene, camera)
    },
  })

  return {
    show: loop.show,
    dispose() {
      loop.stop()
      kit.dispose()
      m.dispose()
      machine.glaze.material.dispose()
      sun.shadow.map?.dispose()
      renderer.dispose()
      renderer.domElement.remove()
    },
  }
}
