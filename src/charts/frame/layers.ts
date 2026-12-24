import { Children, Fragment, isValidElement, type ReactElement, type ReactNode } from 'react'
import { warnOnce } from '../../lib/warn.js'
import type { LayerDescriptor } from './types.js'

const LAZY = Symbol.for('react.lazy')
type Lazy = { $$typeof: symbol; _payload: unknown; _init: (payload: unknown) => unknown }

/**
 * An element's component. Children that reach a client component from a Server Component carry
 * lazy client references: they are resolved here as React resolves them to render them.
 */
export function resolveType(type: unknown): unknown {
  let t = type
  for (let i = 0; i < 5 && t !== null && typeof t === 'object' && (t as Lazy).$$typeof === LAZY; i++)
    t = (t as Lazy)._init((t as Lazy)._payload)
  return t
}

export interface Found {
  element: ReactElement<Record<string, unknown>>
  descriptor: LayerDescriptor<never> | null
}

/** The chart's children in order, fragments flattened, each with its layer descriptor (or null). */
export function readLayers(children: ReactNode): Found[] {
  const found: Found[] = []
  const walk = (nodes: ReactNode) =>
    Children.forEach(nodes, (child) => {
      if (!isValidElement<Record<string, unknown>>(child)) return
      const type = resolveType(child.type)
      if (type === Fragment) return walk(child.props.children as ReactNode)
      const descriptor = (type as { chartLayer?: LayerDescriptor<never> } | null)?.chartLayer ?? null
      if (!descriptor && typeof type !== 'string')
        warnOnce('a child of <Chart> that is not a chart layer is drawn as it is, inside the plot.')
      found.push({ element: child, descriptor })
    })
  walk(children)
  return found
}
