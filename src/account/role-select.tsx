import type { Ref } from 'react'
import { cn } from '../lib/cn.js'
import { ChevronDownIcon } from '../lib/icons.js'

export type Role = { id: string; label: string }

type RoleSelectProps = {
  ref?: Ref<HTMLSelectElement>
  id: string
  name?: string
  roles: readonly Role[]
  defaultValue?: string
  /** Its name when no visible label points at it. */
  label?: string
  invalid?: boolean
  describedBy?: string
  onChange?: (value: string) => void
  size?: 'sm' | 'md'
  className?: string
}

/** A native select drawn like Select: it posts with its form before the script. Server-safe. */
export function RoleSelect({
  ref,
  id,
  name = 'role',
  roles,
  defaultValue,
  label,
  invalid,
  describedBy,
  onChange,
  size = 'md',
  className,
}: RoleSelectProps) {
  return (
    <span className={cn('relative inline-flex w-full min-w-0', className)}>
      <select
        ref={ref}
        id={id}
        name={name}
        defaultValue={defaultValue}
        aria-label={label}
        aria-invalid={invalid || undefined}
        aria-describedby={describedBy}
        onChange={onChange ? (e) => onChange(e.currentTarget.value) : undefined}
        className={cn(
          'w-full min-w-0 cursor-pointer appearance-none rounded-control border border-line-strong bg-surface pr-9 pl-3 text-ink',
          'outline-none hover:border-ink/60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus focus-visible:outline-solid aria-invalid:border-danger',
          size === 'sm' ? 'h-9 text-small pointer-coarse:h-11' : 'h-11 text-body',
        )}
      >
        {roles.map((r) => (
          <option key={r.id} value={r.id}>
            {r.label}
          </option>
        ))}
      </select>
      <ChevronDownIcon className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-muted" />
    </span>
  )
}
