'use client'
import { useCallback, useState, type ReactNode } from 'react'
import { useFormStatus } from 'react-dom'
import { Input, TextField as RACTextField } from 'react-aria-components'
import { FieldDescription, FieldError, FieldLabel, inputStyles } from '../forms/Field.js'
import { Button } from '../foundations/Button.js'
import { cn } from '../lib/cn.js'
import { useTypedText } from '../lib/typed.js'
import { ActionSettled } from '../lib/action-settled.js'
import { checkWhileInvalid } from '../lib/live-check.js'
import { Honeypot } from '../forms/Honeypot.js'

export type SignupFormProps = {
  /**
   * Where the address goes: a URL (a plain form post, which works before the page's script runs) or a
   * React action, a function that receives the form's `FormData`. The package sends and stores nothing.
   */
  action: string | ((formData: FormData) => void | Promise<void>)
  /** For a URL action. */
  method?: 'post' | 'get'
  /** The field's name in the form data. */
  name?: string
  /** The field's label, shown above it unless `labelHidden`. */
  label?: string
  /** Keeps the label for screen readers only, where the button already says what the field is for. */
  labelHidden?: boolean
  /** The button's words. Default 'Sign up'. */
  buttonLabel?: ReactNode
  /** A small line under the row: how often you write, how to leave. */
  note?: ReactNode
  /** Your answer after a send, shown under the row and announced. */
  message?: ReactNode
  /** `danger` also marks the field invalid and links the message to it, until the visitor edits it. */
  tone?: 'success' | 'danger'
  /**
   * The address the visitor typed, passed back with a `danger` answer. React empties a form after
   * its action runs; the field refills from this.
   */
  defaultValue?: string
  /**
   * Names a hidden field a person never fills and a bot often does (`'website'`); drop a post where
   * it isn't empty. Off by default, so the form posts exactly its own fields.
   */
  honeypot?: string
  /** Classes for the `<form>`, merged with its own. */
  className?: string
}

/**
 * An email field and its button in one row (stacked under 640px), for a hero's actions, a Closing's
 * aside or a band. While a function action runs, the button shows that it is working. Client part.
 */
export function SignupForm({
  action,
  method = 'post',
  name = 'email',
  label = 'Email address',
  labelHidden = false,
  buttonLabel = 'Sign up',
  note,
  message,
  tone = 'success',
  defaultValue,
  honeypot,
  className,
}: SignupFormProps) {
  const invalid = tone === 'danger' && message != null && message !== ''
  // A danger answer stands until the visitor edits the address. Left on the field, it would stay a
  // native custom error, and the browser would refuse every later send. A new answer shows again.
  const [edited, setEdited] = useState(false)
  const clearEdit = useCallback(() => setEdited(false), [])
  const shown = invalid && !edited
  // an address typed before the page's script stays when it arrives (and counts as an edit)
  const { field, input } = useTypedText(undefined, defaultValue, shown ? () => setEdited(true) : undefined)
  return (
    <form
      data-slot="signup-form"
      action={action}
      method={typeof action === 'string' ? method : undefined}
      className={cn('flex w-full max-w-[34rem] flex-col gap-3', className)}
    >
      <RACTextField
        name={name}
        {...field}
        type="email"
        autoComplete="email"
        isRequired
        isInvalid={shown || undefined}
        aria-label={labelHidden ? label : undefined}
        className="group flex flex-col gap-1.5"
      >
        {labelHidden ? null : <FieldLabel>{label}</FieldLabel>}
        <div className="flex gap-3 max-sm:flex-col">
          <Input
            ref={input}
            data-slot="input"
            onInput={checkWhileInvalid}
            className={cn(inputStyles, 'sm:flex-1')}
          />
          <SendButton>{buttonLabel}</SendButton>
        </div>
        {note ? <FieldDescription>{note}</FieldDescription> : null}
        <FieldError>{shown ? message : undefined}</FieldError>
      </RACTextField>
      {honeypot ? <Honeypot name={honeypot} /> : null}
      <ActionSettled onSettle={clearEdit} />
      {/* the answer, announced; a danger answer is shown by the field's error under it */}
      <p
        role="status"
        data-slot="signup-message"
        className={cn('text-small font-medium text-success empty:sr-only', invalid && 'sr-only')}
      >
        {message}
      </p>
    </form>
  )
}

/** The submit button reads its form's status: pending while a function action runs. */
function SendButton({ children }: { children: ReactNode }) {
  const { pending } = useFormStatus()
  return (
    <Button type="submit" isPending={pending} className="shrink-0 max-sm:w-full">
      {children}
    </Button>
  )
}
