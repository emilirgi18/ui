/**
  The path of an href as its segments: `/orders/123?x#y` → `['orders', '123']`. A hash route is its
  fragment's path: `#/orders/123?x` → `['orders', '123']`.
*/
function segments(href: string): string[] {
  const path = (href.startsWith('#') ? href.slice(1).split('?')[0] : href.split(/[?#]/)[0]) ?? ''
  const pathname = /^[a-z][a-z\d+.-]*:/i.test(path) ? new URL(path).pathname : path
  return pathname.split('/').filter(Boolean)
}

/**
 * The item whose href covers the most path segments of `currentHref`: `/orders/123` marks Orders,
 * and `/` marks Home only when nothing longer matches. In an app that routes by hash, give the hash
 * (`#/orders/123`) and items' hrefs as `#/orders`. BottomNav and PageHeader's tabs use it.
 */
export function currentItemId(
  items: readonly { id: string; href: string }[],
  currentHref: string | undefined,
) {
  if (currentHref === undefined) return undefined
  const current = segments(currentHref)
  let best: { id: string; length: number } | undefined
  for (const item of items) {
    let own: string[]
    try {
      own = segments(item.href)
    } catch {
      continue
    }
    const covers = own.length <= current.length && own.every((part, i) => part === current[i])
    if (covers && (best === undefined || own.length > best.length)) best = { id: item.id, length: own.length }
  }
  return best?.id
}
