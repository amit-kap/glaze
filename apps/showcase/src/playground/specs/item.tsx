import { StarIcon } from "lucide-react"

import { Button } from "@amit-kap/glaze/components/button"
import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemGroup,
  ItemMedia,
  ItemTitle,
} from "@amit-kap/glaze/components/item"
import { jsxElement, jsxProp } from "../code"
import { definePlayground } from "../types"

const NAMES = ["Design", "Engineering", "Marketing", "Sales", "Support"]

const controls = {
  variant: {
    type: "enum",
    label: "Variant",
    options: ["default", "outline", "muted"],
    default: "outline",
  },
  size: {
    type: "enum",
    label: "Size",
    options: ["xs", "sm", "default"],
    default: "default",
  },
  count: { type: "number", label: "Items", default: 2, min: 2, max: 5 },
  description: { type: "boolean", label: "Description", default: true },
  action: { type: "boolean", label: "Action", default: true },
  icon: { type: "boolean", label: "Icon", default: true },
} as const

export default definePlayground({
  controls,
  render({ variant, size, count, description, action, icon }) {
    return (
      <ItemGroup className="max-w-md">
        {NAMES.slice(0, count).map((name) => (
          <Item key={name} role="listitem" variant={variant} size={size}>
            {icon && (
              <ItemMedia variant="icon">
                <StarIcon />
              </ItemMedia>
            )}
            <ItemContent>
              <ItemTitle>{name}</ItemTitle>
              {description && (
                <ItemDescription>Files and tasks of the team.</ItemDescription>
              )}
            </ItemContent>
            {action && (
              <ItemActions>
                <Button variant="outline" size="xs">
                  Open
                </Button>
              </ItemActions>
            )}
          </Item>
        ))}
      </ItemGroup>
    )
  },
  code({ variant, size, count, description, action, icon }) {
    return jsxElement(
      "ItemGroup",
      [],
      NAMES.slice(0, count).map((name) =>
        jsxElement(
          "Item",
          [
            jsxProp("role", "listitem"),
            ...(variant === "default" ? [] : [jsxProp("variant", variant)]),
            ...(size === "default" ? [] : [jsxProp("size", size)]),
          ],
          [
            ...(icon
              ? [
                  jsxElement(
                    "ItemMedia",
                    [jsxProp("variant", "icon")],
                    ["<StarIcon />"]
                  ),
                ]
              : []),
            jsxElement(
              "ItemContent",
              [],
              [
                jsxElement("ItemTitle", [], [name]),
                ...(description
                  ? [
                      jsxElement(
                        "ItemDescription",
                        [],
                        ["Files and tasks of the team."]
                      ),
                    ]
                  : []),
              ]
            ),
            ...(action
              ? [
                  jsxElement(
                    "ItemActions",
                    [],
                    [
                      jsxElement(
                        "Button",
                        [jsxProp("variant", "outline"), jsxProp("size", "xs")],
                        ["Open"]
                      ),
                    ]
                  ),
                ]
              : []),
          ]
        )
      )
    )
  },
})
