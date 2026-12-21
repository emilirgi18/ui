'use client'
import { useCallback, useLayoutEffect, useRef, type FocusEvent, type ReactNode } from 'react'
import {
  useController,
  type ControllerFieldState,
  type ControllerRenderProps,
  type FieldPath,
  type FieldPathValue,
  type FieldValues,
  type UseControllerProps,
} from 'react-hook-form'

/** What every adapter field takes from React Hook Form. */
export type FormControlProps<TValues extends FieldValues, TName extends FieldPath<TValues>> = Pick<
  UseControllerProps<TValues, TName>,
  'control' | 'name' | 'rules' | 'defaultValue' | 'shouldUnregister' | 'disabled'
>

/** The props `FormField` hands to `render`, mapped from React Hook Form's field and its state. */
export type FormFieldRenderProps<TValue> = {
  name: string
  value: TValue
  onChange: (value: TValue) => void
  onBlur: () => void
  isInvalid: boolean
  /** The rule's message, shown by the part while `isInvalid`. */
  errorMessage: string | undefined
  isDisabled: boolean | undefined
  /** React Hook Form decides what is valid; the part only shows it (no native bubbles). */
  validationBehavior: 'aria'
}

export type FormFieldProps<TValues extends FieldValues, TName extends FieldPath<TValues>> = FormControlProps<
  TValues,
  TName
> & {
  /** Draws the part: spread the props into it, e.g. `render={(props) => <DateField {...props} label="Date" />}`. */
  render: (
    props: FormFieldRenderProps<FieldPathValue<TValues, TName>>,
    state: { field: ControllerRenderProps<TValues, TName>; fieldState: ControllerFieldState },
  ) => ReactNode
}

/** The first control a person could focus inside the field, skipping hidden inputs. */
function focusTarget(root: HTMLElement): HTMLElement | null {
  for (const el of root.querySelectorAll<HTMLElement>('input, textarea, select, button, [tabindex]')) {
    if (el.tabIndex < 0 || el.closest('[aria-hidden="true"], [inert]')) continue
    if (el instanceof HTMLInputElement && el.type === 'hidden') continue
    if ('disabled' in el && el.disabled) continue
    return el
  }
  return null
}

/**
 * The box around a field: no layout of its own (`display: contents`). It gives React Hook Form the
 * field's input to focus, since our parts put `ref` on their outer box, and, with `onLeave`, tells
 * it when focus leaves a part that has no `onBlur` of its own.
 */
export function FieldBox({
  fieldRef,
  onLeave,
  children,
}: {
  fieldRef: ControllerRenderProps['ref']
  onLeave?: () => void
  children: ReactNode
}) {
  const ref = useCallback(
    (box: HTMLDivElement | null) => {
      if (!box) return
      // React Hook Form calls focus() on the first field with an error (shouldFocusError), and with
      // shouldUseNativeValidation the validity methods
      const input = () => focusTarget(box)
      fieldRef({
        focus: () => input()?.focus(),
        select: () => {
          const el = input()
          if (el instanceof HTMLInputElement || el instanceof HTMLTextAreaElement) el.select()
        },
        setCustomValidity: (message: string) => {
          const el = input()
          if (el && 'setCustomValidity' in el) (el as HTMLInputElement).setCustomValidity(message)
        },
        reportValidity: () => {
          const el = input()
          return el && 'reportValidity' in el ? (el as HTMLInputElement).reportValidity() : true
        },
      })
    },
    [fieldRef],
  )
  const onBlur = onLeave
    ? (e: FocusEvent<HTMLDivElement>) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) onLeave()
      }
    : undefined
  return (
    <div ref={ref} data-slot="form-field" className="contents" onBlur={onBlur}>
      {children}
    </div>
  )
}

/** React Hook Form's controller with our props: the state every adapter field starts from. */
export function useFormField<TValues extends FieldValues, TName extends FieldPath<TValues>>(
  props: FormControlProps<TValues, TName>,
) {
  const { field: controlled, fieldState } = useController(props)
  // A part can hand over a value while it mounts: text typed before the page's script ran. The
  // form keeps it, but the controller starts listening for changes only after its part's effects,
  // so it would go on showing the old value. Hand it over once more when it listens.
  const handed = useRef<{ value: unknown } | null>(null)
  const mounted = useRef(false)
  const { onChange: change } = controlled
  const onChange = useCallback<ControllerRenderProps<TValues, TName>['onChange']>(
    (...event) => {
      if (!mounted.current) handed.current = { value: event[0] }
      change(...event)
    },
    [change],
  )
  useLayoutEffect(() => {
    mounted.current = true
    if (handed.current) change(handed.current.value)
    handed.current = null
    // eslint-disable-next-line react-hooks/exhaustive-deps -- once, as the field mounts
  }, [])
  const field: ControllerRenderProps<TValues, TName> = { ...controlled, onChange }
  const shared = {
    name: field.name,
    onBlur: field.onBlur,
    isInvalid: fieldState.invalid,
    errorMessage: fieldState.error?.message,
    isDisabled: field.disabled,
    validationBehavior: 'aria' as const,
  }
  return { field, fieldState, shared }
}

/**
 * Any part as a React Hook Form field. `render` receives the part's props (`name`, `value`,
 * `onChange`, `onBlur`, `isInvalid`, `errorMessage`, `isDisabled`, `validationBehavior="aria"`);
 * the field's input takes focus when it is the first with an error. Give the form `defaultValues`
 * of the part's kind (a `/dates` field takes ISO strings).
 */
export function FormField<TValues extends FieldValues, TName extends FieldPath<TValues>>({
  render,
  ...control
}: FormFieldProps<TValues, TName>) {
  const { field, fieldState, shared } = useFormField(control)
  return (
    <FieldBox fieldRef={field.ref}>
      {render({ ...shared, value: field.value, onChange: field.onChange }, { field, fieldState })}
    </FieldBox>
  )
}
