import * as React from "react"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { ScrollArea, ScrollBar } from "@amit-kap/glaze/components/scroll-area"
import { DirectionProvider } from "@amit-kap/glaze/components/direction"
import { Separator } from "@amit-kap/glaze/components/separator"

// Stories follow the upstream shadcn/ui (base-nova) Scroll Area examples:
// https://ui.shadcn.com/docs/components/base/scroll-area
const meta = {
  title: "Components/Scroll Area",
  component: ScrollArea,
  subcomponents: { ScrollBar },
  parameters: {
    docs: {
      description: {
        component:
          "Augments native scroll functionality for custom, cross-browser styling. `orientation` is `vertical` (the default), `horizontal` or `both`; the bar is thin and quiet at rest, thicker on hover or drag, and the edges that scroll away fade.",
      },
    },
  },
} satisfies Meta<typeof ScrollArea>

export default meta
type Story = StoryObj<typeof meta>

const tags = Array.from({ length: 50 }).map(
  (_, i, a) => `v1.2.0-beta.${a.length - i}`
)

// --- Basic ----------------------------------------------------------------

export const Vertical: Story = {
  render: (args) => (
    <ScrollArea className="h-72 w-48 rounded-item border" {...args}>
      <div className="p-4">
        <h4 className="mb-4 text-body leading-none font-medium">Tags</h4>
        {tags.map((tag) => (
          <React.Fragment key={tag}>
            <div className="text-body">{tag}</div>
            <Separator className="my-2" />
          </React.Fragment>
        ))}
      </div>
    </ScrollArea>
  ),
}

const works = [
  {
    artist: "Ornella Binni",
    art: "https://images.unsplash.com/photo-1465869185982-5a1a7522cbcb?auto=format&fit=crop&w=300&q=80",
  },
  {
    artist: "Tom Byrom",
    art: "https://images.unsplash.com/photo-1548516173-3cabfa4607e9?auto=format&fit=crop&w=300&q=80",
  },
  {
    artist: "Vladimir Malyavko",
    art: "https://images.unsplash.com/photo-1494337480532-3725c85fd2ab?auto=format&fit=crop&w=300&q=80",
  },
]

// Upstream uses `next/image`; a plain <img> with the same size here.
export const Horizontal: Story = {
  render: () => (
    <ScrollArea
      orientation="horizontal"
      className="w-96 rounded-item border whitespace-nowrap"
    >
      <div className="flex w-max space-x-4 p-4">
        {works.map((artwork) => (
          <figure key={artwork.artist} className="shrink-0">
            <div className="overflow-hidden rounded-item">
              <img
                src={artwork.art}
                alt={`Photo by ${artwork.artist}`}
                className="aspect-[3/4] h-fit w-fit object-cover"
                width={300}
                height={400}
              />
            </div>
            <figcaption className="pt-2 text-caption text-muted-foreground">
              Photo by{" "}
              <span className="font-strong text-foreground">
                {artwork.artist}
              </span>
            </figcaption>
          </figure>
        ))}
      </div>
    </ScrollArea>
  ),
}

// Scrolls both ways; the corner sits where the two bars meet.
export const Both: Story = {
  render: () => (
    <ScrollArea orientation="both" className="h-56 w-72 rounded-item border">
      <div className="w-[640px] p-4">
        {tags.slice(0, 20).map((tag) => (
          <div key={tag} className="py-1 text-body whitespace-nowrap">
            {tag} released with a long note that runs past the right edge
          </div>
        ))}
      </div>
    </ScrollArea>
  ),
}

// Under right-to-left the vertical bar sits on the left, and the horizontal
// content starts at the right.
export const RightToLeft: Story = {
  render: () => (
    <DirectionProvider direction="rtl">
      <ScrollArea
        orientation="both"
        dir="rtl"
        className="h-56 w-72 rounded-item border"
      >
        <div className="w-[640px] p-4">
          {tags.slice(0, 20).map((tag) => (
            <div key={tag} className="py-1 text-body whitespace-nowrap">
              {tag} released with a long note that runs past the left edge
            </div>
          ))}
        </div>
      </ScrollArea>
    </DirectionProvider>
  ),
}

// The old way still works: a `ScrollBar` added by hand inside a default area
// draws the horizontal bar, and a second one for an orientation the area
// already has draws nothing. It has no fade; use `orientation` instead.
export const WithScrollBar: Story = {
  render: () => (
    <ScrollArea className="h-56 w-72 rounded-item border">
      <div className="w-[640px] p-4">
        {tags.slice(0, 20).map((tag) => (
          <div key={tag} className="py-1 text-body whitespace-nowrap">
            {tag} released with a long note that runs past the right edge
          </div>
        ))}
      </div>
      <ScrollBar orientation="horizontal" />
      <ScrollBar orientation="vertical" />
    </ScrollArea>
  ),
}
