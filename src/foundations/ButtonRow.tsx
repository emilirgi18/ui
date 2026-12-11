import type { ComponentProps } from 'react'
import { cn } from '../lib/cn.js'

/** Buttons side by side; stacked full width on a phone. */
export function ButtonRow({ className, ...props }: ComponentProps<'div'>) {
  return (
    <div
      className={cn('flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center', className)}
      {...props}
    />
  )
}
