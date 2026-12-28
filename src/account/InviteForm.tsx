'use client'
import { useId, type ReactNode } from 'react'
import { Input, TextField as RACTextField } from 'react-aria-components'
import { FieldDescription, FieldError, FieldLabel, fieldStyles, inputStyles } from '../forms/Field.js'
import { cn } from '../lib/cn.js'
import { useTypedText } from '../lib/typed.js'
import { checkWhileInvalid } from '../lib/live-check.js'
import {
  AccountFormShell,
  FormMessage,
  SubmitButton,
  useFieldErrors,
  type AccountFormProps,
} from './form-parts.js'
import { RoleSelect, type Role } from './role-select.js'

export type InviteFormLabels = {
  emails: string
  emailsHint: string
  role: string
  submit: string
}

const LABELS: InviteFormLabels = {
  emails: 'Email addresses',
  emailsHint: 'Separate addresses with commas.',
  role: 'Role',
  submit: 'Send invites',
}

export type InviteFormProps = AccountFormProps<'emails' | 'role'> & {
  /** The roles an invite can give, in the order offered. */
  roles: readonly Role[]
  /** The role chosen to start with: the first by default. */
  defaultRole?: string
  /** What the form shows again after a failed post: `{ emails, role }`. */
  defaultValues?: { emails?: string; role?: string }
  /** Its words, for another language: the fields, their hint and the button. */
  labels?: Partial<InviteFormLabels>
  /** More fields or lines, placed before the submit button. */
  children?: ReactNode
}

/**
 * Invite people (ADR-022 §9): posts `emails` (one field, addresses separated by commas, checked by
 * the browser as `type="email" multiple`) and `role`. Split, trim and check them again on the server.
 * Client part.
 */
export function InviteForm({
  action,
  method = 'post',
  formFields,
  message,
  tone = 'success',
  errors,
  className,
  roles,
  defaultRole,
  defaultValues,
  labels,
  children,
}: InviteFormProps) {
  const text = { ...LABELS, ...labels }
  const { errorFor, clear } = useFieldErrors(errors)
  const emails = errorFor('emails')
  const role = errorFor('role')
  const { field, input } = useTypedText(undefined, defaultValues?.emails, emails.onEdit)
  const roleId = useId()
  return (
    <AccountFormShell
      slot="invite-form"
      action={action}
      method={method}
      formFields={formFields}
      errors={errors}
      onSettle={clear}
      className={className}
    >
      <div className="grid gap-5 sm:grid-cols-[minmax(0,1fr)_12rem] sm:items-start">
        <RACTextField
          data-slot="text-field"
          name="emails"
          type="email"
          isRequired
          autoComplete="off"
          isInvalid={emails.isInvalid}
          {...field}
          className={fieldStyles}
        >
          <FieldLabel isRequired>{text.emails}</FieldLabel>
          <Input
            ref={input}
            data-slot="input"
            onInput={checkWhileInvalid}
            multiple
            spellCheck={false}
            className={inputStyles}
          />
          <FieldDescription>{text.emailsHint}</FieldDescription>
          <FieldError>{emails.errorMessage}</FieldError>
        </RACTextField>
        <div className={cn(fieldStyles)}>
          <label htmlFor={roleId} className="w-fit text-small font-medium text-ink">
            {text.role}
          </label>
          <RoleSelect
            id={roleId}
            roles={roles}
            defaultValue={defaultValues?.role ?? defaultRole ?? roles[0]?.id}
            invalid={role.isInvalid}
            describedBy={role.errorMessage ? `${roleId}-error` : undefined}
            onChange={role.onEdit}
          />
          {role.errorMessage ? (
            <p id={`${roleId}-error`} data-slot="field-error" className="text-small text-danger">
              {role.errorMessage}
            </p>
          ) : null}
        </div>
      </div>
      {children}
      <SubmitButton className="sm:w-fit">{text.submit}</SubmitButton>
      <FormMessage message={message} tone={tone} />
    </AccountFormShell>
  )
}
