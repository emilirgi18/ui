'use client'
import { useRef, useState, type ReactNode } from 'react'
import { Avatar } from '../data/Avatar.js'
import { Badge } from '../data/Badge.js'
import { buttonProps } from '../foundations/buttonStyles.js'
import { cn } from '../lib/cn.js'
import { fill } from '../lib/fill.js'
import { useHydrated } from '../lib/hydrated.js'
import { useTypedBeforeScript } from '../lib/typed.js'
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
  /** The people, in the order shown. */
  members: readonly Member[]
  /** The roles a member can have, in the order offered. */
  roles: readonly Role[]
  /** Whether the visitor may change roles and remove people (each member's `canEdit` wins). */
  canEdit?: boolean
  /** Where changes post: `intent=role` with `member` and `role`, or `intent=remove` with `member`. */
  action: FormAction
  /** Where it posts with a URL `action`: post (the default) or get. */
  method?: 'post' | 'get'
  /** Hidden fields posted with it: a CSRF token, where to go next. */
  formFields?: ReactNode
  /** Your answer to the last post, under the list and announced. */
  message?: ReactNode
  /** `danger` shows the message as an error; `success` as done. */
  tone?: 'success' | 'danger'
  /** Its words, for another language: the role menu, the buttons and the removal note. */
  labels?: Partial<MemberListLabels>
  /** For the ids inside. */
  id?: string
  /** Classes for its root, merged with its own. */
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
  const roleLabel = (role: string) => roles.find((r) => r.id === role)?.label ?? role
  const post = typeof action === 'string' ? method : undefined
  return (
    <div data-slot="member-list" className={cn('flex flex-col gap-4', className)}>
      <ul className="flex flex-col divide-y divide-line border-y border-line">
        {members.map((m) => {
          const editable = m.canEdit ?? (canEdit && !m.you)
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
                <RoleForm
                  member={m}
                  roles={roles}
                  action={action}
                  method={post}
                  formFields={formFields}
                  id={`${id}-${m.id}-role`}
                  text={text}
                />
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

type RoleFormProps = {
  member: Member
  roles: readonly Role[]
  action: FormAction
  method?: 'post' | 'get'
  formFields?: ReactNode
  id: string
  text: MemberListLabels
}

/** One member's role and its Save, shown before the script and, after it, while the role has changed. */
function RoleForm({ member, roles, action, method, formFields, id, text }: RoleFormProps) {
  const hydrated = useHydrated()
  const select = useRef<HTMLSelectElement>(null)
  // the role chosen but not saved yet; one chosen before the script ran counts too
  const [picked, setPicked] = useState<string>()
  useTypedBeforeScript(select, member.role, (chosen) => setPicked(chosen))
  const changed = picked !== undefined && picked !== member.role
  return (
    <form
      action={action}
      method={method}
      onReset={() => setPicked(undefined)}
      className="flex max-w-full items-center gap-2"
    >
      {formFields}
      <input type="hidden" name="member" value={member.id} />
      <RoleSelect
        ref={select}
        id={id}
        roles={roles}
        defaultValue={member.role}
        label={fill(text.roleOf, { name: member.name })}
        size="sm"
        className="w-40"
        onChange={setPicked}
      />
      {!hydrated || changed ? (
        <button
          type="submit"
          name="intent"
          value="role"
          aria-label={fill(text.saveOf, { name: member.name })}
          {...buttonProps({ variant: 'secondary', size: 'sm' })}
        >
          {text.save}
        </button>
      ) : null}
    </form>
  )
}
