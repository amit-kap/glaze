import * as THREE from "three"

import { sheet } from "./factory-donut"
import { HEADER, TANK_RADIUS, put, type Kit } from "./factory-machines"

/*
 * The tank of glaze: a glass drum on chunky legs with metal bands, a wavy
 * level, bubbles and a domed lid.
 */

/** Curved, round-ended shine on the tank's glass, centred at angle a. */
function shine(a: number, half: number, y0: number, y1: number, r: number) {
  return sheet(
    24,
    6,
    (u, v, out) => {
      const x = u * 2 - 1
      const w = half * Math.sqrt(Math.max(0, 1 - x ** 6))
      const angle = a + (v * 2 - 1) * w
      out.set(Math.sin(angle) * r, y0 + (y1 - y0) * u, Math.cos(angle) * r)
    },
    false
  )
}

/** The tank of glaze that feeds every belt. */
export function tank(kit: Kit) {
  const { m } = kit
  const group = new THREE.Group()
  const R = TANK_RADIUS
  const level = (a: number) =>
    5.95 + 0.15 * Math.sin(3 * a + 0.6) + 0.07 * Math.sin(5 * a + 2)

  for (const a of [-0.75, 0.75, -2.4, 2.4]) {
    const x = Math.sin(a) * 1.55
    const z = Math.cos(a) * 1.55
    put(group, kit.mesh(kit.drum(0.3, 1.8, 0.14), "frame"), x, 0, z)
    put(group, kit.mesh(kit.drum(0.46, 0.3, 0.13), "metal"), x, 0, z)
  }
  // The bowl under the glass.
  put(
    group,
    kit.mesh(
      kit.turned(
        [
          [0, 1.15],
          [1.3, 1.25],
          [R + 0.14, 1.95],
          [R + 0.14, 2.45],
          [0, 2.45],
        ],
        0.35,
        64
      ),
      "metal"
    )
  )

  // The back of the glass, seen from inside.
  const back = new THREE.CylinderGeometry(
    R * 0.985,
    R * 0.985,
    4.6,
    64,
    1,
    true
  )
  back.index!.array.reverse()
  const normal = back.getAttribute("normal")
  for (let i = 0; i < normal.count; i++)
    normal.setXYZ(i, -normal.getX(i), -normal.getY(i), -normal.getZ(i))
  put(group, kit.mesh(back, "glassBack", { ink: 0, cast: false }), 0, 4.5)

  // The glaze: a wall with a wavy top, and its surface.
  const inner = R * 0.91
  const wall = sheet(96, 1, (u, v, out) => {
    const a = -u * Math.PI * 2
    out.set(
      Math.sin(a) * inner,
      2.3 + (level(a) - 2.3) * v,
      Math.cos(a) * inner
    )
  })
  put(group, kit.mesh(wall, "glaze", { ink: 0 }))
  const top = sheet(96, 8, (u, v, out) => {
    const a = -u * Math.PI * 2
    const r = inner * (1 - v)
    out.set(
      Math.sin(a) * r,
      5.95 + (level(a) - 5.95) * (1 - v),
      Math.cos(a) * r
    )
  })
  put(group, kit.mesh(top, "glaze", { ink: 0, cast: false }))
  const edge = new THREE.CatmullRomCurve3(
    Array.from({ length: 96 }, (_, i) => {
      const a = (i / 96) * Math.PI * 2
      return new THREE.Vector3(
        Math.sin(a) * inner,
        level(a),
        Math.cos(a) * inner
      )
    }),
    true
  )
  const waveline = kit.own(new THREE.TubeGeometry(edge, 192, 0.04, 8, true))
  group.add(new THREE.Mesh(waveline, m.line()))

  for (const [a, y, r] of [
    [0.55, 3.0, 0.24],
    [0.3, 3.5, 0.13],
    [0.68, 3.65, 0.09],
    [-0.2, 5.55, 0.11],
    [0.95, 5.45, 0.16],
  ]) {
    const bubble = kit.mesh(new THREE.SphereGeometry(r, 24, 16), "glazeShine", {
      ink: 0.6,
      cast: false,
    })
    put(group, bubble, Math.sin(a) * inner, y, Math.cos(a) * inner)
    bubble.scale.z = 0.5
    bubble.rotation.y = a
  }

  // Shine on the glass, and a faint sheen over all of it.
  for (const s of [
    shine(-0.72, 0.13, 5.4, 6.5, R + 0.01),
    shine(-0.72, 0.13, 2.85, 4.5, R + 0.01),
    shine(-0.42, 0.035, 3.7, 4.5, R + 0.01),
    shine(-0.42, 0.035, 5.4, 5.7, R + 0.01),
  ])
    put(group, kit.mesh(s, "glassMark", { ink: 0, cast: false }))
  const sheenMaterial = new THREE.MeshBasicMaterial({
    color: 0xffffff,
    transparent: true,
    opacity: 0.07,
    depthWrite: false,
  })
  const sheen = new THREE.Mesh(
    kit.own(new THREE.CylinderGeometry(R, R, 4.6, 64, 1, true)),
    sheenMaterial
  )
  put(group, sheen, 0, 4.5)
  // Ink down the glass's two sides, which the hull can't draw.
  group.add(
    new THREE.Mesh(
      kit.own(new THREE.CylinderGeometry(R, R, 4.6, 64, 1, true)),
      m.ink()
    ).translateY(4.5)
  )

  const band = (y: number, h: number, out: number) => {
    const ring = kit.turned(
      [
        [R - 0.12, 0],
        [R + out, 0],
        [R + out, h],
        [R - 0.12, h],
        [R - 0.12, 0],
      ],
      0.14,
      64
    )
    put(group, kit.mesh(ring, "metal"), 0, y)
    for (let i = -4; i <= 4; i++) {
      const a = i * 0.36
      put(
        group,
        kit.mesh(new THREE.SphereGeometry(0.075, 12, 8), "pipe", { ink: 0.6 }),
        Math.sin(a) * (R + out),
        y + h / 2,
        Math.cos(a) * (R + out)
      )
    }
  }
  band(2.2, 0.42, 0.18)
  band(HEADER - 0.24, 0.48, 0.14)
  band(6.6, 0.48, 0.18)

  // The domed lid: one smooth curve, a little fuller than an ellipse.
  const dome = [new THREE.Vector2(0, 7)]
  for (let i = 0; i <= 48; i++) {
    const t = (i / 48) * (Math.PI / 2)
    dome.push(
      new THREE.Vector2(
        i === 48 ? 0 : R * Math.cos(t) ** 0.83,
        7 + 1.05 * Math.sin(t) ** 0.83
      )
    )
  }
  put(group, kit.mesh(new THREE.LatheGeometry(dome, 96), "frame"))
  put(group, kit.mesh(kit.drum(0.55, 0.28, 0.12), "metal"), 0, 7.95)
  put(group, kit.mesh(new THREE.SphereGeometry(0.28, 32, 20), "pipe"), 0, 8.42)
  return { group, materials: [sheenMaterial] }
}
