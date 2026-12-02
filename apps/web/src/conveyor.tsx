import * as React from "react"
import * as THREE from "three"

/*
 * v2's hero drawing: a donut line drawn like a CAD sheet, in real 3D. Plain
 * donuts are drawn onto a conveyor belt, glazed in the theme's brand colour,
 * sprinkled, and tipped into a box: a plain component in, Glaze on, a
 * finished one out.
 *
 * Three.js with an isometric orthographic camera. Every part is a real mesh
 * filled with the page's background, so it hides what is behind it, with its
 * edges drawn in ink. The icing is a real surface on the torus, toon-shaded
 * in `--brand`, and spreads out from where the stream lands.
 */

// World units: x along the belt, y up, z across it.
const half = 3
const depth = 0.6
const thick = 0.14
const legs = 0.9
const floorY = -thick - legs
const spacing = 2
const R = 0.36
const r = 0.13
const nozzleY = 1.35
// The filler sits over the far side of the ring, so the glaze lands on it.
const pourZ = -R
const hopper = { width: 0.52, height: 0.5, bottom: nozzleY + 0.5 }
const hopperTop = hopper.bottom + hopper.height

/*
 * One cycle, in scene seconds (the clock runs 25% faster than real time).
 * The belt moves one spacing, then holds: the valve opens, the glaze falls
 * and coats the donut while the hopper drains, and a new donut is drawn at
 * the start of the line. The hopper refills while the belt moves.
 */
const speed = 1.25
const cycle = 6.5
const move = 2.2
const valveOpen = 2.5
const valveClose = 4.6
const drawFrom = 2.4
const drawFor = 1.8
const feedOpen = 4.9
const feedClose = 8.3
const low = 0.2
// The sprinkle shaker, over the next stop: sprinkles leave it one by one.
// The shaker hangs a little higher than the filler (about 20px on screen).
const shakerLift = 0.35
const shakerY = nozzleY + shakerLift
const sprinkleFrom = 2.7
const sprinkleSpan = 1.4
const shakeFrom = 2.6
const shakeTo = sprinkleFrom + sprinkleSpan
// The box lid shuts on each donut that lands, and opens again empty.
const lidOpen = (-110 * Math.PI) / 180
const lidShut = [1.7, 2.3] as const
const lidReopen = [3.1, 3.9] as const

// One gravity for the glaze and the falling donut, in scene units.
const G = 15
const fallTime = (height: number) => Math.sqrt((2 * height) / G)
const reach = nozzleY - 2 * r
const streamFall = fallTime(reach)

// A donut leaves the belt end at the move's top speed (mid-move) and falls
// into the box, landing flat on its floor.
const leaveSpeed = (spacing * 3) / move
const landY = floorY + 0.02
const landTime = fallTime(-landY)
const box = {
  x: half + leaveSpeed * landTime,
  width: 1.6,
  depth: 1.3,
  height: 0.45,
}

const ease = (t: number) =>
  t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2
const clamp = (v: number, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v))
const mod = (a: number, b: number) => ((a % b) + b) % b

/** The icing: the top of the torus, with a wavy edge and three drips. */
function icingGeometry() {
  const ring = 96
  const tube = 28
  const positions: number[] = []
  const index: number[] = []
  const lift = r * 1.06
  for (let i = 0; i <= ring; i++) {
    const t = (i / ring) * Math.PI * 2
    // How far past the outer equator the icing runs down, with drips.
    const reach =
      -0.6 +
      0.14 * Math.sin(t * 7 + 0.6) +
      // Drips on the side facing the camera, and one round the back.
      1.75 * Math.exp(-(((t - 0.25) / 0.1) ** 2)) +
      1.3 * Math.exp(-(((t - 1.0) / 0.12) ** 2)) +
      1.6 * Math.exp(-(((t - 1.55) / 0.09) ** 2)) +
      1.2 * Math.exp(-(((t - 3.8) / 0.12) ** 2))
    for (let j = 0; j <= tube; j++) {
      // From the inner side, over the top, to below the outer equator.
      const p = Math.PI + 0.25 - (j / tube) * (Math.PI + 0.25 + reach)
      const x = (R + lift * Math.cos(p)) * Math.cos(t)
      const z = (R + lift * Math.cos(p)) * Math.sin(t)
      positions.push(x, lift * Math.sin(p) + r, z)
    }
  }
  for (let i = 0; i < ring; i++)
    for (let j = 0; j < tube; j++) {
      const a = i * (tube + 1) + j
      const b = a + tube + 1
      index.push(a, b, a + 1, b, b + 1, a + 1)
    }
  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute(
    "position",
    new THREE.Float32BufferAttribute(positions, 3)
  )
  geometry.setIndex(index)
  geometry.computeVertexNormals()
  return geometry
}

/** A circle as a line, lying flat at height y. */
function circle(radius: number, y: number) {
  const points = Array.from({ length: 97 }, (_, i) => {
    const t = (i / 96) * Math.PI * 2
    return new THREE.Vector3(radius * Math.cos(t), y, radius * Math.sin(t))
  })
  return new THREE.BufferGeometry().setFromPoints(points)
}

/*
 * The floor: a grid of big tiles with no edge. It fades out with distance
 * and towards the sides of the hero, so it runs under the titles too.
 */
function floorGrid() {
  const material = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    // Pushed back in depth past the parts' own offset, so anything lying on
    // the floor (the box) hides it.
    polygonOffset: true,
    polygonOffsetFactor: 4,
    polygonOffsetUnits: 4,
    uniforms: {
      color: { value: new THREE.Color() },
      opacity: { value: 0.16 },
      cell: { value: 1 },
      resolution: { value: new THREE.Vector2(1, 1) },
    },
    vertexShader: /* glsl */ `
      varying vec3 vWorld;
      void main() {
        vec4 world = modelMatrix * vec4(position, 1.0);
        vWorld = world.xyz;
        gl_Position = projectionMatrix * viewMatrix * world;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform vec3 color;
      uniform float opacity;
      uniform float cell;
      uniform vec2 resolution;
      varying vec3 vWorld;
      void main() {
        vec2 c = vWorld.xz / cell;
        vec2 g = abs(fract(c - 0.5) - 0.5) / fwidth(c);
        float line = 1.0 - min(min(g.x, g.y), 1.0);
        // Fades out round the line, reaching just under the titles; it
        // reaches further across the belt (z) than along it.
        vec2 off = vWorld.xz - vec2(0.2, 0.4);
        float far = 1.0 - smoothstep(2.0, 6.0, length(vec2(off.x, off.y / 1.6)));
        vec2 uv = gl_FragCoord.xy / resolution;
        float sides = smoothstep(0.0, 0.18, uv.x) * smoothstep(0.0, 0.18, 1.0 - uv.x)
          * smoothstep(0.0, 0.25, uv.y) * smoothstep(0.0, 0.18, 1.0 - uv.y);
        gl_FragColor = vec4(color, line * opacity * far * sides);
        #include <colorspace_fragment>
      }
    `,
  })
  const mesh = new THREE.Mesh(
    new THREE.PlaneGeometry(80, 80).rotateX(-Math.PI / 2),
    material
  )
  mesh.position.y = floorY
  mesh.renderOrder = -1
  return { mesh, material }
}

/** Three tones, so the glaze reads as a glossy coat: shade, body, shine. */
const toonRamp = (() => {
  const ramp = new THREE.DataTexture(
    new Uint8Array([90, 190, 255]),
    3,
    1,
    THREE.RedFormat
  )
  ramp.minFilter = ramp.magFilter = THREE.NearestFilter
  ramp.needsUpdate = true
  return ramp
})()

/** Materials shared by every part, recoloured when the theme changes. */
function materials() {
  return {
    // Fills the parts with the page colour so they hide what's behind.
    paper: new THREE.MeshBasicMaterial({
      polygonOffset: true,
      polygonOffsetFactor: 1,
      polygonOffsetUnits: 1,
    }),
    // The same, for thin sheets seen from both sides (the donut box).
    sheet: new THREE.MeshBasicMaterial({
      side: THREE.DoubleSide,
      polygonOffset: true,
      polygonOffsetFactor: 1,
      polygonOffsetUnits: 1,
    }),
    line: new THREE.LineBasicMaterial(),
    // The outline round curved parts: their back faces, slightly bigger.
    outline: new THREE.MeshBasicMaterial({ side: THREE.BackSide }),
    stream: new THREE.MeshBasicMaterial(),
    // Sprinkles, in the theme's chart colours.
    sprinkles: [0, 1, 2, 3].map(
      () => new THREE.MeshToonMaterial({ gradientMap: toonRamp })
    ),
    // The glaze in the hopper. Drawn last, like the icing, so it covers the
    // glass's back edges.
    glaze: new THREE.MeshToonMaterial({
      transparent: true,
      polygonOffset: true,
      polygonOffsetFactor: 1,
      polygonOffsetUnits: 1,
    }),
  }
}

type Materials = ReturnType<typeof materials>

/** A part's edges, as lines. */
function edges(geometry: THREE.BufferGeometry, m: Materials, angle = 25) {
  const group = new THREE.Group()
  const outline = new THREE.EdgesGeometry(geometry, angle)
  group.add(new THREE.LineSegments(outline, m.line))
  return group
}

/** A part: its fill and its edges. */
function part(
  geometry: THREE.BufferGeometry,
  m: Materials,
  angle = 25,
  fill: THREE.Material = m.paper
) {
  const group = edges(geometry, m, angle)
  group.add(new THREE.Mesh(geometry, fill))
  return group
}

/** A line, in a group like the parts. */
function lines(geometry: THREE.BufferGeometry, m: Materials) {
  const group = new THREE.Group()
  group.add(new THREE.Line(geometry, m.line))
  return group
}

/** Pushes every vertex out along its normal, for an outline shell. */
function inflate(geometry: THREE.BufferGeometry, by: number) {
  const shell = geometry.clone()
  const position = shell.getAttribute("position")
  const normal = shell.getAttribute("normal")
  for (let i = 0; i < position.count; i++)
    position.setXYZ(
      i,
      position.getX(i) + normal.getX(i) * by,
      position.getY(i) + normal.getY(i) * by,
      position.getZ(i) + normal.getZ(i) * by
    )
  return shell
}

/** A copy of a material that keeps following the shared one's colour. */
function follow<T extends THREE.MeshBasicMaterial | THREE.LineBasicMaterial>(
  source: T
) {
  const copy = source.clone() as T
  copy.color = source.color
  return copy
}

/** The rows of the icing mesh along its inner edge and its dripping edge. */
function icingEdges(shape: THREE.BufferGeometry) {
  const ring = 96
  const tube = 28
  const position = shape.getAttribute("position")
  const normal = shape.getAttribute("normal")
  const row = (j: number) =>
    new THREE.BufferGeometry().setFromPoints(
      Array.from({ length: ring + 1 }, (_, i) => {
        const k = i * (tube + 1) + j
        // Lifted off the surface a touch, so the coat doesn't cover it.
        return new THREE.Vector3(
          position.getX(k) + normal.getX(k) * 0.006,
          position.getY(k) + normal.getY(k) * 0.006,
          position.getZ(k) + normal.getZ(k) * 0.006
        )
      })
    )
  return [row(0), row(tube)]
}

/*
 * Shows a material only within a sphere (in the object's own space), so the
 * glaze can spread out from where the stream lands. One sphere per donut.
 */
function spreading<T extends THREE.Material>(
  material: T,
  spread: { value: THREE.Vector4 }
) {
  material.onBeforeCompile = (shader) => {
    shader.uniforms.spread = spread
    shader.vertexShader = shader.vertexShader
      .replace("void main() {", "varying vec3 vLocal;\nvoid main() {")
      .replace(
        "#include <begin_vertex>",
        "#include <begin_vertex>\nvLocal = transformed;"
      )
    shader.fragmentShader = shader.fragmentShader.replace(
      "void main() {",
      "uniform vec4 spread;\nvarying vec3 vLocal;\nvoid main() {\n" +
        "if (distance(vLocal, spread.xyz) > spread.w) discard;"
    )
  }
  return material
}

// Where the stream lands on a donut: the top of the ring's far side.
const impact = new THREE.Vector3(0, 2 * r, pourZ)

/** A small seeded random generator, so every donut's sprinkles stay put. */
function random(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

// How far out, as a share of its spot, a sprinkle starts: within the bell.
const spray = (hopper.width / 2 - 0.04) / (R + r)

const sprinkleShape = new THREE.CapsuleGeometry(0.011, 0.05, 2, 6)

/** Sprinkles scattered over the top of the icing, each with its spot. */
function sprinkles(shape: THREE.BufferGeometry, m: Materials, seed: number) {
  const next = random(seed)
  const position = shape.getAttribute("position")
  const normal = shape.getAttribute("normal")
  // Only where the icing faces up: the top of the ring.
  const tops: number[] = []
  for (let k = 0; k < position.count; k++)
    if (normal.getY(k) > 0.8) tops.push(k)
  const group = new THREE.Group()
  const items = Array.from({ length: 26 }, (_, n) => {
    const k = tops[Math.floor(next() * tops.length)]
    const up = new THREE.Vector3(normal.getX(k), normal.getY(k), normal.getZ(k))
    const spot = new THREE.Vector3(
      position.getX(k),
      position.getY(k),
      position.getZ(k)
    ).addScaledVector(up, 0.008)
    // Lying flat on the icing, pointing any way.
    const along = new THREE.Vector3(
      Math.cos(next() * 6.3),
      0,
      Math.sin(next() * 6.3)
    )
      .projectOnPlane(up)
      .normalize()
    const mesh = new THREE.Mesh(sprinkleShape, m.sprinkles[n % 4])
    mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), along)
    mesh.position.copy(spot)
    group.add(mesh)
    // When it leaves the shaker, in seconds after the first one.
    return { mesh, spot, release: next() * sprinkleSpan }
  })
  /** Seconds since the shaker started; below 0, none yet. */
  const set = (since: number) => {
    for (const { mesh, spot, release } of items) {
      const t = since - release
      mesh.visible = t >= 0
      if (t < 0) continue
      // Leaves the bell nearer the middle and spreads out as it falls.
      const drop = shakerY - spot.y
      const left = Math.max(0, drop - 0.5 * G * t * t)
      const out = spray + (1 - spray) * (1 - left / drop)
      mesh.position.set(spot.x * out, spot.y + left, spot.z * out)
    }
  }
  return { group, set }
}

function donut(m: Materials, seed: number) {
  const group = new THREE.Group()
  const torus = new THREE.TorusGeometry(R, r, 32, 96)
    .rotateX(Math.PI / 2)
    .translate(0, r, 0)
  // Its own copies, so a new donut can fade in on its own.
  const body = follow(m.paper)
  const shell = follow(m.outline)
  group.add(new THREE.Mesh(torus, body))
  group.add(new THREE.Mesh(inflate(torus, 0.008), shell))
  // Construction circles: the crest and both equators.
  const circles = [circle(R, 2 * r), circle(R + r, r), circle(R - r, r)]
  for (const c of circles) group.add(lines(c, m))
  // The icing has its own materials, so each donut is glazed on its own.
  const spread = { value: new THREE.Vector4(impact.x, impact.y, impact.z, -1) }
  // Drawn in the last ("transparent") pass, over the lines behind it.
  const icing = spreading(
    new THREE.MeshToonMaterial({ transparent: true, gradientMap: toonRamp }),
    spread
  )
  const icingOutline = spreading(
    new THREE.MeshBasicMaterial({ side: THREE.BackSide, transparent: true }),
    spread
  )
  const shape = icingGeometry()
  const coat = new THREE.Mesh(shape, icing)
  const rim = new THREE.Mesh(inflate(shape, 0.008), icingOutline)
  coat.renderOrder = rim.renderOrder = 2
  group.add(coat, rim)
  // The glaze's own edges in ink: where it starts inside the ring and its
  // wavy, dripping hem. Drawn after the coat.
  const hem = follow(m.line)
  spreading(hem, spread)
  hem.transparent = true
  for (const edge of icingEdges(shape)) {
    const line = new THREE.Line(edge, hem)
    line.renderOrder = 3
    group.add(line)
  }

  const topping = sprinkles(shape, m, seed)
  group.add(topping.group)

  /*
   * 0: not drawn yet, 1: fully drawn. The construction circles trace round
   * first, then the solid fades in over them.
   */
  const draw = (progress: number) => {
    const count = Math.ceil(clamp(progress / 0.55) * 97)
    for (const c of circles) c.setDrawRange(0, count)
    const solid = clamp((progress - 0.55) / 0.45)
    const fading = solid < 1
    for (const material of [body, shell]) {
      if (material.transparent !== fading) {
        material.transparent = fading
        material.needsUpdate = true
      }
      material.opacity = solid
    }
    body.visible = shell.visible = solid > 0
  }
  /*
   * 0: plain, 1: fully iced. The glaze spreads from where the stream lands,
   * fast at first and slower as it thins out, reaching the drips last.
   */
  const glaze = (amount: number) => {
    spread.value.w =
      amount <= 0 ? -1 : amount >= 1 ? 1e3 : 0.05 + 1.0 * Math.sqrt(amount)
  }
  return { group, icing, icingOutline, draw, glaze, sprinkle: topping.set }
}

function belt(m: Materials) {
  const group = new THREE.Group()
  const frame = new THREE.BoxGeometry(half * 2, thick, depth * 2)
  frame.translate(0, -thick / 2, 0)
  group.add(part(frame, m))
  for (const x of [-half + 0.08, half - 0.08]) {
    const roller = new THREE.CylinderGeometry(0.06, 0.06, depth * 2 + 0.04, 24)
    roller.rotateX(Math.PI / 2).translate(x, -thick / 2, 0)
    group.add(part(roller, m, 40))
  }
  for (const x of [-2.3, 2.3])
    for (const z of [-depth + 0.06, depth - 0.06]) {
      const leg = new THREE.BoxGeometry(0.06, legs, 0.06)
      leg.translate(x, -thick - legs / 2, z)
      group.add(part(leg, m))
    }
  return group
}

/** The filler: a glass hopper of glaze, a funnel and a feed pipe on top. */
function nozzle(m: Materials) {
  const group = new THREE.Group()
  // Glass: edges only, so the glaze inside shows.
  const glass = new THREE.BoxGeometry(hopper.width, hopper.height, hopper.width)
  glass.translate(0, hopper.bottom + hopper.height / 2, 0)
  group.add(edges(glass, m))
  const funnel = new THREE.CylinderGeometry(0.36, 0.06, 0.5, 4, 1)
  funnel.rotateY(Math.PI / 4).translate(0, nozzleY + 0.25, 0)
  group.add(part(funnel, m))
  const pipe = new THREE.CylinderGeometry(0.05, 0.05, 0.4, 20)
  pipe.translate(0, hopperTop - 0.06 + 0.2, 0)
  group.add(part(pipe, m, 40))

  // The glaze, a block scaled to the hopper's level.
  const inner = hopper.width - 0.04
  const block = new THREE.BoxGeometry(inner, 1, inner).translate(0, 0.5, 0)
  const level = new THREE.Group()
  const fill = new THREE.Mesh(block, m.glaze)
  fill.renderOrder = 2
  level.add(
    fill,
    new THREE.LineSegments(new THREE.EdgesGeometry(block), m.line)
  )
  level.position.y = hopper.bottom + 0.01
  group.add(level)
  const full = hopper.height - 0.08
  const setLevel = (amount: number) => {
    level.scale.y = Math.max(0.001, amount * full)
  }
  const surface = (amount: number) => hopper.bottom + 0.01 + amount * full
  return { group, setLevel, surface }
}

/*
 * The sprinkle shaker, the filler's size and hung a little higher than it
 * (`shakerLift`): a narrow hopper over a bell that flares out to the
 * filler's width, with the same pipe on top. Sprinkles leave the bell and
 * spray outwards as they fall.
 */
const bellWidth = hopper.width
// The hopper keeps its proportion to the bell: about half as wide.
const binWidth = bellWidth * 0.52

function shaker(m: Materials) {
  const group = new THREE.Group()
  const bin = new THREE.BoxGeometry(binWidth, hopper.height, binWidth)
  bin.translate(0, hopper.bottom + hopper.height / 2, 0)
  group.add(part(bin, m))
  // Square in section, rotated so its sides line up with the hopper's.
  const corner = Math.SQRT2
  const bell = new THREE.CylinderGeometry(
    (binWidth / 2) * corner,
    (bellWidth / 2) * corner,
    hopper.bottom - nozzleY,
    4,
    1
  )
  bell.rotateY(Math.PI / 4).translate(0, (nozzleY + hopper.bottom) / 2, 0)
  group.add(part(bell, m))
  const pipe = new THREE.CylinderGeometry(0.05, 0.05, 0.4, 20)
  pipe.translate(0, hopperTop - 0.06 + 0.2, 0)
  group.add(part(pipe, m, 40))
  group.position.set(spacing, shakerLift, 0)
  return group
}

/** An open donut box at the end of the line, its lid hinged back. */
function donutBox(m: Materials) {
  const group = new THREE.Group()
  const { width: w, depth: d, height: h } = box
  const sheet = (
    geometry: THREE.BufferGeometry,
    at: [number, number, number]
  ) => {
    geometry.translate(...at)
    group.add(part(geometry, m, 25, m.sheet))
  }
  // The floor sits a touch above the grid, so it covers it.
  sheet(new THREE.PlaneGeometry(w, d).rotateX(-Math.PI / 2), [0, 0.02, 0])
  sheet(new THREE.PlaneGeometry(d, h).rotateY(Math.PI / 2), [-w / 2, h / 2, 0])
  sheet(new THREE.PlaneGeometry(d, h).rotateY(Math.PI / 2), [w / 2, h / 2, 0])
  sheet(new THREE.PlaneGeometry(w, h), [0, h / 2, -d / 2])
  sheet(new THREE.PlaneGeometry(w, h), [0, h / 2, d / 2])
  // The lid, opened past upright and leaning back on its hinge.
  const lid = new THREE.Group()
  const flap = new THREE.PlaneGeometry(w, d)
    .rotateX(-Math.PI / 2)
    .translate(0, 0, d / 2)
  lid.add(part(flap, m, 25, m.sheet))
  lid.position.set(0, h, -d / 2)
  lid.rotation.x = lidOpen
  group.add(lid)
  group.position.set(box.x, floorY, 0)
  return { group, lid }
}

const reducedMotion = "(prefers-reduced-motion: reduce)"

export function Conveyor({ className }: { className?: string }) {
  const host = React.useRef<HTMLDivElement>(null)

  React.useEffect(() => {
    const element = host.current
    if (!element) return
    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      // Keeps the frame for view-transition snapshots (the theme reveal).
      preserveDrawingBuffer: true,
    })
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2))
    // The canvas covers the whole hero, behind its text, so the floor runs
    // under the titles; the line itself is centred on this element's box.
    const area = element.closest("section") ?? element
    const canvas = renderer.domElement
    canvas.className = "pointer-events-none absolute"
    canvas.style.zIndex = "-1"
    element.prepend(canvas)

    const scene = new THREE.Scene()
    const m = materials()
    scene.add(new THREE.AmbientLight(0xffffff, 1.6))
    const sun = new THREE.DirectionalLight(0xffffff, 2.2)
    sun.position.set(-2, 5, 3)
    scene.add(sun)

    // Isometric: looking down the (1, 1, 1) diagonal.
    const camera = new THREE.OrthographicCamera()
    const target = new THREE.Vector3(1.5, -0.2, 0)
    camera.position.copy(target).add(new THREE.Vector3(10, 10, 10))
    camera.lookAt(target)

    const floor = floorGrid()
    scene.add(floor.mesh)
    scene.add(belt(m))
    const filler = nozzle(m)
    filler.group.position.z = pourZ
    scene.add(filler.group)
    const carton = donutBox(m)
    scene.add(carton.group)
    const sieve = shaker(m)
    scene.add(sieve)

    // The slats on the belt, moved as it travels.
    const slatGeometry = new THREE.BufferGeometry().setFromPoints([
      new THREE.Vector3(0, 0.002, -depth),
      new THREE.Vector3(0, 0.002, depth),
    ])
    const slats = Array.from({ length: 21 }, () => {
      const slat = new THREE.Line(slatGeometry, m.line)
      scene.add(slat)
      return slat
    })

    // Four donuts take turns along the line; a fifth sits in the box, so the
    // one that falls in can vanish the moment it lands on the same spot.
    const donuts = [0, 1, 2, 3].map((n) => {
      const d = donut(m, n + 1)
      scene.add(d.group)
      return d
    })
    const boxed = donut(m, 5)
    boxed.group.position.set(box.x, landY, 0)
    boxed.glaze(1)
    boxed.sprinkle(1e3)
    scene.add(boxed.group)
    const all = [...donuts, boxed]

    // A falling column of glaze, outlined in ink like every other part.
    const column = (radius: number) => {
      const group = new THREE.Group()
      const shape = (by: number) =>
        new THREE.CylinderGeometry(
          radius + by,
          radius + by,
          1,
          16,
          1,
          true
        ).translate(0, -0.5, 0)
      group.add(new THREE.Mesh(shape(0), m.stream))
      group.add(new THREE.Mesh(shape(0.008), m.outline))
      return group
    }
    const stream = column(0.05)
    const feed = column(0.035)
    stream.position.z = feed.position.z = pourZ
    scene.add(stream, feed)

    // Themes write colours in any CSS syntax (oklch included), which three.js
    // can't parse; a 1px canvas paints each one and reads back its sRGB.
    const swatch = document.createElement("canvas").getContext("2d", {
      willReadFrequently: true,
    })!
    swatch.canvas.width = swatch.canvas.height = 1
    const recolour = () => {
      const style = getComputedStyle(element)
      const get = (name: string) => {
        swatch.clearRect(0, 0, 1, 1)
        swatch.fillStyle = style.getPropertyValue(name).trim() || "#000"
        swatch.fillRect(0, 0, 1, 1)
        const [r, g, b] = swatch.getImageData(0, 0, 1, 1).data
        return new THREE.Color().setRGB(
          r / 255,
          g / 255,
          b / 255,
          THREE.SRGBColorSpace
        )
      }
      // Copied in place: the donuts' own materials share these colours.
      const ink = get("--foreground")
      const glaze = get("--brand")
      m.paper.color.copy(get("--background"))
      m.sheet.color.copy(m.paper.color)
      for (const material of [m.line, m.outline]) material.color.copy(ink)
      floor.material.uniforms.color.value.copy(ink)
      m.stream.color.copy(glaze)
      m.glaze.color.copy(glaze)
      m.sprinkles.forEach((material, n) =>
        material.color.copy(get(`--chart-${n + 2}`))
      )
      for (const d of all) {
        d.icing.color.copy(glaze)
        d.icingOutline.color.copy(ink)
      }
    }
    recolour()
    const themeWatch = new MutationObserver(recolour)
    themeWatch.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class", "data-theme", "style"],
    })

    const resize = () => {
      const own = element.getBoundingClientRect()
      const all = area.getBoundingClientRect()
      // Where this element's box sits inside the hero, in CSS pixels.
      const view = { left: own.left - all.left, top: own.top - all.top }
      renderer.setSize(all.width, all.height, false)
      Object.assign(canvas.style, {
        left: `${-view.left}px`,
        top: `${-view.top}px`,
        width: `${all.width}px`,
        height: `${all.height}px`,
      })
      renderer.getDrawingBufferSize(floor.material.uniforms.resolution.value)
      // World units per pixel, with the line centred on this element's box;
      // smaller where the line (about 3.6 units left of its centre and 3.4
      // right, on screen) would run past the hero's edge or under the text.
      const room = all.width - view.left - 16
      const unit = Math.max(
        4.75 / Math.max(own.height, 1),
        9.5 / Math.max(room, 1)
      )
      const cx = Math.max(
        view.left + 3.6 / unit,
        Math.min(view.left + own.width / 2, all.width - 16 - 3.4 / unit)
      )
      const cy = view.top + own.height / 2
      camera.left = -cx * unit
      camera.right = (all.width - cx) * unit
      camera.top = cy * unit
      camera.bottom = -(all.height - cy) * unit
      camera.updateProjectionMatrix()
    }
    resize()
    const observer = new ResizeObserver(resize)
    observer.observe(element)
    observer.observe(area)

    const still = matchMedia(reducedMotion).matches
    // Starts just before the valve opens, with a donut already drawn.
    const stillAt = valveOpen + streamFall + (valveClose - valveOpen) * 0.6
    const start = performance.now() - (drawFrom + drawFor) * (1000 / speed)
    let frame = 0

    const draw = (now: number) => {
      const time = still ? stillAt : ((now - start) / 1000) * speed
      const round = Math.floor(time / cycle)
      const phase = time - round * cycle
      const moved = ease(clamp(phase / move))
      const travel = (round + moved) * spacing
      const holding = phase >= move

      slats.forEach((slat, k) => {
        const x = (k - 10) * 0.3 + mod(travel, 0.3)
        slat.position.x = x
        slat.visible = Math.abs(x) < half - 0.05
      })

      // The glaze: the valve opens, the stream's head falls to the donut,
      // and after the valve shuts its tail falls the same way.
      const open = holding ? phase - valveOpen : -1
      const shut = holding ? phase - valveClose : -1
      const head = open < 0 ? 0 : Math.min(reach, 0.5 * G * open ** 2)
      const tail = shut < 0 ? 0 : 0.5 * G * shut ** 2
      stream.visible = head > tail
      stream.position.y = nozzleY - tail
      stream.scale.y = Math.max(0.001, head - Math.min(tail, reach))
      // The donut is coated by what has reached it so far.
      const coated = clamp(
        (phase - valveOpen - streamFall) / (valveClose - valveOpen)
      )

      // The hopper drains while the valve is open and refills from the
      // pipe above between pours.
      const later = phase < valveOpen ? phase + cycle : phase
      let level: number
      if (later <= valveClose)
        level =
          1 - (1 - low) * clamp((later - valveOpen) / (valveClose - valveOpen))
      else {
        const feedFall = fallTime(hopperTop - 0.06 - filler.surface(low))
        level =
          low +
          (1 - low) *
            clamp((later - feedOpen - feedFall) / (feedClose - feedOpen))
      }
      filler.setLevel(level)
      const outlet = hopperTop - 0.06
      const feedHead = later < feedOpen ? 0 : 0.5 * G * (later - feedOpen) ** 2
      const feedTail =
        later < feedClose ? 0 : 0.5 * G * (later - feedClose) ** 2
      const pool = outlet - filler.surface(level)
      feed.visible = later >= feedOpen && feedTail < pool
      feed.position.y = outlet - feedTail
      feed.scale.y = Math.max(0.001, Math.min(feedHead, pool) - feedTail)

      donuts.forEach((d, j) => {
        // Slot along the line: -1 is being drawn, 0 under the filler, 1 iced,
        // past 1.5 it has left the belt, and from 2 it is in the box.
        const q = mod(round + moved + j + 1, 4) - 1
        const g = d.group
        g.rotation.z = 0
        if (q < 1.5) {
          g.position.set(q * spacing, 0, 0)
          g.visible = true
        } else {
          const fall = phase - move / 2
          g.visible = q < 2 && fall < landTime
          g.position.set(half + leaveSpeed * fall, -0.5 * G * fall ** 2, 0)
          // Tips over the end, and comes down flat.
          g.rotation.z = -0.5 * Math.sin(Math.PI * clamp(fall / landTime))
        }
        // Near a stop (q within a hair of -1 or 0), the half of the move
        // says which cycle it is: early on, the donut that just left the
        // stop is finished; late, the arriving one hasn't started yet.
        const leaving = !holding && phase < move / 2
        const at = (stop: number) => Math.abs(q - stop) < 1e-6
        d.draw(
          !at(-1) || leaving
            ? 1
            : holding
              ? clamp((phase - drawFrom) / drawFor)
              : 0
        )
        d.glaze(!at(0) ? (q > 0 ? 1 : 0) : leaving ? 1 : holding ? coated : 0)
        d.sprinkle(
          !at(1)
            ? q > 1
              ? 1e3
              : -1
            : leaving
              ? 1e3
              : holding
                ? phase - sprinkleFrom
                : -1
        )
      })

      // The shaker jiggles while it lets sprinkles go.
      const shake = clamp((phase - shakeFrom) / (shakeTo - shakeFrom))
      sieve.position.x =
        spacing +
        0.015 * Math.sin((phase - shakeFrom) * 45) * Math.sin(Math.PI * shake)

      // The lid shuts on the donut that just landed; it opens again empty.
      const closed =
        ease(clamp((phase - lidShut[0]) / (lidShut[1] - lidShut[0]))) -
        ease(clamp((phase - lidReopen[0]) / (lidReopen[1] - lidReopen[0])))
      carton.lid.rotation.x = lidOpen * (1 - closed)
      boxed.group.visible = phase >= move / 2 + landTime && phase < lidShut[1]

      renderer.render(scene, camera)

      if (!still) frame = requestAnimationFrame(draw)
    }
    frame = requestAnimationFrame(draw)

    return () => {
      cancelAnimationFrame(frame)
      observer.disconnect()
      themeWatch.disconnect()
      renderer.dispose()
      canvas.remove()
    }
  }, [])

  return (
    <div
      ref={host}
      role="img"
      aria-label="A conveyor belt: plain donuts roll under a nozzle, get glazed and roll on."
      className={`relative ${className ?? ""}`}
      style={{ aspectRatio: "740 / 490" }}
    >
      {/* The title block, as on a drawing sheet. */}
      <div className="conveyor-label absolute inset-s-0 bottom-0 grid grid-cols-2 border">
        <span className="border-e border-b px-2 py-1">GLAZE · DONUT LINE</span>
        <span className="border-b px-2 py-1">REV</span>
        <span className="border-e px-2 py-1">SCALE 1:1</span>
        <span className="px-2 py-1">{__VERSION__}</span>
      </div>
    </div>
  )
}
