/*
  schema.org data for search engines (ADR-021). Each helper takes the app's own facts and returns a
  plain object; `jsonLd` turns it into the text of a `<script type="application/ld+json">`, which the
  app writes itself. The package renders no script. Pure, no React, server-safe.
*/
import { DAYS, type DayKey, type Week } from './opening-hours.js'

export type StructuredData = { '@context'?: 'https://schema.org'; '@type': string; [key: string]: unknown }

const CONTEXT = 'https://schema.org' as const

/** The object without its undefined fields, and without empty lists. */
function clean<T extends Record<string, unknown>>(data: T): T {
  return Object.fromEntries(
    Object.entries(data).filter(([, v]) => v !== undefined && !(Array.isArray(v) && v.length === 0)),
  ) as T
}

/**
 * The text for a `<script type="application/ld+json">`. `<`, `>` and `&` become `\u` escapes, so no
 * value can close the tag or open a comment, and so do U+2028 and U+2029, which old JavaScript
 * parsers read as line ends. `JSON.parse` gives back the same object.
 */
export function jsonLd(data: StructuredData | StructuredData[]): string {
  const withContext = (d: StructuredData) => ({ '@context': CONTEXT, ...d })
  return JSON.stringify(Array.isArray(data) ? data.map(withContext) : withContext(data)).replace(
    /[<>&\u2028\u2029]/g,
    (ch) => `\\u${ch.charCodeAt(0).toString(16).padStart(4, '0')}`,
  )
}

export type DataPerson = { name: string; url?: string }

const person = (p: DataPerson) => clean({ '@type': 'Person', name: p.name, url: p.url })

export type ArticleDataInput = {
  headline: string
  /** The page's own URL. */
  url?: string
  /** Full URLs of the article's pictures. */
  images?: string[]
  /** ISO dates. */
  datePublished: string
  dateModified?: string
  authors?: DataPerson[]
  /** `BlogPosting` for a blog's post, `NewsArticle` for news; `Article` by default. */
  type?: 'Article' | 'BlogPosting' | 'NewsArticle'
  description?: string
}

/** An article or blog post. */
export function articleData(input: ArticleDataInput): StructuredData {
  return clean({
    '@context': CONTEXT,
    '@type': input.type ?? 'Article',
    headline: input.headline,
    description: input.description,
    url: input.url,
    mainEntityOfPage: input.url,
    image: input.images,
    datePublished: input.datePublished,
    dateModified: input.dateModified,
    author: input.authors?.map(person),
  })
}

/** The trail to this page; the last crumb (this page) may have no URL. */
export function breadcrumbData(crumbs: { name: string; url?: string }[]): StructuredData {
  return {
    '@context': CONTEXT,
    '@type': 'BreadcrumbList',
    itemListElement: crumbs.map((crumb, i) =>
      clean({ '@type': 'ListItem', position: i + 1, name: crumb.name, item: crumb.url }),
    ),
  }
}

/** Questions and their answers as plain text (or simple HTML the app trusts), as FAQ shows them. */
export function faqData(items: { question: string; answer: string }[]): StructuredData {
  return {
    '@context': CONTEXT,
    '@type': 'FAQPage',
    mainEntity: items.map((item) => ({
      '@type': 'Question',
      name: item.question,
      acceptedAnswer: { '@type': 'Answer', text: item.answer },
    })),
  }
}

export type OrganizationDataInput = {
  name: string
  url: string
  /** A full URL of the logo. */
  logo?: string
  /** The organisation's profiles elsewhere. */
  sameAs?: string[]
  email?: string
  description?: string
}

/** The company or club behind the site. */
export function organizationData(input: OrganizationDataInput): StructuredData {
  return clean({
    '@context': CONTEXT,
    '@type': 'Organization',
    name: input.name,
    url: input.url,
    logo: input.logo,
    sameAs: input.sameAs,
    email: input.email,
    description: input.description,
  })
}

export type DataAddress = {
  street?: string
  locality: string
  region?: string
  postalCode?: string
  /** "EE", "DE". */
  country?: string
}

const address = (a: DataAddress) =>
  clean({
    '@type': 'PostalAddress',
    streetAddress: a.street,
    addressLocality: a.locality,
    addressRegion: a.region,
    postalCode: a.postalCode,
    addressCountry: a.country,
  })

const DAY_NAMES: Record<DayKey, string> = {
  mon: 'Monday',
  tue: 'Tuesday',
  wed: 'Wednesday',
  thu: 'Thursday',
  fri: 'Friday',
  sat: 'Saturday',
  sun: 'Sunday',
}

/** Hours' `Week` as schema.org opening hours: days that share the same times share one entry. */
export function openingHoursData(week: Week): StructuredData[] {
  const byTimes = new Map<string, { opens: string; closes: string; days: string[] }>()
  for (const day of DAYS) {
    const hours = week[day]
    if (!hours || hours === 'closed') continue
    for (const [opens, closes] of hours) {
      const key = `${opens}-${closes}`
      const entry = byTimes.get(key) ?? { opens, closes, days: [] }
      entry.days.push(DAY_NAMES[day])
      byTimes.set(key, entry)
    }
  }
  return [...byTimes.values()].map((entry) => ({
    '@type': 'OpeningHoursSpecification',
    dayOfWeek: entry.days,
    opens: entry.opens,
    closes: entry.closes,
  }))
}

export type LocalBusinessDataInput = {
  name: string
  url?: string
  /** A narrower schema.org type: `CafeOrCoffeeShop`, `Bakery`, `Store`. */
  type?: string
  address: DataAddress
  hours?: Week
  images?: string[]
  /** "€€". */
  priceRange?: string
  email?: string
  description?: string
}

/** A place people come to: a café, a shop, a studio. */
export function localBusinessData(input: LocalBusinessDataInput): StructuredData {
  return clean({
    '@context': CONTEXT,
    '@type': input.type ?? 'LocalBusiness',
    name: input.name,
    url: input.url,
    description: input.description,
    image: input.images,
    address: address(input.address),
    email: input.email,
    priceRange: input.priceRange,
    openingHoursSpecification: input.hours ? openingHoursData(input.hours) : undefined,
  })
}

export type DataAvailability = 'InStock' | 'OutOfStock' | 'PreOrder' | 'BackOrder' | 'LimitedAvailability'

export type ProductDataInput = {
  name: string
  url?: string
  images?: string[]
  description?: string
  sku?: string
  brand?: string
  /** The price as a number in a string ("24.00"), not formatted for people. */
  price?: string
  /** "EUR". */
  currency?: string
  availability?: DataAvailability
  rating?: { value: number; count: number }
}

/** A product with its offer and rating. Search engines want an offer, a rating or reviews. */
export function productData(input: ProductDataInput): StructuredData {
  return clean({
    '@context': CONTEXT,
    '@type': 'Product',
    name: input.name,
    url: input.url,
    image: input.images,
    description: input.description,
    sku: input.sku,
    brand: input.brand ? { '@type': 'Brand', name: input.brand } : undefined,
    offers:
      input.price !== undefined
        ? clean({
            '@type': 'Offer',
            price: input.price,
            priceCurrency: input.currency,
            availability: input.availability ? `https://schema.org/${input.availability}` : undefined,
            url: input.url,
          })
        : undefined,
    aggregateRating: input.rating
      ? { '@type': 'AggregateRating', ratingValue: input.rating.value, reviewCount: input.rating.count }
      : undefined,
  })
}

export type EventDataInput = {
  name: string
  /** ISO dates or date-times, with the venue's offset for a time ("2027-03-12T19:00+02:00"). */
  startDate: string
  endDate?: string
  url?: string
  description?: string
  images?: string[]
  /** Where it happens: a place with an address, or a URL for an online event. */
  place?: { name: string; address: DataAddress }
  online?: string
  status?: 'EventScheduled' | 'EventCancelled' | 'EventPostponed' | 'EventRescheduled' | 'EventMovedOnline'
  organizer?: { name: string; url?: string }
  price?: string
  currency?: string
}

/** A class, concert or talk. */
export function eventData(input: EventDataInput): StructuredData {
  const locations = [
    input.place
      ? { '@type': 'Place', name: input.place.name, address: address(input.place.address) }
      : undefined,
    input.online ? { '@type': 'VirtualLocation', url: input.online } : undefined,
  ].filter(Boolean)
  const mode =
    input.place && input.online ? 'Mixed' : input.online ? 'Online' : input.place ? 'Offline' : undefined
  return clean({
    '@context': CONTEXT,
    '@type': 'Event',
    name: input.name,
    startDate: input.startDate,
    endDate: input.endDate,
    url: input.url,
    description: input.description,
    image: input.images,
    location: locations.length === 1 ? locations[0] : locations,
    eventAttendanceMode: mode ? `https://schema.org/${mode}EventAttendanceMode` : undefined,
    eventStatus: input.status ? `https://schema.org/${input.status}` : undefined,
    organizer: input.organizer ? clean({ '@type': 'Organization', ...input.organizer }) : undefined,
    offers:
      input.price !== undefined
        ? clean({ '@type': 'Offer', price: input.price, priceCurrency: input.currency, url: input.url })
        : undefined,
  })
}
