'use client'
import { useEffect, useId, useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import {
  DropZone,
  FileTrigger,
  ProgressBar as RACProgressBar,
  isFileDropItem,
  useLocale,
} from 'react-aria-components'
import { Button, IconButton } from '../foundations/Button.js'
import { cn } from '../lib/cn.js'
import { useControlled } from '../lib/controlled.js'
import { useHydrated } from '../lib/hydrated.js'
import { CloseIcon, FileIcon } from '../lib/icons.js'
import { fieldStyles } from './Field.js'

export type FileRefusal = { file: File; reason: 'type' | 'size' | 'count' | 'duplicate' }

export type CheckFilesOptions = {
  /** MIME types (`application/pdf`, `image/*`) or extensions (`.docx`), as a file input's `accept`. */
  accept?: string[]
  /** The most bytes one file may have. */
  maxSize?: number
  /** The most files kept in all. */
  maxFiles?: number
  /** The files already kept. */
  kept?: File[]
}

/** Whether a file matches `accept` the way a file input's `accept` does. */
export function acceptsFile(file: File, accept: string[] | undefined): boolean {
  if (!accept || accept.length === 0) return true
  const name = file.name.toLowerCase()
  const type = (file.type || '').toLowerCase()
  return accept.some((entry) => {
    const a = entry.trim().toLowerCase()
    if (!a) return false
    if (a.startsWith('.')) return name.endsWith(a)
    if (a.endsWith('/*')) return type.startsWith(a.slice(0, -1))
    return type === a
  })
}

const sameFile = (a: File, b: File) =>
  a === b || (a.name === b.name && a.size === b.size && a.lastModified === b.lastModified)

/**
  Sorts newly picked files into kept and refused: the wrong type, too large, past `maxFiles`, or one
  already kept. Pure, so a server can run the same rules on what it receives.
*/
export function checkFiles(
  files: File[],
  { accept, maxSize, maxFiles = Infinity, kept = [] }: CheckFilesOptions = {},
): { kept: File[]; refused: FileRefusal[] } {
  const out = [...kept]
  const refused: FileRefusal[] = []
  for (const file of files) {
    if (!acceptsFile(file, accept)) refused.push({ file, reason: 'type' })
    else if (maxSize !== undefined && file.size > maxSize) refused.push({ file, reason: 'size' })
    else if (out.some((k) => sameFile(k, file))) refused.push({ file, reason: 'duplicate' })
    else if (out.length >= maxFiles) refused.push({ file, reason: 'count' })
    else out.push(file)
  }
  return { kept: out, refused }
}

/** "3 bytes", "12 kB", "2.4 MB" in the reader's locale (1 kB = 1,000 bytes, as the operating systems show). */
export function formatFileSize(bytes: number, locale = 'en-US'): string {
  const unit = (value: number, name: string, digits: number, display: 'short' | 'long' = 'short') =>
    new Intl.NumberFormat(locale, {
      style: 'unit',
      unit: name,
      unitDisplay: display,
      maximumFractionDigits: digits,
    }).format(value)
  if (bytes < 1000) return unit(bytes, 'byte', 0, 'long')
  if (bytes < 1e6) return unit(bytes / 1e3, 'kilobyte', 0)
  if (bytes < 1e9) return unit(bytes / 1e6, 'megabyte', 1)
  return unit(bytes / 1e9, 'gigabyte', 1)
}

const MIME_NAMES: Record<string, string> = {
  'application/pdf': 'PDF',
  'application/msword': 'Word',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document': 'Word',
  'application/vnd.ms-excel': 'Excel',
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': 'Excel',
  'text/plain': 'text',
  'text/csv': 'CSV',
}

/** "PDF or Word", "image": the kinds `accept` names, joined in the reader's language. */
export function describeAccept(accept: string[], locale = 'en-US'): string {
  const names = accept.map((raw) => {
    const a = raw.trim().toLowerCase()
    if (a.startsWith('.')) return a.slice(1).toUpperCase()
    if (a.endsWith('/*')) return a.slice(0, -2)
    return MIME_NAMES[a] ?? (a.split('/')[1] ?? a).toUpperCase()
  })
  return new Intl.ListFormat(locale, { type: 'disjunction' }).format([...new Set(names)])
}

export type FileStatus = {
  /** How far the app's upload has got, 0 to 100. */
  progress?: number
  /** Why the app's upload failed. */
  error?: string
}

export type FileUploadLabels = {
  /** The words before the button, shown where files can be dragged. */
  drop?: string
  /** The button: "Choose files", or "Choose a file" for one. */
  choose?: string
  /** The name of React Aria's hidden drop button, which also takes pasted files. */
  dropTarget?: string
  remove?: (name: string) => string
  added?: (count: number) => string
  removed?: (name: string) => string
  tooLarge?: (size: string, max: string) => string
  wrongType?: (kinds: string) => string
  tooMany?: (max: number) => string
  duplicate?: string
  uploading?: (name: string) => string
  /** The error when the field is required and no file was chosen. */
  required?: string
}

export type FileUploadProps = {
  label?: ReactNode
  description?: ReactNode
  /** The error text, shown while `isInvalid`. */
  errorMessage?: ReactNode
  /**
   * Posts the kept files with the form, under this name. Until the page's script runs, the field is
   * the browser's own file input, so the form posts without a script; after it, the same input hides.
   */
  name?: string
  /** MIME types or extensions, as a file input's `accept`. */
  accept?: string[]
  /** Several files (default one, which a new pick replaces). */
  multiple?: boolean
  /** The most bytes one file may have. */
  maxSize?: number
  /** The most files kept (several only). */
  maxFiles?: number
  value?: File[]
  defaultValue?: File[]
  onChange?: (files: File[]) => void
  /** The app's own upload: each file's progress or error, shown in its row. */
  status?: (file: File) => FileStatus | undefined
  /** A 40px thumbnail for each image. Needs `img-src blob:` in a strict content security policy. */
  previews?: boolean
  isRequired?: boolean
  isDisabled?: boolean
  isInvalid?: boolean
  /** `native` (default) blocks the form's submit while a required field is empty; `aria` only marks it. */
  validationBehavior?: 'native' | 'aria'
  labels?: FileUploadLabels
  className?: string
}

/** Blob URLs for the image files, freed when a file leaves the list or the field leaves the page. */
function usePreviewUrls(files: File[], enabled: boolean) {
  const cache = useRef(new Map<File, string>())
  const [urls, setUrls] = useState<ReadonlyMap<File, string>>(new Map())
  useEffect(() => {
    const map = cache.current
    const wanted = enabled ? files.filter((f) => f.type.startsWith('image/')) : []
    for (const [file, url] of map) {
      if (!wanted.includes(file)) {
        URL.revokeObjectURL(url)
        map.delete(file)
      }
    }
    for (const file of wanted) if (!map.has(file)) map.set(file, URL.createObjectURL(file))
    setUrls(new Map(map))
  }, [files, enabled])
  useEffect(() => {
    const map = cache.current
    return () => {
      for (const url of map.values()) URL.revokeObjectURL(url)
      map.clear()
    }
  }, [])
  return urls
}

/**
  Files picked with a button or dropped on the field, checked against `accept`, `maxSize` and
  `maxFiles`, listed with their size and a Remove button. FileUpload never sends files: with `name`
  they post with the form, and `onChange` hands them to the app's own upload, whose progress
  `status` shows. On touch screens only the button shows. With `name`, before the page's script runs
  the field is the browser's file input (ADR-026): a file picked then is kept when the script runs.
*/
export function FileUpload({
  label,
  description,
  errorMessage,
  name,
  accept,
  multiple = false,
  maxSize,
  maxFiles,
  value,
  defaultValue = [],
  onChange,
  status,
  previews = false,
  isRequired,
  isDisabled,
  isInvalid,
  validationBehavior = 'native',
  labels = {},
  className,
}: FileUploadProps) {
  const { locale } = useLocale()
  const {
    drop = 'Drop files here or',
    choose = multiple ? 'Choose files' : 'Choose a file',
    dropTarget = multiple ? 'Drop or paste files' : 'Drop or paste a file',
    remove = (n: string) => `Remove ${n}`,
    added = (count: number) => (count === 1 ? '1 file added' : `${count} files added`),
    removed = (n: string) => `${n} removed`,
    tooLarge = (size: string, max: string) => `Too large: ${size}, the most is ${max}`,
    wrongType = (kinds: string) => `Only ${kinds} files`,
    tooMany = (max: number) => (max === 1 ? 'Only 1 file' : `Only ${max} files`),
    duplicate = 'Already added',
    uploading = (n: string) => `Uploading ${n}`,
    required = multiple ? 'Add at least one file' : 'Add a file',
  } = labels
  const [files, setFiles, currentFiles] = useControlled(value, defaultValue, onChange)
  const [refused, setRefused] = useState<FileRefusal[]>([])
  const [missing, setMissing] = useState(false)
  const [message, setMessage] = useState({ text: '', n: 0 })
  const id = useId()
  const hydrated = useHydrated()
  // with a name and no script yet, the browser's own file input is the field
  const native = Boolean(name) && !hydrated
  const inputRef = useRef<HTMLInputElement>(null)
  const readEarly = useRef(true)
  const rootRef = useRef<HTMLDivElement>(null)
  const listRef = useRef<HTMLUListElement>(null)
  const chooseButton = () =>
    rootRef.current?.querySelector<HTMLElement>('[data-slot="file-upload-choose"]') ?? null
  const focusAfter = useRef<number | null>(null)
  const urls = usePreviewUrls(files, previews)
  // an image the browser can't decode shows the file icon instead
  const [broken, setBroken] = useState<ReadonlySet<string>>(new Set())

  const say = (text: string) => setMessage((m) => ({ text, n: m.n + 1 }))
  const reason = (r: FileRefusal) => {
    if (r.reason === 'type') return wrongType(describeAccept(accept ?? [], locale))
    if (r.reason === 'size')
      return tooLarge(formatFileSize(r.file.size, locale), formatFileSize(maxSize ?? 0, locale))
    if (r.reason === 'count') return tooMany(multiple ? (maxFiles ?? Infinity) : 1)
    return duplicate
  }

  const add = (picked: File[]) => {
    if (isDisabled || picked.length === 0) return
    const result = checkFiles(picked, {
      accept,
      maxSize,
      maxFiles: multiple ? maxFiles : 1,
      kept: multiple ? currentFiles() : [],
    })
    const newCount = multiple ? result.kept.length - currentFiles().length : result.kept.length
    setRefused(result.refused)
    if (newCount > 0) {
      setFiles(result.kept)
      setMissing(false)
    }
    say(
      [newCount > 0 ? added(newCount) : '', ...result.refused.map((r) => `${r.file.name}: ${reason(r)}`)]
        .filter(Boolean)
        .join('. '),
    )
  }

  const removeAt = (index: number) => {
    const list = currentFiles()
    const file = list[index]
    if (!file) return
    focusAfter.current = index
    setFiles(list.filter((_, i) => i !== index))
    say(removed(file.name))
  }

  // after a removal, focus the next file's button, or Choose files
  useLayoutEffect(() => {
    const index = focusAfter.current
    if (index === null) return
    focusAfter.current = null
    const buttons = listRef.current?.querySelectorAll<HTMLElement>('[data-slot="file-upload-remove"]')
    ;(buttons?.[index] ?? chooseButton())?.focus()
  }, [files])

  // the hidden input holds the kept files, so they post with the form; not before the script has
  // run, where it is the field itself and holds what the visitor picked
  useEffect(() => {
    const input = inputRef.current
    if (!input || !hydrated) return
    if (readEarly.current) {
      readEarly.current = false
      // a file picked before the script: checked and kept like a new pick
      const early = input.files ? [...input.files] : []
      if (early.length > 0) add(early)
    }
    if (typeof DataTransfer === 'undefined') return
    try {
      const transfer = new DataTransfer()
      for (const file of files) transfer.items.add(file)
      input.files = transfer.files
    } catch {
      // an old browser that can't set files: onChange still hands them to the app
    }
    // add() is this render's; the effect runs again when the files it keeps arrive
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [files, hydrated])

  const invalid = Boolean(isInvalid) || missing
  const shownError = missing && !isInvalid ? required : errorMessage
  const labelId = `${id}-label`
  const descriptionId = description ? `${id}-description` : undefined
  const errorId = invalid && shownError ? `${id}-error` : undefined
  const describedBy = [descriptionId, errorId].filter(Boolean).join(' ') || undefined

  return (
    <div
      ref={rootRef}
      data-slot="file-upload"
      role="group"
      aria-labelledby={label ? labelId : undefined}
      data-invalid={invalid || undefined}
      data-disabled={isDisabled || undefined}
      className={cn(fieldStyles, className)}
    >
      {label ? (
        <span id={labelId} data-slot="field-label" className="w-fit text-small font-medium text-ink">
          {label}
          {isRequired ? (
            <span aria-hidden="true" className="text-danger">
              {' '}
              *
            </span>
          ) : null}
        </span>
      ) : null}
      {native ? null : (
        <DropZone
          data-slot="file-upload-drop"
          aria-label={dropTarget}
          isDisabled={isDisabled}
          getDropOperation={() => (isDisabled ? 'cancel' : 'copy')}
          onDrop={async (e) => {
            const items = e.items.filter(isFileDropItem)
            add(await Promise.all(items.map((item) => item.getFile())))
          }}
          className={cn(
            'flex min-h-11 flex-wrap items-center justify-center gap-x-3 gap-y-2 rounded-box border-2 border-dashed border-line-strong bg-surface px-4 py-6 text-center md:min-h-30',
            'pointer-coarse:min-h-0 pointer-coarse:justify-start pointer-coarse:border-0 pointer-coarse:bg-transparent pointer-coarse:p-0 md:pointer-coarse:min-h-0',
            'data-drop-target:border-action data-drop-target:bg-surface-2',
            'data-focus-visible:outline-solid data-focus-visible:outline-2 data-focus-visible:outline-offset-2 data-focus-visible:outline-focus',
            'group-data-invalid:border-danger',
            // disabled: the button fades; the words keep their contrast
            'data-disabled:cursor-not-allowed data-disabled:border-line',
          )}
        >
          <span className="text-body text-muted pointer-coarse:hidden">{drop}</span>
          <FileTrigger
            acceptedFileTypes={accept}
            allowsMultiple={multiple}
            onSelect={(list) => list && add([...list])}
          >
            <Button
              variant="secondary"
              size="sm"
              isDisabled={isDisabled}
              aria-describedby={describedBy}
              data-slot="file-upload-choose"
            >
              {choose}
            </Button>
          </FileTrigger>
        </DropZone>
      )}
      {name ? (
        <input
          ref={inputRef}
          type="file"
          name={name}
          multiple={multiple}
          hidden={!native}
          disabled={isDisabled}
          required={native ? isRequired : isRequired && validationBehavior === 'native'}
          tabIndex={native ? undefined : -1}
          {...(native
            ? {
                accept: accept?.join(','),
                'aria-labelledby': label ? labelId : undefined,
                'aria-describedby': describedBy,
                'aria-invalid': invalid || undefined,
                'data-slot': 'file-upload-native',
              }
            : {})}
          className={
            native
              ? cn(
                  'block min-h-11 w-full min-w-0 rounded-control text-small text-muted',
                  'file:me-3 file:h-9 file:cursor-pointer file:rounded-control file:border file:border-solid file:border-line-strong file:bg-transparent file:px-3 file:text-small file:font-medium file:text-ink',
                  'pointer-coarse:file:h-11 hover:file:bg-surface-2',
                  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus focus-visible:outline-solid',
                  'disabled:cursor-not-allowed disabled:opacity-50',
                )
              : undefined
          }
          onInvalid={(e) => {
            // before the script the browser says what is missing; after it, the field's own error does
            if (native) return
            e.preventDefault()
            setMissing(true)
            chooseButton()?.focus()
          }}
        />
      ) : null}
      {description ? (
        <p id={descriptionId} data-slot="field-description" className="text-small text-muted">
          {description}
        </p>
      ) : null}
      {invalid && shownError ? (
        <p id={errorId} data-slot="field-error" className="text-small text-danger">
          {shownError}
        </p>
      ) : null}
      {refused.length > 0 ? (
        <ul data-slot="file-upload-refused" className="flex flex-col gap-0.5 text-small text-danger">
          {refused.map((r, i) => (
            <li key={`${r.file.name}-${i}`} className="break-words">
              <span className="font-medium">{r.file.name}</span>: {reason(r)}
            </li>
          ))}
        </ul>
      ) : null}
      {files.length > 0 ? (
        <ul ref={listRef} data-slot="file-upload-list" className="mt-1 flex flex-col gap-2">
          {files.map((file, index) => {
            const state = status?.(file)
            const url = urls.get(file)
            const shown = url && !broken.has(url) ? url : undefined
            return (
              <li
                key={`${file.name}-${file.size}-${file.lastModified}-${index}`}
                data-slot="file-upload-item"
                className="flex items-center gap-3 rounded-control border border-line bg-surface py-2 pr-1 pl-3"
              >
                {shown ? (
                  <img
                    src={shown}
                    onError={() => setBroken((b) => new Set([...b, shown]))}
                    alt=""
                    width={40}
                    height={40}
                    data-slot="file-upload-preview"
                    className="size-10 shrink-0 rounded-[6px] object-cover"
                  />
                ) : (
                  <FileIcon className="size-5 shrink-0 text-muted" />
                )}
                <div className="flex min-w-0 flex-1 flex-col gap-1">
                  <span className="truncate text-body text-ink">{file.name}</span>
                  <span className="text-small text-muted">{formatFileSize(file.size, locale)}</span>
                  {state?.progress !== undefined && !state.error ? (
                    <RACProgressBar
                      aria-label={uploading(file.name)}
                      value={state.progress}
                      className="h-1.5 overflow-hidden rounded-full bg-surface-2"
                    >
                      {({ percentage }) => (
                        <div
                          className="h-full rounded-full bg-action"
                          style={{ width: `${percentage ?? 0}%` }}
                        />
                      )}
                    </RACProgressBar>
                  ) : null}
                  {state?.error ? <span className="text-small text-danger">{state.error}</span> : null}
                </div>
                <IconButton
                  label={remove(file.name)}
                  variant="ghost"
                  size="sm"
                  isDisabled={isDisabled}
                  data-slot="file-upload-remove"
                  onPress={() => removeAt(index)}
                >
                  <CloseIcon className="size-4" />
                </IconButton>
              </li>
            )
          })}
        </ul>
      ) : null}
      <span className="sr-only" aria-live="polite" data-slot="file-upload-live">
        {message.text ? <span key={message.n}>{message.text}</span> : null}
      </span>
    </div>
  )
}
