import { DemoTile, tiles } from "@showcase/tiles"

// Against the published package, components it does not have yet show no
// tile (vite.config.ts); locally every component shows.
const unreleased = new Set(__GLAZE_UNRELEASED__)
const shown = tiles.filter(
  ({ name }) => !unreleased.has(name.toLowerCase().replace(/\s+/g, "-"))
)

/** The showcase's component tiles, themed by the draft like every other screen. */
export function ComponentsScreen() {
  return (
    <div className="h-full overflow-y-auto bg-background p-4">
      <div className="grid grid-flow-dense grid-cols-1 gap-3 @max-[699px]:*:col-span-1! @min-[700px]:grid-cols-2 @min-[1100px]:grid-cols-3">
        {shown.map(({ name, demo: Demo, wide }) => (
          <DemoTile key={name} name={name} wide={wide}>
            <Demo />
          </DemoTile>
        ))}
      </div>
    </div>
  )
}
