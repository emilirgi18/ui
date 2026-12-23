'use client'
import { useLayoutEffect, useRef, type RefObject } from 'react'
import { useControlled } from './controlled.js'

type Typable = HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement

/**
  Text a visitor typed into a field, or a choice made in a select, before the page's script ran.
  React keeps it in the DOM while it hydrates, but the field's next render writes the field's own
  value back over it. This reads the field once, as it mounts and before that render, and hands
  the text to `take` when it differs from `value`, with whether the visitor is still in the field.
  A field first rendered in the browser hands nothing on: React has just written its value.
*/
export function useTypedBeforeScript(
  input: RefObject<Typable | null>,
  value: string,
  take: (typed: string, focused: boolean) => void,
) {
  const read = useRef(false)
  useLayoutEffect(() => {
    // once, even when React runs mount effects twice in development
    if (read.current) return
    read.current = true
    const el = input.current
    if (el && el.value !== value) take(el.value, el === el.ownerDocument.activeElement)
    // eslint-disable-next-line react-hooks/exhaustive-deps -- once, as the field mounts
  }, [])
}

/**
  A text field's value, held here so text typed before the page's script stays (see
  `useTypedBeforeScript`). Spread `field` on React Aria's TextField or SearchField and put `input`
  on its input. `defaultValue` goes on too: React Aria resets the field to it when its form resets.
*/
export function useTypedText<E extends HTMLInputElement | HTMLTextAreaElement = HTMLInputElement>(
  value: string | undefined,
  defaultValue: string | undefined,
  onChange?: (value: string) => void,
) {
  const [shown, set] = useControlled(value, defaultValue ?? '', onChange)
  const input = useRef<E>(null)
  useTypedBeforeScript(input, shown, set)
  return { field: { value: shown, defaultValue, onChange: set }, input }
}

/**
  A box or radio ticked, unticked or picked before the page's script ran: like typed text (see
  `useTypedBeforeScript`), React keeps it in the DOM while it hydrates and the part's next render
  writes the part's own state back over it. `field` holds the input (React Aria's field wrapper);
  as it mounts, the input's state goes to `take` when it differs from `checked`.
*/
export function useCheckedBeforeScript(
  field: RefObject<HTMLElement | null>,
  checked: boolean,
  take: (checked: boolean) => void,
) {
  const read = useRef(false)
  useLayoutEffect(() => {
    // once, even when React runs mount effects twice in development
    if (read.current) return
    read.current = true
    const input = field.current?.querySelector('input')
    if (input && input.checked !== checked) take(input.checked)
    // eslint-disable-next-line react-hooks/exhaustive-deps -- once, as the input mounts
  }, [])
}
