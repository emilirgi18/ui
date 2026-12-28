'use client'
import { useEffect, useRef, useState } from 'react'
import { Button } from '../foundations/Button.js'
import { buttonProps } from '../foundations/buttonStyles.js'
import { cn } from '../lib/cn.js'
import { copyText } from '../lib/copy.js'
import { fill } from '../lib/fill.js'
import { useHydrated } from '../lib/hydrated.js'
import { LinkIcon, ShareIcon } from '../lib/icons.js'
import { safeHref } from '../lib/safe-href.js'
import type { ShareLink } from './share-links.js'

export type ShareLabels = {
  /** The group's name. */
  share?: string
  copy?: string
  copied?: string
  failed?: string
  /** The device's share sheet. */
  sheet?: string
  /** Each link's name; `{name}` is the network. */
  on?: string
  /** The email link's name. */
  email?: string
}

export type ShareProps = {
  /** The page's full URL. */
  url: string
  /** The page's title, for the share sheet. */
  title: string
  /** Plain links that work before the page's script runs: `shareLinks()`, or a few of them. */
  links?: readonly (ShareLink | { label: string; href: string; id?: string })[]
  /**
    Its words, for another language: the share and copy buttons, their answers, the sheet and the networks.
  */
  labels?: ShareLabels
  /** Classes for its root, merged with its own. */
  className?: string
}

const LABELS = {
  share: 'Share',
  copy: 'Copy link',
  copied: 'Link copied',
  failed: 'Could not copy',
  sheet: 'Share…',
  on: 'Share on {name}',
  email: 'Share by email',
}

const COPIED_FOR = 2000

/** The links look like the buttons beside them. */
const look = buttonProps({ variant: 'secondary', size: 'sm' })

/**
 * Sharing a page: the app's plain links (email, the networks), then, once the page runs, Copy link
 * (announced) and Share… where the browser has a share sheet. No outside script, no counts.
 */
export function Share({ url, title, links = [], labels, className }: ShareProps) {
  const text = { ...LABELS, ...labels }
  const hydrated = useHydrated()
  const [result, setResult] = useState<'copied' | 'failed' | null>(null)
  const timer = useRef<number | undefined>(undefined)
  useEffect(() => () => window.clearTimeout(timer.current), [])
  const canShare = hydrated && typeof navigator !== 'undefined' && typeof navigator.share === 'function'

  const copy = async () => {
    const ok = await copyText(url)
    setResult(ok ? 'copied' : 'failed')
    window.clearTimeout(timer.current)
    timer.current = window.setTimeout(() => setResult(null), COPIED_FOR)
  }

  const sheet = async () => {
    try {
      await navigator.share({ url, title })
    } catch {
      // closed by the visitor (AbortError) or refused: nothing to say
    }
  }

  return (
    <div
      role="group"
      aria-label={text.share}
      data-slot="share"
      className={cn('flex flex-wrap items-center gap-2', className)}
    >
      {links.length ? (
        <ul className="flex flex-wrap gap-2">
          {links.map((l) => {
            const web = /^https?:/i.test(l.href)
            return (
              <li key={l.id ?? l.href} className="flex">
                <a
                  href={safeHref(l.href)}
                  aria-label={l.id === 'email' ? text.email : fill(text.on, { name: l.label })}
                  {...look}
                  {...(web ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                >
                  {l.label}
                </a>
              </li>
            )
          })}
        </ul>
      ) : null}
      {hydrated ? (
        <Button variant="secondary" size="sm" onPress={copy}>
          <LinkIcon className="size-4" />
          {result === 'copied' ? text.copied : text.copy}
        </Button>
      ) : null}
      {canShare ? (
        <Button variant="secondary" size="sm" onPress={sheet}>
          <ShareIcon className="size-4" />
          {text.sheet}
        </Button>
      ) : null}
      <span role="status" className="sr-only">
        {result === 'copied' ? text.copied : result === 'failed' ? text.failed : ''}
      </span>
    </div>
  )
}
