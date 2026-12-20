/*
  React Aria 1.23 splits a checkbox, radio or switch into a field (a <div> that holds the state and
  reads the group's context) and a button (the <label> people press). Our parts kept one element,
  so they route props the way the old single part used them: the label's own DOM props (classes,
  data attributes, mouse, touch and pointer handlers, hover) go to the button; the rest (value,
  state, focus and keyboard handlers, ids, aria) go to the field.
*/
const BUTTON =
  /^(className|style|children|render|ref|dir|lang|hidden|inert|translate)$|^data-|^on(Click|AuxClick|ContextMenu|DoubleClick|Mouse|Touch|Pointer|GotPointer|LostPointer|Scroll|Wheel|Animation|Transition|Hover)/

/** Splits a choice part's props into the field's and the button's. */
export function splitChoiceProps(props: object): [Record<string, unknown>, Record<string, unknown>] {
  const field: Record<string, unknown> = {}
  const button: Record<string, unknown> = {}
  for (const [key, value] of Object.entries(props)) (BUTTON.test(key) ? button : field)[key] = value
  return [field, button]
}
