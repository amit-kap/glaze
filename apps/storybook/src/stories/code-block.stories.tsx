import type { Meta, StoryObj } from "@storybook/react-vite"

import { CodeBlock } from "@amit-kap/glaze/components/code-block"

const CONFIG = `{
  "mcpServers": {
    "duet": { "command": "/Applications/Duet.app/Contents/Resources/bin/duet", "args": ["mcp"] }
  }
}`

const meta = {
  title: "Custom/CodeBlock",
  component: CodeBlock,
  parameters: {
    docs: {
      description: {
        component:
          "Text to be copied as written: mono type on a muted surface, scrolling sideways inside its own box so a long path never widens a dialog, with a copy button. `wrap` wraps long lines instead; `copyable={false}` hides the button. `copy` replaces the clipboard write (for an app that copies through its own bridge), and `onCopyError` hears a refused copy.",
      },
    },
  },
  args: { children: "npx @amit-kap/glaze theme" },
} satisfies Meta<typeof CodeBlock>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
  render: (args) => (
    <div className="w-80">
      <CodeBlock {...args} />
    </div>
  ),
}

export const LongLines: Story = {
  render: () => (
    <div className="flex w-80 flex-col gap-2">
      <CodeBlock copyLabel="Copy the config">{CONFIG}</CodeBlock>
      <CodeBlock wrap copyLabel="Copy the config">
        {CONFIG}
      </CodeBlock>
      <CodeBlock copyable={false}>claude mcp add duet -- duet mcp</CodeBlock>
    </div>
  ),
}

export const CustomCopy: Story = {
  render: () => (
    <div className="w-80">
      <CodeBlock
        copy={async (text) => {
          await new Promise((resolve) => setTimeout(resolve, 200))
          console.info("copied through the app:", text)
        }}
      >
        claude mcp add duet -- duet mcp
      </CodeBlock>
    </div>
  ),
}
