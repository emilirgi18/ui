'use client'
import { useEffect, useId, useRef, useState } from 'react'
import { Avatar } from '../data/Avatar.js'
import { buttonProps } from '../foundations/buttonStyles.js'
import { cn } from '../lib/cn.js'

export type AvatarFieldLabels = {
  /** The file field's label. */
  change: string
  remove: string
}

const LABELS: AvatarFieldLabels = { change: 'Change photo', remove: 'Remove photo' }

export type AvatarFieldProps = {
  /** The person's or team's name: the picture's alt text and its initials. */
  name: string
  /** The photo now. */
  src?: string
  /** The file field's name in the form data: `avatar` by default. */
  inputName?: string
  /** What may be chosen: images by default. */
  accept?: string
  /** A line under the field: "JPG or PNG, up to 5 MB". Check the file again on the server. */
  hint?: string
  /** Adds "Remove photo" (with `src`), a submit button posting `intent=remove-avatar`. */
  removable?: boolean
  /** Its words, for another language: the Change photo and Remove photo buttons. */
  labels?: Partial<AvatarFieldLabels>
  /** Classes for the field's root, merged with its own. */
  className?: string
}

/**
 * A profile photo inside the app's form (ADR-022): the photo now, a native file field posting with
 * the form (it works before the script and says which file was chosen), and "Remove photo". Once
 * the page runs, a chosen photo shows before it is posted (a `blob:` URL: allow `img-src blob:` in a
 * CSP). Client part.
 */
export function AvatarField({
  name,
  src,
  inputName = 'avatar',
  accept = 'image/*',
  hint,
  removable,
  labels,
  className,
}: AvatarFieldProps) {
  const text = { ...LABELS, ...labels }
  const id = useId()
  const input = useRef<HTMLInputElement>(null)
  const [preview, setPreview] = useState<string>()
  // the preview goes when the file does: a new one, a form reset, or the field leaving
  useEffect(() => {
    if (!preview) return
    const form = input.current?.form
    const clear = () => setPreview(undefined)
    form?.addEventListener('reset', clear)
    return () => {
      form?.removeEventListener('reset', clear)
      URL.revokeObjectURL(preview)
    }
  }, [preview])
  const choose = () => {
    const file = input.current?.files?.[0]
    setPreview(file && file.type.startsWith('image/') ? URL.createObjectURL(file) : undefined)
  }
  return (
    <div data-slot="avatar-field" className={cn('flex flex-wrap items-center gap-4', className)}>
      <Avatar name={name} src={preview ?? src} size="lg" />
      <div className="flex min-w-0 flex-1 basis-56 flex-col gap-1.5">
        <label htmlFor={id} className="w-fit text-small font-medium text-ink">
          {text.change}
        </label>
        <input
          ref={input}
          id={id}
          type="file"
          name={inputName}
          accept={accept}
          onChange={choose}
          aria-describedby={hint ? `${id}-hint` : undefined}
          className={cn(
            'block w-full min-w-0 cursor-pointer rounded-control text-small text-muted',
            'file:mr-3 file:h-9 file:cursor-pointer file:rounded-control file:border file:border-solid file:border-line-strong file:bg-transparent file:px-3 file:text-small file:font-medium file:text-ink hover:file:bg-surface-2 pointer-coarse:file:h-11',
            'outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus focus-visible:outline-solid',
          )}
        />
        {hint ? (
          <p id={`${id}-hint`} className="text-small text-muted">
            {hint}
          </p>
        ) : null}
        {removable && src ? (
          <button
            type="submit"
            name="intent"
            value="remove-avatar"
            formNoValidate
            {...buttonProps({ variant: 'ghost', size: 'sm', className: '-ml-3 w-fit text-danger' })}
          >
            {text.remove}
          </button>
        ) : null}
      </div>
    </div>
  )
}
