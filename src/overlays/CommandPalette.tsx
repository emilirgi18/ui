'use client'
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from 'react'
import {
  Autocomplete,
  Button as RACButton,
  Collection,
  Dialog as RACDialog,
  DialogTrigger,
  Header,
  Input,
  Keyboard,
  Menu,
  MenuItem,
  MenuSection,
  Modal,
  ModalOverlay,
  SearchField,
  Text,
  useFilter,
  type ButtonProps as RACButtonProps,
  type Key,
} from 'react-aria-components'
import { Kbd } from '../foundations/Kbd.js'
import { cn } from '../lib/cn.js'
import { composeClass, focusRing } from '../lib/compose.js'
import { SearchIcon } from '../lib/icons.js'
import { isApple } from '../lib/platform.js'
import { listItemStyles } from './styles.js'

export type CommandItem = {
  id: Key
  label: string
  icon?: ReactNode
  /** More words that find it: "bill" for Invoices. */
  keywords?: string[]
  /** A shortcut to show beside it: ['N'] or ['⇧', 'N']. A hint only; the palette does not bind it. */
  keys?: string[]
  /** A page to go to (through RouterProvider), or */
  href?: string
  /** something to do. The palette closes either way. */
  onAction?: () => void
  isDisabled?: boolean
}

export type CommandSection = { id: Key; title?: string; items: CommandItem[] }

export type CommandPaletteProps = {
  /** The items, in titled groups, in the order shown. */
  sections: CommandSection[]
  /** Open or closed, when the app keeps the state. */
  isOpen?: boolean
  /** Open at first, when the palette keeps its own state. */
  defaultOpen?: boolean
  /** Called when it opens or closes: the shortcut, the trigger, Escape, an item chosen. */
  onOpenChange?: (isOpen: boolean) => void
  /**
   * The key that opens it with ⌘ (Apple) or Ctrl (elsewhere): `'mod+k'` by default; `'mod+shift+p'`
   * and the like work too. `null` turns it off.
   */
  shortcut?: string | null
  /** The search text, to load results yourself (with `filter={null}`). */
  inputValue?: string
  /** Called as the search text changes. */
  onInputChange?: (value: string) => void
  /** How an item matches the text. Default: its label or keywords contain it, ignoring case and accents. `null`: no filtering. */
  filter?: ((item: CommandItem, inputValue: string) => boolean) | null
  /**
    Its words, for another language: the dialog's name, the search field's, and the line shown when nothing
    matches.
  */
  labels?: {
    /** The dialog's name for screen readers. */
    title?: string
    /** The search input's name and placeholder. */
    search?: string
    /** The line shown when nothing matches. Default 'No results for “{query}”'. */
    empty?: (query: string) => ReactNode
  }
  /** A `CommandPaletteTrigger` (or any React Aria Button) that opens it; focus returns there. */
  children?: ReactNode
}

type Shortcut = { key: string; mod: boolean; shift: boolean; alt: boolean }

function parseShortcut(shortcut: string): Shortcut {
  const parts = shortcut.toLowerCase().split('+')
  return {
    key: parts[parts.length - 1] ?? '',
    mod: parts.includes('mod'),
    shift: parts.includes('shift'),
    alt: parts.includes('alt'),
  }
}

const noSubscribe = () => () => {}
/** ⌘ on Apple devices, Ctrl elsewhere; Ctrl on the server, corrected once the page runs. */
function useModKey() {
  return useSyncExternalStore(
    noSubscribe,
    () => (isApple() ? '⌘' : 'Ctrl'),
    () => 'Ctrl',
  )
}

const ShortcutContext = createContext<Shortcut | null>(null)

/**
 * ⌘K: a modal with a search input over a list of pages and actions. Typing filters (ignoring case and
 * accents); arrow keys move through the results while focus stays in the input; Enter runs one;
 * Escape clears the text, then closes. Focus returns to where it was.
 */
export function CommandPalette({
  sections,
  isOpen,
  defaultOpen = false,
  onOpenChange,
  shortcut = 'mod+k',
  inputValue,
  onInputChange,
  filter,
  labels,
  children,
}: CommandPaletteProps) {
  const [ownOpen, setOwnOpen] = useState(defaultOpen)
  const open = isOpen ?? ownOpen
  const openRef = useRef(open)
  useEffect(() => {
    openRef.current = open
  }, [open])
  const [ownText, setOwnText] = useState('')
  const text = inputValue ?? ownText

  const setOpen = useCallback(
    (next: boolean) => {
      if (isOpen === undefined) setOwnOpen(next)
      if (!next && inputValue === undefined) setOwnText('')
      onOpenChange?.(next)
    },
    [isOpen, inputValue, onOpenChange],
  )
  const setText = (value: string) => {
    if (inputValue === undefined) setOwnText(value)
    onInputChange?.(value)
  }

  const parsed = shortcut ? parseShortcut(shortcut) : null
  const shortcutKey = shortcut ?? ''
  useEffect(() => {
    if (!shortcutKey) return
    const s = parseShortcut(shortcutKey)
    const apple = isApple()
    function onKeyDown(event: KeyboardEvent) {
      const key = event.key.toLowerCase()
      // a non-Latin layout (Cyrillic, Greek) types another letter: fall back to the physical key
      const typed =
        /^[a-z]$/.test(key) || !/^[a-z]$/.test(s.key) ? key : event.code.replace(/^Key/, '').toLowerCase()
      if (typed !== s.key) return
      if (s.mod !== (apple ? event.metaKey : event.ctrlKey)) return
      if (s.shift !== event.shiftKey || s.alt !== event.altKey) return
      // inside another open dialog or drawer, the shortcut is not ours to take
      const dialog = (document.activeElement as Element | null)?.closest(
        '[role="dialog"], [role="alertdialog"]',
      )
      if (dialog && !dialog.closest('[data-slot="command-palette"]')) return
      event.preventDefault()
      setOpen(!openRef.current)
    }
    document.addEventListener('keydown', onKeyDown)
    return () => document.removeEventListener('keydown', onKeyDown)
  }, [shortcutKey, setOpen])

  const { contains } = useFilter({ sensitivity: 'base' })
  const matches =
    filter === null
      ? null
      : (filter ??
        ((item: CommandItem, query: string) =>
          contains(item.label, query) || (item.keywords ?? []).some((word) => contains(word, query))))

  const byKey = new Map<Key, CommandItem>()
  for (const section of sections) for (const item of section.items) byKey.set(item.id, item)

  const empty = labels?.empty ?? ((query: string) => `No results for “${query}”`)

  return (
    <ShortcutContext.Provider value={parsed}>
      <DialogTrigger isOpen={open} onOpenChange={setOpen}>
        {children}
        <ModalOverlay
          data-slot="modal-overlay"
          isDismissable
          className="fixed inset-0 z-50 flex items-start justify-center bg-scrim p-3 pt-[10vh] sm:p-6 sm:pt-[14vh]"
        >
          <Modal
            data-slot="modal"
            className="w-full max-w-[640px] overflow-hidden rounded-panel border border-line bg-surface text-ink shadow-overlay outline-none"
          >
            <RACDialog
              data-slot="command-palette"
              aria-label={labels?.title ?? 'Command palette'}
              className="flex max-h-[min(70vh,560px)] flex-col outline-none"
            >
              {({ close }) => (
                <Autocomplete
                  inputValue={text}
                  onInputChange={setText}
                  filter={
                    matches
                      ? (_text, query, node) => {
                          const item = byKey.get(node.key)
                          return item ? matches(item, query) : true
                        }
                      : undefined
                  }
                >
                  <SearchField
                    aria-label={labels?.search ?? 'Search pages and actions'}
                    autoFocus
                    className="relative shrink-0 border-b border-line"
                  >
                    <SearchIcon className="pointer-events-none absolute top-1/2 left-4 size-5 -translate-y-1/2 text-muted" />
                    <Input
                      data-slot="command-input"
                      placeholder={labels?.search ?? 'Search pages and actions'}
                      className="h-14 w-full bg-transparent pr-4 pl-12 text-lead text-ink outline-none placeholder:text-muted [&::-webkit-search-cancel-button]:hidden"
                    />
                  </SearchField>
                  <Menu
                    data-slot="command-list"
                    items={sections}
                    onAction={(key) => {
                      byKey.get(key)?.onAction?.()
                      close()
                    }}
                    renderEmptyState={() => (
                      <p className="px-3 py-8 text-center text-body text-muted">{empty(text)}</p>
                    )}
                    className="min-h-0 flex-1 overflow-auto p-2 outline-none"
                  >
                    {(section) => (
                      <MenuSection id={section.id} className="pb-1 not-first:pt-1">
                        {section.title ? (
                          <Header className="px-2.5 pt-1.5 pb-1 text-label font-medium text-muted">
                            {section.title}
                          </Header>
                        ) : null}
                        <Collection items={section.items}>
                          {(item) => (
                            <MenuItem
                              id={item.id}
                              href={item.href}
                              textValue={item.label}
                              isDisabled={item.isDisabled}
                              data-slot="command-item"
                              className={cn(listItemStyles, 'min-h-11')}
                            >
                              {item.icon ? (
                                <span
                                  aria-hidden="true"
                                  className="grid size-5 shrink-0 place-items-center text-muted [&_svg]:size-4"
                                >
                                  {item.icon}
                                </span>
                              ) : null}
                              <Text slot="label" className="truncate">
                                {item.label}
                              </Text>
                              {item.keys?.length ? (
                                <Keyboard className="ml-auto inline-flex gap-1 font-sans">
                                  {item.keys.map((key) => (
                                    <Kbd key={key}>{key}</Kbd>
                                  ))}
                                </Keyboard>
                              ) : null}
                            </MenuItem>
                          )}
                        </Collection>
                      </MenuSection>
                    )}
                  </Menu>
                </Autocomplete>
              )}
            </RACDialog>
          </Modal>
        </ModalOverlay>
      </DialogTrigger>
    </ShortcutContext.Provider>
  )
}

export type CommandPaletteTriggerProps = Omit<RACButtonProps, 'children'> & {
  /** The text in the button, read as its name. */
  label?: string
}

/**
 * The button that opens a CommandPalette, shaped like a search field with the shortcut on its right
 * (⌘K on Apple devices, Ctrl K elsewhere). Put it inside the CommandPalette, for AppHeader's search
 * slot.
 */
export function CommandPaletteTrigger({ label = 'Search', className, ...props }: CommandPaletteTriggerProps) {
  const shortcut = useContext(ShortcutContext)
  const mod = useModKey()
  return (
    <RACButton
      data-slot="command-palette-trigger"
      {...props}
      className={composeClass(
        className,
        cn(
          'flex h-10 w-full min-w-0 cursor-pointer items-center gap-2 rounded-control border border-line-strong bg-surface px-3 text-left text-body text-muted',
          'hovered:border-ink/60 pointer-coarse:h-11',
          focusRing,
        ),
      )}
    >
      <SearchIcon className="size-4 shrink-0" />
      <span className="min-w-0 flex-1 truncate">{label}</span>
      {shortcut ? (
        <span aria-hidden="true" className="hidden shrink-0 gap-1 sm:inline-flex">
          {shortcut.mod ? <Kbd>{mod}</Kbd> : null}
          {shortcut.shift ? <Kbd>⇧</Kbd> : null}
          {shortcut.alt ? <Kbd>{mod === '⌘' ? '⌥' : 'Alt'}</Kbd> : null}
          <Kbd>{shortcut.key.toUpperCase()}</Kbd>
        </span>
      ) : null}
    </RACButton>
  )
}
