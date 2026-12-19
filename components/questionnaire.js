"use client";
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { Questionnaire as QuestionnairePrimitive } from "@shadcn/react/questionnaire";
import { cn } from "../lib/utils.js";
import { buttonVariants } from "./button.js";
import { fieldSize, fieldState, fieldSurface, textControl, } from "../lib/control-styles.js";
import { CheckIcon } from "lucide-react";
function Questionnaire({ className, ...props }) {
    return (_jsx(QuestionnairePrimitive.Root, { "data-slot": "questionnaire", className: cn("flex w-full min-w-0 flex-col gap-4", className), ...props }));
}
function QuestionnaireProgress({ className, ...props }) {
    return (_jsx(QuestionnairePrimitive.Progress, { "data-slot": "questionnaire-progress", className: cn("min-h-[1lh] w-fit min-w-[14ch] text-caption font-medium text-muted-foreground tabular-nums", className), ...props }));
}
function QuestionnaireItem({ className, ...props }) {
    return (_jsx(QuestionnairePrimitive.Item, { "data-slot": "questionnaire-item", className: cn("flex min-w-0 flex-col gap-4 border-0 p-0 outline-none", className), ...props }));
}
function QuestionnaireTitle({ className, ...props }) {
    return (_jsx(QuestionnairePrimitive.Title, { "data-slot": "questionnaire-title", className: cn("font-heading text-title font-medium text-balance [&:not(:has(~[data-slot=questionnaire-description]))]:mb-4", className), ...props }));
}
function QuestionnaireDescription({ className, ...props }) {
    return (_jsx(QuestionnairePrimitive.Description, { "data-slot": "questionnaire-description", className: cn("text-body text-pretty text-muted-foreground", className), ...props }));
}
function QuestionnaireChoices({ className, ...props }) {
    return (_jsx(QuestionnairePrimitive.Choices, { "data-slot": "questionnaire-choices", className: cn("group/questionnaire-choices grid min-w-0 gap-2", className), ...props }));
}
function QuestionnaireChoice({ children, className, ...props }) {
    return (_jsxs(QuestionnairePrimitive.Choice, { "data-slot": "questionnaire-choice", className: cn("group/questionnaire-choice relative flex min-h-11 cursor-pointer items-start gap-2.5 rounded-control border border-input bg-transparent px-3 py-2.5 text-start text-body transition-colors outline-none select-none hover:bg-hover-fill has-[>input:focus-visible]:border-ring data-invalid:border-destructive dark:bg-input/20 dark:hover:bg-hover-fill data-checked:border-primary/40 data-checked:bg-selected-fill data-checked:hover:bg-selected-fill dark:data-checked:bg-selected-fill dark:data-checked:hover:bg-selected-fill", "data-disabled:pointer-events-none data-disabled:opacity-disabled", className), ...props, children: [_jsx(QuestionnairePrimitive.ChoiceInput, { "data-slot": "questionnaire-choice-input", className: "absolute inset-0 z-raised size-full cursor-pointer opacity-0" }), _jsxs("span", { "aria-hidden": "true", "data-slot": "questionnaire-choice-indicator", className: "translate-y-0.45 pointer-events-none relative flex size-(--check-size) shrink-0 items-center justify-center rounded-(--checkbox-radius) border border-input transition-colors group-hover/questionnaire-choice:not-group-data-checked/questionnaire-choice:not-group-data-disabled/questionnaire-choice:not-group-data-invalid/questionnaire-choice:border-(--control-hover-border) group-has-data-[slot=questionnaire-choice-description]/questionnaire-choice:translate-y-0.5 group-data-invalid/questionnaire-choice:border-(--control-invalid-border) group-data-[type=radio]/questionnaire-choice:rounded-pill group-data-checked/questionnaire-choice:border-primary group-data-checked/questionnaire-choice:bg-primary group-data-checked/questionnaire-choice:text-primary-foreground dark:bg-input/30 dark:group-data-checked/questionnaire-choice:bg-primary", children: [_jsx("span", { "data-slot": "questionnaire-choice-indicator-dot", className: "hidden size-2 rounded-pill bg-primary-foreground group-data-[type=checkbox]/questionnaire-choice:hidden group-data-checked/questionnaire-choice:block" }), _jsx(CheckIcon, { "data-slot": "questionnaire-choice-indicator-check", className: "hidden size-3.5 group-data-[type=radio]/questionnaire-choice:hidden group-data-checked/questionnaire-choice:block" })] }), _jsx(QuestionnairePrimitive.ChoiceLabel, { "data-slot": "questionnaire-choice-label", className: "flex min-w-0 flex-1 flex-col gap-0.5", children: children }), _jsx(QuestionnairePrimitive.ChoiceShortcut, { "data-slot": "questionnaire-choice-shortcut", className: "translate-y-0.45 pointer-events-none ms-auto hidden size-5 shrink-0 items-center justify-center rounded-item border border-input bg-background font-mono text-micro leading-none font-medium text-muted-foreground group-has-data-[slot=questionnaire-choice-description]/questionnaire-choice:translate-y-0.5 group-data-[shortcut]/questionnaire-choice:inline-flex" })] }));
}
function QuestionnaireChoiceDescription({ className, ...props }) {
    return (_jsx("span", { "data-slot": "questionnaire-choice-description", className: cn("text-muted-foreground", className), ...props }));
}
function QuestionnaireInput({ className, ...props }) {
    return (_jsx("div", { "data-slot": "questionnaire-input-wrapper", className: "group/questionnaire-input relative w-full min-w-0", children: _jsx(QuestionnairePrimitive.Input, { "data-slot": "questionnaire-input", className: cn(fieldSurface, fieldSize.default, "min-h-11 w-full min-w-0 px-2.5 py-1 sm:min-h-0 dark:bg-input/30", textControl, fieldState, "selection:bg-primary selection:text-primary-foreground placeholder:text-muted-foreground", className), ...props }) }));
}
function QuestionnaireError({ className, ...props }) {
    return (_jsx(QuestionnairePrimitive.Error, { "data-slot": "questionnaire-error", className: cn("mt-2 text-body text-destructive", className), ...props }));
}
function QuestionnaireActions({ className, ...props }) {
    return (_jsx("div", { "data-slot": "questionnaire-actions", className: cn("grid min-h-11 w-full grid-cols-[minmax(0,1fr)_auto_auto] items-center gap-2 sm:min-h-8", className), ...props }));
}
function QuestionnairePrevious({ children, className, size = "default", variant = "outline", ...props }) {
    return (_jsx(QuestionnairePrimitive.Previous, { "data-slot": "questionnaire-previous", "data-size": size, "data-variant": variant, className: cn(buttonVariants({ size, variant }), "col-start-1 row-start-1 min-h-11 justify-self-start sm:min-h-0", className), ...props, children: children ?? "Previous" }));
}
function QuestionnaireSkip({ children, className, size = "default", variant = "outline", ...props }) {
    return (_jsx(QuestionnairePrimitive.Skip, { "data-slot": "questionnaire-skip", "data-size": size, "data-variant": variant, className: cn(buttonVariants({ size, variant }), "col-start-2 row-start-1 min-h-11 justify-self-end sm:min-h-0", className), ...props, children: children ?? "Skip" }));
}
function QuestionnaireNext({ children, className, size = "default", variant = "default", ...props }) {
    return (_jsx(QuestionnairePrimitive.Next, { "data-slot": "questionnaire-next", "data-size": size, "data-variant": variant, className: cn(buttonVariants({ size, variant }), "col-start-3 row-start-1 min-h-11 justify-self-end sm:min-h-0", className), ...props, children: children ?? "Next" }));
}
function QuestionnaireSubmit({ children, className, size = "default", variant = "default", ...props }) {
    return (_jsx(QuestionnairePrimitive.Submit, { "data-slot": "questionnaire-submit", "data-size": size, "data-variant": variant, className: cn(buttonVariants({ size, variant }), "col-start-3 row-start-1 min-h-11 justify-self-end sm:min-h-0", className), ...props, children: children ?? "Submit" }));
}
export { Questionnaire, QuestionnaireActions, QuestionnaireChoice, QuestionnaireChoiceDescription, QuestionnaireChoices, QuestionnaireDescription, QuestionnaireError, QuestionnaireInput, QuestionnaireItem, QuestionnaireNext, QuestionnairePrevious, QuestionnaireProgress, QuestionnaireSkip, QuestionnaireSubmit, QuestionnaireTitle, };
