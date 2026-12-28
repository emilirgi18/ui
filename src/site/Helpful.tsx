'use client'
import { useEffect, useId, useRef, type ReactNode } from 'react'
import { useFormStatus } from 'react-dom'
import { Button } from '../foundations/Button.js'
import { buttonProps } from '../foundations/buttonStyles.js'
import { TextArea } from '../forms/TextField.js'
import { cn } from '../lib/cn.js'

export type HelpfulLabels = {
  question?: string
  yes?: string
  no?: string
  thanks?: string
  comment?: string
  send?: string
}

export type HelpfulProps = {
  /** The app's id for the page, posted as `page`. */
  page: string
  /**
   * Where the answer goes: a URL (a plain form post, working before the page's script runs) or a
   * React action. It receives `page`, `helpful` (`yes` or `no`) and, after the answer, `comment`.
   */
  action: string | ((formData: FormData) => void | Promise<void>)
  /** For a URL action. */
  method?: 'post' | 'get'
  /** Hidden fields posted with the answer: a token. */
  formFields?: ReactNode
  /** The visitor's answer, once the app has it: the question gives way to the thanks. */
  answered?: 'yes' | 'no'
  /** After the answer, ask for a few words (posted as `comment` with `helpful` again). */
  comment?: boolean
  /** Your answer: the thanks after an answer ("Thanks for telling us" by default), or an error. */
  message?: ReactNode
  /** `danger` shows the message as an error. */
  tone?: 'success' | 'danger'
  /** Its words, for another language: the question, the answers, the thanks and the comment field. */
  labels?: HelpfulLabels
  /** Classes for the `<form>`, merged with its own. */
  className?: string
}

const LABELS = {
  question: 'Was this helpful?',
  yes: 'Yes',
  no: 'No',
  thanks: 'Thanks for telling us',
  comment: 'What was missing?',
  send: 'Send',
}

/**
 * "Was this helpful?" with Yes and No, at the end of an article. The answer posts to the app, which
 * passes it back as `answered`: then a thanks, announced, and with `comment` a short field to say
 * more. Works before the page's script runs.
 */
export function Helpful({
  page,
  action,
  method = 'post',
  formFields,
  answered,
  comment = false,
  message,
  tone = 'success',
  labels,
  className,
}: HelpfulProps) {
  const text = { ...LABELS, ...labels }
  const question = useId()
  const status = useRef<HTMLParagraphElement>(null)
  const form = useRef<HTMLFormElement>(null)
  const failed = tone === 'danger' && message != null && message !== ''
  const said = useRef(answered)

  // The answer's button is gone: focus moves to what took its place, not to the page's top.
  useEffect(() => {
    if (!answered || said.current === answered) return
    said.current = answered
    const field = form.current?.querySelector<HTMLElement>('textarea')
    if (field) field.focus()
    else status.current?.focus()
  }, [answered])

  return (
    <form
      ref={form}
      data-slot="helpful"
      action={action}
      method={typeof action === 'string' ? method : undefined}
      className={cn('flex flex-col gap-4', className)}
    >
      <input type="hidden" name="page" value={page} />
      {formFields}
      {!answered ? (
        <div role="group" aria-labelledby={question} className="flex flex-wrap items-center gap-x-5 gap-y-3">
          <p id={question} className="text-body font-medium text-ink">
            {text.question}
          </p>
          <div className="flex gap-2">
            <button
              type="submit"
              name="helpful"
              value="yes"
              {...buttonProps({ variant: 'secondary', size: 'sm' })}
            >
              {text.yes}
            </button>
            <button
              type="submit"
              name="helpful"
              value="no"
              {...buttonProps({ variant: 'secondary', size: 'sm' })}
            >
              {text.no}
            </button>
          </div>
        </div>
      ) : null}
      <p
        ref={status}
        tabIndex={-1}
        role={failed ? 'alert' : 'status'}
        data-slot="helpful-message"
        className={cn(
          'text-body font-medium outline-none empty:sr-only',
          failed ? 'text-danger' : 'text-ink',
        )}
      >
        {failed ? message : answered ? (message ?? text.thanks) : null}
      </p>
      {answered && comment ? (
        <div className="flex max-w-xl flex-col items-start gap-3">
          <input type="hidden" name="helpful" value={answered} />
          <TextArea name="comment" label={text.comment} rows={3} className="w-full" />
          <SendButton>{text.send}</SendButton>
        </div>
      ) : null}
    </form>
  )
}

/** Pending while a function action runs. */
function SendButton({ children }: { children: ReactNode }) {
  const { pending } = useFormStatus()
  return (
    <Button type="submit" variant="secondary" size="sm" isPending={pending}>
      {children}
    </Button>
  )
}
