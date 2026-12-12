/*
  React blocks `javascript:` URLs it writes into `href`, but React Aria's rows (a SideNav item, a
  Table row with `href`) keep the URL in `data-href` and open it by clicking a link they build
  themselves, out of React's reach. Every href we hand to such a row goes through this first.
*/

/** React's own test (react-dom, `isJavaScriptProtocol`): browsers drop these characters before they parse the scheme. */
const JAVASCRIPT_URL =
  // eslint-disable-next-line no-control-regex -- browsers skip leading control characters, so the test must too
  /^[\u0000-\u001F ]*j[\r\n\t]*a[\r\n\t]*v[\r\n\t]*a[\r\n\t]*s[\r\n\t]*c[\r\n\t]*r[\r\n\t]*i[\r\n\t]*p[\r\n\t]*t[\r\n\t]*:/i

/** The same inert URL React writes in place of a blocked one: it throws and goes nowhere. */
const BLOCKED = "javascript:throw new Error('React has blocked a javascript: URL as a security precaution.')"

/** `href`, unless it is a `javascript:` URL, which becomes React's inert stand-in. */
export function safeHref<T extends string | undefined>(href: T): T {
  return (href !== undefined && JAVASCRIPT_URL.test(href) ? BLOCKED : href) as T
}
