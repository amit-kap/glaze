import * as React from "react"
import type { Meta, StoryObj } from "@storybook/react-vite"
import {
  ArchiveIcon,
  ClockIcon,
  FileIcon,
  FolderIcon,
  MoreHorizontalIcon,
  PlusIcon,
  SettingsIcon,
} from "lucide-react"

import { Button } from "@amit-kap/glaze/components/button"
import {
  ListRow,
  ListRowActions,
  ListRowIcon,
  ListRowLabel,
} from "@amit-kap/glaze/components/list-row"

const meta = {
  title: "Custom/ListRow",
  component: ListRow,
  subcomponents: { ListRowIcon, ListRowLabel, ListRowActions },
  parameters: {
    docs: {
      description: {
        component:
          "A plain row for dense lists: nav lists, page lists and trees. One control height tall (`--control-md`, so it follows density), with an icon slot, a label and trailing actions. Renders a `div`; use `render={<button />}` or `render={<a />}` to make it the control. `selected` marks the current row. `hover='solid'` swaps the see-through hover for an opaque one. `ListRowActions` takes `reveal` to show its buttons only on hover, focus or selection.",
      },
    },
  },
  decorators: [
    (Story) => (
      <div className="w-56">
        <Story />
      </div>
    ),
  ],
  argTypes: { selected: { control: "boolean" } },
  args: { selected: false },
} satisfies Meta<typeof ListRow>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
  render: (args) => (
    <ListRow {...args}>
      <ListRowIcon>
        <FileIcon />
      </ListRowIcon>
      <ListRowLabel>Home</ListRowLabel>
    </ListRow>
  ),
}

const sections = [
  { id: "recents", label: "Recents", icon: ClockIcon },
  { id: "library", label: "Library", icon: FolderIcon },
  { id: "archive", label: "Archive", icon: ArchiveIcon },
  { id: "settings", label: "Settings", icon: SettingsIcon },
]

// A nav list: each row is a button, one is current.
export const NavList: Story = {
  render: () => {
    const [current, setCurrent] = React.useState("library")
    return (
      <nav aria-label="Library" className="rounded-container bg-sidebar p-2">
        <ul className="flex flex-col gap-0.5">
          {sections.map(({ id, label, icon: Icon }) => (
            <li key={id}>
              <ListRow
                render={<button type="button" />}
                selected={current === id}
                aria-current={current === id ? "page" : undefined}
                onClick={() => setCurrent(id)}
              >
                <ListRowIcon>
                  <Icon />
                </ListRowIcon>
                <ListRowLabel>{label}</ListRowLabel>
              </ListRow>
            </li>
          ))}
        </ul>
      </nav>
    )
  },
}

// A page list: the row is a div, so its actions can be real buttons that show
// on hover, focus or selection.
export const WithActions: Story = {
  render: () => (
    <ul className="flex flex-col gap-0.5 rounded-container bg-sidebar p-2">
      {["Cover", "Pricing", "A page with a very long name that is cut"].map(
        (name, index) => (
          <li key={name}>
            <ListRow selected={index === 1}>
              <ListRowIcon>
                <FileIcon />
              </ListRowIcon>
              <ListRowLabel>{name}</ListRowLabel>
              <ListRowActions reveal>
                <Button
                  variant="ghost"
                  size="icon-xs"
                  aria-label={`More for ${name}`}
                >
                  <MoreHorizontalIcon />
                </Button>
              </ListRowActions>
            </ListRow>
          </li>
        )
      )}
      <li>
        <ListRow render={<button type="button" />}>
          <ListRowIcon>
            <PlusIcon />
          </ListRowIcon>
          <ListRowLabel>New page</ListRowLabel>
        </ListRow>
      </li>
    </ul>
  ),
}

// A tree is the same row with an indent: pad the row by the icon slot (16px)
// plus the gap (4px) for each level.
export const Indented: Story = {
  render: () => (
    <ul className="flex flex-col gap-0.5 rounded-container bg-sidebar p-2">
      <li>
        <ListRow>
          <ListRowIcon>
            <FolderIcon />
          </ListRowIcon>
          <ListRowLabel>Pages</ListRowLabel>
        </ListRow>
      </li>
      {["Cover", "Pricing"].map((name) => (
        <li key={name}>
          <ListRow className="ps-7">
            <ListRowIcon>
              <FileIcon />
            </ListRowIcon>
            <ListRowLabel>{name}</ListRowLabel>
          </ListRow>
        </li>
      ))}
    </ul>
  ),
}

// Rows stacked with `--list-gap`: a theme (or this wrapper) sets the gap, and
// `list-stack` on the list applies it between rows. Left unset it is 0.
export const ListGap: Story = {
  render: () => (
    <ul className="list-stack rounded-container bg-sidebar p-2 [--list-gap:--spacing(0.5)]">
      {sections.map(({ id, label, icon: Icon }) => (
        <li key={id}>
          <ListRow render={<button type="button" />}>
            <ListRowIcon>
              <Icon />
            </ListRowIcon>
            <ListRowLabel>{label}</ListRowLabel>
          </ListRow>
        </li>
      ))}
    </ul>
  ),
}

// `--row-md` (22px) and `--row-sm` (20px) are dense heights below the control
// heights; they scale with density. Use them with `h-row-md` and `h-row-sm`.
export const DenseRows: Story = {
  render: () => (
    <div className="flex flex-col gap-2 rounded-container bg-sidebar p-2">
      <ListRow className="h-row-md">
        <ListRowIcon>
          <FileIcon />
        </ListRowIcon>
        <ListRowLabel>Row md</ListRowLabel>
      </ListRow>
      <ListRow className="h-row-sm">
        <ListRowIcon>
          <FileIcon />
        </ListRowIcon>
        <ListRowLabel>Row sm</ListRowLabel>
      </ListRow>
    </div>
  ),
}

// `hover="solid"` is opaque, so the row looks the same over any surface.
export const SolidHover: Story = {
  render: () => (
    <div className="flex flex-col rounded-container bg-sidebar p-2">
      {["Cover", "Pricing", "About"].map((name) => (
        <ListRow key={name} hover="solid" render={<button type="button" />}>
          <ListRowIcon>
            <FileIcon />
          </ListRowIcon>
          <ListRowLabel>{name}</ListRowLabel>
        </ListRow>
      ))}
    </div>
  ),
}

// Rest, hover and selected on the page, a card and a popup. The hover row
// wears the hover fill itself, since a story cannot hold the pointer there.
export const HighlightsOnSurfaces: Story = {
  render: () => {
    const surfaces = [
      { name: "Page", className: "bg-background" },
      { name: "Card", className: "bg-card ring-1 ring-foreground/10" },
      {
        name: "Popup",
        className: "bg-popover shadow-floating ring-1 ring-foreground/10",
      },
    ]
    const states = [
      { name: "Rest", className: "", selected: false },
      { name: "Hover", className: "bg-hover-fill", selected: false },
      { name: "Selected", className: "", selected: true },
    ]
    return (
      <div className="flex flex-col gap-4 rounded-container bg-background p-4">
        {surfaces.map((surface) => (
          <div
            key={surface.name}
            data-surface={surface.name.toLowerCase()}
            className={`flex flex-col rounded-container p-2 ${surface.className}`}
          >
            {states.map((state) => (
              <ListRow
                key={state.name}
                selected={state.selected}
                data-state-name={state.name.toLowerCase()}
                className={state.className}
              >
                <ListRowIcon>
                  <FileIcon />
                </ListRowIcon>
                <ListRowLabel>
                  {surface.name} {state.name.toLowerCase()}
                </ListRowLabel>
              </ListRow>
            ))}
          </div>
        ))}
      </div>
    )
  },
}
