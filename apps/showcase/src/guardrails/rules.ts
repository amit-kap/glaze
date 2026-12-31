// The guardrails, in the order the page shows them. A rule's example is a pair
// of code snippets here, or a pair of pictures in ./examples under the same id.
// The page does not show `scope` and `check`: they are for agents.

/** `all`: good in any project. `glaze`: needs Glaze's own parts. */
export type Scope = "all" | "glaze"

/**
 * What can catch a break of the rule. `now`: `npm run check:tokens` stops the
 * usual mistake, in Glaze's own code. `linter`: a linter could, not built.
 * `test`: only a test that opens the page could, not built. `judgment`: a
 * person has to look.
 */
export type Check = "now" | "linter" | "test" | "judgment"

export type Rule = {
  id: string
  title: string
  why: string
  scope: Scope
  check: Check
  /** Don't, then do. */
  code?: readonly [dont: string, instead: string]
}

export const GROUPS: readonly {
  id: string
  name: string
  description: string
  rules: readonly Rule[]
}[] = [
  {
    id: "type",
    name: "Type",
    description: "Size and weight say what to read first.",
    rules: [
      {
        id: "text-sizes",
        title: "Always use one of the six text sizes",
        why: "Display, heading, title, body, caption and micro cover every screen. A size in between looks like a mistake beside them.",
        scope: "glaze",
        check: "linter",
      },
      {
        id: "weights",
        title: "Always stay with three weights",
        why: "Normal to read, medium to name things, strong for the one thing that stands out. When everything is bold, nothing is.",
        scope: "glaze",
        check: "now",
      },
      {
        id: "sentence-case",
        title: "Always write labels in sentence case",
        why: "Size and weight already set the order. Capitals shout, and they are slower to read.",
        scope: "all",
        check: "now",
      },
      {
        id: "component-text",
        title: "Never set a text size on a component",
        why: "A component's size changes its text, height and padding together. Text set by hand stays behind.",
        scope: "glaze",
        check: "linter",
        code: [
          '<Button className="text-[12px]">Export</Button>',
          '<Button size="xs">Export</Button>',
        ],
      },
      {
        id: "line-height",
        title: "Always let the text size set the line height",
        why: "Each size brings its own line height from the theme. One set by hand does not follow when the theme changes.",
        scope: "glaze",
        check: "now",
        code: [
          '<p className="text-body leading-6">',
          '<p className="text-body">',
        ],
      },
    ],
  },
  {
    id: "color",
    name: "Color",
    description: "One set of colors, readable in light and dark.",
    rules: [
      {
        id: "two-text-colors",
        title: "Always keep text to two colors",
        why: "The main color for what people came to read, the muted one for the rest. A third, faded step is hard to read.",
        scope: "glaze",
        check: "now",
      },
      {
        id: "theme-colors",
        title: "Always take colors from the theme",
        why: "Change the theme and every part follows. A color pasted into one place keeps the old look.",
        scope: "glaze",
        check: "now",
      },
      {
        id: "real-tokens",
        title: "Always use a color name Glaze has",
        why: "A name that does not exist gives no error. The element just shows up with no color.",
        scope: "glaze",
        check: "linter",
        code: [
          '<p className="bg-surface text-danger">',
          '<p className="bg-card text-destructive">',
        ],
      },
      {
        id: "shared-fills",
        title: "Always use the shared hover and selected fills",
        why: "They are see-through tints of the text color, so they work on any surface. A fixed gray disappears on some and stains others.",
        scope: "glaze",
        check: "linter",
      },
      {
        id: "color-alone",
        title: "Never let color say it alone",
        why: "Many people cannot tell red from green. Add a word or an icon.",
        scope: "all",
        check: "judgment",
      },
      {
        id: "contrast",
        title: "Always keep text readable in light and dark",
        why: "Text needs a contrast of 4.5 to 1 against what is behind it. A pair that passes in light can fail in dark.",
        scope: "all",
        check: "test",
      },
    ],
  },
  {
    id: "accessibility",
    name: "Accessibility",
    description: "What a mouse can do, a keyboard and a screen reader can too.",
    rules: [
      {
        id: "focus-ring",
        title: "Always show keyboard focus the same way",
        why: "People who move with the keyboard look for one signal. Take it away and they are lost.",
        scope: "all",
        check: "linter",
      },
      {
        id: "focus-cut",
        title: "Never cut off the focus ring",
        why: "A box that hides what overflows also hides the ring of the controls at its edge. Leave room for it.",
        scope: "all",
        check: "test",
      },
      {
        id: "field-label",
        title: "Always give a field a label",
        why: "Placeholder text goes away when you type, and then nothing says what the field is for.",
        scope: "all",
        check: "linter",
      },
      {
        id: "zoom",
        title: "Never block zoom",
        why: "Some people zoom in to read. Without it they cannot use the page.",
        scope: "all",
        check: "linter",
        code: [
          '<meta name="viewport" content="width=device-width, user-scalable=no" />',
          '<meta name="viewport" content="width=device-width, initial-scale=1" />',
        ],
      },
    ],
  },
  {
    id: "navigation",
    name: "Navigation",
    description: "People know where they are and how to get back.",
    rules: [
      {
        id: "current-page",
        title: "Always mark the current page in the menu",
        why: "One look at the menu answers “where am I?”. Mark it for screen readers too, with aria-current.",
        scope: "all",
        check: "test",
      },
      {
        id: "dead-links",
        title: "Never leave a link that goes nowhere",
        why: "It looks finished, and a click only jumps to the top of the page.",
        scope: "all",
        check: "linter",
        code: ['<a href="#">Privacy</a>', '<a href="/privacy">Privacy</a>'],
      },
      {
        id: "no-reload",
        title: "Always change pages through the router, if there is one",
        why: "A plain link loads the whole app again and loses what was open.",
        scope: "all",
        check: "linter",
        code: [
          '<a href="/pricing">Pricing</a>',
          '<Link to="/pricing">Pricing</Link>',
        ],
      },
      {
        id: "back",
        title: "Always send “Back” to a named page",
        why: "Someone who came from a search has no earlier page of yours. The browser's back takes them off the site.",
        scope: "all",
        check: "linter",
        code: [
          "<Button onClick={() => history.back()}>Back</Button>",
          '<Link to="/invoices">Invoices</Link>',
        ],
      },
      {
        id: "other-sites",
        title: "Always open other sites in a new tab",
        why: "Your page is still there when they are done. Links inside the site stay in the same tab.",
        scope: "all",
        check: "linter",
        code: [
          '<a href="https://github.com">GitHub</a>',
          '<a href="https://github.com" target="_blank" rel="noreferrer">GitHub</a>',
        ],
      },
      {
        id: "name-menus",
        title: "Always name each menu",
        why: "A screen reader lists every menu on the page. Without names they all read “navigation”.",
        scope: "all",
        check: "linter",
        code: ["<nav>", '<nav aria-label="Settings">'],
      },
    ],
  },
  {
    id: "forms",
    name: "Forms and dialogs",
    description: "Filling in and answering holds no surprises.",
    rules: [
      {
        id: "phone-fields",
        title: "Always make field text 16px on phones",
        why: "Below that, an iPhone zooms the whole page when you tap the field. Glaze's fields already do this.",
        scope: "all",
        check: "test",
      },
      {
        id: "own-dialogs",
        title: "Never use the browser's own popups",
        why: "They freeze the page and ignore the design. A dialog can also say what will happen.",
        scope: "all",
        check: "linter",
      },
    ],
  },
  {
    id: "spacing",
    name: "Spacing",
    description: "Distance shows what belongs together.",
    rules: [
      {
        id: "spacing-steps",
        title: "Always space in steps of 4px",
        why: "4, 8, 12, 16, 24. When every gap is a step, the page lines up by itself.",
        scope: "all",
        check: "linter",
      },
      {
        id: "container-gap",
        title: "Always let the container set the gap",
        why: "One gap, like auto layout. With a margin on each item, the last one leaves a space nobody asked for.",
        scope: "all",
        check: "linter",
      },
      {
        id: "negative-margin",
        title: "Never pull things over each other with a negative margin",
        why: "It fits until the text wraps, and then it covers something. A small pull to line up an edge is fine.",
        scope: "all",
        check: "linter",
      },
      {
        id: "empty-box",
        title: "Never use an empty box as a space",
        why: "Nobody can see it or knows why it is there. A gap says what it is.",
        scope: "all",
        check: "linter",
        code: [
          '<Profile />\n<div className="h-10" />\n<Billing />',
          '<div className="flex flex-col gap-10">\n  <Profile />\n  <Billing />\n</div>',
        ],
      },
      {
        id: "logical-sides",
        title: "Always say start and end, not left and right",
        why: "The page then flips by itself in Hebrew and Arabic.",
        scope: "all",
        check: "now",
        code: [
          '<div className="pl-4 text-left">',
          '<div className="ps-4 text-start">',
        ],
      },
    ],
  },
  {
    id: "layout",
    name: "Layout and surfaces",
    description: "Every panel, corner and button is part of one product.",
    rules: [
      {
        id: "floating",
        title: "Always open floating panels with a Glaze popup",
        why: "It picks the surface and shadow for its level, so a menu still stands out on top of a dialog, in dark too.",
        scope: "glaze",
        check: "judgment",
      },
      {
        id: "corners",
        title: "Always take corners from the theme",
        why: "Make the theme rounder and every corner follows. A fixed one stays as it was.",
        scope: "glaze",
        check: "now",
      },
      {
        id: "scroll-fade",
        title: "Always fade the edge of a list that scrolls",
        why: "A row cut in half looks broken. A fade says there is more. Use ScrollArea or the scroll-list class.",
        scope: "glaze",
        check: "linter",
      },
      {
        id: "blend",
        title: "Always close off a blend effect",
        why: "A blend mixes with everything behind it, the page included. Inside an isolated box it looks the same anywhere.",
        scope: "all",
        check: "linter",
        code: [
          '<div>\n  <img className="mix-blend-multiply" />\n</div>',
          '<div className="isolate">\n  <img className="mix-blend-multiply" />\n</div>',
        ],
      },
      {
        id: "one-main-button",
        title: "Always keep one main button in a view",
        why: "Two strong buttons make people stop and choose. One shows the way forward.",
        scope: "all",
        check: "judgment",
      },
      {
        id: "visible-height",
        title: "Always fit the height people can see",
        why: "On a phone, the browser's bars cover part of a 100vh page, and the button at the bottom with it.",
        scope: "all",
        check: "linter",
        code: ['<main className="h-screen">', '<main className="h-svh">'],
      },
      {
        id: "layers",
        title: "Always stack with the four named layers",
        why: "Raised, sticky, fixed, overlay. A number made up on the spot ends up over something it should not cover.",
        scope: "glaze",
        check: "now",
        code: [
          '<header className="sticky top-0 z-[999]">',
          '<header className="sticky top-0 z-sticky">',
        ],
      },
      {
        id: "shortcuts",
        title: "Always draw shortcuts with Kbd",
        why: "People spot a shortcut faster when it looks the same in a menu, a tooltip and a sentence.",
        scope: "glaze",
        check: "judgment",
      },
      {
        id: "icon-tooltip",
        title: "Always name an icon button, and show the name",
        why: "An icon alone is a guess. The tooltip says it to the eye, and aria-label to a screen reader.",
        scope: "all",
        check: "linter",
      },
    ],
  },
  {
    id: "motion",
    name: "Motion",
    description: "Movement is quick, and never makes anyone wait.",
    rules: [
      {
        id: "speeds",
        title: "Always use one of the theme's speeds",
        why: "Fast, base, moderate and slow, by the size of what moves. A time typed by hand matches nothing else.",
        scope: "glaze",
        check: "now",
        code: [
          '<div className="transition-opacity duration-300">',
          '<div className="transition-opacity duration-(--duration-slow)">',
        ],
      },
      {
        id: "name-what-moves",
        title: "Always name what moves",
        why: "“Animate everything” also animates things nobody meant to, such as a size change.",
        scope: "all",
        check: "now",
        code: [
          '<div className="transition-all">',
          '<div className="transition-colors">',
        ],
      },
      {
        id: "reduced-motion",
        title: "Always stop movement when people ask for less",
        why: "Movement can make people sick. Fades may stay. Glaze's speeds and loops already do this.",
        scope: "all",
        check: "test",
        code: [
          '<SunIcon className="animate-spin" />',
          '<SunIcon className="animate-loop-spin" />',
        ],
      },
      {
        id: "one-highlight",
        title: "Always share one hover highlight in a list",
        why: "It slides from row to row. With a hover on each row, one fades out while the next fades in. Move over both lists to compare. They are slowed down here.",
        scope: "glaze",
        check: "judgment",
      },
      {
        id: "swap-together",
        title: "Always swap two things at the same time",
        why: "The new one comes in while the old one leaves. One after the other takes twice as long, with nothing in between.",
        scope: "all",
        check: "judgment",
      },
      {
        id: "reveal-once",
        title: "Never fade in each section on scroll",
        why: "The page arrives once, as a whole. Otherwise people wait again every time they scroll.",
        scope: "all",
        check: "judgment",
        code: [
          "<FadeInOnScroll><Features /></FadeInOnScroll>\n<FadeInOnScroll><Pricing /></FadeInOnScroll>",
          "<Features />\n<Pricing />",
        ],
      },
      {
        id: "panel-height",
        title: "Always open panels with Collapsible or Accordion",
        why: "They measure the content and open to exactly that height. A guessed height jumps or cuts the text.",
        scope: "glaze",
        check: "judgment",
        code: [
          '<div className={open ? "max-h-96" : "max-h-0"}>',
          "<Collapsible open={open}>\n  <CollapsibleContent>",
        ],
      },
      {
        id: "one-motion-library",
        title: "Always keep to one way of animating",
        why: "Glaze animates with CSS. If a project needs a library, it picks one, or the reduced motion setting misses half of it.",
        scope: "all",
        check: "linter",
        code: [
          'import { motion } from "motion/react"\nimport gsap from "gsap"',
          'import { motion } from "motion/react"',
        ],
      },
    ],
  },
  {
    id: "loading",
    name: "Loading and speed",
    description: "Something shows at once, and the page stays still.",
    rules: [
      {
        id: "skeleton",
        title: "Always show the shape of what is coming",
        why: "A skeleton says what to expect, and nothing jumps when it arrives. A spinner only says “wait”.",
        scope: "all",
        check: "judgment",
      },
      {
        id: "button-loading",
        title: "Always put a button's spinner where its icon was",
        why: "The button keeps its width and its words. Disable it too, so a second click does nothing.",
        scope: "glaze",
        check: "judgment",
      },
      {
        id: "image-size",
        title: "Always hold a place for an image",
        why: "Without a size it takes no room until it loads, and then pushes everything below it down.",
        scope: "all",
        check: "linter",
      },
      {
        id: "icon-imports",
        title: "Always import only the icons you use",
        why: "The whole set is more than a thousand icons, and everyone downloads them.",
        scope: "all",
        check: "linter",
        code: [
          'import * as Icons from "lucide-react"',
          'import { PlusIcon } from "lucide-react"',
        ],
      },
    ],
  },
  {
    id: "components",
    name: "Components",
    description: "Every screen is built from the same parts.",
    rules: [
      {
        id: "own-select",
        title: "Always use Glaze's Select and Calendar",
        why: "The browser draws its own list and calendar, with its own colors, corners and type.",
        scope: "glaze",
        check: "linter",
      },
      {
        id: "one-base",
        title: "Never add a second component library",
        why: "Glaze is built on Base UI. With Radix beside it, everything loads twice, and menus and dialogs fight over focus.",
        scope: "glaze",
        check: "linter",
        code: [
          'import * as Dialog from "@radix-ui/react-dialog"',
          'import { Dialog } from "@amit-kap/glaze/components/dialog"',
        ],
      },
      {
        id: "fix-in-glaze",
        title: "Always fix a gap in Glaze, not in the app",
        why: "A copied component stops getting fixes. Ask for the change in Glaze, and every project gets it.",
        scope: "glaze",
        check: "judgment",
        code: [
          'import { Button } from "./ui/my-button"',
          'import { Button } from "@amit-kap/glaze/components/button"',
        ],
      },
      {
        id: "one-icon-set",
        title: "Always use one icon set",
        why: "Two sets draw the same thing in two ways. Glaze uses Lucide.",
        scope: "all",
        check: "linter",
      },
      {
        id: "icon-line",
        title: "Always draw icons with the same line",
        why: "Thin beside thick looks like two sets. In Glaze, one theme setting changes them all.",
        scope: "all",
        check: "linter",
      },
      {
        id: "no-emoji",
        title: "Never use an emoji or a typed sign as an icon",
        why: "It looks different on every device and ignores your colors. Take the real icon from the set.",
        scope: "all",
        check: "linter",
      },
    ],
  },
]
