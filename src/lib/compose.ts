import { cn } from './cn.js'

/** React Aria's className: a string, or a function of the component's render props. */
export type ClassNameProp<T> =
  string | ((values: T & { defaultClassName: string | undefined }) => string) | undefined

/**
 * Merges a component's own classes with the consumer's `className`, which wins. Works with React Aria's
 * function form: when either side is a function, the result is a function of the render props.
 */
export function composeClass<T>(
  className: ClassNameProp<T>,
  base: string | ((values: T) => string),
): string | ((values: T & { defaultClassName: string | undefined }) => string) {
  if (typeof className !== 'function' && typeof base !== 'function') return cn(base, className)
  return (values) =>
    cn(
      typeof base === 'function' ? base(values) : base,
      typeof className === 'function' ? className(values) : className,
    )
}

/** The one focus ring, for React Aria components (they report keyboard focus as data-focus-visible). */
export const focusRing =
  'outline-none data-focus-visible:outline-2 data-focus-visible:outline-offset-2 data-focus-visible:outline-focus'
