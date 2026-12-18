// Every story belongs to one group in src/story-groups.json, which the
// showcase's component pages use as their sections. "Storybook" holds the ones
// those pages leave out. Every other story has a label in
// src/story-labels.json, and no two in a section share one. Run by
// `npm run lint`.
import { readdirSync, readFileSync } from "node:fs"

const GROUPS = ["Variants", "Sizes", "States", "Compositions", "Storybook"]
const groups = JSON.parse(
  readFileSync(new URL("./src/story-groups.json", import.meta.url), "utf8")
)
const labels = JSON.parse(
  readFileSync(new URL("./src/story-labels.json", import.meta.url), "utf8")
)
const dir = new URL("./src/stories/", import.meta.url)
const ids = readdirSync(dir)
  .filter((file) => file.endsWith(".stories.tsx"))
  .map((file) => file.replace(/\.stories\.tsx$/, ""))
const problems = []

for (const id of ids) {
  const source = readFileSync(new URL(`${id}.stories.tsx`, dir), "utf8")
  const stories = [
    ...source.matchAll(/^export (?:const|function) (\w+)/gm),
  ].map((match) => match[1])
  const listed = Object.entries(groups[id] ?? {}).flatMap(([group, names]) => {
    if (!GROUPS.includes(group)) problems.push(`${id}: no group "${group}"`)
    return names
  })
  for (const story of stories)
    if (!listed.includes(story)) problems.push(`${id}: ${story} has no group`)
  for (const story of new Set(listed)) {
    if (!stories.includes(story))
      problems.push(`${id}: ${story} is listed but is not a story`)
    if (listed.indexOf(story) !== listed.lastIndexOf(story))
      problems.push(`${id}: ${story} is listed twice`)
  }

  const shown = Object.entries(groups[id] ?? {}).filter(
    ([group]) => group !== "Storybook"
  )
  for (const [group, names] of shown) {
    const seen = new Set()
    for (const story of names) {
      const { label, code } = labels[id]?.[story] ?? {}
      const text = `${label} ${code}`
      if (!label) problems.push(`${id}: ${story} has no label`)
      else if (seen.has(text))
        problems.push(`${id}: two examples in ${group} say "${label}"`)
      seen.add(text)
    }
  }
  const keys = shown.flatMap(([, names]) => names)
  for (const story of Object.keys(labels[id] ?? {}))
    if (!keys.includes(story))
      problems.push(`${id}: ${story} has a label but is not shown`)
}
for (const id of Object.keys(groups))
  if (!ids.includes(id)) problems.push(`${id}: has no stories file`)

if (problems.length) {
  console.error(
    `Story groups and labels (src/story-*.json):\n${problems.join("\n")}`
  )
  process.exit(1)
}
console.log("Story groups check passed.")
