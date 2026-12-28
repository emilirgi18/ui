import type { ReactNode } from 'react'
import { TextLink } from '../foundations/TextLink.js'
import { cn } from '../lib/cn.js'

export type ContactWay = {
  id: string
  /** "Email", "Phone", "Visit" */
  label: ReactNode
  /** The address, number or place, as it should read. */
  value: ReactNode
  /** Makes the value a link: `mailto:`, `tel:` or `https:`. */
  href?: string
  /** A separate link after the value: "Get directions". */
  link?: { label: ReactNode; href: string; external?: boolean }
}

export type ContactDetailsProps = {
  /** The ways to reach you, in order: each a label, its value and an optional link. */
  ways: ContactWay[]
  /** Under the list: today's `Hours`. */
  hours?: ReactNode
  /** Classes for its root, merged with its own. */
  className?: string
}

/**
 * The ways to reach a company, ruled by hairlines: each way's label and value, the value a link when
 * it has one. Beside a ContactForm, or alone. Server-safe.
 */
export function ContactDetails({ ways, hours, className }: ContactDetailsProps) {
  return (
    <div data-slot="contact-details" className={cn('flex flex-col gap-8', className)}>
      <dl className="border-t border-line">
        {ways.map((way) => (
          <div
            key={way.id}
            className="grid gap-1 border-b border-line py-4 sm:grid-cols-[8rem_minmax(0,1fr)] sm:gap-x-6"
          >
            <dt className="text-small font-medium text-muted sm:pt-0.5">{way.label}</dt>
            <dd className="flex flex-col items-start gap-1 text-body text-ink">
              {way.href ? (
                <TextLink href={way.href} className="touch-target">
                  {way.value}
                </TextLink>
              ) : (
                <span>{way.value}</span>
              )}
              {way.link ? (
                <TextLink href={way.link.href} external={way.link.external} arrow>
                  {way.link.label}
                </TextLink>
              ) : null}
            </dd>
          </div>
        ))}
      </dl>
      {hours}
    </div>
  )
}
