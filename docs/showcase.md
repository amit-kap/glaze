# Showcase redesign

The spec for milestone M2. The drawings are in `Glaze.duet`, page "showcase v2": the grid page and component page in light and dark, and search in light. Phones and dark search are not drawn yet.

## Both pages

- The top bar is 80px high and purple (`#370277`) in light and dark. These are fixed brand colours, because Nova's `--brand` is black or near white.
- Left: the logo at the home page's size (a 32px pink mark and "Glaze" in 16px bold white). Centre: the search field, 480px wide and 40px high. Right: the info button (ghost), the mode button and a pink (`#fe6ccb`) "Customize" button that opens Glaze Studio.
- The info button opens a popover: "Glaze" with the package version, a "GitHub" link to the repo, the command `npx @amit-kap/glaze init` with a copy button, and "Prerequisites" with React 19 and Tailwind 4, each with its logo.
- A side panel on the left of every page (on the right in right-to-left), always visible on wide screens, is a tree: "Introduction" and "Showcase" (the grid), a line, "Colors", "Guardrails" and "Typography", a line, then the nine sections with their components under them. Every group is from A to Z, also when a page is added. The grid and the arrows keep the grid's own order. A component opens its page. Sections start closed, open and close by their names, and the one holding the open page opens by itself. On phones it is a sheet, opened from the top bar, and closes on a choice.
- There is no theme menu, view options or Tokens tab.

## Foundation pages

- One scroll. Introduction is in the same 896px column as a component page; the column of Colors and Typography is up to 1280px wide.
- Introduction: what Glaze is, install, use and theme, each command with a copy button.
- Colors and Typography have no playground: no preview, no controls and no settings in the address. Each is a list of named sections, with a sentence or two under each title on what the section is for.
- Under its title, Colors says that these are the default colors of Nova. It has the sections Surfaces, Fills, Text, Lines, Status, Charts, Marks and Contrast.
- Each color token is a tile: a swatch split into a light half and a dark half, whatever the page's mode, the token name (`--primary`) and its hex values, light then dark, or one when they are the same. A fill carries "Aa" in the text color that goes on it, a text color is shown as text and a line color as a line.
- A click on a tile copies the token name. The tile's name reads "Copied --primary" for 1.5 seconds.
- Contrast has two tables, Light and Dark: text colors as rows, surfaces as columns. Each cell has the ratio, written in the text color on the surface, and the WCAG level (AAA, AA, AA Large or Fail).
- Typography has the sections Families, Scale, Weights and In use.
- Families has a panel each for Sans, Heading and Mono: a large "Aa", the font's name, its class and the alphabet.
- Scale has the six sizes, largest first, each with a sample, its class, its size and line height in pixels read from the page (`24 / 32`) and what it is for.
- Weights has a panel each for 400, 500 and 600, with the class. In use is a short report set in the real styles, with the class of each line beside it.
- Guardrails is in the 896px column. It lists the rules an agent follows when it builds a screen, in ten groups. Each rule has a number, a title that starts with "Always" or "Never", one or two sentences on why, and a Don't and a Do side by side: pictures made of real components, or code.
- Under its title, Guardrails says how to use the rules and how they are enforced.
- Pills above the rules, All and one for each group, choose which group shows. The choice is in the address (`#/guardrails/color`), and a rule keeps its number.
- An example has a fill and no outline, so the card in it has the only one.

## Grid page

- One framed, centred column beside the side panel, up to 1536px wide, with 24px around it in smaller windows. 6 columns when a cell gets 248px or more (a window of about 1800px), else 4, 2 or 1. Rows of 184px, 80px of space under the last section. A cell can span columns and rows.
- All 73 components, in nine sections. The last section, "Editor panels", holds the parts for an app with a panel of properties. A section header is 64px high, lightly tinted with the brand purple, with a chevron, the name and the count, and opens or closes its section. All start open.
- A cell has 28px of padding, the component's name on top, in grey, and a small demo below: one example of the component, never several side by side. On hover or keyboard focus the name takes the normal text colour and an arrow shows right after it.
- Density, Surface Levels and Typeset are not in the grid, the counts or search. Their pages open by direct link only.

## Component page

- One scroll in a centred column, 896px wide.
- From the top: the title with previous and next arrow buttons on its right, the description, and the import line with a copy button.
- Then the sections Variants, Sizes, States and Compositions. Each title sits above its examples. A section with no examples is left out.
- A section has two equal columns. One with an example that needs the whole width (a chart, a data table) has one column for all its examples. On a phone every section has one.
- Every example is in its own frame, in the middle. A bar on top of the frame says in words what the example shows ("Extra small, 24px") and, when one prop, class or part makes it so, names that at the end (`size="xs"`).
- One example shows one size, state or variant.

## Playground page

Every component but the ones named here. Chart, Data Table, Density, Surface Levels, Typeset and the other pages that are not in the grid are component pages as above.

- The page column is up to 1280px wide.
- Title row, description and import line as on a component page. Then the playground: a framed preview, at least 480px high, with a 280px panel of controls beside it, which stays in view while the preview and code scroll past. The panel moves under the preview when the column is narrower than 768px, as on phones.
- Under the preview, the code for what it shows, with a copy button. Only what differs from the defaults is written.
- The panel has a Reset button. Its controls, all the default size, are choices (a segmented control, or chips past four options), switches, text, a count with − and + buttons, and an icon that is on or off, at the start or end. Switches come last. A control that would do nothing is left out (the inset slider's on the default one, and the other way round).
- The address holds what differs from the defaults (`#/button?variant=outline&size=lg`). It is replaced, not added to the history, and a value a control does not offer is ignored.
- A playground page has no Variants, Sizes, States or Compositions; its stories stay in Storybook. On the dev server only, `#/<id>/stories` shows them in the showcase, for the tests.
- Button: variant, size, icon only, disabled, loading, label and icon. "Icon only" takes the matching icon size and shows only the icon, named by the label.
- Tabs: 2 to 8 tabs, a label pattern (`Tab {n}`), orientation, variant, size and icon.
- Overlays start closed and open from a trigger in the preview. The Toast page mounts its own toaster and fires from a button.
- The Sidebar preview is contained in its frame: it takes the frame's height, keeps no cookie and has no keyboard shortcut, so the side panel beside it is never touched.
- A preview's links go nowhere, so the address keeps the settings.
- The other components offer their own props. Button-like sizes keep "Icon only" as its own switch. Counts start at 2 (input OTP slots at 4, calendar months and toggle spacing below that).
- Editor panel previews keep their values to themselves: nothing they change reaches the page's theme.
- Resizable, Scroll Area, Message Scroller, the pickers and the other previews work as in an app. Message Scroller has a button that adds a message.
- Select and Combobox offer a fixed list of fruits. Combobox is single choice only.
- One spec per page in `apps/showcase/src/playground/specs/<id>.tsx`: its controls with their defaults, the preview and the code. Adding the file makes the page a playground.

## Search

- A click or `/` puts the cursor in the field. Nothing opens until something is typed.
- The results open under the field at the same width. Each row has the component's name, with the typed letters standing out, and its section in grey on the right.
- Arrow keys move through matches and similar components as one list, Enter opens the highlighted one, and Esc closes the list. The first match starts highlighted.
- Names from other libraries work too: "modal" finds Dialog, "dropdown" finds Dropdown Menu and Select.
- With no match it says "No components found".

## Similar components

- Shown under the matches, below a line and the label "Similar", when there are one to three matches.
- Take the lists of all the matches in order, skip duplicates and components that already match, and show the first three.
- A component with no list uses others from its own section.

### Actions

| Component         | Similar                                 |
| ----------------- | --------------------------------------- |
| Button            | Button Group, Toggle, Reveal Button     |
| Button Group      | Toggle Group, Segmented Control, Button |
| Toggle            | Switch, Checkbox, Toggle Group          |
| Toggle Group      | Segmented Control, Button Group, Toggle |
| Reveal Button     | Button, Tooltip                         |
| Segmented Control | Tabs, Toggle Group, Radio Group         |

### Inputs

| Component    | Similar                              |
| ------------ | ------------------------------------ |
| Input        | Input Group, Textarea, Field         |
| Textarea     | Input, Input Group, Field            |
| Input Group  | Input, Number Field, Button Group    |
| Input OTP    | Input, Number Field                  |
| Number Field | Slider, Input, Input Group           |
| Select       | Combobox, Dropdown Menu, Radio Group |
| Combobox     | Select, Command, Font Picker         |
| Checkbox     | Switch, Radio Group, Toggle          |
| Radio Group  | Select, Segmented Control, Checkbox  |
| Switch       | Checkbox, Toggle, Segmented Control  |
| Slider       | Number Field, Progress               |
| Calendar     | Popover, Input                       |
| Field        | Label, Input, Property Row           |
| Label        | Field, Input                         |

### Navigation

| Component       | Similar                                       |
| --------------- | --------------------------------------------- |
| Sidebar         | Navigation Menu, Drawer, Panel Section        |
| Breadcrumb      | Pagination, Navigation Menu                   |
| Tabs            | Segmented Control, Navigation Menu, Accordion |
| Menubar         | Dropdown Menu, Navigation Menu, Context Menu  |
| Navigation Menu | Menubar, Sidebar, Tabs                        |
| Pagination      | Breadcrumb, Data Table, Carousel              |
| Command         | Combobox, Dropdown Menu, Dialog               |

### Overlays

| Component     | Similar                        |
| ------------- | ------------------------------ |
| Alert Dialog  | Dialog, Alert, Toast           |
| Context Menu  | Dropdown Menu, Menubar         |
| Dialog        | Alert Dialog, Drawer, Popover  |
| Drawer        | Dialog, Sidebar, Popover       |
| Dropdown Menu | Context Menu, Select, Menubar  |
| Popover       | Tooltip, Dropdown Menu, Dialog |
| Tooltip       | Popover, Kbd                   |

### Feedback

| Component  | Similar                         |
| ---------- | ------------------------------- |
| Alert      | Toast, Alert Dialog, Badge      |
| Toast      | Alert, Alert Dialog             |
| Progress   | Spinner, Skeleton, Slider       |
| Skeleton   | Spinner, Progress, Empty        |
| Spinner    | Progress, Skeleton              |
| Status Dot | Badge, Spinner                  |
| Badge      | Status Dot, Contrast Badge, Kbd |
| Empty      | Skeleton, Alert, Card           |

### Data display

| Component   | Similar                            |
| ----------- | ---------------------------------- |
| Chart       | Data Table, Progress               |
| Data Table  | Table, Pagination, List Row        |
| Table       | Data Table, List Row, Property Row |
| Card        | Item, Panel Section, Empty         |
| Avatar      | Badge, Status Dot, Item            |
| Kbd         | Badge, Tooltip                     |
| List Row    | Item, Property Row, Table          |
| Marker      | Separator, Badge                   |
| Item        | List Row, Card, Attachment         |
| Code Block  | Kbd, Textarea                      |
| Carousel    | Scroll Area, Pagination            |
| Accordion   | Collapsible, Tabs, Panel Section   |
| Collapsible | Accordion, Panel Section           |

### Conversation

| Component        | Similar                          |
| ---------------- | -------------------------------- |
| Questionnaire    | Radio Group, Field, Card         |
| Message Scroller | Scroll Area, Message             |
| Message          | Bubble, Message Scroller, Avatar |
| Attachment       | Item, Message, Card              |
| Bubble           | Message, Card                    |

### Layout

| Component   | Similar                     |
| ----------- | --------------------------- |
| Resizable   | Sidebar, Separator          |
| Scroll Area | Message Scroller, Resizable |
| Separator   | Marker, Resizable           |

### Editor panels

| Component       | Similar                                    |
| --------------- | ------------------------------------------ |
| Color Picker    | Color Field, Color Swatch, Gradient Editor |
| Color Field     | Color Picker, Color Swatch, Input          |
| Color Swatch    | Color Field, Color Picker                  |
| Contrast Badge  | Badge, Color Field                         |
| Gradient Editor | Color Picker, Slider                       |
| Font Picker     | Combobox, Select                           |
| Alignment Grid  | Segmented Control, Toggle Group            |
| Panel Section   | Collapsible, Accordion, Property Row       |
| Property Row    | Field, List Row, Panel Section             |
