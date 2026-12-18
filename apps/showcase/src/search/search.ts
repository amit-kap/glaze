import { CELL_SECTIONS } from "../cells"
import { components } from "../variants/registry"
import type { ComponentId } from "../variants/sections"
import { ALIASES } from "./aliases"
import { SIMILAR } from "./similar"

export type Result = {
  id: string
  name: string
  section: string
  /** Where the typed letters are in the name; none when another name matched. */
  match?: [start: number, end: number]
}

const names = new Map(components.map(({ id, name }) => [id, name]))

// The components of the grid, in its order.
const all: Result[] = CELL_SECTIONS.flatMap(({ title, cells }) =>
  cells.map(({ id }) => ({ id, name: names.get(id)!, section: title }))
)

const wordStart = (text: string, query: string) =>
  ` ${text}`.includes(` ${query}`)

/**
 * The components a query finds: those whose name starts with it first, then a
 * word in the name, then anywhere in the name, then those another library
 * calls exactly that. Part of another library's name counts only when no name
 * here fits, or a few letters would find half the library.
 */
export function findComponents(typed: string): Result[] {
  const query = typed
    .trim()
    .toLowerCase()
    .replace(/[\s_-]+/g, " ")
  if (!query) return []
  const found: Result[][] = [[], [], [], []]
  const partly: Result[] = []
  for (const item of all) {
    const name = item.name.toLowerCase()
    const aliases = ALIASES[item.id as ComponentId] ?? []
    const at = wordStart(name, query)
      ? ` ${name}`.indexOf(` ${query}`)
      : name.indexOf(query)
    if (at >= 0) {
      const rank = at === 0 ? 0 : wordStart(name, query) ? 1 : 2
      found[rank].push({ ...item, match: [at, at + query.length] })
    } else if (
      name.replaceAll(" ", "").includes(query.replaceAll(" ", "")) ||
      aliases.includes(query)
    )
      found[3].push(item)
    else if (aliases.some((alias) => wordStart(alias, query))) partly.push(item)
  }
  const named = found.flat()
  return named.length > 0 ? named : partly
}

/** Up to three components close to the matches, when there are few of those. */
export function similarTo(matches: Result[]): Result[] {
  if (matches.length < 1 || matches.length > 3) return []
  const ids = new Set<string>(
    matches.flatMap(
      ({ id, section }) =>
        SIMILAR[id as ComponentId] ??
        all.filter((item) => item.section === section).map((item) => item.id)
    )
  )
  for (const { id } of matches) ids.delete(id)
  return [...ids].slice(0, 3).map((id) => all.find((item) => item.id === id)!)
}
