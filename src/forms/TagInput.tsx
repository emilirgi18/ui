'use client'
import {
  useEffect,
  useId,
  useRef,
  useState,
  type ClipboardEvent,
  type KeyboardEvent,
  type ReactNode,
} from 'react'
import {
  ComboBox as RACComboBox,
  Input,
  ListBox,
  Popover as RACPopover,
  TagGroup as RACTagGroup,
  TagList,
  TextField as RACTextField,
  useFilter,
  type Key,
} from 'react-aria-components'
import { Tag } from '../data/TagGroup.js'
import { cn } from '../lib/cn.js'
import { useControlled } from '../lib/controlled.js'
import { surfaceStyles } from '../overlays/styles.js'
import { FieldDescription, FieldError, FieldLabel, fieldStyles, type FieldParts } from './Field.js'
import { SelectItem } from './Select.js'

export type TagInputLabels = {
  /** The verb on each tag's remove button; the tag's name follows it ("Remove wheel"). React Aria's own if left out. */
  remove?: string
  removed?: (tag: string) => string
  added?: (tag: string) => string
  duplicate?: string
  tooMany?: (max: number) => string
}

export type TagInputProps = FieldParts & {
  /** Posts each tag under this name (`formData.getAll(name)`). */
  name?: string
  /** The tags, when the app keeps the state. */
  value?: string[]
  /** The tags at first, when the field keeps its own state. */
  defaultValue?: string[]
  /** Called with the tags whenever one is added or removed. */
  onChange?: (tags: string[]) => void
  /** The most tags. */
  maxTags?: number
  /** Keeps tags that differ only in case (default: refused as "Already added"). */
  allowsDuplicates?: boolean
  /** A list under the input, filtered as you type; picking one adds it. */
  suggestions?: string[]
  /** Refuses a tag with these words, or keeps it with `true` (an email list). */
  validate?: (tag: string) => string | true
  /** Shown in the input while nothing is typed; it never takes the label's place. */
  placeholder?: string
  /** At least one tag must be given: the field is marked required and checked when the form is sent. */
  isRequired?: boolean
  /** Greys the field out: no tag can be added or removed. */
  isDisabled?: boolean
  /** Shows the field as wrong, with `errorMessage`, whatever its tags. */
  isInvalid?: boolean
  /** `native` (the default) blocks the form's submit while the field is wrong; `aria` only marks it. */
  validationBehavior?: 'native' | 'aria'
  /** Its words, for another language: the remove button, the announcements and the errors. */
  labels?: TagInputLabels
  /** Classes for the field's root, merged with its own. */
  className?: string
}

const frameStyles = cn(
  'flex min-h-11 w-full flex-wrap items-center gap-1.5 rounded-control border border-line-strong bg-surface px-1.5 py-1.5',
  'hover:border-ink/60',
  'has-[input:focus]:outline-solid has-[input:focus]:outline-2 has-[input:focus]:outline-offset-2 has-[input:focus]:outline-focus',
  'group-data-invalid:border-danger',
  'group-data-disabled:cursor-not-allowed group-data-disabled:opacity-50',
)

const inputStyles =
  'h-8 min-w-24 flex-1 bg-transparent px-1.5 text-body text-ink outline-none placeholder:text-muted pointer-coarse:h-11 disabled:cursor-not-allowed'

/**
  Words as tags in one field: Enter or a comma adds what was typed, pasting "a, b, c" adds three, each
  tag's button removes it, and Backspace in the empty input steps back into the tags (Backspace or
  Delete there removes one). `suggestions` lists matches as you type. Posts one value per tag.
*/
export function TagInput({
  label,
  description,
  errorMessage,
  name,
  value,
  defaultValue = [],
  onChange,
  maxTags,
  allowsDuplicates = false,
  suggestions,
  validate,
  placeholder,
  isRequired,
  isDisabled,
  isInvalid,
  validationBehavior = 'native',
  labels = {},
  className,
}: TagInputProps) {
  const {
    remove,
    removed = (t: string) => `${t} removed`,
    added = (t: string) => `${t} added`,
    duplicate = 'Already added',
    tooMany = (max: number) => `Up to ${max} tags`,
  } = labels
  const [tags, setTags, currentTags] = useControlled(value, defaultValue, onChange)
  const [text, setText] = useState('')
  const [notice, setNotice] = useState('')
  const [message, setMessage] = useState({ text: '', n: 0 })
  const rootRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const removedRef = useRef(false)
  const noticeId = useId()
  const labelId = useId()
  const { contains } = useFilter({ sensitivity: 'base' })

  const say = (t: string) => setMessage((m) => ({ text: t, n: m.n + 1 }))
  const has = (list: string[], tag: string) =>
    allowsDuplicates
      ? list.includes(tag)
      : list.some((t) => t.toLocaleLowerCase() === tag.toLocaleLowerCase())

  /** Adds the words in `input`; returns what was refused, to stay in the input. */
  const commit = (input: string): string => {
    const words = input
      .split(/[,\n]/)
      .map((w) => w.trim())
      .filter(Boolean)
    let next = currentTags()
    const kept: string[] = []
    const refused: string[] = []
    let why = ''
    for (const word of words) {
      const invalid = validate?.(word)
      if (has(next, word)) why = duplicate
      else if (maxTags !== undefined && next.length >= maxTags) why = tooMany(maxTags)
      else if (typeof invalid === 'string') why = invalid
      else {
        next = [...next, word]
        kept.push(word)
        continue
      }
      refused.push(word)
    }
    if (kept.length) {
      setTags(next)
      say(kept.map(added).join('. '))
    }
    setNotice(why)
    if (why) say(why)
    return refused.join(', ')
  }

  const onKeyDown = (e: KeyboardEvent<HTMLInputElement>, listOpen: boolean) => {
    if ((e.key === 'Enter' && !listOpen) || e.key === ',') {
      if (e.key === ',' || text.trim()) {
        e.preventDefault()
        setText(commit(text))
      }
    } else if (e.key === 'Backspace' && text === '' && e.currentTarget.selectionStart === 0) {
      const last = rootRef.current?.querySelectorAll<HTMLElement>('[data-slot="tag"]')
      const tag = last?.[last.length - 1]
      if (tag) {
        e.preventDefault()
        tag.focus()
      }
    }
  }

  const onPaste = (e: ClipboardEvent<HTMLInputElement>) => {
    const pasted = e.clipboardData.getData('text')
    if (!/[,\n]/.test(pasted)) return
    e.preventDefault()
    setText(commit(text + pasted))
  }

  const onRemove = (keys: Set<Key>) => {
    const list = currentTags()
    const gone = list.filter((_, i) => keys.has(String(i)))
    removedRef.current = true
    setTags(list.filter((_, i) => !keys.has(String(i))))
    say(gone.map(removed).join('. '))
  }

  // a removed tag took focus with it (its button, or the last tag): give it to the input
  useEffect(() => {
    if (!removedRef.current) return
    removedRef.current = false
    const active = document.activeElement
    if (!active || active === document.body || !rootRef.current?.contains(active)) inputRef.current?.focus()
  }, [tags])

  const tagList =
    tags.length > 0 ? (
      <RACTagGroup
        aria-labelledby={label ? labelId : undefined}
        onRemove={isDisabled ? undefined : onRemove}
        disabledKeys={isDisabled ? tags.map((_, i) => String(i)) : undefined}
        className="contents"
      >
        <TagList className="flex max-w-full flex-wrap gap-1.5">
          {tags.map((tag, i) => (
            <Tag key={`${i}-${tag}`} id={String(i)} removeLabel={remove}>
              {tag}
            </Tag>
          ))}
        </TagList>
      </RACTagGroup>
    ) : null

  const required = Boolean(isRequired) && tags.length === 0
  const shared = {
    isDisabled,
    isInvalid,
    isRequired: required,
    validationBehavior,
    'aria-describedby': notice ? noticeId : undefined,
  }
  const parts = (input: ReactNode) => (
    <>
      {label ? (
        <FieldLabel id={labelId} isRequired={isRequired}>
          {label}
        </FieldLabel>
      ) : null}
      <div data-slot="tag-input-frame" className={frameStyles}>
        {tagList}
        {input}
      </div>
      {notice ? (
        <p id={noticeId} data-slot="tag-input-notice" className="text-small text-danger">
          {notice}
        </p>
      ) : null}
      {description ? <FieldDescription>{description}</FieldDescription> : null}
      <FieldError>{errorMessage}</FieldError>
    </>
  )
  const hidden = name
    ? tags.map((tag, i) => <input key={`${i}-${tag}`} type="hidden" name={name} value={tag} />)
    : null
  const live = (
    <span className="sr-only" aria-live="polite" data-slot="tag-input-live">
      {message.text ? <span key={message.n}>{message.text}</span> : null}
    </span>
  )
  const inputProps = {
    ref: inputRef,
    'data-slot': 'tag-input-input',
    placeholder,
    onPaste,
    className: inputStyles,
  }
  const typing = (t: string) => {
    setText(t)
    if (notice) setNotice('')
  }

  if (suggestions) {
    const items = suggestions
      .filter((s) => !has(tags, s) && contains(s, text))
      .map((s) => ({ id: s, name: s }))
    const descriptionId = description ? `${labelId}-description` : undefined
    const errorId = isInvalid && errorMessage ? `${labelId}-error` : undefined
    const describedBy = [notice ? noticeId : undefined, descriptionId, errorId].filter(Boolean).join(' ')
    // React Aria's ComboBox reads its children for the list's items, so the tags stay outside it
    return (
      <div
        ref={rootRef}
        data-slot="tag-input"
        data-invalid={isInvalid || undefined}
        data-disabled={isDisabled || undefined}
        className={cn(fieldStyles, className)}
      >
        {label ? (
          <span
            id={labelId}
            data-slot="field-label"
            className="w-fit cursor-default text-small font-medium text-ink"
            onClick={() => inputRef.current?.focus()}
          >
            {label}
            {isRequired ? (
              <span aria-hidden="true" className="text-danger">
                {' '}
                *
              </span>
            ) : null}
          </span>
        ) : null}
        <div data-slot="tag-input-frame" className={frameStyles}>
          {tagList}
          <RACComboBox
            {...shared}
            aria-labelledby={label ? labelId : undefined}
            aria-describedby={describedBy || undefined}
            allowsCustomValue
            items={items}
            inputValue={text}
            onInputChange={typing}
            selectedKey={null}
            onSelectionChange={(key) => {
              if (key !== null) setText(commit(String(key)))
            }}
            className="flex min-w-24 flex-1"
          >
            {({ isOpen }) => (
              <>
                <Input {...inputProps} onKeyDown={(e) => onKeyDown(e, isOpen && items.length > 0)} />
                <RACPopover data-slot="popover" offset={8} className={cn(surfaceStyles, 'min-w-56')}>
                  <ListBox items={items} className="max-h-72 overflow-auto p-1 outline-none">
                    {(item) => <SelectItem id={item.id}>{item.name}</SelectItem>}
                  </ListBox>
                </RACPopover>
              </>
            )}
          </RACComboBox>
        </div>
        {notice ? (
          <p id={noticeId} data-slot="tag-input-notice" className="text-small text-danger">
            {notice}
          </p>
        ) : null}
        {description ? (
          <p id={descriptionId} data-slot="field-description" className="text-small text-muted">
            {description}
          </p>
        ) : null}
        {errorId ? (
          <p id={errorId} data-slot="field-error" className="text-small text-danger">
            {errorMessage as ReactNode}
          </p>
        ) : null}
        {hidden}
        {live}
      </div>
    )
  }

  return (
    <div ref={rootRef} data-slot="tag-input" className={cn('group', className)}>
      <RACTextField {...shared} value={text} onChange={typing} className={fieldStyles}>
        {parts(<Input {...inputProps} onKeyDown={(e) => onKeyDown(e, false)} />)}
      </RACTextField>
      {hidden}
      {live}
    </div>
  )
}
