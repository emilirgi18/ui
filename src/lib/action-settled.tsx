'use client'
import { useEffect, useRef } from 'react'
import { useFormStatus } from 'react-dom'

/**
 * Inside a form (not exported; the site and account forms use it): calls `onSettle` each time the
 * form's function action finishes, so a form can show the app's answer again even when it is the
 * same as the last one.
 */
export function ActionSettled({ onSettle }: { onSettle: () => void }) {
  const { pending } = useFormStatus()
  const was = useRef(false)
  useEffect(() => {
    if (was.current && !pending) onSettle()
    was.current = pending
  }, [pending, onSettle])
  return null
}
