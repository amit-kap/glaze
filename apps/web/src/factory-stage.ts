import * as React from "react"
import * as THREE from "three"

import type { Kit } from "./factory-machines"
import type { Palette } from "./factory-materials"
import { PACE } from "./factory-motion"

/*
 * What the scenes below the hero share. Each stands on the page's own ground,
 * is made when it is about to be seen, runs only while it is on screen, and is
 * a still with reduced motion.
 */

/** Which way the light comes from: upper left, in front. */
export const KEY = new THREE.Vector3(-0.55, 0.72, 0.45).normalize()

/** A transparent canvas that fills `host`, or null without WebGL. */
export function canvasIn(host: HTMLElement) {
  let renderer: THREE.WebGLRenderer
  try {
    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true })
  } catch {
    return null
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
  })
  host.append(canvas)
  return renderer
}

/** The light every scene has, over an area `size` units wide round `at`. */
export function sunlight(
  size: number,
  at = new THREE.Vector3(),
  detail = 1024
) {
  const sun = new THREE.DirectionalLight(0xffffff, 1)
  sun.target.position.copy(at)
  sun.position.copy(at).addScaledVector(KEY, size * 2)
  sun.castShadow = true
  sun.shadow.mapSize.set(detail, detail)
  const half = size / 2
  Object.assign(sun.shadow.camera, {
    ...{ left: -half, right: half, top: half, bottom: -half },
    ...{ near: 1, far: size * 4 },
  })
  sun.shadow.bias = -0.001
  sun.shadow.normalBias = 0.03
  return sun
}

const groundVertex = /* glsl */ `
  #include <common>
  #include <shadowmap_pars_vertex>
  varying vec3 vAt;
  void main() {
    #include <beginnormal_vertex>
    #include <defaultnormal_vertex>
    #include <begin_vertex>
    #include <project_vertex>
    #include <worldpos_vertex>
    #include <shadowmap_vertex>
    vAt = position;
  }
`

const groundFragment = /* glsl */ `
  uniform vec3 pool;
  uniform vec3 page;
  uniform vec3 shade;
  uniform float strength;
  uniform vec4 spot;
  varying vec3 vAt;
  #include <common>
  #include <lights_pars_begin>
  #include <shadowmap_pars_fragment>
  #include <shadowmask_pars_fragment>
  // 1 on every other tile, its edges smoothed.
  float tiles(vec2 p) {
    vec2 w = max(fwidth(p), 1e-4);
    vec2 i = 2.0 * (abs(fract((p - 0.5 * w) * 0.5) - 0.5)
      - abs(fract((p + 0.5 * w) * 0.5) - 0.5)) / w;
    return 0.5 - 0.5 * i.x * i.y;
  }
  void main() {
    float on = 0.0;
    vec3 c = pool;
    if (spot.z > 0.0) {
      float d = length((vAt.xz - spot.xy) / spot.zw);
      on = 1.0 - smoothstep(1.0 - fwidth(d), 1.0, d);
      c = mix(pool, page, tiles(vAt.xz / 2.3) * 0.26);
    }
    float dim = getShadowMask() < 0.5 ? strength : 0.0;
    // The shadow lies on the light, or straight on the page.
    float a = on + dim * (1.0 - on);
    gl_FragColor = vec4(mix(mix(c, shade, dim), shade, a > 0.0 ? dim * (1.0 - on) / a : 0.0), a);
    #include <colorspace_fragment>
  }
`

/**
 * The floor at y = 0: shadows on the page itself and, if there is a `spot`
 * (its middle and radii in x and z), a tiled pool of light like the hero's.
 */
export function ground(
  kit: Kit,
  size: number,
  { spot, strength = 0.42 }: { spot?: THREE.Vector4; strength?: number } = {}
) {
  const uniforms = {
    ...THREE.UniformsUtils.clone(THREE.UniformsLib.lights),
    pool: { value: new THREE.Color() },
    page: { value: new THREE.Color() },
    shade: { value: new THREE.Color() },
    strength: { value: strength },
    spot: { value: spot ?? new THREE.Vector4() },
  }
  const material = new THREE.ShaderMaterial({
    lights: true,
    uniforms,
    transparent: true,
    depthWrite: false,
    vertexShader: groundVertex,
    fragmentShader: groundFragment,
  })
  kit.m.onPaint(() => {
    const room = kit.m.room()
    uniforms.pool.value.copy(kit.m.color(room.pool))
    uniforms.page.value.copy(kit.m.color(room.page))
    uniforms.shade.value.copy(kit.m.outline("near")).multiplyScalar(0.35)
  })
  const plane = new THREE.PlaneGeometry(size, size).rotateX(-Math.PI / 2)
  const mesh = new THREE.Mesh(kit.own(plane), material)
  mesh.receiveShadow = true
  mesh.renderOrder = -1
  return mesh
}

export type Lens = {
  at: THREE.Vector3
  pitch: number
  /** Pixels to one unit. */
  unit: number
  /** Where `at` is in the frame, in pixels from its top left. */
  x: number
  y: number
}

// A very long lens, so that what is far off to the side is not seen from there.
const FOV = 5

export const longLens = () => new THREE.PerspectiveCamera(FOV, 1, 20, 2000)

/** Aims a long lens for a frame of this size, in pixels. */
export function aim(
  camera: THREE.PerspectiveCamera,
  width: number,
  height: number,
  { at, pitch, unit, x, y }: Lens
) {
  const far = height / (2 * Math.tan(THREE.MathUtils.degToRad(FOV) / 2) * unit)
  camera.aspect = width / height
  camera.near = far * 0.4
  camera.far = far * 1.8
  camera.position
    .set(0, Math.sin(pitch), Math.cos(pitch))
    .multiplyScalar(far)
    .add(at)
  camera.lookAt(at)
  camera.setViewOffset(
    ...([width, height, width / 2 - x, height / 2 - y, width, height] as const)
  )
  camera.updateProjectionMatrix()
  camera.updateMatrixWorld()
}

/**
 * Calls `draw` for every frame while `host` is on screen, and once whenever its
 * size or the theme changes. `resize` gets the size in pixels and the pixel ratio.
 */
export function play(
  host: HTMLElement,
  {
    start = 0,
    still = start,
    resize,
    recolour,
    draw,
  }: {
    start?: number
    /** The moment shown with reduced motion. */
    still?: number
    resize(width: number, height: number, ratio: number): void
    recolour(): void
    draw(time: number, by: number): void
  }
) {
  const reduced = matchMedia("(prefers-reduced-motion: reduce)")
  let time = reduced.matches ? still : start
  let seen = false
  let frozen = false
  let sized = false
  let last = 0
  let frame = 0
  const once = () => sized && draw(time, 0)
  const tick = (now: number) => {
    const by = PACE * Math.min(0.1, (now - last) / 1000)
    last = now
    time += by
    draw(time, by)
    frame = requestAnimationFrame(tick)
  }
  const run = () => {
    cancelAnimationFrame(frame)
    if (reduced.matches && !frozen) time = still
    if (reduced.matches || frozen) return once()
    if (!seen) return
    last = performance.now()
    frame = requestAnimationFrame(tick)
  }
  const resized = new ResizeObserver(() => {
    const { width, height } = host.getBoundingClientRect()
    if (!width || !height) return
    sized = true
    resize(width, height, Math.min(devicePixelRatio, 2))
    once()
  })
  // On a busy page several changes come at once: the last one holds.
  const watched = new IntersectionObserver((changes) => {
    seen = changes.at(-1)!.isIntersecting
    run()
  })
  const themed = new MutationObserver(() => {
    recolour()
    once()
  })
  recolour()
  resized.observe(host)
  watched.observe(host)
  themed.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["class", "data-theme"],
  })
  reduced.addEventListener("change", run)
  return {
    now: () => time,
    /** Draws once more, for a change while it stands still. */
    redraw: once,
    /** Jumps to a moment and goes on from there. */
    jump(to: number) {
      time = to
      once()
    },
    /** Stops at a moment, to look at it; without one it runs again. */
    show(moment?: number) {
      frozen = moment !== undefined
      if (moment !== undefined) time = moment
      run()
    },
    stop() {
      cancelAnimationFrame(frame)
      resized.disconnect()
      watched.disconnect()
      themed.disconnect()
      reduced.removeEventListener("change", run)
    },
  }
}

/** Ink is measured on a scene of 52 pixels to a unit. */
export const inkFor = (m: Palette, unit: number, ratio: number) =>
  m.setInkScale(ratio * THREE.MathUtils.clamp(unit / 52, 0.5, 1.35))

export type Scene = {
  dispose(): void
  /** Stops at a moment, for scripts that look at one. */
  show?(moment?: number): void
}

/**
 * Makes a scene in an element once it is within a screen of being seen. `make`
 * loads the scene's code, so none of it is in the page's first load.
 */
export function useScene<T extends Scene>(
  name: string,
  make: (host: HTMLElement) => Promise<T | null>
) {
  const host = React.useRef<HTMLDivElement>(null)
  const scene = React.useRef<T>(null)
  React.useEffect(() => {
    let gone = false
    const near = new IntersectionObserver(
      (changes) => {
        if (!changes.some((change) => change.isIntersecting)) return
        near.disconnect()
        void make(host.current!).then((made) => {
          if (gone) return made?.dispose()
          scene.current = made
          // Lets a script look at one moment: factoryScenes.belt.show(2).
          const all = ((window as { factoryScenes?: object }).factoryScenes ??=
            {})
          Object.assign(all, { [name]: made })
        })
      },
      { rootMargin: "100% 0px" }
    )
    near.observe(host.current!)
    return () => {
      gone = true
      near.disconnect()
      scene.current?.dispose()
      scene.current = null
    }
  }, [name, make])
  return [host, scene] as const
}
