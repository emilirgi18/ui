/* Pagination's choice of pages, with no React and no client code, so a Server Component can call it. */

/** The page numbers to show: first, last, the current one and its siblings; gaps become "…". */
export function pageRange(page: number, total: number, siblings = 1): (number | 'gap')[] {
  const pages = new Set([1, total])
  for (let p = page - siblings; p <= page + siblings; p++) if (p >= 1 && p <= total) pages.add(p)
  const sorted = [...pages].sort((a, b) => a - b)
  const out: (number | 'gap')[] = []
  for (const p of sorted) {
    const last = out[out.length - 1]
    if (typeof last === 'number' && p - last === 2) out.push(last + 1)
    else if (typeof last === 'number' && p - last > 2) out.push('gap')
    out.push(p)
  }
  return out
}
