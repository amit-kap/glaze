import * as THREE from "three"

import type { Layout } from "./factory-layout"

import { archShape, put, slab, type Kit } from "./factory-machines"
import { between, CYCLE, loose, smooth, TAU, type Beat } from "./factory-motion"

/*
 * The room, in the belt's own frame. The back wall, with the windows, a clock
 * and the door, stands well behind the line. The left wall is plain, for the
 * words on it, and stands wherever its foot clears them. The floor is tiled,
 * with a pool of light under the line.
 */

/** Where the floor and the left wall start, behind any back wall. */
const FAR = -60

const surfaceVertex = /* glsl */ `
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

const surfaceFragment = /* glsl */ `
  uniform vec3 tone;
  uniform vec3 pool;
  uniform vec3 shadow;
  uniform vec3 page;
  uniform vec3 into;
  uniform vec2 fade;
  // Half its width, and how far it reaches from its middle: back and front.
  uniform vec3 reach;
  varying vec3 vAt;
  #include <common>
  #include <lights_pars_begin>
  #include <shadowmap_pars_fragment>
  #include <shadowmask_pars_fragment>
  #ifdef FLOOR
    // 1 on every other tile, its edges smoothed.
    float tiles(vec2 p) {
      vec2 w = max(fwidth(p), 1e-4);
      vec2 i = 2.0 * (abs(fract((p - 0.5 * w) * 0.5) - 0.5)
        - abs(fract((p + 0.5 * w) * 0.5) - 0.5)) / w;
      return 0.5 - 0.5 * i.x * i.y;
    }
    // 1 inside the pool of light under the line.
    float lit() {
      vec2 p = vAt.xz - vec2(3.0, -9.0);
      float d = length(p / vec2(reach.x, p.y > 0.0 ? reach.z : reach.y));
      return 1.0 - smoothstep(1.0 - fwidth(d), 1.0, d);
    }
  #endif
  void main() {
    vec3 c = tone;
    #ifdef FLOOR
      float on = lit();
      c = mix(pool, page, tiles(vAt.xz / 2.3) * 0.26);
    #endif
    if (getShadowMask() < 0.5) c = mix(c, shadow, 0.72);
    c = mix(c, into, smoothstep(fade.x, fade.y, vAt.z));
    #ifdef FLOOR
      // Beyond the light is the page itself, so the scene ends in a clean line.
      c = mix(page, c, on);
    #endif
    gl_FragColor = vec4(c, 1.0);
    #include <colorspace_fragment>
  }
`

/** A tall window with a round head, night outside, a ring of a moon. */
function archWindow(kit: Kit, moon: boolean) {
  const group = new THREE.Group()
  const w = 4.5
  const h = 6.6
  const t = 0.36
  const flat = { depth: "far", ink: 0, cast: false } as const
  put(
    group,
    kit.mesh(new THREE.ShapeGeometry(archShape(w, h, 0.1), 40), "sky", flat),
    0,
    0,
    0.02
  )
  if (moon)
    put(
      group,
      kit.mesh(new THREE.RingGeometry(0.18, 0.52, 48), "moon", flat),
      -0.98,
      5.2,
      0.04
    )
  for (const [x, y, r] of [
    [0.7, 5.35, 0.07],
    [1.35, 3.85, 0.05],
    [-0.5, 3.35, 0.05],
    [0.55, 3.75, 0.06],
    [-1.45, 3.7, 0.05],
  ])
    put(
      group,
      kit.mesh(new THREE.CircleGeometry(r, 16), "moon", flat),
      x,
      y,
      0.04
    )
  // Rooftops along the bottom, a few lights still on.
  const town = new THREE.Shape()
  const half = w / 2 - 0.15
  town.moveTo(-half, 0)
  for (const [x, y] of [
    [-half, 0.85],
    [-1.7, 1.25],
    [-1.3, 0.85],
    [-1.3, 0.6],
    [-0.8, 0.6],
    [-0.8, 1.05],
    [-0.2, 1.65],
    [0.4, 1.05],
    [0.4, 0.75],
    [0.95, 0.75],
    [0.95, 1.1],
    [1.35, 1.5],
    [1.75, 1.1],
    [1.75, 0.7],
    [half, 0.7],
    [half, 0],
  ])
    town.lineTo(x, y)
  put(
    group,
    kit.mesh(new THREE.ShapeGeometry(town), "skyline", flat),
    0,
    0.1,
    0.05
  )
  for (const [x, y] of [
    [-1.7, 0.85],
    [-0.4, 1.1],
    [1.35, 1.1],
  ])
    put(
      group,
      kit.mesh(new THREE.PlaneGeometry(0.16, 0.24), "glow", flat),
      x,
      y,
      0.06
    )
  const rim = archShape(w, h)
  rim.holes.push(archShape(w, h, t))
  const far = { depth: "far", cast: false } as const
  put(group, kit.mesh(slab(rim, 0.4, 0.08), "frame", far))
  put(
    group,
    kit.mesh(kit.box(0.2, h - 0.4, 0.22, 0.06), "frame", { ...far, ink: 0.6 }),
    0,
    h / 2,
    0.14
  )
  for (const y of [2.15, h - w / 2])
    put(
      group,
      kit.mesh(kit.box(w - 0.5, 0.2, 0.22, 0.06), "frame", {
        ...far,
        ink: 0.6,
      }),
      0,
      y,
      0.14
    )
  put(
    group,
    kit.mesh(kit.box(w + 0.8, 0.36, 0.9, 0.14), "metal", far),
    0,
    0,
    0.3
  )
  return kit.bake(group)
}

/** A round wall clock. Only its hands move. */
function clock(kit: Kit) {
  const group = new THREE.Group()
  const flat = { depth: "far", ink: 0, cast: false } as const
  put(
    group,
    kit.mesh(kit.drum(0.95, 0.24, 0.08).rotateX(Math.PI / 2), "metal", {
      ...flat,
      ink: 1,
    })
  )
  put(
    group,
    kit.mesh(new THREE.CircleGeometry(0.74, 48), "box", flat),
    0,
    0,
    0.25
  )
  const [hours, minutes] = [0.4, 0.56].map((long) => {
    const hand = kit.box(0.09, long, 0.04, 0.02).translate(0, long / 2, 0)
    return put(group, loose(kit.mesh(hand, "skyline", flat)), 0, 0, 0.28)
  })
  kit.bake(group)
  return {
    group,
    act({ time }: Beat) {
      // Six ticks a cycle, twelve round the dial.
      const now = (time / CYCLE) * 6
      const tick = Math.floor(now)
      const at = tick + smooth(between(now - tick, 0, 0.25))
      minutes.rotation.z = -(at / 12) * TAU - Math.PI / 3
      hours.rotation.z = -(at / 144) * TAU + Math.PI / 3
    },
  }
}

/** The door out: a round-headed leaf with a donut for a porthole. */
function door(kit: Kit) {
  const group = new THREE.Group()
  const w = 4.4
  const h = 7.3
  const far = { depth: "far", cast: false } as const
  const rim = archShape(w, h)
  rim.holes.push(archShape(w, h, 0.42))
  put(group, kit.mesh(slab(rim, 0.55, 0.1), "metal", far))
  put(
    group,
    kit.mesh(slab(archShape(w - 0.7, h - 0.36), 0.24, 0.05), "door", {
      ...far,
      ink: 0,
    })
  )
  for (const x of [-0.95, 0, 0.95])
    put(
      group,
      kit.mesh(kit.box(0.08, h - 1.5, 0.05, 0.02), "leg", { ...far, ink: 0 }),
      x,
      (h - 1.5) / 2,
      0.25
    )
  put(
    group,
    kit.mesh(new THREE.CircleGeometry(0.62, 40), "glow", { ...far, ink: 0 }),
    0,
    5,
    0.28
  )
  put(
    group,
    kit.mesh(
      new THREE.TorusGeometry(0.72, 0.3, 20, 56).scale(1, 1, 0.7),
      "paint",
      far
    ),
    0,
    5,
    0.3
  )
  put(
    group,
    kit.mesh(kit.box(w - 1.1, 0.8, 0.1, 0.05), "metal", far),
    0,
    0.5,
    0.28
  )
  put(
    group,
    kit.mesh(
      kit.pipe(
        [new THREE.Vector3(0, 0, 0), new THREE.Vector3(0, 1.3, 0)],
        0.12
      ),
      "box",
      far
    ),
    1.3,
    2.5,
    0.42
  )
  return kit.bake(group)
}

/** A pendant lamp on a long cable; y = 0 is the shade's rim. */
export function lamp(kit: Kit) {
  const group = new THREE.Group()
  // The cable hangs from the ceiling, the shade from the cable's end.
  const CEILING = 22
  const END = 1.36
  const cable = put(group, loose(new THREE.Group()), 0, CEILING)
  const shade = put(cable, loose(new THREE.Group()), 0, END - CEILING)
  const options = { depth: "mid", cast: false } as const
  put(
    shade,
    kit.mesh(new THREE.SphereGeometry(0.5, 32, 20), "glow", options),
    0,
    -0.4 - END
  )
  put(shade, kit.mesh(kit.dome(1.35, 1.05), "pipe", options), 0, -END)
  put(
    shade,
    kit.mesh(kit.drum(0.34, 0.42, 0.12), "metal", options),
    0,
    0.96 - END
  )
  kit.bake(shade)
  put(
    cable,
    kit.mesh(new THREE.CylinderGeometry(0.06, 0.06, 24, 12), "leg", {
      ...options,
      ink: 0,
    }),
    0,
    13.3 - CEILING
  )
  return {
    group,
    /** Rattled this hard, 0 to 1. Left alone it hangs still. */
    act({ time }: Beat, rattled: number) {
      cable.rotation.z = 0.004 * rattled * Math.sin(time * TAU * 4.3)
      shade.rotation.z = 0.12 * rattled * Math.sin(time * TAU * 6.1)
      shade.rotation.x = 0.07 * rattled * Math.sin(time * TAU * 5.2 + 1)
    },
  }
}

export function createRoom(kit: Kit) {
  const { m } = kit
  const group = new THREE.Group()
  const materials: THREE.Material[] = []
  const reach = { value: new THREE.Vector3(29, 20, 20) }

  const surface = (
    geometry: THREE.BufferGeometry,
    tone: "wall" | "dado" | "floor" | "side" | "sideDado" | "trim",
    fade: [from: number, to: number] = [900, 901],
    parent = group
  ) => {
    const uniforms = {
      ...THREE.UniformsUtils.clone(THREE.UniformsLib.lights),
      tone: { value: new THREE.Color() },
      pool: { value: new THREE.Color() },
      shadow: { value: new THREE.Color() },
      page: { value: new THREE.Color() },
      into: { value: new THREE.Color() },
      fade: { value: new THREE.Vector2(...fade) },
      reach,
    }
    const material = new THREE.ShaderMaterial({
      lights: true,
      uniforms,
      defines: tone === "floor" ? { FLOOR: "" } : {},
      vertexShader: surfaceVertex,
      fragmentShader: surfaceFragment,
    })
    materials.push(material)
    m.onPaint(() => {
      const room = m.room()
      uniforms.tone.value.copy(m.color(room[tone]))
      uniforms.pool.value.copy(m.color(room.pool))
      uniforms.shadow.value.copy(m.color(room.shadow))
      uniforms.page.value.copy(m.color(room.page))
      uniforms.into.value.copy(
        m.color(parent === group ? room.page : room.side)
      )
    })
    const mesh = new THREE.Mesh(kit.own(geometry), material)
    mesh.receiveShadow = true
    parent.add(mesh)
    return mesh
  }

  const long = 160
  surface(
    new THREE.PlaneGeometry(long, long)
      .rotateX(-Math.PI / 2)
      .translate(0, 0, FAR + long / 2),
    "floor"
  )
  const wall = surface(
    new THREE.PlaneGeometry(long, 80).translate(0, 40, 0),
    "wall"
  )
  const rail = 1.5
  const dado = surface(
    new THREE.PlaneGeometry(long, rail).translate(0, rail / 2, 0.02),
    "dado"
  )

  // The rail and the skirting run along the back wall from the corner.
  const far = { depth: "far", ink: 0.6, cast: false } as const
  const runs = [
    put(group, kit.mesh(kit.box(long, 0.24, 0.26, 0.1), "trim", far), 0, rail),
    put(group, kit.mesh(kit.box(long, 0.46, 0.3, 0.1), "trim", far), 0, 0.23),
  ]
  const back = [
    { object: wall, out: 0 },
    { object: dado, out: 0 },
    ...runs.map((object) => ({ object, out: 0.12 })),
  ]

  // The left wall. The panelling turns the corner and is gone before the words;
  // the skirting runs on beneath them.
  const side = new THREE.Group()
  group.add(side)
  for (const [low, high, tone, out, fade] of [
    [0, 80, "side", 0, undefined],
    [0, rail, "sideDado", 0.02, [-16, -7]],
    [rail - 0.12, rail + 0.12, "trim", 0.04, [-16, -7]],
    [0, 0.46, "trim", 0.04, [-5, 11]],
  ] as const)
    surface(
      new THREE.PlaneGeometry(long, high - low)
        .rotateY(Math.PI / 2)
        .translate(out, (low + high) / 2, FAR + long / 2),
      tone,
      fade && [...fade],
      side
    )

  // Each stands where the layout puts it.
  const time = clock(kit)
  const light = lamp(kit)
  const items = {
    moonWindow: archWindow(kit, true),
    window: archWindow(kit, false),
    clock: time.group,
    door: door(kit),
    lamp: light.group,
  }

  return {
    group,
    items,
    act(now: Beat, rattled: number) {
      time.act(now)
      light.act(now, rattled)
    },
    /** Puts the corner of the left wall and the back wall at x and z. */
    setCorner(x: number, z: number) {
      for (const { object, out } of back) object.position.z = z + out
      side.position.x = x
      for (const run of runs) run.position.x = x + long / 2
    },
    /**
     * Sizes the pool of light, and ends it inside the frame, in a curve this many pixels above
     * its foot at the lowest.
     */
    closeLight(
      camera: THREE.Camera,
      height: number,
      above: number,
      { width, depth }: Layout["light"]
    ) {
      const half = 29 * width
      const p = new THREE.Vector3()
      const fits = (front: number) => {
        for (let i = 0; i <= 64; i++) {
          const a = (i / 64) * Math.PI
          p.set(3 + half * Math.cos(a), 0, front * Math.sin(a) - 9)
          group.localToWorld(p).project(camera)
          const y = ((p.y + 1) / 2) * height
          if (Math.abs(p.x) <= 1 && y < above) return false
        }
        return true
      }
      let [least, most] = [2, 24 * depth]
      for (let i = 0; i < 12; i++) {
        const front = (least + most) / 2
        if (fits(front)) least = front
        else most = front
      }
      reach.value.set(half, 20 * depth, least)
    },
    dispose() {
      for (const material of materials) material.dispose()
    },
  }
}
