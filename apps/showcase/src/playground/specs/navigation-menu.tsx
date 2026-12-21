import { StarIcon } from "lucide-react"

import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
  navigationMenuTriggerStyle,
} from "@amit-kap/glaze/components/navigation-menu"
import { jsxElement, jsxProp } from "../code"
import { stay } from "../preview"
import { definePlayground, type Values } from "../types"

const TRIGGERS = ["Products", "Resources", "Company", "Support"]

const LINKS = [
  ["Introduction", "Start here"],
  ["Installation", "Add it to a project"],
  ["Theming", "Colors and type"],
  ["Components", "Every part"],
  ["Changelog", "What is new"],
  ["Community", "Ask and share"],
]

const controls = {
  align: {
    type: "enum",
    label: "Align",
    options: ["start", "center", "end"],
    default: "start",
  },
  count: { type: "number", label: "Menus", default: 2, min: 2, max: 4 },
  links: { type: "number", label: "Links", default: 3, min: 2, max: 6 },
  icon: { type: "boolean", label: "Icon", default: false },
  descriptions: { type: "boolean", label: "Descriptions", default: true },
  plain: { type: "boolean", label: "Plain link", default: false },
} as const

const linksOf = ({ links }: Values<typeof controls>) => LINKS.slice(0, links)

export default definePlayground({
  controls,
  render(values) {
    const { align, count, icon, descriptions, plain } = values
    return (
      <NavigationMenu align={align}>
        <NavigationMenuList>
          {TRIGGERS.slice(0, count).map((trigger) => (
            <NavigationMenuItem key={trigger}>
              <NavigationMenuTrigger>{trigger}</NavigationMenuTrigger>
              <NavigationMenuContent>
                <ul className="w-64">
                  {linksOf(values).map(([name, text]) => (
                    <li key={name}>
                      <NavigationMenuLink href="#" onClick={stay}>
                        {icon && <StarIcon />}
                        <span className="flex flex-col gap-1">
                          <span className="font-medium">{name}</span>
                          {descriptions && (
                            <span className="text-muted-foreground">
                              {text}
                            </span>
                          )}
                        </span>
                      </NavigationMenuLink>
                    </li>
                  ))}
                </ul>
              </NavigationMenuContent>
            </NavigationMenuItem>
          ))}
          {plain && (
            <NavigationMenuItem>
              <NavigationMenuLink
                href="#"
                onClick={stay}
                className={navigationMenuTriggerStyle()}
              >
                Docs
              </NavigationMenuLink>
            </NavigationMenuItem>
          )}
        </NavigationMenuList>
      </NavigationMenu>
    )
  },
  code(values) {
    const { align, count, icon, descriptions, plain } = values
    const href = jsxProp("href", "#")
    const links = linksOf(values).map(([name, text]) =>
      jsxElement(
        "li",
        [],
        [
          jsxElement(
            "NavigationMenuLink",
            [href],
            [
              ...(icon ? ["<StarIcon />"] : []),
              jsxElement(
                "span",
                [jsxProp("className", "flex flex-col gap-1")],
                [
                  jsxElement(
                    "span",
                    [jsxProp("className", "font-medium")],
                    [name]
                  ),
                  ...(descriptions
                    ? [
                        jsxElement(
                          "span",
                          [jsxProp("className", "text-muted-foreground")],
                          [text]
                        ),
                      ]
                    : []),
                ]
              ),
            ]
          ),
        ]
      )
    )
    return jsxElement(
      "NavigationMenu",
      align === "start" ? [] : [jsxProp("align", align)],
      [
        jsxElement(
          "NavigationMenuList",
          [],
          [
            ...TRIGGERS.slice(0, count).map((trigger) =>
              jsxElement(
                "NavigationMenuItem",
                [],
                [
                  jsxElement("NavigationMenuTrigger", [], [trigger]),
                  jsxElement(
                    "NavigationMenuContent",
                    [],
                    [jsxElement("ul", [jsxProp("className", "w-64")], links)]
                  ),
                ]
              )
            ),
            ...(plain
              ? [
                  jsxElement(
                    "NavigationMenuItem",
                    [],
                    [
                      jsxElement(
                        "NavigationMenuLink",
                        [href, "className={navigationMenuTriggerStyle()}"],
                        ["Docs"]
                      ),
                    ]
                  ),
                ]
              : []),
          ]
        ),
      ]
    )
  },
})
