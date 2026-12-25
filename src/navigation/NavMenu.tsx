'use client'
import { useContext, useEffect, useRef, type FocusEvent, type KeyboardEvent, type ReactNode } from 'react'
import {
  Button as RACButton,
  Disclosure as RACDisclosure,
  DisclosureGroup as RACDisclosureGroup,
  DisclosurePanel as RACDisclosurePanel,
  DisclosureStateContext,
  Link as RACLink,
  type DisclosureGroupProps as RACDisclosureGroupProps,
  type DisclosureProps as RACDisclosureProps,
} from 'react-aria-components'
import { cn } from '../lib/cn.js'
import { composeClass, focusRing } from '../lib/compose.js'
import { ChevronDownIcon } from '../lib/icons.js'

/** Hover opens a panel only where a mouse can rest on it. */
const HOVER_QUERY = '(hover: hover) and (pointer: fine)'
const OPEN_DELAY = 150
const CLOSE_DELAY = 300

export type NavMenuProps = Omit<RACDisclosureProps, 'children'> & {
  /** The nav word. */
  label: ReactNode
  /** Where the word itself goes. Without it the word is the button that opens the panel. */
  href?: string
  /** The word's link is the current page (`aria-current="page"`). */
  current?: boolean
  /** The toggle's name when the word is a link. Defaults to "More in {label}" for a string label. */
  toggleLabel?: string
  /** The panel: links, columns, a picture card. */
  children: ReactNode
  /**
   * Open on hover after 150ms (and close 300ms after the pointer leaves). `true` uses
   * `(hover: hover) and (pointer: fine)`; a string is your own media query; `false` turns it off.
   */
  openOnHover?: boolean | string
  /** Classes for the row holding the word and its toggle. */
  triggerClassName?: string
  /** Classes for the word (link or button). */
  linkClassName?: string
  /** Classes for the panel. It sits in the flow by default; position it from its container. */
  panelClassName?: string
}

/**
 * A nav word that opens a panel of links: the WAI-ARIA disclosure navigation pattern, not a menu.
 * With `href` the word is a link and a small toggle beside it opens the panel. Escape closes it and
 * returns focus to the toggle; so does focus leaving it, a click outside, or a link in the panel.
 * Put several in a `NavMenuGroup` so only one is open.
 */
export function NavMenu({
  label,
  href,
  current,
  toggleLabel,
  children,
  openOnHover = true,
  triggerClassName,
  linkClassName,
  panelClassName,
  className,
  ...props
}: NavMenuProps) {
  return (
    <RACDisclosure data-slot="nav-menu" {...props} className={composeClass(className, 'group/nav-menu')}>
      <NavMenuInner
        label={label}
        href={href}
        current={current}
        toggleLabel={toggleLabel ?? (typeof label === 'string' ? `More in ${label}` : undefined)}
        openOnHover={openOnHover}
        triggerClassName={triggerClassName}
        linkClassName={linkClassName}
        panelClassName={panelClassName}
      >
        {children}
      </NavMenuInner>
    </RACDisclosure>
  )
}

type InnerProps = Pick<
  NavMenuProps,
  | 'label'
  | 'href'
  | 'current'
  | 'toggleLabel'
  | 'children'
  | 'openOnHover'
  | 'triggerClassName'
  | 'linkClassName'
  | 'panelClassName'
>

function NavMenuInner({
  label,
  href,
  current,
  toggleLabel,
  children,
  openOnHover,
  triggerClassName,
  linkClassName,
  panelClassName,
}: InnerProps) {
  const state = useContext(DisclosureStateContext)
  const rootRef = useRef<HTMLDivElement>(null)
  const toggleRef = useRef<HTMLButtonElement>(null)
  const openTimer = useRef<ReturnType<typeof setTimeout>>(undefined)
  const closeTimer = useRef<ReturnType<typeof setTimeout>>(undefined)
  /** Only a panel the pointer opened closes when the pointer leaves. */
  const openedByHover = useRef(false)
  const isExpanded = state?.isExpanded ?? false

  const clearTimers = () => {
    clearTimeout(openTimer.current)
    clearTimeout(closeTimer.current)
  }
  useEffect(() => clearTimers, [])

  // a click outside closes it
  useEffect(() => {
    if (!isExpanded || !state) return
    const onDown = (e: PointerEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) state.collapse()
    }
    // capture: React Aria's press handling stops the event before it bubbles to the document
    document.addEventListener('pointerdown', onDown, true)
    return () => document.removeEventListener('pointerdown', onDown, true)
  }, [isExpanded, state])

  if (!state) return null

  const hoverAllowed = () => {
    if (!openOnHover) return false
    const query = typeof openOnHover === 'string' ? openOnHover : HOVER_QUERY
    return typeof window.matchMedia !== 'function' || window.matchMedia(query).matches
  }
  const onPointerEnter = (e: { pointerType: string }) => {
    if (e.pointerType !== 'mouse' || !hoverAllowed()) return
    clearTimers()
    if (state.isExpanded) return
    openTimer.current = setTimeout(() => {
      openedByHover.current = true
      if (!state.isExpanded) state.expand()
    }, OPEN_DELAY)
  }
  const onPointerLeave = (e: { pointerType: string }) => {
    if (e.pointerType !== 'mouse') return
    clearTimeout(openTimer.current)
    if (!state.isExpanded || !openedByHover.current) return
    closeTimer.current = setTimeout(() => {
      openedByHover.current = false
      if (state.isExpanded) state.collapse()
    }, CLOSE_DELAY)
  }
  const close = () => {
    clearTimers()
    openedByHover.current = false
    if (state.isExpanded) state.collapse()
  }
  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key !== 'Escape' || !state.isExpanded) return
    e.stopPropagation()
    close()
    toggleRef.current?.focus()
  }
  const onBlur = (e: FocusEvent) => {
    const next = e.relatedTarget as Node | null
    if (next && !rootRef.current?.contains(next)) close()
  }
  const onPanelClick = (e: { target: EventTarget }) => {
    if ((e.target as Element).closest('a')) close()
  }
  const onTogglePress = () => {
    // a press opens or closes it for good: the pointer leaving no longer closes it
    clearTimers()
    openedByHover.current = false
  }

  const chevron = (
    <ChevronDownIcon className="size-3.5 shrink-0 text-muted group-data-expanded/nav-menu:rotate-180" />
  )

  return (
    // the item's own events: hover intent, Escape and focus leaving
    <div
      ref={rootRef}
      onPointerEnter={onPointerEnter}
      onPointerLeave={onPointerLeave}
      onKeyDown={onKeyDown}
      onBlur={onBlur}
      className="contents"
    >
      <div data-slot="nav-menu-trigger" className={cn('flex items-center gap-0.5', triggerClassName)}>
        {href ? (
          <>
            <RACLink
              href={href}
              data-slot="nav-link"
              aria-current={current ? 'page' : undefined}
              onPress={close}
              className={cn(
                'touch-target text-[15px] font-medium whitespace-nowrap text-ink',
                focusRing,
                linkClassName,
              )}
            >
              {label}
            </RACLink>
            <RACButton
              ref={toggleRef}
              slot="trigger"
              data-slot="nav-menu-toggle"
              aria-label={toggleLabel}
              onPress={onTogglePress}
              className={cn(
                'grid size-7 cursor-pointer place-items-center rounded-control text-ink hovered:bg-surface-2',
                'pointer-coarse:size-11',
                focusRing,
              )}
            >
              {chevron}
            </RACButton>
          </>
        ) : (
          <RACButton
            ref={toggleRef}
            slot="trigger"
            data-slot="nav-menu-toggle"
            onPress={onTogglePress}
            className={cn(
              'touch-target flex cursor-pointer items-center gap-1.5 rounded-[2px] text-[15px] font-medium whitespace-nowrap text-ink',
              focusRing,
              linkClassName,
            )}
          >
            {label}
            {chevron}
          </RACButton>
        )}
      </div>
      {/* a link in the panel closes it (the page is changing) */}
      <div onClickCapture={onPanelClick} className="contents">
        {/* closed, React Aria marks the panel hidden="until-found", which still draws its padding,
            border and ground: hide it fully (a closed menu's links are not found by find-in-page) */}
        <RACDisclosurePanel
          data-slot="nav-menu-panel"
          className={cn('z-30', panelClassName, '[&[hidden]]:hidden')}
        >
          {children}
        </RACDisclosurePanel>
      </div>
    </div>
  )
}

export type NavMenuGroupProps = RACDisclosureGroupProps

/** A row of NavMenus of which only one is open at a time. */
export function NavMenuGroup({ className, ...props }: NavMenuGroupProps) {
  return (
    <RACDisclosureGroup
      data-slot="nav-menu-group"
      {...props}
      className={composeClass(className, 'contents')}
    />
  )
}
