'use client'
import { useCallback, useLayoutEffect, useRef, useState } from 'react'

/**
  A value the app may control (`value`) or leave to the part (`defaultValue`). `current()` reads the
  latest value, so a change made after an await (a dropped file read) builds on the newest list.
*/
export function useControlled<T>(
  value: T | undefined,
  defaultValue: T,
  onChange?: (next: T) => void,
): [T, (next: T) => void, () => T] {
  const [own, setOwn] = useState(defaultValue)
  const isControlled = value !== undefined
  const shown = isControlled ? value : own
  const latest = useRef(shown)
  useLayoutEffect(() => {
    latest.current = shown
  }, [shown])
  const set = useCallback(
    (next: T) => {
      latest.current = next
      if (!isControlled) setOwn(next)
      onChange?.(next)
    },
    [isControlled, onChange],
  )
  const current = useCallback(() => latest.current, [])
  return [shown, set, current]
}
