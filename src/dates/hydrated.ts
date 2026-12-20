'use client'
import { useSyncExternalStore } from 'react'

const subscribe = () => () => {}

/**
  False on the server and during hydration, true once the page's script has run (and at once for a
  part first rendered in the browser). The calendars render React Aria only when it is true, because
  React Aria reads today's date while it renders (ADR-017 §3).
*/
export const useHydrated = () =>
  useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  )
