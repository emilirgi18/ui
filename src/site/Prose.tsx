import type { ComponentProps } from 'react'

export type ProseProps = ComponentProps<'div'> & {
  /** `article` for a post's body, `div` (default) for a page's text. */
  as?: 'div' | 'article'
}

/**
 * Styles the plain HTML of an article or a long page: headings, paragraphs, links, lists, quotes,
 * code, tables, pictures (needs site.css). Put the site's Markdown, MDX or CMS output inside; the
 * site gives its headings their ids. A part inside (a chart, Breadcrumbs, a Card) keeps its own look,
 * and the text a part holds (a Callout's or a Card's) takes Prose's again. HTML passed with
 * `dangerouslySetInnerHTML` must be sanitised by the site first. Server-safe.
 */
export function Prose({ as: Tag = 'div', ...props }: ProseProps) {
  return <Tag data-slot="prose" {...props} />
}
