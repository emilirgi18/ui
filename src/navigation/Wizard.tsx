'use client'
import { createContext, useContext, useEffect, useId, useMemo, useRef, useState, type ReactNode } from 'react'
import {
  Wizard as RACWizard,
  WizardPanel as RACWizardPanel,
  WizardPanels as RACWizardPanels,
  WizardStep as RACWizardStep,
  WizardStepList as RACWizardStepList,
  WizardStateContext,
  type Key,
  type WizardPanelProps as RACWizardPanelProps,
  type WizardProps as RACWizardProps,
  type WizardStepProps as RACWizardStepProps,
} from 'react-aria-components'
import { Button } from '../foundations/Button.js'
import { cn } from '../lib/cn.js'
import { composeClass, focusRing } from '../lib/compose.js'
import { useControlled } from '../lib/controlled.js'
import { CheckIcon, ChevronDownIcon } from '../lib/icons.js'

type WizardControl = {
  /** Marks a step done (Next accepted it) and moves to `to`. */
  advance: (from: Key, to: Key | null) => void
  select: (key: Key) => void
}
const WizardControlContext = createContext<WizardControl | null>(null)

export type WizardProps = Omit<
  RACWizardProps,
  'selectedKey' | 'defaultSelectedKey' | 'onSelectionChange' | 'completedKeys' | 'children'
> & {
  /** The `WizardStepList`, the `WizardPanel`s and the `WizardButtons`, wherever the layout puts them. */
  children?: ReactNode
  /** The steps the app counts as done, for example once their fields are valid. Next adds the steps it accepts. */
  completedSteps?: Iterable<Key>
  /** The current step (controlled). */
  selectedStep?: Key | null
  /** The step at first, when the wizard keeps its own state. */
  defaultSelectedStep?: Key
  /** Called with the step's key when the current step changes. */
  onStepChange?: (key: Key) => void
}

/**
  Steps of one task, one panel at a time. A step can be chosen once the one before it is done; later
  ones are locked unless `allowsSelectingIncompleteSteps`. Every panel stays in the page (hidden
  when not current), so one form posts every step's fields. Put `WizardButtons` after the panels.
*/
export function Wizard({
  completedSteps,
  selectedStep,
  defaultSelectedStep,
  onStepChange,
  className,
  children,
  ...props
}: WizardProps) {
  const [selected, setSelected] = useControlled<Key | null>(
    selectedStep,
    defaultSelectedStep ?? null,
    onStepChange as ((key: Key | null) => void) | undefined,
  )
  const [accepted, setAccepted] = useState<ReadonlySet<Key>>(new Set())
  const completedKeys = useMemo(
    () => new Set<Key>([...(completedSteps ?? []), ...accepted]),
    [completedSteps, accepted],
  )
  const control = useMemo<WizardControl>(
    () => ({
      advance: (from, to) => {
        setAccepted((done) => new Set([...done, from]))
        if (to !== null) setSelected(to)
      },
      select: (key) => setSelected(key),
    }),
    [setSelected],
  )
  return (
    <WizardControlContext.Provider value={control}>
      <RACWizard
        data-slot="wizard"
        {...props}
        selectedKey={selected}
        onSelectionChange={(key) => setSelected(key)}
        completedKeys={completedKeys}
        className={composeClass(className, 'flex flex-col gap-6')}
      >
        {children}
      </RACWizard>
    </WizardControlContext.Provider>
  )
}

export type WizardStepListProps = {
  /** The steps: `WizardStep`s. */
  children: ReactNode
  /** The folded line under 768px. */
  labels?: { step?: (n: number, total: number, title: string) => string }
  /** Classes for the list, merged with its own. */
  className?: string
}

/**
  The steps, in a row from 768px. Under it they fold into one line, "Step 2 of 4: Payments", which
  opens the list.
*/
export function WizardStepList({ children, labels = {}, className }: WizardStepListProps) {
  const { step = (n: number, total: number, title: string) => `Step ${n} of ${total}: ${title}` } = labels
  const state = useContext(WizardStateContext)
  const [open, setOpen] = useState(false)
  const id = useId()
  const keys = state ? [...state.collection].map((node) => node.key) : []
  const index = state?.selectedKey != null ? keys.indexOf(state.selectedKey) : -1
  const node = state?.selectedKey != null ? state.collection.getItem(state.selectedKey) : null
  const title = String(
    (node?.props as { 'data-title'?: string } | undefined)?.['data-title'] ?? node?.textValue ?? '',
  )
  // a chosen step closes the folded list
  const [seen, setSeen] = useState(state?.selectedKey)
  if (state?.selectedKey !== seen) {
    setSeen(state?.selectedKey)
    setOpen(false)
  }
  return (
    <div data-slot="wizard-steps" className={cn('flex flex-col gap-2', className)}>
      {keys.length > 0 ? (
        <button
          type="button"
          data-slot="wizard-fold"
          aria-expanded={open}
          aria-controls={id}
          onClick={() => setOpen((o) => !o)}
          className={cn(
            'flex min-h-11 w-full cursor-pointer items-center justify-between gap-3 rounded-control border border-line bg-surface px-3 text-left text-body font-medium text-ink md:hidden',
            focusRing,
          )}
        >
          <span>{step(index + 1, keys.length, title)}</span>
          <ChevronDownIcon className={cn('size-4 shrink-0 text-muted', open && 'rotate-180')} />
        </button>
      ) : null}
      <div id={id} data-open={open || undefined} className="max-md:hidden max-md:data-open:block">
        <RACWizardStepList className="flex flex-col gap-1 md:flex-row md:flex-wrap md:items-center md:gap-x-6 md:gap-y-2">
          {children}
        </RACWizardStepList>
      </div>
    </div>
  )
}

export type WizardStepProps = Omit<RACWizardStepProps, 'children'> & {
  /** The step's title. */
  children: string
}

/** One step: its number, or a check once done, and its title. */
export function WizardStep({ children, className, ...props }: WizardStepProps) {
  return (
    <RACWizardStep
      data-slot="wizard-step"
      data-title={children}
      {...props}
      className={composeClass(
        className,
        cn(
          'group/step flex min-h-11 cursor-pointer items-center gap-2.5 rounded-control px-2 text-body text-muted outline-none md:px-1',
          'hovered:text-ink data-current:font-medium data-current:text-ink',
          'data-disabled:cursor-not-allowed data-disabled:opacity-60',
          focusRing,
        ),
      )}
    >
      {({ isCompleted, isCurrent, stepNumber }) => (
        <>
          <span
            aria-hidden="true"
            className={cn(
              'grid size-7 shrink-0 place-items-center rounded-full border text-small tabular-nums',
              isCurrent
                ? 'border-transparent bg-action text-action-ink'
                : isCompleted
                  ? 'border-ink bg-surface text-ink'
                  : 'border-line-strong text-muted',
            )}
          >
            {isCompleted && !isCurrent ? <CheckIcon className="size-3.5" /> : stepNumber}
          </span>
          <span>{children}</span>
        </>
      )}
    </RACWizardStep>
  )
}

/** The panels, one per step. */
export const WizardPanels = RACWizardPanels

export type WizardPanelProps = Omit<RACWizardPanelProps, 'shouldForceMount'>

/** One step's content. It stays in the page, hidden when not current, so its fields still post. */
export function WizardPanel({ className, ...props }: WizardPanelProps) {
  return (
    <RACWizardPanel
      data-slot="wizard-panel"
      {...props}
      shouldForceMount
      className={composeClass(className, cn('rounded-[4px] outline-none data-inert:hidden', focusRing))}
    />
  )
}

export type WizardButtonsProps = {
  /**
    Checks the current step before Next leaves it: `true` (or a promise of it) marks it done and
    moves on; anything else stays, for the step's errors to show. Without it Next always moves.
  */
  onNext?: (step: Key) => boolean | Promise<boolean>
  /** Called on the last step's button. Without it, the button submits the wizard's form. */
  onFinish?: () => void
  /** The last step's button. Default 'Finish'. */
  finishLabel?: string
  /** The other two buttons' words. Default 'Previous' and 'Next'. */
  labels?: { previous?: string; next?: string }
  /** Classes for the row of buttons, merged with its own. */
  className?: string
}

/**
  Previous and Next under the panels. Next runs `onNext`, then moves and puts focus on the new
  panel's heading, or on the panel when it has none. On the last step it reads `finishLabel` and
  submits the form (or calls `onFinish`).
*/
export function WizardButtons({
  onNext,
  onFinish,
  finishLabel = 'Finish',
  labels = {},
  className,
}: WizardButtonsProps) {
  const { previous = 'Previous', next = 'Next' } = labels
  const state = useContext(WizardStateContext)
  const control = useContext(WizardControlContext)
  const [pending, setPending] = useState(false)
  const rootRef = useRef<HTMLDivElement>(null)
  const moved = useRef(false)
  const current = state?.selectedKey ?? null

  const after = (key: Key | null): Key | null => {
    let k = key == null ? null : (state?.collection.getKeyAfter(key) ?? null)
    while (k != null && state?.collection.getItem(k)?.props?.isDisabled) k = state.collection.getKeyAfter(k)
    return k
  }
  const following = after(current)
  const isLast = current != null && following == null

  // after Next, focus the new panel's heading (or the panel)
  useEffect(() => {
    if (!moved.current) return
    moved.current = false
    const wizard = rootRef.current?.closest('[data-slot="wizard"]')
    const panel = wizard?.querySelector<HTMLElement>('[data-slot="wizard-panel"]:not([data-inert])')
    const heading = panel?.querySelector<HTMLElement>('h1, h2, h3, h4, h5, h6')
    const target = heading ?? panel
    if (!target) return
    // a heading or a panel takes focus only with a tabindex: -1 keeps it out of the Tab order
    if (!target.hasAttribute('tabindex')) target.tabIndex = -1
    target.focus()
  }, [current])

  const press = async () => {
    if (current == null || !control || pending) return
    let ok = true
    if (onNext) {
      setPending(true)
      try {
        ok = (await onNext(current)) === true
      } finally {
        setPending(false)
      }
    }
    if (!ok) return
    if (isLast) {
      control.advance(current, null)
      if (onFinish) onFinish()
      else rootRef.current?.closest('form')?.requestSubmit()
      return
    }
    moved.current = true
    control.advance(current, following)
  }

  return (
    <div
      ref={rootRef}
      data-slot="wizard-buttons"
      className={cn('flex flex-wrap items-center justify-between gap-3', className)}
    >
      {state?.previousKey != null ? (
        <Button variant="secondary" onPress={() => control?.select(state.previousKey as Key)}>
          {previous}
        </Button>
      ) : (
        <span />
      )}
      <Button variant="primary" isPending={pending} onPress={press} data-slot="wizard-next">
        {isLast ? finishLabel : next}
      </Button>
    </div>
  )
}
