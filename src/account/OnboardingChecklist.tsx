import type { ReactNode } from 'react'
import { buttonProps } from '../foundations/buttonStyles.js'
import { cn } from '../lib/cn.js'
import { fill } from '../lib/fill.js'
import { CheckIcon, CircleIcon } from '../lib/icons.js'
import { safeHref } from '../lib/safe-href.js'
import type { FormAction } from './form-parts.js'

export type OnboardingStep = {
  id: string
  title: ReactNode
  description?: ReactNode
  done: boolean
  /** Where the step is done; its link shows while the step is open. */
  href?: string
  /** The link's words: "Connect", "Invite people". "Start" by default. */
  actionLabel?: string
}

export type OnboardingChecklistLabels = {
  /** `{n}` steps done of `{total}`. */
  count: string
  /** Read before a done step's title. */
  done: string
  /** Read before an open step's title. */
  todo: string
  /** A step's link when it has no `actionLabel`. */
  action: string
  /** The button that hides the list (with `dismissAction`). */
  dismiss: string
}

const LABELS: OnboardingChecklistLabels = {
  count: '{n} of {total} done',
  done: 'Done',
  todo: 'To do',
  action: 'Start',
  dismiss: 'Hide this',
}

export type OnboardingChecklistProps = {
  /** The steps, in order, each done or not. */
  steps: readonly OnboardingStep[]
  /** The heading. Default 'Get started'. */
  title?: ReactNode
  /** 2 by default. */
  headingLevel?: 2 | 3 | 4
  /** Shown once every step is done: "You're all set". */
  complete?: ReactNode
  /** Adds "Hide this", posting `intent=dismiss` (with `formFields`) here. */
  dismissAction?: FormAction
  /** Where it posts with a URL `action`: post (the default) or get. */
  method?: 'post' | 'get'
  /** Hidden fields posted with it: a CSRF token, where to go next. */
  formFields?: ReactNode
  /** Its words, for another language: the count, each step's state and button, and the hide button. */
  labels?: Partial<OnboardingChecklistLabels>
  /** For the ids inside; a page with two lists gives each its own. */
  id?: string
  /** Classes for its root, merged with its own. */
  className?: string
}

/**
 * The first steps in an app (ADR-022): how many are done, with a bar, and each step with a done mark
 * or an open circle, its words and, while open, its link. The bar is a native `<progress>`, so no
 * inline style and no script. Server-safe.
 */
export function OnboardingChecklist({
  steps,
  title = 'Get started',
  headingLevel = 2,
  complete,
  dismissAction,
  method = 'post',
  formFields,
  labels,
  id = 'onboarding',
  className,
}: OnboardingChecklistProps) {
  const text = { ...LABELS, ...labels }
  const Heading = `h${headingLevel}` as const
  const done = steps.filter((s) => s.done).length
  const total = steps.length
  const all = total > 0 && done === total
  return (
    <section
      data-slot="onboarding"
      aria-labelledby={`${id}-title`}
      className={cn('flex flex-col gap-4 rounded-box border border-line bg-surface p-5 sm:p-6', className)}
    >
      <div className="flex items-start justify-between gap-4">
        <Heading id={`${id}-title`} className="font-display text-lead font-semibold text-ink">
          {title}
        </Heading>
        {dismissAction ? (
          <form action={dismissAction} method={typeof dismissAction === 'string' ? method : undefined}>
            {formFields}
            <button
              type="submit"
              name="intent"
              value="dismiss"
              {...buttonProps({ variant: 'ghost', size: 'sm', className: '-my-1.5 -mr-2' })}
            >
              {text.dismiss}
            </button>
          </form>
        ) : null}
      </div>
      <div className="flex flex-col gap-2">
        <p id={`${id}-count`} className="text-small text-muted">
          {fill(text.count, { n: done, total })}
        </p>
        <progress
          value={done}
          max={Math.max(total, 1)}
          aria-labelledby={`${id}-count`}
          className="block h-2 w-full appearance-none overflow-hidden rounded-full border-0 bg-surface-2 [&::-moz-progress-bar]:rounded-full [&::-moz-progress-bar]:bg-action [&::-webkit-progress-bar]:bg-surface-2 [&::-webkit-progress-value]:rounded-full [&::-webkit-progress-value]:bg-action"
        />
      </div>
      {all && complete ? (
        <p data-slot="onboarding-complete" className="text-body font-medium text-ink">
          {complete}
        </p>
      ) : null}
      <ol className="flex flex-col divide-y divide-line">
        {steps.map((step) => {
          const titleId = `${id}-${step.id}`
          return (
            <li
              key={step.id}
              data-done={step.done || undefined}
              className="flex flex-wrap items-start gap-x-3 gap-y-2 py-3 first:pt-0 last:pb-0"
            >
              {step.done ? (
                <span className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full bg-success text-success-ink">
                  <CheckIcon className="size-3" />
                </span>
              ) : (
                <CircleIcon className="mt-0.5 size-5 shrink-0 text-muted" />
              )}
              <div className="flex min-w-0 flex-1 basis-48 flex-col gap-0.5">
                <p
                  id={titleId}
                  className={cn('text-body font-medium', step.done ? 'text-muted' : 'text-ink')}
                >
                  <span className="sr-only">{`${step.done ? text.done : text.todo}:`}</span> {step.title}
                </p>
                {step.description ? <div className="text-small text-muted">{step.description}</div> : null}
              </div>
              {!step.done && step.href ? (
                <a
                  href={safeHref(step.href)}
                  aria-describedby={titleId}
                  {...buttonProps({ variant: 'secondary', size: 'sm', className: 'ml-8 sm:ml-0' })}
                >
                  {step.actionLabel ?? text.action}
                </a>
              ) : null}
            </li>
          )
        })}
      </ol>
    </section>
  )
}
