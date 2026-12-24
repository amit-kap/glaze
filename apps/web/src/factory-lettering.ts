import * as THREE from "three"

import type { Kit } from "./factory-machines"
import { loose } from "./factory-motion"

/** The face of the page's titles, for a canvas (see factory.css). */
export const TITLE = '"Fredoka Variable"'

type Line = {
  text: string
  /** Its own face, where it is not the board's. */
  font?: string
  weight: number
  /** In pixels, where a unit is `unit` pixels. */
  size: number
  /** How far down the board its foot is, 0 to 1. */
  foot: number
}

/**
 * Words on a board `w` by `h` units, centred, facing +z. They are drawn in white
 * and tinted, so a new theme needs no new picture, with four dots to a pixel.
 */
export function lettering(
  kit: Kit,
  [w, h]: [number, number],
  { unit, font, lines }: { unit: number; font: string; lines: Line[] }
) {
  const canvas = document.createElement("canvas")
  Object.assign(canvas, { width: 4 * unit * w, height: 4 * unit * h })
  const picture = new THREE.CanvasTexture(canvas)
  picture.colorSpace = THREE.SRGBColorSpace
  picture.anisotropy = 8
  const ink = new THREE.MeshBasicMaterial({ map: picture, transparent: true })
  kit.m.onPaint(() => ink.color.copy(kit.m.outline("near")))
  const mesh = new THREE.Mesh(kit.own(new THREE.PlaneGeometry(w, h)), ink)
  mesh.renderOrder = 1
  return {
    mesh: loose(mesh),
    write() {
      const c = canvas.getContext("2d")!
      c.clearRect(0, 0, canvas.width, canvas.height)
      Object.assign(c, { textAlign: "center", fillStyle: "#fff" })
      for (const { text, weight, size, foot, font: own } of lines) {
        c.font = `${weight} ${4 * size}px ${own ?? font}`
        c.fillText(text, canvas.width / 2, foot * canvas.height)
      }
      picture.needsUpdate = true
    },
    dispose() {
      picture.dispose()
      ink.dispose()
    },
  }
}

/** Draws words now, and again once their fonts are here. */
export function letter(faces: [string, number][], write: () => void) {
  write()
  const coming = faces.map(([font, weight]) =>
    document.fonts.load(`${weight} 20px ${font}`)
  )
  void Promise.allSettled(coming).then(write)
}
