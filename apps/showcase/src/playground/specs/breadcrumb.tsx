import * as React from "react"
import { HouseIcon, SlashIcon } from "lucide-react"

import {
  Breadcrumb,
  BreadcrumbEllipsis,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@amit-kap/glaze/components/breadcrumb"
import { jsxElement, jsxProp } from "../code"
import { stay } from "../preview"
import { definePlayground, type Value, type Values } from "../types"

const NAMES = [
  "Home",
  "Docs",
  "Components",
  "Navigation",
  "Menus",
  "Breadcrumb",
]

// Keeps the icon on the name's line.
const LINK = "inline-flex items-center gap-1"

const controls = {
  count: { type: "number", label: "Levels", default: 3, min: 2, max: 6 },
  icon: { type: "boolean", label: "Icon", default: false },
  slash: { type: "boolean", label: "Slash separator", default: false },
  ellipsis: {
    type: "boolean",
    label: "Ellipsis",
    default: false,
    when: (values: Record<string, Value>) => (values.count as number) > 2,
  },
} as const

// The first and the current page stay; the ellipsis stands for what is between
// them and the page's parent.
function crumbs({ count, ellipsis }: Values<typeof controls>) {
  const names = [...NAMES.slice(0, count - 1), NAMES[5]]
  if (!ellipsis || count < 3) return names
  return [names[0], null, ...names.slice(count > 3 ? -2 : -1)]
}

export default definePlayground({
  controls,
  render(values) {
    const all = crumbs(values)
    return (
      <Breadcrumb>
        <BreadcrumbList>
          {all.map((name, index) => (
            <React.Fragment key={name ?? "more"}>
              {index > 0 && (
                <BreadcrumbSeparator>
                  {values.slash ? <SlashIcon /> : undefined}
                </BreadcrumbSeparator>
              )}
              <BreadcrumbItem>
                {name === null ? (
                  <BreadcrumbEllipsis />
                ) : index === all.length - 1 ? (
                  <BreadcrumbPage>{name}</BreadcrumbPage>
                ) : (
                  <BreadcrumbLink href="#" onClick={stay} className={LINK}>
                    {index === 0 && values.icon && (
                      <HouseIcon className="size-(--icon-size)" />
                    )}
                    {name}
                  </BreadcrumbLink>
                )}
              </BreadcrumbItem>
            </React.Fragment>
          ))}
        </BreadcrumbList>
      </Breadcrumb>
    )
  },
  code(values) {
    const all = crumbs(values)
    const separator = values.slash
      ? jsxElement("BreadcrumbSeparator", [], ["<SlashIcon />"])
      : "<BreadcrumbSeparator />"
    return jsxElement(
      "Breadcrumb",
      [],
      [
        jsxElement(
          "BreadcrumbList",
          [],
          all.flatMap((name, index) => {
            const inner =
              name === null
                ? "<BreadcrumbEllipsis />"
                : index === all.length - 1
                  ? jsxElement("BreadcrumbPage", [], [name])
                  : jsxElement(
                      "BreadcrumbLink",
                      [jsxProp("href", "#"), jsxProp("className", LINK)],
                      index === 0 && values.icon
                        ? ['<HouseIcon className="size-(--icon-size)" />', name]
                        : [name]
                    )
            const item = jsxElement("BreadcrumbItem", [], [inner])
            return index ? [separator, item] : [item]
          })
        ),
      ]
    )
  },
})
