# Showcase redesign

The spec for milestone M2. The drawings are in `Glaze.duet`, page "showcase v2": the grid page and component page in light and dark, and search in light. Phones and dark search are not drawn yet.

## Both pages

- The top bar is 80px high and purple (`#370277`) in light and dark. These are fixed brand colours, because Nova's `--brand` is black or near white.
- Left: the logo, with a pink mark and a white wordmark. Centre: the search field, 480px wide and 40px high. Right: the mode button, the info button and a pink (`#fe6ccb`) "Customize" button that opens Glaze Studio.
- The info button opens a popover: "Glaze" with the package version, a "GitHub" link to the repo, the command `npx @amit-kap/glaze init` with a copy button, and "Prerequisites" with React 19 and Tailwind 4, each with its logo.
- There is no side panel, theme menu, view options or Tokens tab.

## Grid page

- Full width: 6 columns of 240px at 1440px, rows of 152px. A cell can span columns and rows.
- All 72 components, in nine sections. A section header is 64px high with a chevron, the name and the count, and opens or closes its section. All start open.
- A cell has the component's name on top and a small demo below. Hover shows "Open" with an arrow.
- Density, Surface Levels and Typeset are not in the grid, the counts or search. Their pages open by direct link only.

## Component page

- One scroll in a centred column, 840px wide.
- From the top: "All components" back button, the title with previous and next arrow buttons on its right, the description, and the import line with a copy button.
- Then the sections Variants, Sizes, States and Compositions. Each title sits above its examples. A section with no examples is left out.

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

| Component | Similar |
| --- | --- |
| Button | Button Group, Toggle, Reveal Button |
| Button Group | Toggle Group, Segmented Control, Button |
| Toggle | Switch, Checkbox, Toggle Group |
| Toggle Group | Segmented Control, Button Group, Toggle |
| Reveal Button | Button, Tooltip |
| Segmented Control | Tabs, Toggle Group, Radio Group |

### Inputs

| Component | Similar |
| --- | --- |
| Input | Input Group, Textarea, Field |
| Textarea | Input, Input Group, Field |
| Input Group | Input, Number Field, Button Group |
| Input OTP | Input, Number Field |
| Number Field | Slider, Input, Input Group |
| Select | Combobox, Dropdown Menu, Radio Group |
| Combobox | Select, Command, Font Picker |
| Checkbox | Switch, Radio Group, Toggle |
| Radio Group | Select, Segmented Control, Checkbox |
| Switch | Checkbox, Toggle, Segmented Control |
| Slider | Number Field, Progress |
| Calendar | Popover, Input |
| Field | Label, Input, Property Row |
| Label | Field, Input |

### Color & type

| Component | Similar |
| --- | --- |
| Color Picker | Color Field, Color Swatch, Gradient Editor |
| Color Field | Color Picker, Color Swatch, Input |
| Color Swatch | Color Field, Color Picker |
| Contrast Badge | Badge, Color Field |
| Gradient Editor | Color Picker, Slider |
| Font Picker | Combobox, Select |
| Alignment Grid | Segmented Control, Toggle Group |

### Navigation

| Component | Similar |
| --- | --- |
| Sidebar | Navigation Menu, Drawer, Panel Section |
| Breadcrumb | Pagination, Navigation Menu |
| Tabs | Segmented Control, Navigation Menu, Accordion |
| Menubar | Dropdown Menu, Navigation Menu, Context Menu |
| Navigation Menu | Menubar, Sidebar, Tabs |
| Pagination | Breadcrumb, Data Table, Carousel |
| Command | Combobox, Dropdown Menu, Dialog |

### Overlays

| Component | Similar |
| --- | --- |
| Alert Dialog | Dialog, Alert, Toast |
| Context Menu | Dropdown Menu, Menubar |
| Dialog | Alert Dialog, Drawer, Popover |
| Drawer | Dialog, Sidebar, Popover |
| Dropdown Menu | Context Menu, Select, Menubar |
| Popover | Tooltip, Dropdown Menu, Dialog |
| Tooltip | Popover, Kbd |

### Feedback

| Component | Similar |
| --- | --- |
| Alert | Toast, Alert Dialog, Badge |
| Toast | Alert, Alert Dialog |
| Progress | Spinner, Skeleton, Slider |
| Skeleton | Spinner, Progress, Empty |
| Spinner | Progress, Skeleton |
| Status Dot | Badge, Spinner |
| Badge | Status Dot, Contrast Badge, Kbd |
| Empty | Skeleton, Alert, Card |

### Data display

| Component | Similar |
| --- | --- |
| Chart | Data Table, Progress |
| Data Table | Table, Pagination, List Row |
| Table | Data Table, List Row, Property Row |
| Card | Item, Panel Section, Empty |
| Avatar | Badge, Status Dot, Item |
| Kbd | Badge, Tooltip |
| List Row | Item, Property Row, Table |
| Marker | Separator, Badge |
| Property Row | Field, List Row, Panel Section |
| Item | List Row, Card, Attachment |
| Code Block | Kbd, Textarea |
| Carousel | Scroll Area, Pagination |
| Accordion | Collapsible, Tabs, Panel Section |
| Collapsible | Accordion, Panel Section |

### Conversation

| Component | Similar |
| --- | --- |
| Questionnaire | Radio Group, Field, Card |
| Message Scroller | Scroll Area, Message |
| Message | Bubble, Message Scroller, Avatar |
| Attachment | Item, Message, Card |
| Bubble | Message, Card |

### Layout

| Component | Similar |
| --- | --- |
| Panel Section | Collapsible, Accordion, Property Row |
| Resizable | Sidebar, Separator |
| Scroll Area | Message Scroller, Resizable |
| Separator | Marker, Resizable |
