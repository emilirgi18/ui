/**
 * Whether this is an Apple device (macOS, iOS, iPadOS), where ⌘ takes Ctrl's place in shortcuts.
 * Reads `navigator`: call it in an effect or an event, never while rendering on the server.
 */
export function isApple(): boolean {
  if (typeof navigator === 'undefined') return false
  const nav = navigator as Navigator & { userAgentData?: { platform?: string } }
  const platform = nav.userAgentData?.platform ?? nav.platform ?? ''
  return /mac|iphone|ipad|ipod/i.test(platform) || /Mac OS X|iPhone|iPad/.test(nav.userAgent)
}
