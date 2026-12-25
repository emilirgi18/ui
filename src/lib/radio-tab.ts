import {
  cloneElement,
  createElement,
  isValidElement,
  type JSX,
  type ReactElement,
  type ReactNode,
} from 'react'

type LabelProps = JSX.IntrinsicElements['label']

/**
 * A `render` for React Aria's radio label (`Radio`, `RadioButton`). Before the page's script runs,
 * its input carries no `tabindex`. React Aria's roving one comes from the server and marks the
 * server's choice, so once a visitor picked another radio, Tab came back to one no longer picked,
 * and an arrow key from there moved their choice. Without it the browser's own rule holds: Tab
 * enters the group on the radio checked now. Once the script runs, React Aria's tabindex as usual.
 *
 * The label keeps its children in their places, without keys, so React keeps the same input when
 * the script arrives (focus and choice stay). If React Aria ever stops nesting the input this way,
 * the label renders as it was given.
 */
export function tabStopBeforeScript(hydrated: boolean): ((props: LabelProps) => ReactElement) | undefined {
  if (hydrated) return undefined
  return ({ children, ...props }) =>
    createElement(
      'label',
      props,
      ...(Array.isArray(children) ? (children as ReactNode[]) : [children]).map(untabbed),
    )
}

/** The visually hidden wrapper with its input, the input without a tabindex. */
function untabbed(child: ReactNode): ReactNode {
  if (!isValidElement<{ children?: ReactNode }>(child)) return child
  const input = child.props.children
  if (!isValidElement<{ tabIndex?: number }>(input) || input.type !== 'input') return child
  return cloneElement(child, undefined, cloneElement(input, { tabIndex: undefined }))
}
