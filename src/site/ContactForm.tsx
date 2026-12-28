'use client'
import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react'
import { useFormStatus } from 'react-dom'
import { TextArea, TextField } from '../forms/TextField.js'
import { Button } from '../foundations/Button.js'
import { cn } from '../lib/cn.js'
import { ActionSettled } from '../lib/action-settled.js'
import { Honeypot } from '../forms/Honeypot.js'

type Field = 'name' | 'email' | 'message'

const NONE: ReadonlySet<Field> = new Set()

export type ContactFormProps = {
  /**
   * Where the message goes: a URL (a plain form post, which works before the page's script runs) or a
   * React action, a function that receives the form's `FormData` (`name`, `email`, `message` and
   * whatever `children` add). The package sends and stores nothing.
   */
  action: string | ((formData: FormData) => void | Promise<void>)
  /** For a URL action. */
  method?: 'post' | 'get'
  /**
   * For a URL action: `multipart/form-data` posts files, so `children` can hold a FileUpload. A
   * function action always gets the files in its `FormData`.
   */
  encType?: 'application/x-www-form-urlencoded' | 'multipart/form-data'
  /** The fields' labels. */
  labels?: Partial<Record<Field, string>>
  /** The button's words. Default 'Send message'. */
  buttonLabel?: ReactNode
  /** A small line under the button: when you answer. */
  note?: ReactNode
  /** Your answer for the whole form after a send, shown under the button and announced. */
  message?: ReactNode
  /** `danger` shows the message as an error. */
  tone?: 'success' | 'danger'
  /** Your checks' answers, each shown under its field; the first field in error takes focus. */
  errors?: Partial<Record<Field, ReactNode>>
  /** What the fields hold when the form shows again after a failed send. */
  defaultValues?: Partial<Record<Field, string>>
  /**
   * Names a hidden field a person never fills and a bot often does (`'website'`); drop a post where
   * it isn't empty. Off by default, so the form posts exactly its own fields.
   */
  honeypot?: string
  /** More fields between the message and the button: a company, a consent checkbox. */
  children?: ReactNode
  /** Classes for the `<form>`, merged with its own. */
  className?: string
}

const LABELS: Record<Field, string> = { name: 'Your name', email: 'Email address', message: 'Message' }

/**
 * A contact form: name, email and message, posted to your URL or server function. Your answer comes
 * back as props: a message for the whole form, an error under each field, the values to refill. The
 * browser checks only what it can (required fields, the email's shape). Client part.
 */
export function ContactForm({
  action,
  method = 'post',
  encType,
  labels,
  buttonLabel = 'Send message',
  note,
  message,
  tone = 'success',
  errors,
  defaultValues,
  children,
  honeypot,
  className,
}: ContactFormProps) {
  const text = { ...LABELS, ...labels }
  const form = useRef<HTMLFormElement>(null)
  // A site's error stands until the visitor edits its field. Left on the field, it would stay a
  // native custom error, and the browser would refuse every later send. A new answer shows again.
  const [edited, setEdited] = useState(NONE)
  const [answered, setAnswered] = useState(errors)
  if (answered !== errors) {
    setAnswered(errors)
    setEdited(NONE)
  }
  const clearEdits = useCallback(() => setEdited(NONE), [])
  // after a send with errors, the first field in error takes focus
  useEffect(() => {
    if (!errors || !Object.values(errors).some(Boolean)) return
    form.current?.querySelector<HTMLElement>('[data-slot="input"][aria-invalid="true"]')?.focus()
  }, [errors])
  const failed = tone === 'danger' && message != null && message !== ''
  const field = (name: Field) => {
    const error = edited.has(name) ? undefined : errors?.[name]
    return {
      name,
      label: text[name],
      isRequired: true,
      defaultValue: defaultValues?.[name],
      isInvalid: error ? true : undefined,
      errorMessage: error,
      onChange: error ? () => setEdited((was) => new Set(was).add(name)) : undefined,
    }
  }
  return (
    <form
      ref={form}
      data-slot="contact-form"
      action={action}
      method={typeof action === 'string' ? method : undefined}
      encType={typeof action === 'string' ? encType : undefined}
      className={cn('flex flex-col gap-5', className)}
    >
      {/* React resets a form after its action runs; React Aria resets each field to its current
          defaultValue, so a failed send keeps what the visitor typed when the site passes it back */}
      <div className="grid gap-5 sm:grid-cols-2 sm:gap-x-(--gutter)">
        <TextField {...field('name')} autoComplete="name" />
        <TextField {...field('email')} type="email" autoComplete="email" />
      </div>
      <TextArea {...field('message')} rows={6} />
      {children}
      {honeypot ? <Honeypot name={honeypot} /> : null}
      <ActionSettled onSettle={clearEdits} />
      <div className="flex flex-col items-start gap-3">
        <SendButton>{buttonLabel}</SendButton>
        {note ? <p className="text-small text-muted">{note}</p> : null}
        <p
          role={failed ? 'alert' : 'status'}
          data-slot="contact-message"
          className={cn('text-small font-medium empty:sr-only', failed ? 'text-danger' : 'text-success')}
        >
          {message}
        </p>
      </div>
    </form>
  )
}

/** The submit button reads its form's status: pending while a function action runs. */
function SendButton({ children }: { children: ReactNode }) {
  const { pending } = useFormStatus()
  return (
    <Button type="submit" isPending={pending} className="max-sm:w-full">
      {children}
    </Button>
  )
}
