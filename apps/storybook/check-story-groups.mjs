// Every story belongs to one group in src/story-groups.json, which the
// showcase's component pages use as their sections. Run by `npm run lint`.
import { readdirSync, readFileSync } from "node:fs"

const GROUPS = ["Variants", "Sizes", "States", "Compositions"]
const groups = JSON.parse(
  readFileSync(new URL("./src/story-groups.json", import.meta.url), "utf8")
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
}
for (const id of Object.keys(groups))
  if (!ids.includes(id)) problems.push(`${id}: has no stories file`)

if (problems.length) {
  console.error(`Story groups (src/story-groups.json):\n${problems.join("\n")}`)
  process.exit(1)
}
console.log("Story groups check passed.")
