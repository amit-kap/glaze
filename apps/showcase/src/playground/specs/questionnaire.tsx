import {
  Questionnaire,
  QuestionnaireActions,
  QuestionnaireChoice,
  QuestionnaireChoices,
  QuestionnaireDescription,
  QuestionnaireError,
  QuestionnaireInput,
  QuestionnaireItem,
  QuestionnaireNext,
  QuestionnairePrevious,
  QuestionnaireProgress,
  QuestionnaireSkip,
  QuestionnaireSubmit,
  QuestionnaireTitle,
} from "@amit-kap/glaze/components/questionnaire"
import { toast } from "@amit-kap/glaze/components/toast"
import { jsxElement, jsxProp } from "../code"
import { definePlayground, type Values } from "../types"

const QUESTIONS = [
  {
    name: "role",
    title: "What do you do?",
    choices: ["Design", "Engineering", "Product", "Research"],
  },
  {
    name: "size",
    title: "How big is your team?",
    choices: ["Just me", "2 to 10", "11 to 50", "Over 50"],
  },
  {
    name: "start",
    title: "When do you want to start?",
    choices: ["Today", "This week", "This month", "Later"],
  },
]

const controls = {
  shortcuts: {
    type: "enum",
    label: "Shortcuts",
    options: ["none", "letters", "numbers"],
    names: { none: "None", letters: "Letters", numbers: "Numbers" },
    default: "none",
  },
  count: { type: "number", label: "Questions", default: 3, min: 2, max: 3 },
  choices: { type: "number", label: "Choices", default: 3, min: 2, max: 4 },
  progress: { type: "boolean", label: "Progress", default: true },
  description: { type: "boolean", label: "Description", default: false },
  multiple: { type: "boolean", label: "Multiple answers", default: false },
  input: { type: "boolean", label: "Free answer", default: false },
  required: { type: "boolean", label: "Required", default: false },
  skip: { type: "boolean", label: "Skip", default: false },
} as const

const questionsOf = ({ count, choices, required }: Values<typeof controls>) =>
  QUESTIONS.slice(0, count).map((question) => ({
    name: question.name,
    title: question.title,
    required,
    choices: question.choices
      .slice(0, choices)
      .map((label) => ({ label, value: label })),
  }))

export default definePlayground({
  controls,
  render(values) {
    const { shortcuts, progress, description, multiple, input, skip } = values
    const items = questionsOf(values)
    return (
      <Questionnaire
        // The answers given so far may no longer fit.
        key={`${values.count} ${values.choices} ${multiple} ${input}`}
        items={items}
        shortcuts={shortcuts === "none" ? undefined : shortcuts}
        className="max-w-md self-start"
        onSubmit={(event) => {
          event.preventDefault()
          toast.add({ title: "Answers saved" })
        }}
      >
        {progress && <QuestionnaireProgress />}
        {items.map((question) => (
          <QuestionnaireItem
            key={question.name}
            name={question.name}
            required={question.required}
            multiple={multiple}
          >
            <QuestionnaireTitle>{question.title}</QuestionnaireTitle>
            {description && (
              <QuestionnaireDescription>
                Pick what fits best.
              </QuestionnaireDescription>
            )}
            <QuestionnaireChoices>
              {question.choices.map((choice) => (
                <QuestionnaireChoice key={choice.value} value={choice.value}>
                  {choice.label}
                </QuestionnaireChoice>
              ))}
              {input && (
                <QuestionnaireInput
                  aria-label="Your own answer"
                  placeholder="Something else…"
                />
              )}
            </QuestionnaireChoices>
            <QuestionnaireError />
          </QuestionnaireItem>
        ))}
        <QuestionnaireActions>
          <QuestionnairePrevious />
          {skip && <QuestionnaireSkip />}
          <QuestionnaireNext />
          <QuestionnaireSubmit />
        </QuestionnaireActions>
      </Questionnaire>
    )
  },
  code(values) {
    const { shortcuts, progress, description, multiple, input, skip } = values
    const items = questionsOf(values)
    const list = items
      .map(
        ({ name, required, choices }) =>
          `  { name: "${name}",${required ? " required: true," : ""} choices: [${choices
            .map(({ value }) => `{ value: "${value}" }`)
            .join(", ")}] },`
      )
      .join("\n")
    const root = jsxElement(
      "Questionnaire",
      [
        "items={items}",
        ...(shortcuts === "none" ? [] : [jsxProp("shortcuts", shortcuts)]),
        "onSubmit={(event) => event.preventDefault()}",
      ],
      [
        ...(progress ? ["<QuestionnaireProgress />"] : []),
        ...items.map((question) =>
          jsxElement(
            "QuestionnaireItem",
            [
              jsxProp("name", question.name),
              ...(question.required ? ["required"] : []),
              ...(multiple ? ["multiple"] : []),
            ],
            [
              jsxElement("QuestionnaireTitle", [], [question.title]),
              ...(description
                ? [
                    jsxElement(
                      "QuestionnaireDescription",
                      [],
                      ["Pick what fits best."]
                    ),
                  ]
                : []),
              jsxElement(
                "QuestionnaireChoices",
                [],
                [
                  ...question.choices.map(({ value, label }) =>
                    jsxElement(
                      "QuestionnaireChoice",
                      [jsxProp("value", value)],
                      [label]
                    )
                  ),
                  ...(input
                    ? [
                        jsxElement(
                          "QuestionnaireInput",
                          [
                            jsxProp("aria-label", "Your own answer"),
                            jsxProp("placeholder", "Something else…"),
                          ],
                          []
                        ),
                      ]
                    : []),
                ]
              ),
              "<QuestionnaireError />",
            ]
          )
        ),
        jsxElement(
          "QuestionnaireActions",
          [],
          [
            "<QuestionnairePrevious />",
            ...(skip ? ["<QuestionnaireSkip />"] : []),
            "<QuestionnaireNext />",
            "<QuestionnaireSubmit />",
          ]
        ),
      ]
    )
    return `const items = [\n${list}\n]\n\n${root}`
  },
})
