import type { ReactNode } from 'react'
import { Button } from '../foundations/Button.js'
import { cn } from '../lib/cn.js'

export type SaveBarProps = {
  /** Whether the form has changes: the bar shows only then. */
  dirty: boolean
  /** Called by Discard: put the form back as it was. */
  onDiscard: () => void
  /** The form Save submits (its `id`). Or give `onSave`. */
  formId?: string
  /** Called by Save, when there is no `formId` to submit. */
  onSave?: () => void
  /** Shows Save's pending state while the changes are sent. */
  isSaving?: boolean
  /** The words on the left, also said once when the bar appears. */
  message?: ReactNode
  /** The Save button's words. Default 'Save'. */
  saveLabel?: ReactNode
  /** The Discard button's words. Default 'Discard'. */
  discardLabel?: ReactNode
  /** Classes for the bar, merged with its own. */
  className?: string
}

/**
 * The bar that holds a form's unsaved changes: put it last in the page's content. It sticks to the
 * bottom of the screen (above a phone's BottomNav) while there are changes, and is gone otherwise.
 */
export function SaveBar({
  dirty,
  onDiscard,
  formId,
  onSave,
  isSaving = false,
  message = 'Unsaved changes',
  saveLabel = 'Save',
  discardLabel = 'Discard',
  className,
}: SaveBarProps) {
  return (
    <>
      {/* always in the page, so the words are said when they appear (once, as dirty turns true) */}
      <div data-slot="save-bar-status" role="status" className="sr-only">
        {dirty ? message : null}
      </div>
      <div
        data-slot="save-bar"
        hidden={!dirty}
        className={cn(
          'sticky bottom-[calc(var(--bottom-nav,0px)+1rem)] z-20 mt-8 flex flex-wrap items-center justify-between gap-3',
          'rounded-box border border-line bg-surface py-3 pr-3 pl-5 text-ink shadow-overlay',
          className,
        )}
      >
        <p aria-hidden="true" className="font-medium">
          {message}
        </p>
        <div className="flex flex-wrap items-center gap-2">
          <Button variant="secondary" size="sm" onPress={onDiscard} isDisabled={isSaving}>
            {discardLabel}
          </Button>
          <Button
            size="sm"
            isPending={isSaving}
            {...(formId ? { type: 'submit' as const, form: formId } : { onPress: onSave })}
          >
            {saveLabel}
          </Button>
        </div>
      </div>
    </>
  )
}
