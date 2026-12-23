'use client'
import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react'
import { useFormStatus } from 'react-dom'
import { Button, ButtonLink, type ButtonProps } from '../foundations/Button.js'
import { ActionSettled } from '../lib/action-settled.js'
import { cn } from '../lib/cn.js'
import { fill } from '../lib/fill.js'
import { safeHref } from '../lib/safe-href.js'
import { CheckIcon } from '../lib/icons.js'

/** Where a form posts: a URL (a plain form post, working before the script) or a React action. */
export type FormAction = string | ((formData: FormData) => void | Promise<void>)

/** What every account form takes (ADR-022 §3); each form adds its own fields. */
export type AccountFormProps<F extends string> = {
  /**
   * Where the form posts: a URL (a plain form post, which works before the page's script runs) or a
   * React action, a function that receives the form's `FormData`. The package sends and stores
   * nothing.
   */
  action: FormAction
  /** For a URL action. */
  method?: 'post' | 'get'
  /** Hidden fields posted with the form: a CSRF token, where to go next. */
  formFields?: ReactNode
  /** Your answer for the whole form, under the button and announced. */
  message?: ReactNode
  /** `danger` shows the message as an error. */
  tone?: 'success' | 'danger'
  /** Your checks' answers, each under its field; the first field in error takes focus. */
  errors?: Partial<Record<F, ReactNode>>
  className?: string
}

/**
 * Errors under fields: each stands until its field is edited (left on the field it would stay a
 * native error, and the browser would refuse every later post); a new answer shows them again.
 */
export function useFieldErrors<F extends string>(errors: Partial<Record<F, ReactNode>> | undefined) {
  const [edited, setEdited] = useState<ReadonlySet<F>>(() => new Set())
  const [answered, setAnswered] = useState(errors)
  if (answered !== errors) {
    setAnswered(errors)
    setEdited(new Set())
  }
  const clear = useCallback(() => setEdited(new Set()), [])
  const errorFor = (name: F) => {
    const error = edited.has(name) ? undefined : errors?.[name]
    return {
      isInvalid: error ? true : undefined,
      errorMessage: error ?? undefined,
      onEdit: error ? () => setEdited((was) => new Set(was).add(name)) : undefined,
    }
  }
  return { errorFor, clear }
}

type AccountFormShellProps = {
  slot: string
  action: FormAction
  method?: 'post' | 'get'
  formFields?: ReactNode
  errors?: Partial<Record<string, ReactNode>>
  onSettle: () => void
  className?: string
  children: ReactNode
}

/** The `<form>`: posts to the app, hidden fields first; after a post with errors the first field in error takes focus. */
export function AccountFormShell({
  slot,
  action,
  method = 'post',
  formFields,
  errors,
  onSettle,
  className,
  children,
}: AccountFormShellProps) {
  const form = useRef<HTMLFormElement>(null)
  useEffect(() => {
    if (!errors || !Object.values(errors).some(Boolean)) return
    form.current
      ?.querySelector<HTMLElement>('input[aria-invalid="true"], select[aria-invalid="true"]')
      ?.focus()
  }, [errors])
  return (
    <form
      ref={form}
      data-slot={slot}
      action={action}
      method={typeof action === 'string' ? method : undefined}
      className={cn('flex flex-col gap-5', className)}
    >
      {formFields}
      {children}
      <ActionSettled onSettle={onSettle} />
    </form>
  )
}

type FormCheckboxProps = {
  name: string
  /** Posted when ticked: `yes` by default. */
  value?: string
  defaultChecked?: boolean
  required?: boolean
  /** The app's error for it: a red box, and `describedBy` names the words. */
  invalid?: boolean
  describedBy?: string
  onChange?: () => void
  children: ReactNode
}

/**
 * A checkbox drawn like Checkbox on a native box: no inline style (sign-in pages often have a strict
 * CSP), a tick made before the script stays, and `required` is checked by the browser without it.
 */
export function FormCheckbox({
  name,
  value = 'yes',
  defaultChecked,
  required,
  invalid,
  describedBy,
  onChange,
  children,
}: FormCheckboxProps) {
  return (
    <label
      data-slot="checkbox"
      className="group flex w-fit cursor-pointer items-center gap-3 text-body text-ink pointer-coarse:min-h-11"
    >
      <span className="relative grid size-5 shrink-0">
        <input
          type="checkbox"
          name={name}
          value={value}
          defaultChecked={defaultChecked}
          required={required}
          aria-invalid={invalid || undefined}
          aria-describedby={describedBy}
          onChange={onChange}
          className="peer absolute inset-0 m-0 size-full cursor-pointer appearance-none opacity-0"
        />
        <span
          data-slot="checkbox-box"
          aria-hidden="true"
          className={cn(
            'pointer-events-none grid size-5 place-items-center rounded-[5px] border border-line-strong bg-surface text-action-ink',
            'group-hover:border-ink/60 peer-checked:border-action peer-checked:bg-action peer-aria-invalid:border-danger',
            'peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-focus peer-focus-visible:outline-solid',
            '[&>svg]:invisible peer-checked:[&>svg]:visible',
          )}
        >
          <CheckIcon className="size-3.5" />
        </span>
      </span>
      {children}
    </label>
  )
}

/** The app's answer for a whole form: a status, or an alert when `tone` is `danger`. */
export function FormMessage({ message, tone }: { message?: ReactNode; tone?: 'success' | 'danger' }) {
  const failed = tone === 'danger' && message != null && message !== ''
  return (
    <p
      role={failed ? 'alert' : 'status'}
      data-slot="form-message"
      className={cn('text-small font-medium empty:sr-only', failed ? 'text-danger' : 'text-success')}
    >
      {message}
    </p>
  )
}

/**
 * A submit button that reads its form's status: pending while a React action runs. With `name` and
 * `value` (a form with two buttons), only the one pressed shows it.
 */
export function SubmitButton({ name, value, className, ...props }: ButtonProps) {
  const { pending, data } = useFormStatus()
  const mine = pending && (name == null || data?.get(name) === value)
  return (
    <Button
      type="submit"
      name={name}
      value={value}
      isPending={mine}
      className={cn('w-full', className)}
      {...props}
    />
  )
}

/** A way to sign in through another service: the app's name for it and its icon. */
export type AuthProvider = {
  /** Posted as `provider`. */
  id: string
  /** "Savi ID": the button says "Continue with Savi ID". */
  name: string
  /** The app's icon for it (the package draws no other company's logo). */
  icon?: ReactNode
  /** A link to start it instead of a post. */
  href?: string
}

type ProvidersProps = {
  providers: readonly AuthProvider[]
  action: FormAction
  method?: 'post' | 'get'
  formFields?: ReactNode
  /** "Continue with {name}". */
  label: string
  /** The word on the line between the providers and the form. */
  or: string
}

/**
 * The providers above a form, with an "or" line under them: a link for a provider with `href`,
 * otherwise a button posting `provider` (with `formFields`) in a form of its own, so the main form's
 * required fields don't stop it.
 */
export function Providers({ providers, action, method = 'post', formFields, label, or }: ProvidersProps) {
  if (!providers.length) return null
  const posts = providers.some((p) => !p.href)
  const items = providers.map((p) => {
    const content = (
      <>
        {p.icon ? (
          <span aria-hidden="true" className="inline-flex size-5 shrink-0 items-center [&>*]:size-full">
            {p.icon}
          </span>
        ) : null}
        {fill(label, { name: p.name })}
      </>
    )
    return p.href ? (
      <ButtonLink key={p.id} href={safeHref(p.href)} variant="secondary" className="w-full">
        {content}
      </ButtonLink>
    ) : (
      <SubmitButton key={p.id} name="provider" value={p.id} variant="secondary">
        {content}
      </SubmitButton>
    )
  })
  return (
    <div data-slot="auth-providers" className="flex flex-col gap-5">
      {posts ? (
        <form
          action={action}
          method={typeof action === 'string' ? method : undefined}
          className="flex flex-col gap-3"
        >
          {formFields}
          {items}
        </form>
      ) : (
        <div className="flex flex-col gap-3">{items}</div>
      )}
      <p className="flex items-center gap-3 text-small text-muted before:h-px before:flex-1 before:bg-line after:h-px after:flex-1 after:bg-line">
        {or}
      </p>
    </div>
  )
}
