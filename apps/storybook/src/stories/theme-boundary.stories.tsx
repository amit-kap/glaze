import type { Meta, StoryObj } from "@storybook/react-vite"

import { Button } from "@amit-kap/glaze/components/button"
import { ThemeBoundary } from "@amit-kap/glaze/components/theme-boundary"

const meta = {
  title: "Custom/ThemeBoundary",
  component: ThemeBoundary,
  parameters: {
    docs: {
      description: {
        component:
          "A wrapper the page's theme does not reach: `all: initial`, and every custom property the document's stylesheets declare is reset, so `var(--background)` inside is as undefined as on a blank page. Use it for user content such as a design canvas. Give it layout classes only. Selectors still match inside; render into a shadow root when they must be kept out too.",
      },
    },
  },
} satisfies Meta<typeof ThemeBoundary>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
  render: () => (
    <div className="flex items-start gap-6">
      <div className="flex flex-col gap-2">
        <span className="text-caption text-muted-foreground">Themed</span>
        <div
          style={{
            padding: 16,
            background: "var(--primary)",
            color: "var(--primary-foreground)",
          }}
        >
          var(--primary)
        </div>
      </div>
      <div className="flex flex-col gap-2">
        <span className="text-caption text-muted-foreground">
          Inside the boundary
        </span>
        <ThemeBoundary className="w-40">
          <div
            style={{
              padding: 16,
              background: "var(--primary, #eee)",
              color: "var(--primary-foreground, #333)",
            }}
          >
            var(--primary) is unset
          </div>
        </ThemeBoundary>
      </div>
      <Button>Outside</Button>
    </div>
  ),
}
