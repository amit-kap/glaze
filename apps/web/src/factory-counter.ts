import * as THREE from "three"

import { donutMaker, sprinkleRoles } from "./factory-donut"
import { createKit, put, type Kit } from "./factory-machines"
import { createPalette, type Palette, type Role } from "./factory-materials"
import {
  arc,
  bend,
  between,
  loose,
  mix,
  PACE,
  ring,
  smooth,
  TAU,
  track,
} from "./factory-motion"
import { canvasIn, inkFor, KEY, play, sunlight } from "./factory-stage"

/*
 * The shop's display counter: a donut for every flavour behind its glass, each
 * with its name on a stick, and real components in the window below. The donut
 * that is on keeps turning. Pick another and it jumps.
 *
 * It is built round the page's own elements: `data-front` is its front,
 * `data-window` what shows through it and `data-donut` where a donut stands. The
 * canvas lies over them and the window is a hole in it.
 */

/** Pixels to a unit, and how far down the camera looks. */
const UNIT = 58
const PITCH = THREE.MathUtils.degToRad(30)
/** What a unit up, and one towards the viewer, come to on screen. */
const RISE = Math.cos(PITCH)
const NEAR = Math.sin(PITCH)

const DEPTH = 3
/** Where everything in the case stands, from the counter's front edge. */
const LINE = -1.62
const CORNER = 0.42
const FOOT = 0.34
/** Its top: how thick it is, and how far it juts out. */
const SLAB = 0.4
const OVER = 0.12
/** The window's moulding. */
const RIM = 0.15

/** The glass case on it: its height, its front, its back and its top's front. */
const CASE = 3.05
const [GLASS, BACK, LID] = [-0.1, -2.9, -2.2]
/** How far from its corner the glass starts to bend. */
const BEND = 1

const DONUT = 1
const PLATE = 0.11
/** The sign: from the plate to its foot, and its size. */
const SIGN = 1.66
const BOARD = { w: 2.98, h: 0.95, d: 0.11 }

/** When a donut that jumped lies still again, in seconds. */
const SETTLED = 0.9

const looks: Record<string, { seed: number; spin: number; roles: Role[] }> = {
  glaze: { seed: 1, spin: 0.2, roles: sprinkleRoles },
  nova: { seed: 6, spin: -0.3, roles: [] },
  folio: { seed: 2, spin: 0.1, roles: ["sprinkleWhite", "sprinkleYellow"] },
  volt: { seed: 4, spin: -0.15, roles: ["sprinkleWhite"] },
}

const tall = track(
  [0, 1],
  [0.13, 0.68],
  [0.22, 1.28],
  [0.36, 1.04],
  [0.5, 1.18],
  [0.56, 1.12],
  [0.63, 0.66],
  [0.76, 1.16],
  [0.9, 0.93],
  [1.06, 1]
)

/** A block with round corners, its front at z = 0 and its foot at y = 0. */
function slab(w: number, h: number, d: number, corner: number, round = 0.1) {
  // Its outline from above: each corner's arc, and the way out from every spot.
  const spots: { x: number; z: number; nx: number; nz: number }[] = []
  for (let i = 0; i < 4; i++)
    for (let j = 0; j <= 16; j++) {
      const a = (i + j / 16) * (Math.PI / 2)
      const [nx, nz] = [Math.sin(a), Math.cos(a)]
      spots.push({
        x: (i < 2 ? 1 : -1) * (w / 2 - corner) + corner * nx,
        z: (i % 3 ? -1 : 1) * (d / 2 - corner) + corner * nz - d / 2,
        ...{ nx, nz },
      })
    }
  spots.push(spots[0])

  // From the middle of its top, over both edges, to the middle of its foot.
  const rows = [{ reach: 0, out: 0, y: h, up: 1 }]
  for (const [y, from] of [
    [h - round, 0],
    [round, 1],
  ])
    for (let i = 0; i <= 8; i++) {
      const a = (from + i / 8) * (Math.PI / 2)
      const up = Math.cos(a)
      const out = round * (Math.sin(a) - 1)
      rows.push({ reach: 1, out, y: y + round * up, up })
    }
  rows.push({ reach: 0, out: 0, y: 0, up: -1 })

  const position: number[] = []
  const normal: number[] = []
  const index: number[] = []
  const spine = w / 2 - d / 2
  rows.forEach(({ reach, out, y, up }, j) => {
    const flank = Math.sqrt(Math.max(0, 1 - up * up))
    spots.forEach(({ x, z, nx, nz }, i) => {
      const middle = THREE.MathUtils.clamp(x, -spine, spine)
      position.push(
        mix(middle, x + out * nx, reach),
        y,
        mix(-d / 2, z + out * nz, reach)
      )
      normal.push(flank * nx, up, flank * nz)
      if (i === spots.length - 1 || j === rows.length - 1) return
      const n = j * spots.length + i
      const next = n + spots.length
      index.push(n, next, n + 1, next, next + 1, n + 1)
    })
  })
  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute(
    "position",
    new THREE.Float32BufferAttribute(position, 3)
  )
  geometry.setAttribute("normal", new THREE.Float32BufferAttribute(normal, 3))
  geometry.setIndex(index)
  return geometry
}

/** Where everything is, in units from the middle of the front's foot. */
type Plan = {
  w: number
  h: number
  bays: number[]
  /**
   * The window on screen: its middle, from the middle of the front's top edge,
   * and half its size.
   */
  pane: THREE.Vector4
}

/** Light on glass: slanted bands, a wide one and a thin one, in two places. */
const glareGlsl = /* glsl */ `
  uniform float apart;
  float glare(vec2 p) {
    float x = p.x - 0.36 * p.y;
    x -= x < 0.0 ? -apart : apart;
    vec2 band = vec2(0.3, 0.07) - abs(x - vec2(0.0, 0.54));
    band = clamp(band / fwidth(p.x - 0.36 * p.y) + 0.5, 0.0, 1.0);
    return max(band.x, band.y);
  }
`

/**
 * The window: a round moulding, and a hole in the canvas for the page, with
 * light on its glass.
 */
function glazing(m: Palette) {
  const uniforms = {
    key: { value: m.key },
    tones: { value: [0, 1, 2].map(() => new THREE.Color()) },
    panel: { value: new THREE.Color() },
    ink: { value: new THREE.Color() },
    width: m.inkWidth("near"),
    // Device pixels to a unit on screen.
    unit: { value: UNIT },
    size: { value: new THREE.Vector2() },
    light: { value: new THREE.Color() },
    apart: { value: 4 },
  }
  m.onPaint(() => {
    uniforms.light.value.copy(m.tones("counter", "near")[1])
    m.tones("metal", "near").forEach((tone, i) =>
      uniforms.tones.value[i].copy(tone)
    )
    uniforms.panel.value.copy(m.tones("trim", "near")[1])
    uniforms.ink.value.copy(m.outline("near"))
  })
  const material = new THREE.ShaderMaterial({
    uniforms,
    vertexShader: /* glsl */ `
      varying vec2 vAt;
      void main() {
        vAt = vec2(position.x, -position.y * ${RISE.toFixed(5)});
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform vec3 key;
      uniform vec3 tones[3];
      uniform vec3 panel;
      uniform vec3 ink;
      uniform float width;
      uniform float unit;
      uniform vec2 size;
      uniform vec3 light;
      varying vec2 vAt;
      ${glareGlsl}
      // A hard step at cut, one pixel soft.
      float over(float cut, float x) {
        return clamp((x - cut) / max(fwidth(x), 1e-4) + 0.5, 0.0, 1.0);
      }
      // Which way out of the window p is, and how far outside it.
      vec3 beyond(vec2 p) {
        const float r = 0.26;
        vec2 q = abs(p) - size + r;
        vec2 away = q.x > 0.0 && q.y > 0.0 ? normalize(q)
          : q.x > q.y ? vec2(1.0, 0.0) : vec2(0.0, 1.0);
        float far = length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
        return vec3(away * sign(p), far);
      }
      void main() {
        vec3 near = beyond(vAt);
        float px = near.z * unit;
        float rim = ${RIM.toFixed(2)} * unit;
        float thin = 0.42 * width;
        if (px > rim + thin + 1.0) discard;

        // The moulding is lit from the upper left, like all the rest.
        float x = clamp(px / rim, 0.0, 1.0) * 2.0 - 1.0;
        vec3 n = vec3(near.x * x, -near.y * x, sqrt(max(0.0, 1.0 - x * x)));
        float lit = dot(n, key);
        vec3 frame = mix(tones[0], tones[1], over(0.26, lit));
        frame = mix(frame, tones[2], over(0.79, lit));
        vec4 tone = vec4(mix(frame, panel, clamp(px - rim + 0.5, 0.0, 1.0)), 1.0);

        // Through it shows the page, with the moulding's shadow and the light
        // on the glass: a tint, as nothing is brighter than a white page.
        float recess = clamp(beyond(vAt - vec2(0.05, 0.08)).z * unit + 0.5, 0.0, 1.0);
        float shade = 0.4 * recess;
        float shine = 0.07 * glare(vec2(vAt.x, -vAt.y));
        vec4 glass = vec4(ink * shade, shade) * (1.0 - shine) + vec4(light, 1.0) * shine;
        tone = mix(tone, glass, clamp(0.5 - px, 0.0, 1.0));
        float lines = max(
          clamp(thin + 0.5 - abs(px), 0.0, 1.0),
          clamp(thin + 0.5 - abs(px - rim), 0.0, 1.0)
        );
        tone = mix(tone, vec4(ink, 1.0), lines);
        gl_FragColor = vec4(tone.rgb / max(tone.a, 1e-4), 1.0);
        #include <colorspace_fragment>
        gl_FragColor *= tone.a;
      }
    `,
  })
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), material)
  return {
    mesh,
    fit({ h, pane, bays }: Plan) {
      uniforms.size.value.set(pane.z, pane.w)
      uniforms.apart.value = bays[1] - bays[0]
      mesh.geometry.dispose()
      mesh.geometry = new THREE.PlaneGeometry(
        2 * (pane.z + 2 * RIM),
        (2 * (pane.w + 2 * RIM)) / RISE
      )
      mesh.position.set(pane.x, h - pane.y / RISE, 0.004)
    },
    scale(ratio: number) {
      uniforms.unit.value = UNIT * ratio
    },
    dispose() {
      mesh.geometry.dispose()
      material.dispose()
    },
  }
}

/** A plate, its middle at PLATE. */
function plate(kit: Kit) {
  const profile: [number, number][] = [
    [0, 0],
    [0.74, 0],
    [0.82, 0.04],
    [1.18, 0.19],
    [1.1, 0.2],
    [0.9, PLATE],
    [0, PLATE],
  ]
  return kit.mesh(kit.turned(profile, 0.04, 96), "box", { receive: true })
}

/**
 * A flavour's name on a stick, stuck through its donut, with a line about it
 * below. The board leans back a little, to face whoever looks down on it.
 */
function sign(
  kit: Kit,
  { name, note }: Record<"name" | "note", string>,
  glaze: THREE.ShaderMaterial,
  font: string
) {
  const group = loose(new THREE.Group())
  const pole = new THREE.CylinderGeometry(0.055, 0.055, SIGN + 0.2, 16)
  put(group, kit.mesh(pole, "dough", { cast: false }), 0, SIGN / 2)
  const board = put(group, new THREE.Group(), 0, SIGN, 0.09)
  board.rotation.x = -0.2
  const { w, h, d } = BOARD
  const plain = kit.mesh(kit.box(w, h, d, 0.05), "sprinkleWhite", {
    cast: false,
  })
  put(board, plain, 0, h / 2)
  const white = plain.material

  // The words are drawn in white and tinted, so a new theme needs no new
  // picture, with four dots to a pixel.
  const canvas = document.createElement("canvas")
  Object.assign(canvas, { width: 4 * UNIT * w, height: 4 * UNIT * h })
  const picture = new THREE.CanvasTexture(canvas)
  picture.colorSpace = THREE.SRGBColorSpace
  picture.anisotropy = 8
  const write = () => {
    const c = canvas.getContext("2d")!
    c.clearRect(0, 0, canvas.width, canvas.height)
    Object.assign(c, { textAlign: "center", fillStyle: "#fff" })
    const lines = [
      { text: name, weight: 600, size: 18, foot: 0.45 },
      { text: note, weight: 400, size: 12, foot: 0.77 },
    ]
    for (const { text, weight, size, foot } of lines) {
      c.font = `${weight} ${4 * size}px ${font}`
      c.fillText(text, canvas.width / 2, foot * canvas.height)
    }
    picture.needsUpdate = true
  }
  const ink = new THREE.MeshBasicMaterial({ map: picture, transparent: true })
  kit.m.onPaint(() => ink.color.copy(kit.m.outline("near")))
  const text = new THREE.Mesh(kit.own(new THREE.PlaneGeometry(w, h)), ink)
  text.position.set(0, h / 2, d / 2 + 0.004)
  text.renderOrder = 1
  board.add(text)
  return {
    group,
    write,
    /** Puts it in its flavour's glaze, or back in white. */
    light(on: boolean) {
      plain.material = on ? glaze : white
    },
    dispose() {
      picture.dispose()
      ink.dispose()
    },
  }
}

/** The way of the glass: up the front, back over the donuts, to the lid. */
const glassWay = (x: number) => [
  new THREE.Vector3(x, 0, GLASS),
  new THREE.Vector3(x, CASE, GLASS),
  new THREE.Vector3(x, CASE, LID),
]

/** The case this wide, without its glass: see-through all round. */
function showcase(kit: Kit, w: number) {
  const group = new THREE.Group()
  const still = { cast: false }
  const rear = (x: number) => [
    new THREE.Vector3(x, 0, BACK),
    new THREE.Vector3(x, CASE, BACK),
  ]
  for (const side of [-w / 2, w / 2]) {
    put(group, kit.mesh(kit.pipe(rear(side), 0.1, 0.1), "pipe", still))
    put(group, kit.mesh(kit.pipe(glassWay(side), 0.1, BEND), "pipe", still))
  }
  const track = kit.box(w, 0.12, 0.16, 0.05)
  put(group, kit.mesh(track, "pipe", still), 0, 0.06, GLASS)
  const lid = slab(w + 0.44, 0.2, LID - BACK + 0.2, 0.24, 0.08)
  put(group, kit.mesh(lid, "counter", still), 0, CASE - 0.1, LID)
  return kit.bake(group)
}

/** Its glass: a faint sheen and slanted light, which bends as it does. */
function glassFront(m: Palette) {
  const uniforms = {
    light: { value: new THREE.Color() },
    apart: { value: 4 },
    // How far it goes from the track to the lid.
    reach: { value: 1 },
  }
  m.onPaint(() => uniforms.light.value.copy(m.tones("glassMark", "near")[1]))
  const material = new THREE.ShaderMaterial({
    uniforms,
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    vertexShader: /* glsl */ `
      attribute vec2 at;
      varying vec2 vAt;
      void main() {
        vAt = at;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform vec3 light;
      uniform float reach;
      varying vec2 vAt;
      ${glareGlsl}
      void main() {
        float bright = 0.07 + 0.13 * glare(vAt - vec2(0.0, 0.5 * reach));
        gl_FragColor = vec4(light, bright);
        #include <colorspace_fragment>
      }
    `,
  })
  const mesh = new THREE.Mesh(new THREE.BufferGeometry(), material)
  mesh.renderOrder = 3
  return {
    mesh,
    fit(w: number, apart: number) {
      const [foot, corner, end] = glassWay(0)
      const from = new THREE.Vector3(0, CASE - BEND, GLASS)
      const to = new THREE.Vector3(0, CASE, GLASS - BEND)
      const way = new THREE.CurvePath<THREE.Vector3>()
      way.add(new THREE.LineCurve3(foot, from))
      way.add(new THREE.QuadraticBezierCurve3(from, corner, to))
      way.add(new THREE.LineCurve3(to, end))
      const [long, rows] = [way.getLength(), 64]
      const position: number[] = []
      const at: number[] = []
      const index: number[] = []
      way.getSpacedPoints(rows).forEach(({ y, z }, i) => {
        for (const x of [-w / 2, w / 2]) {
          position.push(x, y, z)
          at.push(x, (i / rows) * long)
        }
        const n = 2 * i
        if (i < rows) index.push(n, n + 1, n + 2, n + 1, n + 3, n + 2)
      })
      mesh.geometry.dispose()
      mesh.geometry = new THREE.BufferGeometry()
      const { geometry } = mesh
      geometry.setAttribute(
        "position",
        new THREE.Float32BufferAttribute(position, 3)
      )
      geometry.setAttribute("at", new THREE.Float32BufferAttribute(at, 2))
      geometry.setIndex(index)
      uniforms.apart.value = apart
      uniforms.reach.value = long
    },
    dispose() {
      mesh.geometry.dispose()
      material.dispose()
    },
  }
}

/** Draws the counter over the elements in `host`. */
export function createCounter(host: HTMLElement) {
  const renderer = canvasIn(host)
  if (!renderer) return null
  Object.assign(renderer.domElement.style, {
    ...{ position: "absolute", inset: "0", zIndex: "1" },
    pointerEvents: "none",
  })
  const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 240)
  const scene = new THREE.Scene()
  const m = createPalette(KEY)
  const kit = createKit(m)
  const pane = glazing(m)
  const top = new THREE.Group()
  // Round the case only: nothing else takes a shadow.
  const sun = sunlight(18, new THREE.Vector3(0, 1.2, LINE), 2048)
  top.add(sun, sun.target)
  scene.add(pane.mesh, top)

  const glass = glassFront(m)
  top.add(glass.mesh)

  const { fontFamily } = getComputedStyle(host)
  const samples = [...host.querySelectorAll<HTMLElement>("[data-donut]")].map(
    (slot) => {
      const id = slot.dataset.donut!
      const { seed, spin, roles } = looks[id]
      const own = createPalette(KEY)
      const parts = createKit(own)
      const maker = donutMaker(parts)
      const donut = maker.rider(seed, DONUT, spin, roles)
      donut.glaze(99, 1)
      donut.sprinkle(roles.length ? 99 : -1, 0)
      const foot = loose(plate(kit))
      const place = new THREE.Group()
      const words = { name: slot.dataset.name!, note: slot.dataset.note! }
      const name = sign(kit, words, own.toon("glaze"), fontFamily)
      place.add(foot, donut.group, name.group)
      top.add(place)
      return {
        ...{ id, slot, m: own, kit: parts, maker, donut, foot, place, name },
        sprinkles: roles.length > 0,
        hopped: -99,
        // How far it is turned, how fast it goes on, and how far it perks up.
        turned: 0,
        going: 0,
        perk: 0,
        over: false,
      }
    }
  )
  let on = host.dataset.on ?? samples[0].id
  // Since when they have sprinkles, or null while they have none.
  let sprinkled: number | null = -99
  // What depends on the counter's width is made anew with it.
  let fitted: { kit: Kit; w: number; h: number } | null = null
  const fit = (plan: Plan) => {
    if (fitted?.w === plan.w && fitted.h === plan.h) return
    if (fitted) {
      fitted.kit.dispose()
      for (const name of ["case", "body"])
        scene.getObjectByName(name)?.removeFromParent()
    }
    const parts = createKit(m)
    fitted = { kit: parts, w: plan.w, h: plan.h }
    const bay = plan.bays[1] - plan.bays[0]
    const holder = showcase(parts, plan.w - 0.4)
    holder.name = "case"
    top.add(holder)
    glass.fit(plan.w - 0.4, bay)

    const body = new THREE.Group()
    body.name = "body"
    const { w, h } = plan
    const still = { cast: false }
    put(
      body,
      parts.mesh(slab(w, h - SLAB, DEPTH, CORNER), "trim", {
        ...{ cast: false, receive: true },
      })
    )
    const wide = [w + 2 * OVER, SLAB, DEPTH + 2 * OVER] as const
    put(
      body,
      parts.mesh(slab(...wide, CORNER + OVER, 0.12), "counter", {
        receive: true,
      }),
      ...([0, h - SLAB, OVER] as const)
    )
    const plinth = parts.box(w - 0.6, 0.6, DEPTH - 0.5, 0.06)
    put(body, parts.mesh(plinth, "leg", still), 0, 0.3 - FOOT, LINE)
    scene.add(body)
    pane.fit(plan)
    top.position.y = plan.h
    const room = Math.min(1, bay / 3.2)
    samples.forEach(({ place }, i) => {
      place.position.set(plan.bays[i], 0, LINE)
      place.scale.setScalar(room)
    })
  }

  const draw = (time: number, by: number) => {
    const ease = (rate: number) => 1 - Math.exp(-rate * by)
    for (const s of samples) {
      const since = time - s.hopped
      // It turns on and on, from when the page has changed.
      const turns = s.id === on && since > SETTLED + 0.6
      s.going = mix(s.going, turns ? 1 : 0, ease(turns ? 2.5 : 8))
      s.perk = mix(s.perk, s.over ? 1 : 0, ease(12))
      s.turned += 0.8 * s.going * by
      if (s.sprinkles)
        s.donut.sprinkle(sprinkled === null ? -1 : time - sprinkled, 1.7)
      s.donut.spin(s.turned - TAU * smooth(between(since, 0.14, 0.6)))
      const knock = ring(since - 0.57, 3, 6.5)
      bend(s.foot, { tall: 1 - 0.13 * knock })
      const y =
        PLATE * (1 - 0.1 * knock) +
        0.46 * arc(since, 0.13, 0.57) +
        0.08 * arc(since, 0.57, 0.74)
      // The sign goes along, takes the flavour's colour as it lands, and shakes
      // a moment longer.
      s.name.light(s.id === on && since > 0.57)
      bend(s.name.group, {
        y: y + 0.04 * s.perk,
        lean:
          0.1 * ring(since - 0.16, 2.1, 2.6) * (1 - between(since, 0.5, 0.57)) +
          0.13 * ring(since - 0.57, 2.8, 5.5),
      })
      bend(s.donut.group, {
        y,
        tall: tall(since) + 0.09 * s.perk,
        lean: 0.05 * ring(since - 0.57, 2, 6),
      })
    }
    renderer.render(scene, camera)
  }

  const loop = play(host, {
    still: 99,
    resize(width, height, ratio) {
      renderer.setPixelRatio(ratio)
      renderer.setSize(width, height, false)
      const all = host.getBoundingClientRect()
      const boxOf = (part: string) =>
        host.querySelector(`[data-${part}]`)!.getBoundingClientRect()
      const front = boxOf("front")
      const hole = boxOf("window")
      const middle = front.left + front.width / 2
      const across = (box: DOMRect) =>
        (box.left + box.width / 2 - middle) / UNIT
      fit({
        w: front.width / UNIT,
        h: front.height / (UNIT * RISE),
        bays: samples.map(({ slot }) => across(slot.getBoundingClientRect())),
        pane: new THREE.Vector4(
          across(hole),
          (hole.top + hole.height / 2 - front.top) / UNIT,
          hole.width / 2 / UNIT,
          hole.height / 2 / UNIT
        ),
      })
      // The front's foot is where the camera looks.
      Object.assign(camera, {
        left: (all.left - middle) / UNIT,
        right: (all.right - middle) / UNIT,
        top: (front.bottom - all.top) / UNIT,
        bottom: (front.bottom - all.bottom) / UNIT,
      })
      camera.position.set(0, NEAR * 120, RISE * 120)
      camera.lookAt(0, 0, 0)
      camera.updateProjectionMatrix()
      pane.scale(ratio)
      for (const palette of [m, ...samples.map((s) => s.m)]) {
        palette.resolution.set(width * ratio, height * ratio)
        inkFor(palette, UNIT, ratio)
      }
    },
    recolour() {
      m.read(host)
      samples.forEach((s) => s.m.read(s.slot))
    },
    draw,
  })
  // The page's own font may still be on its way.
  const letter = () => {
    for (const { name } of samples) name.write()
    loop.redraw()
  }
  letter()
  const weights = [400, 600].map((w) =>
    document.fonts.load(`${w} 20px ${fontFamily}`)
  )
  void Promise.allSettled(weights).then(letter)
  const still = matchMedia("(prefers-reduced-motion: reduce)")
  const now = () => (still.matches ? -99 : loop.now())

  return {
    show: loop.show,
    /** Makes a donut jump. Says how long until it lies still, in seconds. */
    pick(id: string) {
      on = id
      const sample = samples.find((s) => s.id === id)
      if (sample) sample.hopped = now()
      return still.matches ? 0 : SETTLED / PACE
    },
    /** Sprinkles rain on the donuts, or are gone. */
    sprinkle(some: boolean) {
      sprinkled = some ? now() : null
      loop.redraw()
    },
    /** The pointer is over a donut, or over none. */
    hover(id: string | null) {
      for (const s of samples) s.over = s.id === id
    },
    dispose() {
      loop.stop()
      pane.dispose()
      glass.dispose()
      fitted?.kit.dispose()
      for (const s of samples) {
        s.name.dispose()
        s.kit.dispose()
        s.maker.dispose()
        s.m.dispose()
      }
      kit.dispose()
      m.dispose()
      sun.shadow.map?.dispose()
      renderer.dispose()
      renderer.domElement.remove()
    },
  }
}
