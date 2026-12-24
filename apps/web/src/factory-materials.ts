import * as THREE from "three"

/*
 * The factory's look: flat three-tone toon materials, an ink outline of even
 * width, and every colour worked out from the theme.
 */

/** sRGB 0..1, the space the tones are mixed in. */
export type Rgb = [number, number, number]

export const hex = (value: string): Rgb => [
  parseInt(value.slice(1, 3), 16) / 255,
  parseInt(value.slice(3, 5), 16) / 255,
  parseInt(value.slice(5, 7), 16) / 255,
]

export const blend = (a: Rgb, b: Rgb, t: number): Rgb => [
  a[0] + (b[0] - a[0]) * t,
  a[1] + (b[1] - a[1]) * t,
  a[2] + (b[2] - a[2]) * t,
]

const luma = (c: Rgb) => 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]

export type Role =
  | "metal"
  | "frame"
  | "rubber"
  | "slat"
  | "leg"
  | "box"
  | "boxInside"
  | "table"
  | "counter"
  | "trim"
  | "door"
  | "paint"
  | "sack"
  | "glow"
  | "ember"
  | "sky"
  | "skyline"
  | "moon"
  | "pipe"
  | "dough"
  | "glaze"
  | "glazeShine"
  | "glazeShade"
  | "glassBack"
  | "glassMark"
  | "sprinkleYellow"
  | "sprinkleRed"
  | "sprinkleLavender"
  | "sprinkleWhite"
  | "steam"
  | "fume"

type Tones = [dark: Rgb, base: Rgb, light: Rgb]

/** Where the light's strength steps from dark to base and base to light. */
const cuts: Partial<Record<Role, [number, number]>> = {
  dough: [0.3, 0.9],
  // No light step: its shine is the pale shapes drawn on it.
  glaze: [0.28, 1.01],
  rubber: [0.3, 0.99],
  table: [0.3, 0.99],
  // Its top is lit, its edge is not, all the way round.
  counter: [0.705, 1.01],
  sprinkleYellow: [0.4, 0.94],
  sprinkleRed: [0.4, 0.94],
  sprinkleLavender: [0.4, 0.94],
  sprinkleWhite: [0.4, 0.94],
  steam: [0.02, 0.72],
  fume: [0.02, 0.72],
}

/**
 * Room, outline and every material's three tones, from the theme's colours:
 * machines run from `ink` to `light`, and lines go from `ink` towards `night`.
 */
function palette(
  background: Rgb,
  ink: Rgb,
  brand: Rgb,
  // A lilac that lifts the indigo family without greying it.
  light = hex("#a78bf0"),
  night = hex("#14003a")
) {
  const white: Rgb = [1, 1, 1]
  // Light themes have a pale brand ink on some flavours: keep a deep accent.
  const deep =
    Math.abs(luma(ink) - luma(background)) < 0.06 && luma(background) > 0.5
      ? blend(ink, hex("#370277"), 0.8)
      : ink
  const tone = (t: number) => blend(deep, light, t)
  const set = (t: number, spread = 0.2): Tones => [
    tone(t - spread),
    tone(t),
    tone(t + spread * 1.25),
  ]
  const flat = (c: Rgb): Tones => [c, c, c]
  const outline =
    luma(deep) < 0.5
      ? blend(deep, night, 0.25)
      : blend(background, hex("#000000"), 0.4)
  // The line round something small lying on the glaze: softer than ink.
  const seam = blend(brand, deep, 0.72)

  const roles: Record<Role, Tones> = {
    metal: set(0.44, 0.22),
    frame: set(0.38, 0.2),
    rubber: set(0.13, 0.09),
    slat: set(0.3, 0.1),
    leg: set(0.24, 0.16),
    pipe: set(0.56, 0.22),
    box: set(0.82, 0.22),
    boxInside: set(0.6, 0.16),
    table: set(0.27, 0.14),
    counter: set(0.46, 0.13),
    trim: set(0.2, 0.1),
    door: set(0.3, 0.14),
    // The scooter, labels and anything else in the brand's own colour.
    paint: [
      blend(brand, deep, 0.4),
      blend(brand, deep, 0.08),
      blend(brand, white, 0.38),
    ],
    sack: set(0.74, 0.24),
    glow: flat(hex("#ffdc9f")),
    ember: flat(hex("#f0955f")),
    sky: flat(tone(0.36)),
    skyline: flat(tone(0.1)),
    moon: flat(blend(brand, white, 0.7)),
    dough: [hex("#ac725c"), hex("#e1a259"), hex("#f3d7b4")],
    glaze: [blend(brand, deep, 0.24), brand, blend(brand, white, 0.42)],
    glazeShine: flat(blend(brand, white, 0.62)),
    // Under a sprinkle.
    glazeShade: flat(blend(brand, deep, 0.36)),
    glassBack: [tone(0.02), tone(0.14), tone(0.24)],
    glassMark: flat(blend(tone(1), white, 0.55)),
    sprinkleYellow: [hex("#cf9a45"), hex("#f6df7a"), hex("#fff8d6")],
    sprinkleRed: [hex("#9d2169"), hex("#e2437d"), hex("#ffa3c0")],
    sprinkleLavender: [hex("#7c49b0"), hex("#bf84dc"), hex("#ecd2f8")],
    sprinkleWhite: [hex("#bba4e6"), hex("#f7f1ff"), hex("#ffffff")],
    steam: [
      tone(0.94),
      blend(tone(1), white, 0.5),
      blend(tone(1), white, 0.86),
    ],
    // Steam that passes behind the words.
    fume: set(0.66, 0.2),
  }
  // A pale page needs far less accent to stay quiet behind the text, and a
  // shadow darker than its floor.
  const pale = luma(background) > 0.5
  const k = pale ? 0.35 : 1
  const room = {
    // The left wall, in shade: close to the page, for the words on it.
    side: blend(background, deep, 0.16 * k),
    sideDado: blend(background, deep, 0.34 * k),
    trim: blend(background, deep, 0.8 * k),
    wall: blend(background, deep, 0.36 * k),
    dado: blend(background, deep, 0.52 * k),
    floor: blend(background, deep, 0.42 * k),
    pool: blend(background, deep, 0.95 * k),
    shadow: blend(background, deep, pale ? 0.42 : 0.06),
    page: background,
  }
  return { roles, room, outline, seam }
}

export const color = (c: Rgb) =>
  new THREE.Color().setRGB(c[0], c[1], c[2], THREE.SRGBColorSpace)

/**
 * A shape that moves as it is drawn: GLSL with a function
 * `void deform(inout vec3 at, inout vec3 side)`, for a point and its normal,
 * and whatever that reads.
 */
export type Deform = {
  id: string
  glsl: string
  uniforms: Record<string, THREE.IUniform>
}

const rigid = "void deform(inout vec3 at, inout vec3 side) {}"

const toonVertex = (deform = rigid) => /* glsl */ `
  #include <common>
  #include <shadowmap_pars_vertex>
  varying vec3 vNormalWorld;
  varying vec3 vWorld;
  ${deform}
  void main() {
    #include <beginnormal_vertex>
    #include <begin_vertex>
    deform(transformed, objectNormal);
    #include <defaultnormal_vertex>
    #include <project_vertex>
    #include <worldpos_vertex>
    #include <shadowmap_vertex>
    vNormalWorld = normalize((vec4(transformedNormal, 0.0) * viewMatrix).xyz);
    vec4 spot = vec4(transformed, 1.0);
    #ifdef USE_INSTANCING
      spot = instanceMatrix * spot;
    #endif
    vWorld = (modelMatrix * spot).xyz;
  }
`

/**
 * Colours a shape by where in the scene it is, in place of its role: `dye` gets
 * the point, and its dark, base and light tones and its shine to change.
 */
export type Dye = {
  id: string
  glsl: string
  uniforms: Record<string, THREE.IUniform>
}

export const undyed =
  "void dye(vec3 at, inout vec3 low, inout vec3 mid, inout vec3 high, inout vec3 shine) {}"

const toonFragment = (dye = undyed) => /* glsl */ `
  uniform vec3 dark;
  uniform vec3 base;
  uniform vec3 light;
  uniform vec3 key;
  uniform vec2 cuts;
  uniform vec3 edge;
  uniform float line;
  varying vec3 vNormalWorld;
  varying vec3 vWorld;
  #include <common>
  #include <lights_pars_begin>
  #include <shadowmap_pars_fragment>
  #include <shadowmask_pars_fragment>
  // A hard step at cut, one pixel soft.
  float over(float cut, float x) {
    return clamp((x - cut) / max(fwidth(x), 1e-4) + 0.5, 0.0, 1.0);
  }
  ${dye}
  void main() {
    vec3 n = normalize(vNormalWorld);
    if (!gl_FrontFacing) n = -n;
    float d = dot(n, key);
    vec3 low = dark;
    vec3 mid = base;
    vec3 high = light;
    vec3 shine = light;
    dye(vWorld, low, mid, high, shine);
    vec3 tone = mix(mix(low, mid, over(cuts.x, d)), high, over(cuts.y, d));
    #ifdef SHADOWED
      if (getShadowMask() < 0.5) tone = low;
    #endif
    #ifdef EDGED
      // Pixels in from the silhouette, on a round shape.
      float facing = dot(n, normalize(cameraPosition - vWorld));
      float px = 0.5 * facing / max(length(vec2(dFdx(facing), dFdy(facing))), 1e-5);
      tone = mix(edge, tone, clamp(px - line + 0.5, 0.0, 1.0));
    #endif
    gl_FragColor = vec4(tone, 1.0);
    #include <colorspace_fragment>
  }
`

/*
 * The inverted hull: back faces pushed out a fixed number of pixels. `clip` is
 * the vertex on screen and `view` its outward direction in view space.
 */
export const inkGlsl = /* glsl */ `
  uniform float width;
  uniform vec2 resolution;
  vec4 inked(vec4 clip, vec3 view) {
    vec2 dir = (projectionMatrix * vec4(view, 0.0)).xy * resolution;
    float len = length(dir);
    // A normal pointing at or away from the eye has no steady direction on
    // screen: its push eases to nothing, so no ink spikes out there.
    float side = smoothstep(0.0, 0.35, len / (projectionMatrix[1][1] * resolution.y));
    if (len > 1e-5) clip.xy += dir / len * side * width * 2.0 / resolution * clip.w;
    // Set back a touch, so a hull under another surface never speckles it.
    clip.z += 0.0007 * clip.w;
    return clip;
  }
`

const inkVertex = (deform = rigid) => /* glsl */ `
  attribute vec3 hull;
  ${inkGlsl}
  ${deform}
  void main() {
    vec3 at = position;
    vec3 side = hull;
    deform(at, side);
    vec4 spot = vec4(at, 1.0);
    #ifdef USE_INSTANCING
      spot = instanceMatrix * spot;
      side = mat3(instanceMatrix) * side;
    #endif
    vec4 clip = projectionMatrix * modelViewMatrix * spot;
    gl_Position = inked(clip, normalize(mat3(modelViewMatrix) * side));
  }
`

export const inkFragment = /* glsl */ `
  uniform vec3 ink;
  void main() {
    gl_FragColor = vec4(ink, 1.0);
    #include <colorspace_fragment>
  }
`

type Look = {
  shadowed?: boolean
  edged?: boolean
  many?: boolean
  deform?: Deform
  dye?: Dye
}

/** Depth of a thing: how far it fades into the room and how heavy its ink is. */
export type Depth = "near" | "mid" | "far"

const haze: Record<Depth, number> = { near: 0, mid: 0.16, far: 0.4 }
// Pixels of ink on a 900px tall frame.
const inkWidth: Record<Depth, number> = { near: 3, mid: 2.3, far: 1.7 }

/**
 * The colours in an element's custom properties. Themes write them in any CSS
 * syntax (oklch included), which three.js can't parse; a 1px canvas paints each
 * one and reads it back.
 */
export function coloursOf(element: HTMLElement) {
  const swatch = document.createElement("canvas").getContext("2d", {
    willReadFrequently: true,
  })!
  swatch.canvas.width = swatch.canvas.height = 1
  const style = getComputedStyle(element)
  const has = (name: string) => style.getPropertyValue(name).trim()
  const get = (name: string, fallback: string): Rgb => {
    swatch.fillStyle = fallback
    swatch.fillStyle = has(name) || fallback
    swatch.fillRect(0, 0, 1, 1)
    const [r, g, b] = swatch.getImageData(0, 0, 1, 1).data
    return [r / 255, g / 255, b / 255]
  }
  return { has, get }
}

export function createPalette(key: THREE.Vector3) {
  const made = new Map<string, THREE.ShaderMaterial>()
  const repaint: (() => void)[] = []
  let current = palette(hex("#14042e"), hex("#370277"), hex("#fe6ccb"))
  const resolution = new THREE.Vector2(1, 1)
  // Device pixels per CSS pixel of ink at the current frame size.
  let inkScale = 1
  const widths: { uniform: { value: number }; px: number }[] = []

  function cached(id: string, build: () => THREE.ShaderMaterial) {
    let material = made.get(id)
    if (!material) {
      material = build()
      made.set(id, material)
    }
    return material
  }

  /**
   * A toon material for a role. `shadowed` ones take cast shadows; `edged` ones
   * draw their own outline, for things that touch, where hulls hide each other.
   * `many` is for shapes drawn in numbers: they need a program of their own.
   */
  function toon(
    role: Role,
    depth: Depth = "near",
    { shadowed = false, edged = false, many = false, deform, dye }: Look = {}
  ) {
    const id = `${role}:${depth}:${shadowed}:${edged}:${many}:${deform?.id}:${dye?.id}`
    return cached(id, () => {
      const uniforms = {
        ...THREE.UniformsUtils.clone(THREE.UniformsLib.lights),
        ...deform?.uniforms,
        ...dye?.uniforms,
        dark: { value: new THREE.Color() },
        base: { value: new THREE.Color() },
        light: { value: new THREE.Color() },
        key: { value: key },
        cuts: { value: new THREE.Vector2(...(cuts[role] ?? [0.3, 0.86])) },
        edge: { value: new THREE.Color() },
        line: { value: 1 },
      }
      const material = new THREE.ShaderMaterial({
        uniforms,
        vertexShader: toonVertex(deform?.glsl),
        fragmentShader: toonFragment(dye?.glsl),
        lights: true,
        defines: {
          ...(shadowed && { SHADOWED: "" }),
          ...(edged && { EDGED: "" }),
        },
      })
      const paint = () => {
        const tones = current.roles[role]
        const into = [uniforms.dark, uniforms.base, uniforms.light]
        into.forEach((u, i) =>
          u.value.copy(color(blend(tones[i], current.room.floor, haze[depth])))
        )
        uniforms.edge.value.copy(color(blend(tones[0], current.outline, 0.8)))
      }
      paint()
      repaint.push(paint)
      if (edged) {
        const px = inkWidth[depth] * 0.4
        widths.push({ uniform: uniforms.line, px })
        uniforms.line.value = px * inkScale
      }
      return material
    })
  }

  /** The outline's material at a depth, or a thinner, thicker or softer one. */
  function ink(
    depth: Depth = "near",
    weight = 1,
    { soft = false, many = false, deform }: Look & { soft?: boolean } = {}
  ) {
    const id = `ink:${depth}:${weight}:${soft}:${many}:${deform?.id}`
    return cached(id, () => {
      const uniforms = {
        ...deform?.uniforms,
        ink: { value: new THREE.Color() },
        width: { value: 1 },
        resolution: { value: resolution },
      }
      const material = new THREE.ShaderMaterial({
        uniforms,
        vertexShader: inkVertex(deform?.glsl),
        fragmentShader: inkFragment,
        side: THREE.BackSide,
      })
      const paint = () =>
        uniforms.ink.value.copy(
          color(
            blend(
              soft ? current.seam : current.outline,
              current.room.floor,
              haze[depth] * 0.7
            )
          )
        )
      paint()
      repaint.push(paint)
      const px = inkWidth[depth] * weight
      widths.push({ uniform: uniforms.width, px })
      uniforms.width.value = px * inkScale
      return material
    })
  }

  /** A plain colour that follows the theme, for lines drawn in ink. */
  function line(depth: Depth = "near", deform?: Deform) {
    const id = `line:${depth}:${deform?.id}`
    return cached(id, () => {
      const uniforms = {
        ...deform?.uniforms,
        ink: { value: new THREE.Color() },
      }
      const material = new THREE.ShaderMaterial({
        uniforms,
        vertexShader: /* glsl */ `
          ${deform?.glsl ?? rigid}
          void main() {
            vec3 at = position;
            vec3 side = normal;
            deform(at, side);
            gl_Position = projectionMatrix * modelViewMatrix * vec4(at, 1.0);
          }
        `,
        fragmentShader: inkFragment,
      })
      const paint = () =>
        uniforms.ink.value.copy(
          color(blend(current.outline, current.room.floor, haze[depth] * 0.7))
        )
      paint()
      repaint.push(paint)
      return material
    })
  }

  return {
    toon,
    ink,
    line,
    key,
    resolution,
    room: () => current.room,
    color,
    /** A role's three tones at a depth, as painted. */
    tones: (role: Role, depth: Depth) =>
      current.roles[role].map((tone) =>
        color(blend(tone, current.room.floor, haze[depth]))
      ),
    /** The outline's colour at a depth. */
    outline: (depth: Depth) =>
      color(blend(current.outline, current.room.floor, haze[depth] * 0.7)),
    /** The outline's width at a depth, as a uniform that follows the frame. */
    inkWidth(depth: Depth) {
      const px = inkWidth[depth]
      const uniform = { value: px * inkScale }
      widths.push({ uniform, px })
      return uniform
    },
    /** Runs `paint` now and again on every theme change. */
    onPaint(paint: () => void) {
      paint()
      repaint.push(paint)
    },
    /** `scale` is device pixels per pixel of ink. */
    setInkScale(scale: number) {
      inkScale = scale
      for (const w of widths) w.uniform.value = w.px * scale
    },
    /** Reads the theme on `element` and recolours everything. */
    read(element: HTMLElement) {
      const { has, get } = coloursOf(element)
      const background = get("--background", "#14042e")
      const brand = get("--brand", "#fe6ccb")
      // A theme whose ink is as dark as its page brings its own two for the
      // factory (app.css), or the room could not be seen.
      current = has("--factory-shade")
        ? palette(
            background,
            get("--factory-shade", "#370277"),
            brand,
            get("--factory-light", "#a78bf0"),
            background
          )
        : palette(background, get("--brand-ink", "#370277"), brand)
      for (const paint of repaint) paint()
    },
    dispose() {
      for (const material of made.values()) material.dispose()
      made.clear()
    },
  }
}

export type Palette = ReturnType<typeof createPalette>

/*
 * Outlines need one normal per spot: hard edges have several, which would
 * split the hull at corners. Averages the normals of vertices that share a
 * position into a `hull` attribute.
 */
export function addHull(geometry: THREE.BufferGeometry) {
  if (geometry.getAttribute("hull")) return geometry
  const position = geometry.getAttribute("position")
  const normal = geometry.getAttribute("normal")
  const sums = new Map<string, THREE.Vector3>()
  const keys: string[] = []
  const n = new THREE.Vector3()
  for (let i = 0; i < position.count; i++) {
    const k = `${Math.round(position.getX(i) * 1e3)},${Math.round(position.getY(i) * 1e3)},${Math.round(position.getZ(i) * 1e3)}`
    keys.push(k)
    n.fromBufferAttribute(normal, i)
    const sum = sums.get(k)
    if (sum) sum.add(n)
    else sums.set(k, n.clone())
  }
  const hull = new Float32Array(position.count * 3)
  for (let i = 0; i < position.count; i++)
    n.copy(sums.get(keys[i])!)
      .normalize()
      .toArray(hull, i * 3)
  geometry.setAttribute("hull", new THREE.BufferAttribute(hull, 3))
  return geometry
}
