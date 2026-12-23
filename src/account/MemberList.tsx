'use client'
import { useState, type ReactNode } from 'react'
import { Avatar } from '../data/Avatar.js'
import { Badge } from '../data/Badge.js'
import { buttonProps } from '../foundations/buttonStyles.js'
import { cn } from '../lib/cn.js'
import { fill } from '../lib/fill.js'
import { useHydrated } from '../lib/hydrated.js'
import { ConfirmPanel } from './confirm.js'
import type { FormAction } from './form-parts.js'
import { FormMessage } from './message.js'
import { RoleSelect, type Role } from './role-select.js'

export type Member = {
  id: string
  name: string
  email: string
  avatar?: string
  /** A role's id from `roles`. */
  role: string
  /** The visitor's own row: marked "You", never removable here. */
  you?: boolean
  /** Whether the visitor may change this member's role and remove them; the list's `canEdit` by default. */
  canEdit?: boolean
}

export type MemberListLabels = {
  you: string
  /** The role select's name; `{name}` is the member's. */
  roleOf: string
  save: string
  /** The save button's name; `{name}`. */
  saveOf: string
  remove: string
  /** What removing does; `{name}`. */
  removeNote: string
  /** The final button; `{name}`. */
  removeSubmit: string
}

const LABELS: MemberListLabels = {
  you: 'You',
  roleOf: 'Role for {name}',
  save: 'Save',
  saveOf: 'Save the role for {name}',
  remove: 'Remove',
  removeNote: '{name} loses access at once. You can invite them again.',
  removeSubmit: 'Remove {name}',
}

export type MemberListProps = {
  members: readonly Member[]
  roles: readonly Role[]
  /** Whether the visitor may change roles and remove people (each member's `canEdit` wins). */
  canEdit?: boolean
  /** Where changes post: `intent=role` with `member` and `role`, or `intent=remove` with `member`. */
  action: FormAction
  method?: 'post' | 'get'
  formFields?: ReactNode
  message?: ReactNode
  tone?: 'success' | 'danger'
  labels?: Partial<MemberListLabels>
  /** For the ids inside. */
  id?: string
  className?: string
}

/**
 * The people in a team (ADR-022 §9): avatar, name, email and role. Where the visitor may, the role
 * is a native select with Save beside it (shown before the script, and after it while the role has
 * changed: a select that posted on change would post each role a keyboard passes through), and
 * Remove opens a `<details>` panel. Check every change on the server: the list only hides what the
 * visitor can't do. Client part.
 */
export function MemberList({
  members,
  roles,
  canEdit = true,
  action,
  method = 'post',
  formFields,
  message,
  tone,
  labels,
  id = 'members',
  className,
}: MemberListProps) {
  const text = { ...LABELS, ...labels }
  const hydrated = useHydrated()
  // the roles chosen but not saved yet, by member
  const [picked, setPicked] = useState<Record<string, string>>({})
  const roleLabel = (role: string) => roles.find((r) => r.id === role)?.label ?? role
  const post = typeof action === 'string' ? method : undefined
  return (
    <div data-slot="member-list" className={cn('flex flex-col gap-4', className)}>
      <ul className="flex flex-col divide-y divide-line border-y border-line">
        {members.map((m) => {
          const editable = m.canEdit ?? (canEdit && !m.you)
          const changed = picked[m.id] !== undefined && picked[m.id] !== m.role
          return (
            <li key={m.id} className="flex flex-wrap items-center gap-x-4 gap-y-3 py-4">
              <div className="flex min-w-0 flex-1 basis-56 items-center gap-3">
                <Avatar name={m.name} src={m.avatar} decorative />
                <div className="flex min-w-0 flex-col">
                  <p className="flex flex-wrap items-center gap-2 text-body font-medium text-ink">
                    <span className="min-w-0 break-words">{m.name}</span>
                    {m.you ? <Badge size="sm">{text.you}</Badge> : null}
                  </p>
                  <p className="text-small break-all text-muted">{m.email}</p>
                </div>
              </div>
              {editable ? (
                <form
                  action={action}
                  method={post}
                  onReset={() => setPicked(({ [m.id]: _, ...rest }) => rest)}
                  className="flex max-w-full items-center gap-2"
                >
                  {formFields}
                  <input type="hidden" name="member" value={m.id} />
                  <RoleSelect
                    id={`${id}-${m.id}-role`}
                    roles={roles}
                    defaultValue={m.role}
                    label={fill(text.roleOf, { name: m.name })}
                    size="sm"
                    className="w-40"
                    onChange={(role) => setPicked((was) => ({ ...was, [m.id]: role }))}
                  />
                  {!hydrated || changed ? (
                    <button
                      type="submit"
                      name="intent"
                      value="role"
                      aria-label={fill(text.saveOf, { name: m.name })}
                      {...buttonProps({ variant: 'secondary', size: 'sm' })}
                    >
                      {text.save}
                    </button>
                  ) : null}
                </form>
              ) : (
                <p className="text-small text-muted">{roleLabel(m.role)}</p>
              )}
              {editable && !m.you ? (
                <ConfirmPanel
                  action={action}
                  method={method}
                  fields={
                    <>
                      {formFields}
                      <input type="hidden" name="intent" value="remove" />
                      <input type="hidden" name="member" value={m.id} />
                    </>
                  }
                  summary={
                    <>
                      {text.remove}
                      <span className="sr-only"> {m.name}</span>
                    </>
                  }
                  prompt=""
                  submit={fill(text.removeSubmit, { name: m.name })}
                  size="sm"
                  id={`${id}-${m.id}-remove`}
                  className="open:basis-full"
                >
                  {fill(text.removeNote, { name: m.name })}
                </ConfirmPanel>
              ) : null}
            </li>
          )
        })}
      </ul>
      <FormMessage message={message} tone={tone} />
    </div>
  )
}
