import type { ReactNode } from 'react'
import { ConfirmPanel } from './confirm.js'
import type { FormAction } from './form-parts.js'

export type ConfirmDeleteLabels = {
  /** The button that opens the panel. */
  open: string
  /** `{word}` is the word to type, shown bold. */
  prompt: string
  /** The final button. */
  submit: string
}

const LABELS: ConfirmDeleteLabels = {
  open: 'Delete account',
  prompt: 'Type {word} to confirm',
  submit: 'Delete forever',
}

export type ConfirmDeleteProps = {
  /** Where the delete posts: a URL or a React action. It receives `intent=delete` and `confirm`. */
  action: FormAction
  method?: 'post' | 'get'
  /** Hidden fields: the app's token, the id of what goes. */
  formFields?: ReactNode
  /** A word to type first: the account's email, the workspace's name. Check it again on the server. */
  word?: string
  /** What will be lost, in the app's words. */
  children?: ReactNode
  /** Open from the start, as after a failed post. */
  open?: boolean
  message?: ReactNode
  tone?: 'success' | 'danger'
  labels?: Partial<ConfirmDeleteLabels>
  /** The typed field's id, for a page with more than one. */
  id?: string
  className?: string
}

/**
 * Delete an account, a workspace or anything the app names (ADR-022 §6): a button opens a panel
 * saying what will be lost; with `word`, the browser posts only once it is typed, before the script
 * too. Posts `intent=delete` and `confirm`. Server-safe.
 */
export function ConfirmDelete({
  action,
  method,
  formFields,
  word,
  children,
  open,
  message,
  tone,
  labels,
  id = 'confirm-delete',
  className,
}: ConfirmDeleteProps) {
  const text = { ...LABELS, ...labels }
  return (
    <ConfirmPanel
      action={action}
      method={method}
      fields={
        <>
          {formFields}
          <input type="hidden" name="intent" value="delete" />
        </>
      }
      summary={text.open}
      word={word}
      prompt={text.prompt}
      submit={text.submit}
      open={open || (message != null && message !== '')}
      message={message}
      tone={tone}
      id={id}
      className={className}
    >
      {children}
    </ConfirmPanel>
  )
}
