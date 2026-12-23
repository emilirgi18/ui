'use client'
import { useContext, useRef } from 'react'
import { CheckboxGroupStateContext, RadioGroupStateContext } from 'react-aria-components'
import { useControlled } from './controlled.js'
import { useCheckedBeforeScript } from './typed.js'

/*
  A box, switch or radio ticked, unticked or picked before the page's script ran stays that way
  once it runs, and posts (see `useCheckedBeforeScript`). Each hook gives a `ref` for React Aria's
  field wrapper, which holds the input.
*/

type Toggle = {
  isSelected?: boolean
  defaultSelected?: boolean
  onChange?: (isSelected: boolean) => void
  isDisabled?: boolean
  isReadOnly?: boolean
  value?: string
}

/**
  For a Checkbox or Switch: props for its React Aria field. A box on its own holds its state here,
  so the tick can be taken; a box in a CheckboxGroup tells the group. A box whose state a React
  Aria part gives it (`given`: a table row's selection box) is left to that part.
*/
export function useKeptToggle(props: Toggle, given: boolean) {
  const group = useContext(CheckboxGroupStateContext)
  const [selected, setSelected] = useControlled(
    props.isSelected,
    props.defaultSelected ?? false,
    props.onChange,
  )
  const ref = useRef<HTMLDivElement>(null)
  const { value } = props
  useCheckedBeforeScript(
    ref,
    group ? value !== undefined && group.isSelected(value) : selected,
    (checked) => {
      if (given || props.isDisabled || props.isReadOnly) return
      if (!group) setSelected(checked)
      else if (value === undefined) return
      else if (checked) group.addValue(value)
      else group.removeValue(value)
    },
  )
  return group || given ? { ref } : { ref, isSelected: selected, onChange: setSelected }
}

/** For a radio in a React Aria RadioGroup: the ref for its field. A radio picked becomes the group's choice. */
export function useKeptRadio(value: string) {
  const group = useContext(RadioGroupStateContext)
  const ref = useRef<HTMLDivElement>(null)
  useCheckedBeforeScript(ref, group?.selectedValue === value, (checked) => {
    if (checked) group?.setSelectedValue(value)
  })
  return ref
}
