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

/**
 * The one focus ring: React Aria's data-focus-visible, or :focus-visible on a plain element
 * (the `focus-ring:` variant in tokens.css covers both).
 */
export const focusRing =
  'outline-none focus-ring:outline-solid focus-ring:outline-2 focus-ring:outline-offset-2 focus-ring:outline-focus'
