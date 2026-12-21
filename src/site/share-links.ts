/*
  Plain share links for a page: no outside script, no counts, nothing loaded until a visitor clicks.
  The app passes the ones it wants to Share's `links`, or renders them itself. Pure, server-safe.
*/

export type ShareNetwork = 'email' | 'linkedin' | 'x' | 'bluesky' | 'facebook' | 'whatsapp'

export type ShareLink = { id: ShareNetwork; label: string; href: string }

export type ShareLinksInput = {
  /** The page's full URL. */
  url: string
  /** The page's title: the email's subject and the post's words. */
  title: string
  /** Names in the page's language; the networks' own names by default. */
  labels?: Partial<Record<ShareNetwork, string>>
}

const NAMES: Record<ShareNetwork, string> = {
  email: 'Email',
  linkedin: 'LinkedIn',
  x: 'X',
  bluesky: 'Bluesky',
  facebook: 'Facebook',
  whatsapp: 'WhatsApp',
}

const e = encodeURIComponent

/** One link per network, in a fixed order: email, LinkedIn, X, Bluesky, Facebook, WhatsApp. */
export function shareLinks({ url, title, labels }: ShareLinksInput): ShareLink[] {
  const words = `${title} ${url}`
  const hrefs: Record<ShareNetwork, string> = {
    email: `mailto:?subject=${e(title)}&body=${e(url)}`,
    linkedin: `https://www.linkedin.com/sharing/share-offsite/?url=${e(url)}`,
    x: `https://x.com/intent/tweet?text=${e(title)}&url=${e(url)}`,
    bluesky: `https://bsky.app/intent/compose?text=${e(words)}`,
    facebook: `https://www.facebook.com/sharer/sharer.php?u=${e(url)}`,
    whatsapp: `https://wa.me/?text=${e(words)}`,
  }
  return (Object.keys(NAMES) as ShareNetwork[]).map((id) => ({
    id,
    label: labels?.[id] ?? NAMES[id],
    href: hrefs[id],
  }))
}
