import { StarIcon } from "lucide-react"

import {
  Avatar,
  AvatarBadge,
  AvatarFallback,
  AvatarGroup,
  AvatarGroupCount,
  AvatarImage,
} from "@amit-kap/glaze/components/avatar"
import { jsxElement, jsxProp } from "../code"
import { definePlayground, type Value, type Values } from "../types"

const SRC = "https://github.com/shadcn.png"
const PEOPLE = ["AK", "BR", "CS", "DM", "EL", "FN"]

const inGroup = (values: Record<string, Value>) => values.group as boolean

const controls = {
  size: {
    type: "enum",
    label: "Size",
    options: ["sm", "default", "lg"],
    default: "default",
  },
  count: {
    type: "number",
    label: "Avatars",
    default: 3,
    min: 2,
    max: 6,
    when: inGroup,
  },
  image: { type: "boolean", label: "Image", default: true },
  badge: {
    type: "boolean",
    label: "Badge",
    default: false,
    when: (values: Record<string, Value>) => !values.group,
  },
  icon: {
    type: "boolean",
    label: "Icon",
    default: false,
    // A small badge has no room for one.
    when: (values: Record<string, Value>) =>
      !values.group && (values.badge as boolean) && values.size !== "sm",
  },
  group: { type: "boolean", label: "Group", default: false },
  more: {
    type: "boolean",
    label: "Overflow count",
    default: false,
    when: inGroup,
  },
} as const

const peopleOf = ({ group, count }: Values<typeof controls>) =>
  PEOPLE.slice(0, group ? count : 1)

export default definePlayground({
  controls,
  render(values) {
    const { size, image, badge, icon, group, more } = values
    const avatars = peopleOf(values).map((initials, index) => (
      <Avatar key={initials} size={size}>
        {image && index === 0 && <AvatarImage src={SRC} alt="@shadcn" />}
        <AvatarFallback>{initials}</AvatarFallback>
        {badge && !group && (
          <AvatarBadge>{icon && size !== "sm" && <StarIcon />}</AvatarBadge>
        )}
      </Avatar>
    ))
    if (!group) return <div>{avatars}</div>
    return (
      <AvatarGroup>
        {avatars}
        {more && <AvatarGroupCount>+3</AvatarGroupCount>}
      </AvatarGroup>
    )
  },
  code(values) {
    const { size, image, badge, icon, group, more } = values
    const avatars = peopleOf(values).map((initials, index) =>
      jsxElement("Avatar", size === "default" ? [] : [jsxProp("size", size)], [
        ...(image && index === 0
          ? [`<AvatarImage src="${SRC}" alt="@shadcn" />`]
          : []),
        jsxElement("AvatarFallback", [], [initials]),
        ...(badge && !group
          ? [
              jsxElement(
                "AvatarBadge",
                [],
                icon && size !== "sm" ? ["<StarIcon />"] : []
              ),
            ]
          : []),
      ])
    )
    if (!group) return avatars[0]
    return jsxElement(
      "AvatarGroup",
      [],
      [
        ...avatars,
        ...(more ? [jsxElement("AvatarGroupCount", [], ["+3"])] : []),
      ]
    )
  },
})
