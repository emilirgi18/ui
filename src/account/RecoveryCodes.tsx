'use client'
import { useState, type ReactNode } from 'react'
import { Button } from '../foundations/Button.js'
import { cn } from '../lib/cn.js'
import { copyText } from '../lib/copy.js'
import { useHydrated } from '../lib/hydrated.js'
import { CopyIcon, DownloadIcon } from '../lib/icons.js'

export type RecoveryCodesLabels = {
  /** The list's name for screen readers. */
  list: string
  note: string
  copy: string
  copied: string
  copyFailed: string
  download: string
}

const LABELS: RecoveryCodesLabels = {
  list: 'Recovery codes',
  note: 'Each code works once. Keep them somewhere safe, away from your password.',
  copy: 'Copy all',
  copied: 'Copied',
  copyFailed: 'Couldn’t copy. Select the codes and copy them.',
  download: 'Download',
}

export type RecoveryCodesProps = {
  /** The app's codes, shown as written. */
  codes: readonly string[]
  /** The downloaded file's name. */
  fileName?: string
  /** A line before the codes in the downloaded file: the app's name and the account. */
  fileHeading?: string
  /** Its words, for another language: the list's name, the note, and the copy and download buttons. */
  labels?: Partial<RecoveryCodesLabels>
  /** More, after the buttons: "I've saved them". */
  children?: ReactNode
  /** Classes for its root, merged with its own. */
  className?: string
}

/**
 * Recovery codes (ADR-022): the app's codes in a monospace grid, and once the page runs, Copy all
 * and Download (a `.txt` made in the browser; nothing is sent). Client part.
 */
export function RecoveryCodes({
  codes,
  fileName = 'recovery-codes.txt',
  fileHeading,
  labels,
  children,
  className,
}: RecoveryCodesProps) {
  const text = { ...LABELS, ...labels }
  const hydrated = useHydrated()
  const [said, setSaid] = useState('')
  const all = codes.join('\n')
  const copy = async () => setSaid((await copyText(all)) ? text.copied : text.copyFailed)
  const download = () => {
    const body = (fileHeading ? `${fileHeading}\n\n` : '') + all + '\n'
    const url = URL.createObjectURL(new Blob([body], { type: 'text/plain;charset=utf-8' }))
    const a = document.createElement('a')
    a.href = url
    a.download = fileName
    document.body.append(a)
    a.click()
    a.remove()
    setTimeout(() => URL.revokeObjectURL(url), 0)
  }
  return (
    <div data-slot="recovery-codes" className={cn('flex flex-col gap-4', className)}>
      <ul
        aria-label={text.list}
        className="grid grid-cols-2 gap-x-6 gap-y-2 rounded-box border border-line bg-surface-2 p-4 font-mono text-body text-ink"
      >
        {codes.map((code, i) => (
          <li key={i} className="break-all">
            {code}
          </li>
        ))}
      </ul>
      <p className="text-small text-muted">{text.note}</p>
      {hydrated ? (
        <div className="flex flex-wrap items-center gap-3">
          <Button variant="secondary" size="sm" onPress={copy}>
            <CopyIcon className="size-4" />
            {text.copy}
          </Button>
          <Button variant="secondary" size="sm" onPress={download}>
            <DownloadIcon className="size-4" />
            {text.download}
          </Button>
          <p role="status" className="text-small text-muted">
            {said}
          </p>
        </div>
      ) : null}
      {children}
    </div>
  )
}
