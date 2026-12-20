import type { DroppableCollectionReorderEvent, Key } from 'react-aria-components'

/** Where the moved rows land: before or after the target row, or into it (a Tree's item). */
export type ReorderPosition = 'before' | 'after' | 'into'

/** What `onReorder` reports, from a drag, the keyboard or the handle's menu. */
export type ReorderEvent = {
  /** The moved rows, in their order on screen. */
  keys: Key[]
  /** The row they were dropped by. */
  target: Key
  position: ReorderPosition
}

const idOf = (item: unknown): Key => (item as { id: Key }).id

/** React Aria's reorder or move event as ours: a drop on a row's middle is `into`. */
export function toReorderEvent(event: DroppableCollectionReorderEvent): ReorderEvent {
  const { key, dropPosition } = event.target
  return { keys: [...event.keys], target: key, position: dropPosition === 'on' ? 'into' : dropPosition }
}

/**
 * Applies a reorder to a flat list and returns a new array; the moved items keep their order. In a
 * flat list `into` counts as `after`. Items are matched by `id` unless `getKey` says otherwise.
 */
export function reorderItems<T>(
  items: readonly T[],
  event: ReorderEvent,
  getKey: (item: T) => Key = idOf,
): T[] {
  const moving = new Set(event.keys)
  if (moving.has(event.target)) return [...items]
  const moved = items.filter((item) => moving.has(getKey(item)))
  const rest = items.filter((item) => !moving.has(getKey(item)))
  const at = rest.findIndex((item) => getKey(item) === event.target)
  if (at < 0 || !moved.length) return [...items]
  const index = event.position === 'before' ? at : at + 1
  return [...rest.slice(0, index), ...moved, ...rest.slice(index)]
}

type Branch<T> = { children?: readonly T[] }

function contains<T extends Branch<T>>(node: T, key: Key, getKey: (item: T) => Key): boolean {
  return getKey(node) === key || (node.children ?? []).some((child) => contains(child, key, getKey))
}

/** Takes the moving nodes out (with their children), collecting them in tree order. */
function prune<T extends Branch<T>>(
  nodes: readonly T[],
  moving: Set<Key>,
  getKey: (item: T) => Key,
  out: T[],
): T[] {
  const kept: T[] = []
  for (const node of nodes) {
    if (moving.has(getKey(node))) out.push(node)
    else if (node.children?.length) {
      const children = prune(node.children, moving, getKey, out)
      const same =
        children.length === node.children.length && children.every((c, i) => c === node.children?.[i])
      kept.push(same ? node : { ...node, children })
    } else kept.push(node)
  }
  return kept
}

function insert<T extends Branch<T>>(
  nodes: readonly T[],
  event: ReorderEvent,
  moved: T[],
  getKey: (item: T) => Key,
): T[] | null {
  const at = nodes.findIndex((node) => getKey(node) === event.target)
  if (at >= 0) {
    const node = nodes[at] as T
    if (event.position === 'into')
      return nodes.map((n, i) => (i === at ? { ...node, children: [...(node.children ?? []), ...moved] } : n))
    const index = event.position === 'before' ? at : at + 1
    return [...nodes.slice(0, index), ...moved, ...nodes.slice(index)]
  }
  for (const [i, node] of nodes.entries()) {
    if (!node.children?.length) continue
    const children = insert(node.children, event, moved, getKey)
    if (children) return nodes.map((n, j) => (j === i ? { ...node, children } : n))
  }
  return null
}

/**
 * Applies a move to a tree of `{ id, children }` nodes and returns a new tree; untouched branches
 * keep their objects. A node can't move into itself or its own children: the tree comes back as it
 * was.
 */
export function moveTreeItems<T extends Branch<T>>(
  tree: readonly T[],
  event: ReorderEvent,
  getKey: (item: T) => Key = idOf,
): T[] {
  const moving = new Set(event.keys)
  const found: T[] = []
  const pruned = prune(tree, moving, getKey, found)
  if (!found.length || found.some((node) => contains(node, event.target, getKey))) return [...tree]
  return insert(pruned, event, found, getKey) ?? [...tree]
}

/** A move the handle's menu offers. */
export type MenuMove = 'up' | 'down' | 'top' | 'bottom' | 'out'

/**
 * The reorder a menu move makes for `key` among its `siblings` (keys in order); `parent` is the
 * key of the item holding them, for Move out. Null when the move goes nowhere.
 */
export function menuMoveEvent(siblings: readonly Key[], key: Key, move: MenuMove, parent?: Key | null) {
  const at = siblings.indexOf(key)
  const last = siblings.length - 1
  const to = (target: Key | undefined, position: ReorderPosition): ReorderEvent | null =>
    target === undefined ? null : { keys: [key], target, position }
  if (at < 0) return null
  switch (move) {
    case 'up':
      return at > 0 ? to(siblings[at - 1], 'before') : null
    case 'down':
      return at < last ? to(siblings[at + 1], 'after') : null
    case 'top':
      return at > 0 ? to(siblings[0], 'before') : null
    case 'bottom':
      return at < last ? to(siblings[last], 'after') : null
    case 'out':
      return parent == null ? null : to(parent, 'after')
  }
}
