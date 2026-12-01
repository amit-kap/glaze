import * as React from "react"
import * as THREE from "three"

/*
 * v2's hero drawing: a donut line drawn like a CAD sheet, in real 3D. Plain
 * donuts ride a conveyor belt, stop under a nozzle, get glazed in the theme's
 * brand colour, and roll on: a plain component in, Glaze on, a finished one
 * out.
 *
 * Three.js with an isometric orthographic camera. Every part is a real mesh
 * filled with the page's background, so it hides what is behind it; edges
 * are drawn twice, solid where visible and dashed where the depth test says
 * they are hidden. The icing is a real surface on the torus, toon-shaded in
 * `--brand`, and the pour reveals it with a clipping plane sliding down.
 */

// World units: x along the belt, y up, z across it.
const half = 3
const depth = 0.6
const thick = 0.14
const spacing = 2
const R = 0.36
const r = 0.13
const nozzleY = 1.55

// One cycle: the belt moves one spacing, then holds while the glaze pours.
const cycle = 6.5
const move = 2.2
const pourFrom = 2.6
const pourFor = 2.8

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

/** Materials shared by every part, recoloured when the theme changes. */
function materials() {
  return {
    // Fills the parts with the page colour so they hide what's behind.
    paper: new THREE.MeshBasicMaterial({
      polygonOffset: true,
      polygonOffsetFactor: 1,
      polygonOffsetUnits: 1,
    }),
    line: new THREE.LineBasicMaterial(),
    hidden: new THREE.LineDashedMaterial({
      dashSize: 0.05,
      gapSize: 0.05,
      transparent: true,
      opacity: 0.35,
      depthFunc: THREE.GreaterDepth,
      depthWrite: false,
    }),
    // The outline round curved parts: their back faces, slightly bigger.
    outline: new THREE.MeshBasicMaterial({ side: THREE.BackSide }),
    grid: new THREE.LineBasicMaterial({ transparent: true, opacity: 0.12 }),
    stream: new THREE.MeshBasicMaterial(),
  }
}

type Materials = ReturnType<typeof materials>

/** A part: its fill, its visible edges and its hidden edges. */
function part(geometry: THREE.BufferGeometry, m: Materials, angle = 25) {
  const group = new THREE.Group()
  group.add(new THREE.Mesh(geometry, m.paper))
  const edges = new THREE.EdgesGeometry(geometry, angle)
  group.add(new THREE.LineSegments(edges, m.line))
  const hidden = new THREE.LineSegments(edges, m.hidden)
  hidden.renderOrder = 1
  hidden.computeLineDistances()
  group.add(hidden)
  return group
}

/** A line drawn solid where seen and dashed where hidden. */
function lines(geometry: THREE.BufferGeometry, m: Materials) {
  const group = new THREE.Group()
  group.add(new THREE.Line(geometry, m.line))
  const hidden = new THREE.Line(geometry, m.hidden)
  hidden.renderOrder = 1
  hidden.computeLineDistances()
  group.add(hidden)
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

function donut(m: Materials) {
  const group = new THREE.Group()
  const torus = new THREE.TorusGeometry(R, r, 32, 96)
    .rotateX(Math.PI / 2)
    .translate(0, r, 0)
  group.add(new THREE.Mesh(torus, m.paper))
  group.add(new THREE.Mesh(inflate(torus, 0.008), m.outline))
  // Construction circles: the crest and both equators.
  group.add(lines(circle(R, 2 * r), m))
  group.add(lines(circle(R + r, r), m))
  group.add(lines(circle(R - r, r), m))
  // The icing has its own materials, so each donut is revealed on its own.
  const cut = new THREE.Plane(new THREE.Vector3(0, 1, 0), -10)
  // Drawn after the hidden lines (as "transparent", the last pass), so the
  // dashed lines behind the icing don't show through it.
  const icing = new THREE.MeshToonMaterial({
    clippingPlanes: [cut],
    transparent: true,
  })
  const icingOutline = new THREE.MeshBasicMaterial({
    side: THREE.BackSide,
    clippingPlanes: [cut],
    transparent: true,
  })
  const shape = icingGeometry()
  const coat = new THREE.Mesh(shape, icing)
  const rim = new THREE.Mesh(inflate(shape, 0.008), icingOutline)
  coat.renderOrder = rim.renderOrder = 2
  group.add(coat, rim)
  return { group, cut, icing, icingOutline }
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
      const leg = new THREE.BoxGeometry(0.06, 0.7, 0.06)
      leg.translate(x, -thick - 0.35, z)
      group.add(part(leg, m))
    }
  return group
}

function nozzle(m: Materials) {
  const group = new THREE.Group()
  const box = new THREE.BoxGeometry(0.52, 0.5, 0.52)
  box.translate(0, nozzleY + 0.55, 0)
  group.add(part(box, m))
  const funnel = new THREE.CylinderGeometry(0.36, 0.07, 0.3, 4, 1)
  funnel.rotateY(Math.PI / 4).translate(0, nozzleY + 0.15, 0)
  group.add(part(funnel, m))
  return group
}

const reducedMotion = "(prefers-reduced-motion: reduce)"

const callouts = ["<Donut />", 'data-theme="glaze"', "--brand"]

export function Conveyor({ className }: { className?: string }) {
  const host = React.useRef<HTMLDivElement>(null)
  const labels = React.useRef<(SVGGElement | null)[]>([])

  React.useEffect(() => {
    const element = host.current
    if (!element) return
    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      // Keeps the frame for view-transition snapshots (the theme reveal).
      preserveDrawingBuffer: true,
    })
    renderer.localClippingEnabled = true
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2))
    renderer.domElement.className = "absolute inset-0 size-full"
    element.prepend(renderer.domElement)

    const scene = new THREE.Scene()
    const m = materials()
    scene.add(new THREE.AmbientLight(0xffffff, 1.6))
    const sun = new THREE.DirectionalLight(0xffffff, 2.2)
    sun.position.set(-2, 5, 3)
    scene.add(sun)

    // Isometric: looking down the (1, 1, 1) diagonal.
    const camera = new THREE.OrthographicCamera()
    camera.position.set(10, 10, 10)
    camera.lookAt(0, 0.2, 0)

    const grid = new THREE.GridHelper(14, 35)
    grid.material = m.grid
    grid.position.y = -thick - 0.7
    scene.add(grid)
    scene.add(belt(m))
    scene.add(nozzle(m))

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

    const donuts = [0, 1, 2].map(() => {
      const d = donut(m)
      scene.add(d.group)
      return d
    })

    const stream = new THREE.Mesh(
      new THREE.CylinderGeometry(0.05, 0.05, 1, 16).translate(0, -0.5, 0),
      m.stream
    )
    stream.position.y = nozzleY
    scene.add(stream)

    // Themes write colours in any CSS syntax (oklch included), which three.js
    // can't parse; a 1px canvas paints each one and reads back its sRGB.
    const swatch = document.createElement("canvas").getContext("2d", {
      willReadFrequently: true,
    })!
    swatch.canvas.width = swatch.canvas.height = 1
    let fade: [THREE.Color, THREE.Color, THREE.Color][] = []
    let fadeStart = -Infinity
    const FADE = 600
    const stepFade = (now: number) => {
      const t = clamp((now - fadeStart) / FADE)
      if (t >= 1 && fadeStart === -Infinity) return
      const e = t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2
      for (const [color, from, to] of fade) color.copy(from).lerp(to, e)
      if (t >= 1) fadeStart = -Infinity
    }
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
      const ink = get("--foreground")
      const glaze = get("--brand")
      const targets: [THREE.Color, THREE.Color][] = [
        [m.paper.color, get("--background")],
        [m.line.color, ink],
        [m.hidden.color, ink],
        [m.outline.color, ink],
        [m.grid.color, ink],
        [m.stream.color, glaze],
        ...donuts.flatMap((d): [THREE.Color, THREE.Color][] => [
          [d.icing.color, glaze],
          [d.icingOutline.color, ink],
        ]),
      ]
      // During a theme change the drawing eases to its new colours with the
      // rest of the page; otherwise it takes them at once.
      const easing =
        document.documentElement.classList.contains("theme-transition") &&
        !matchMedia(reducedMotion).matches
      fade = targets.map(([color, to]) => [color, color.clone(), to])
      fadeStart = easing ? performance.now() : -Infinity
      if (!easing) for (const [color, to] of targets) color.copy(to)
      const theme = labels.current[1]?.querySelector("text")
      if (theme)
        theme.textContent = `data-theme="${document.documentElement.dataset.theme}"`
      const value = labels.current[2]?.querySelector("text")
      if (value)
        value.textContent = `--brand: ${style.getPropertyValue("--brand").trim()}`
    }
    recolour()
    const themeWatch = new MutationObserver(recolour)
    themeWatch.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class", "data-theme", "style"],
    })

    const view = { width: 1, height: 1 }
    const resize = () => {
      const { width, height } = element.getBoundingClientRect()
      view.width = width
      view.height = height
      renderer.setSize(width, height, false)
      const span = 4.4
      const aspect = width / height
      camera.left = (-span * aspect) / 2
      camera.right = (span * aspect) / 2
      camera.top = span / 2
      camera.bottom = -span / 2
      camera.updateProjectionMatrix()
    }
    resize()
    const observer = new ResizeObserver(resize)
    observer.observe(element)

    const place = (
      index: number,
      at: [number, number, number],
      dx: number,
      dy: number,
      opacity: number
    ) => {
      const group = labels.current[index]
      if (!group) return
      const v = new THREE.Vector3(...at).project(camera)
      const x = (v.x + 1) * 0.5 * view.width
      const y = (1 - v.y) * 0.5 * view.height
      const side = dx > 0 ? 1 : -1
      const [dot, leader, text] = Array.from(group.children)
      dot.setAttribute("cx", String(x))
      dot.setAttribute("cy", String(y))
      leader.setAttribute("d", `M${x} ${y}l${dx} ${dy}h${side * 12}`)
      text.setAttribute("x", String(x + dx + side * 16))
      text.setAttribute("y", String(y + dy + 4))
      text.setAttribute("text-anchor", side > 0 ? "start" : "end")
      group.setAttribute("opacity", String(opacity))
    }

    const still = matchMedia(reducedMotion).matches
    const start = performance.now() - pourFrom * 1000
    let frame = 0

    const draw = (now: number) => {
      const time = still ? pourFrom + pourFor * 0.6 : (now - start) / 1000
      const round = Math.floor(time / cycle)
      const phase = time - round * cycle
      const travel = (round + ease(clamp(phase / move))) * spacing
      const holding = phase > move
      const pour = holding ? clamp((phase - pourFrom) / pourFor) : 0

      slats.forEach((slat, k) => {
        const x = (k - 10) * 0.3 + mod(travel, 0.3)
        slat.position.x = x
        slat.visible = Math.abs(x) < half - 0.05
      })

      donuts.forEach((d, j) => {
        const x =
          mod(travel + j * spacing + 1.5 * spacing, 3 * spacing) - 1.5 * spacing
        d.group.position.x = x
        d.group.visible = Math.abs(x) < half - 0.4
        const glaze = x > 0.01 ? 1 : x < -0.01 ? 0 : pour
        // Shows the icing above the cut, which slides down as it pours.
        d.cut.constant = glaze === 0 ? -10 : -(2 * r + 0.05 - glaze * 0.6)
      })

      const reach = nozzleY - 2 * r
      stream.visible = pour > 0 && pour < 1
      stream.scale.y = reach * clamp(pour * 4)
      stream.position.y = nozzleY - reach * clamp((pour - 0.8) * 5)

      stepFade(performance.now())
      renderer.render(scene, camera)

      const shown = clamp((phase - move) / 0.4) * clamp((cycle - phase) / 0.3)
      place(0, [-spacing, 2 * r, 0], -40, -70, still ? 1 : shown)
      place(1, [-0.26, nozzleY + 0.8, -0.26], 50, -40, 1)
      place(2, [spacing, 2 * r, 0], 50, -60, still ? 1 : shown)

      if (!still) frame = requestAnimationFrame(draw)
    }
    frame = requestAnimationFrame(draw)

    return () => {
      cancelAnimationFrame(frame)
      observer.disconnect()
      themeWatch.disconnect()
      renderer.dispose()
      renderer.domElement.remove()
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
      <svg className="pointer-events-none absolute inset-0 size-full overflow-visible">
        {callouts.map((label, index) => (
          <g
            key={label}
            ref={(node) => {
              labels.current[index] = node
            }}
            opacity="0"
          >
            <circle r="2" className="conveyor-dot" />
            <path className="conveyor-thin" />
            <text className="conveyor-label">{label}</text>
          </g>
        ))}
      </svg>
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
