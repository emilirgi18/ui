'use client'
import { useCallback, useEffect, useRef, useState } from 'react'
import { nextFrame } from './core/nextFrame.js'
import { trimRows, type RollingOptions } from './core/rolling.js'

export interface UseRollingDataOptions<R> extends RollingOptions<R> {
  /** The rows to start with. */
  initial?: readonly R[]
}

/**
 * A moving window over rows the app pushes from its own source (a socket, polling): keeps the last
 * `keep` rows, or the last `span` ms by `x`. Pushes within one frame land together, so a chart
 * redraws at most once a frame however fast rows arrive.
 */
export function useRollingData<R>({ initial = [], keep, span, x }: UseRollingDataOptions<R> = {}): [
  rows: R[],
  push: (...rows: R[]) => void,
] {
  const [rows, setRows] = useState<R[]>(() => trimRows([...initial], { keep, span, x }))
  const options = useRef<RollingOptions<R>>({ keep, span, x })
  const pending = useRef<R[]>([])
  const cancel = useRef<(() => void) | null>(null)

  useEffect(() => {
    options.current = { keep, span, x }
  })
  useEffect(() => () => cancel.current?.(), [])

  const push = useCallback((...more: R[]) => {
    for (const row of more) pending.current.push(row)
    if (cancel.current) return
    cancel.current = nextFrame(() => {
      cancel.current = null
      const add = pending.current
      pending.current = []
      setRows((prev) => trimRows([...prev, ...add], options.current))
    })
  }, [])

  return [rows, push]
}
