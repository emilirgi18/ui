/**
 * Puts text on the clipboard. True when it worked; false when the browser has no clipboard here (an
 * insecure page, an old browser) or the visitor refused. There is no `execCommand('copy')` fallback:
 * it is deprecated and needs a selection made by hand.
 */
export async function copyText(text: string): Promise<boolean> {
  try {
    if (typeof navigator === 'undefined' || !navigator.clipboard?.writeText) return false
    await navigator.clipboard.writeText(text)
    return true
  } catch {
    return false
  }
}
