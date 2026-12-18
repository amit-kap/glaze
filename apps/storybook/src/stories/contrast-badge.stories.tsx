import type { Meta, StoryObj } from "@storybook/react-vite"

import { ContrastBadge } from "@amit-kap/glaze/components/contrast-badge"

// Glaze's own component: WCAG contrast as a badge, for anywhere colours meet.
const meta = {
  title: "Custom/Contrast Badge",
  component: ContrastBadge,
  parameters: {
    docs: {
      description: {
        component:
          "How readable one colour is on another: AAA at 7:1, AA at 4.5:1, AA Large at 3:1, Fail below. Hover for the exact ratio. Put it on the colour that does the reading — text on a fill — so the pair is unambiguous. Alpha is ignored, since contrast is judged on the colour itself.",
      },
    },
  },
  args: {
    foreground: "oklch(20.5% 0 0)",
    background: "oklch(100% 0 0)",
  },
} satisfies Meta<typeof ContrastBadge>

export default meta
type Story = StoryObj<typeof meta>

// --- Each level -----------------------------------------------------------

const levelStory = (foreground: string): Story => ({
  render: () => (
    <ContrastBadge foreground={foreground} background="oklch(100% 0 0)" />
  ),
})

export const LevelAAA: Story = levelStory("oklch(0% 0 0)")

export const LevelAA: Story = levelStory("oklch(50% 0 0)")

export const LevelAALarge: Story = levelStory("oklch(60% 0 0)")

export const LevelFail: Story = levelStory("oklch(80% 0 0)")

// --- On the colour it describes -------------------------------------------

export const OnAFill: Story = {
  render: () => (
    <div className="flex gap-3">
      <div className="flex items-center gap-2 rounded-control bg-primary px-3 py-2 text-primary-foreground">
        <span>Primary</span>
        <ContrastBadge
          foreground="oklch(98.5% 0 0)"
          background="oklch(20.5% 0 0)"
        />
      </div>
      <div className="flex items-center gap-2 rounded-control bg-destructive px-3 py-2 text-primary-foreground">
        <span>Destructive</span>
        <ContrastBadge
          foreground="oklch(98.5% 0 0)"
          background="oklch(57.7% 0.245 27.325)"
        />
      </div>
    </div>
  ),
}
