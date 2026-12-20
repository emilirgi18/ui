'use client'
import { useId, type ReactNode } from 'react'
import type { Key } from 'react-aria-components'
import type { FieldPath, FieldValues } from 'react-hook-form'
import { Checkbox, CheckboxGroup, type CheckboxGroupProps, type CheckboxProps } from '../forms/Checkbox.js'
import { ColorField, type ColorFieldProps } from '../forms/ColorField.js'
import { ComboBox, type ComboBoxProps } from '../forms/ComboBox.js'
import { FileUpload, type FileUploadProps } from '../forms/FileUpload.js'
import { NumberField, type NumberFieldProps } from '../forms/NumberField.js'
import { RadioGroup, type RadioGroupProps } from '../forms/Radio.js'
import { Select, type SelectProps } from '../forms/Select.js'
import { Switch, type SwitchProps } from '../forms/Switch.js'
import { TagInput, type TagInputProps } from '../forms/TagInput.js'
import { TextArea, TextField, type TextAreaProps, type TextFieldProps } from '../forms/TextField.js'
import { FieldBox, useFormField, type FormControlProps } from './FormField.js'

/** The props the adapter sets from React Hook Form; the rest are the part's own. */
type Wired = 'name' | 'value' | 'defaultValue' | 'onChange' | 'onBlur' | 'isInvalid' | 'validationBehavior'
type Toggle =
  'name' | 'isSelected' | 'defaultSelected' | 'onChange' | 'onBlur' | 'isInvalid' | 'validationBehavior'

/** A part's props with React Hook Form's `control`, `name` and `rules` in place of its value props. */
export type FormFieldOf<TPartProps, TValues extends FieldValues, TName extends FieldPath<TValues>> = Omit<
  TPartProps,
  Wired
> &
  FormControlProps<TValues, TName>

function split<TValues extends FieldValues, TName extends FieldPath<TValues>, TRest>(
  props: FormControlProps<TValues, TName> & TRest,
) {
  const { control, name, rules, defaultValue, shouldUnregister, disabled, ...rest } = props
  return [{ control, name, rules, defaultValue, shouldUnregister, disabled }, rest as TRest] as const
}

/** The rule's message first; the part's own `errorMessage` when the rule has none. */
function errorOf<T>(fromRule: string | undefined, own: T): string | T {
  return fromRule ?? own
}

/** TextField as a React Hook Form field: a string. */
export function FormTextField<TValues extends FieldValues, TName extends FieldPath<TValues>>(
  props: FormFieldOf<TextFieldProps, TValues, TName>,
) {
  const [control, own] = split<TValues, TName, Omit<TextFieldProps, Wired>>(props)
  const { field, shared } = useFormField(control)
  return (
    <FieldBox fieldRef={field.ref}>
      <TextField
        {...own}
        {...shared}
        errorMessage={errorOf(shared.errorMessage, own.errorMessage)}
        isDisabled={own.isDisabled || shared.isDisabled}
        value={field.value ?? ''}
        onChange={field.onChange}
      />
    </FieldBox>
  )
}

/** TextArea as a React Hook Form field: a string. */
export function FormTextArea<TValues extends FieldValues, TName extends FieldPath<TValues>>(
  props: FormFieldOf<TextAreaProps, TValues, TName>,
) {
  const [control, own] = split<TValues, TName, Omit<TextAreaProps, Wired>>(props)
  const { field, shared } = useFormField(control)
  return (
    <FieldBox fieldRef={field.ref}>
      <TextArea
        {...own}
        {...shared}
        errorMessage={errorOf(shared.errorMessage, own.errorMessage)}
        isDisabled={own.isDisabled || shared.isDisabled}
        value={field.value ?? ''}
        onChange={field.onChange}
      />
    </FieldBox>
  )
}

/** NumberField as a React Hook Form field: a number, or null while empty. */
export function FormNumberField<TValues extends FieldValues, TName extends FieldPath<TValues>>(
  props: FormFieldOf<NumberFieldProps, TValues, TName>,
) {
  const [control, own] = split<TValues, TName, Omit<NumberFieldProps, Wired>>(props)
  const { field, shared } = useFormField(control)
  return (
    <FieldBox fieldRef={field.ref}>
      <NumberField
        {...own}
        {...shared}
        errorMessage={errorOf(shared.errorMessage, own.errorMessage)}
        isDisabled={own.isDisabled || shared.isDisabled}
        // React Aria's empty number is NaN; the form keeps null, which `required` counts as empty
        value={field.value ?? NaN}
        onChange={(value) => field.onChange(Number.isNaN(value) ? null : value)}
      />
    </FieldBox>
  )
}

/** Select as a React Hook Form field: the chosen option's id, or null. */
export function FormSelect<T extends object, TValues extends FieldValues, TName extends FieldPath<TValues>>(
  props: FormFieldOf<SelectProps<T>, TValues, TName>,
) {
  const [control, own] = split<TValues, TName, Omit<SelectProps<T>, Wired>>(props)
  const { field, shared } = useFormField(control)
  return (
    <FieldBox fieldRef={field.ref}>
      <Select<T>
        {...own}
        {...shared}
        errorMessage={errorOf(shared.errorMessage, own.errorMessage)}
        isDisabled={own.isDisabled || shared.isDisabled}
        value={(field.value ?? null) as Key | null}
        onChange={field.onChange}
      />
    </FieldBox>
  )
}

/** ComboBox as a React Hook Form field: the chosen option's id, or null. */
export function FormComboBox<T extends object, TValues extends FieldValues, TName extends FieldPath<TValues>>(
  props: FormFieldOf<ComboBoxProps<T>, TValues, TName>,
) {
  const [control, own] = split<TValues, TName, Omit<ComboBoxProps<T>, Wired>>(props)
  const { field, shared } = useFormField(control)
  return (
    <FieldBox fieldRef={field.ref}>
      <ComboBox<T>
        {...own}
        {...shared}
        errorMessage={errorOf(shared.errorMessage, own.errorMessage)}
        isDisabled={own.isDisabled || shared.isDisabled}
        value={(field.value ?? null) as Key | null}
        onChange={field.onChange}
      />
    </FieldBox>
  )
}

/**
 * A checkbox or switch has no error text of its own: the rule's message goes under it, linked to it
 * for screen readers.
 */
function WithError({
  id,
  message,
  children,
}: {
  id: string
  message: string | undefined
  children: ReactNode
}) {
  return (
    <div data-slot="form-choice" className="flex flex-col gap-1.5">
      {children}
      {message ? (
        <p id={id} data-slot="field-error" className="text-small text-danger">
          {message}
        </p>
      ) : null}
    </div>
  )
}

const describedBy = (...ids: (string | false | undefined)[]) => ids.filter(Boolean).join(' ') || undefined

/** Checkbox as a React Hook Form field: true or false. */
export function FormCheckbox<TValues extends FieldValues, TName extends FieldPath<TValues>>(
  props: Omit<CheckboxProps, Toggle> & FormControlProps<TValues, TName>,
) {
  const [control, own] = split<TValues, TName, Omit<CheckboxProps, Toggle>>(props)
  const { field, shared } = useFormField(control)
  const errorId = useId()
  return (
    <FieldBox fieldRef={field.ref}>
      <WithError id={errorId} message={shared.errorMessage}>
        <Checkbox
          {...own}
          name={shared.name}
          onBlur={shared.onBlur}
          isInvalid={shared.isInvalid}
          validationBehavior="aria"
          aria-describedby={describedBy(own['aria-describedby'], shared.errorMessage && errorId)}
          isDisabled={own.isDisabled || shared.isDisabled}
          isSelected={!!field.value}
          onChange={field.onChange}
        />
      </WithError>
    </FieldBox>
  )
}

/** Switch as a React Hook Form field: true or false. */
export function FormSwitch<TValues extends FieldValues, TName extends FieldPath<TValues>>(
  props: Omit<SwitchProps, Toggle | 'validationBehavior'> & FormControlProps<TValues, TName>,
) {
  const [control, own] = split<TValues, TName, Omit<SwitchProps, Toggle>>(props)
  const { field, shared } = useFormField(control)
  const errorId = useId()
  return (
    <FieldBox fieldRef={field.ref}>
      <WithError id={errorId} message={shared.errorMessage}>
        <Switch
          {...own}
          name={shared.name}
          onBlur={shared.onBlur}
          aria-describedby={describedBy(own['aria-describedby'], shared.errorMessage && errorId)}
          isDisabled={own.isDisabled || shared.isDisabled}
          isSelected={!!field.value}
          onChange={field.onChange}
        />
      </WithError>
    </FieldBox>
  )
}

/** CheckboxGroup as a React Hook Form field: the chosen values, a string[]. */
export function FormCheckboxGroup<TValues extends FieldValues, TName extends FieldPath<TValues>>(
  props: FormFieldOf<CheckboxGroupProps, TValues, TName>,
) {
  const [control, own] = split<TValues, TName, Omit<CheckboxGroupProps, Wired>>(props)
  const { field, shared } = useFormField(control)
  return (
    <FieldBox fieldRef={field.ref}>
      <CheckboxGroup
        {...own}
        {...shared}
        errorMessage={errorOf(shared.errorMessage, own.errorMessage)}
        isDisabled={own.isDisabled || shared.isDisabled}
        value={field.value ?? []}
        onChange={field.onChange}
      />
    </FieldBox>
  )
}

/** RadioGroup as a React Hook Form field: the chosen value, or null. */
export function FormRadioGroup<TValues extends FieldValues, TName extends FieldPath<TValues>>(
  props: FormFieldOf<RadioGroupProps, TValues, TName>,
) {
  const [control, own] = split<TValues, TName, Omit<RadioGroupProps, Wired>>(props)
  const { field, shared } = useFormField(control)
  return (
    <FieldBox fieldRef={field.ref}>
      <RadioGroup
        {...own}
        {...shared}
        errorMessage={errorOf(shared.errorMessage, own.errorMessage)}
        isDisabled={own.isDisabled || shared.isDisabled}
        value={field.value ?? null}
        onChange={field.onChange}
      />
    </FieldBox>
  )
}

/** The props these parts take from the adapter: they have no `onBlur`, so the box watches focus. */
const noBlur = <T extends { onBlur: () => void }>({ onBlur: _, ...rest }: T) => rest

/** TagInput as a React Hook Form field: the tags, a string[]. */
export function FormTagInput<TValues extends FieldValues, TName extends FieldPath<TValues>>(
  props: FormFieldOf<TagInputProps, TValues, TName>,
) {
  const [control, own] = split<TValues, TName, Omit<TagInputProps, Wired>>(props)
  const { field, shared } = useFormField(control)
  return (
    <FieldBox fieldRef={field.ref} onLeave={field.onBlur}>
      <TagInput
        {...own}
        {...noBlur(shared)}
        errorMessage={errorOf(shared.errorMessage, own.errorMessage)}
        isDisabled={own.isDisabled || shared.isDisabled}
        value={field.value ?? []}
        onChange={field.onChange}
      />
    </FieldBox>
  )
}

/** FileUpload as a React Hook Form field: the kept files, a File[]. */
export function FormFileUpload<TValues extends FieldValues, TName extends FieldPath<TValues>>(
  props: FormFieldOf<FileUploadProps, TValues, TName>,
) {
  const [control, own] = split<TValues, TName, Omit<FileUploadProps, Wired>>(props)
  const { field, shared } = useFormField(control)
  return (
    <FieldBox fieldRef={field.ref} onLeave={field.onBlur}>
      <FileUpload
        {...own}
        {...noBlur(shared)}
        errorMessage={errorOf(shared.errorMessage, own.errorMessage)}
        isDisabled={own.isDisabled || shared.isDisabled}
        value={field.value ?? []}
        onChange={field.onChange}
      />
    </FieldBox>
  )
}

/** ColorField as a React Hook Form field: `#rrggbb`, or '' for none. */
export function FormColorField<TValues extends FieldValues, TName extends FieldPath<TValues>>(
  props: FormFieldOf<ColorFieldProps, TValues, TName>,
) {
  const [control, own] = split<TValues, TName, Omit<ColorFieldProps, Wired>>(props)
  const { field, shared } = useFormField(control)
  return (
    <FieldBox fieldRef={field.ref} onLeave={field.onBlur}>
      <ColorField
        {...own}
        {...noBlur(shared)}
        errorMessage={errorOf(shared.errorMessage, own.errorMessage)}
        isDisabled={own.isDisabled || shared.isDisabled}
        value={field.value ?? ''}
        onChange={field.onChange}
      />
    </FieldBox>
  )
}
