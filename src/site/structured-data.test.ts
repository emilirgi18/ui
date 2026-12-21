import { describe, expect, it } from 'vitest'
import {
  articleData,
  breadcrumbData,
  eventData,
  faqData,
  jsonLd,
  localBusinessData,
  openingHoursData,
  organizationData,
  productData,
  type StructuredData,
} from './structured-data.js'

const evil = '</script><script>alert(1)</script><!-- & \u2028\u2029'

/** The fields search engines need for each type (schema.org and Google's rich results). */
function expectRequired(data: StructuredData, fields: string[]) {
  expect(data['@context']).toBe('https://schema.org')
  for (const field of fields) expect(data[field], field).toBeDefined()
}

describe('jsonLd', () => {
  it('parses back to the same object, with no way to close the script tag', () => {
    const data = articleData({ headline: evil, datePublished: '2027-03-12', authors: [{ name: evil }] })
    const text = jsonLd(data)
    expect(text).not.toMatch(/<|>|&|\u2028|\u2029/)
    expect(text).not.toMatch(/<\/script/i)
    expect(text).toContain('\\u003c/script\\u003e')
    expect(text).toContain('\\u2028\\u2029')
    expect(JSON.parse(text)).toEqual(data)
  })

  it('adds the context to a list, and to data made by hand', () => {
    const list = JSON.parse(jsonLd([{ '@type': 'Thing', name: 'A' }, breadcrumbData([{ name: 'Home' }])]))
    expect(list.map((d: StructuredData) => d['@context'])).toEqual([
      'https://schema.org',
      'https://schema.org',
    ])
  })

  it('escapes every string field of every helper', () => {
    const address = { street: evil, locality: evil, country: 'EE' }
    const all = [
      articleData({
        headline: evil,
        description: evil,
        datePublished: '2027-03-12',
        url: evil,
        images: [evil],
      }),
      breadcrumbData([{ name: evil, url: evil }]),
      faqData([{ question: evil, answer: evil }]),
      organizationData({ name: evil, url: evil, logo: evil, sameAs: [evil], email: evil, description: evil }),
      localBusinessData({ name: evil, address, description: evil, hours: { mon: [['09:00', '17:00']] } }),
      productData({ name: evil, description: evil, sku: evil, brand: evil, price: '1', currency: 'EUR' }),
      eventData({
        name: evil,
        startDate: '2027-03-12',
        place: { name: evil, address },
        organizer: { name: evil },
      }),
    ]
    for (const data of all) {
      const text = jsonLd(data)
      expect(text).not.toMatch(/[<>&\u2028\u2029]/)
      expect(JSON.parse(text)).toEqual(data)
    }
  })
})

describe('the helpers', () => {
  it('article: headline, date, authors as people, no empty fields', () => {
    const data = articleData({
      type: 'BlogPosting',
      headline: 'Our new kiln',
      url: 'https://savi.example/blog/kiln',
      images: ['https://savi.example/kiln.jpg'],
      datePublished: '2027-03-12',
      authors: [{ name: 'Mari Tamm', url: 'https://savi.example/people/mari' }],
    })
    expectRequired(data, ['headline', 'datePublished', 'author', 'image'])
    expect(data['@type']).toBe('BlogPosting')
    expect(data.author).toEqual([
      { '@type': 'Person', name: 'Mari Tamm', url: 'https://savi.example/people/mari' },
    ])
    expect('dateModified' in data).toBe(false)
  })

  it('breadcrumbs: positions from 1, the last crumb without a link', () => {
    const data = breadcrumbData([{ name: 'Help', url: 'https://savi.example/help' }, { name: 'Paying' }])
    expectRequired(data, ['itemListElement'])
    expect(data.itemListElement).toEqual([
      { '@type': 'ListItem', position: 1, name: 'Help', item: 'https://savi.example/help' },
      { '@type': 'ListItem', position: 2, name: 'Paying' },
    ])
  })

  it('FAQ: each question with its accepted answer', () => {
    const data = faqData([{ question: 'Can I move my class?', answer: 'Yes, up to a day before.' }])
    expectRequired(data, ['mainEntity'])
    expect(data.mainEntity).toEqual([
      {
        '@type': 'Question',
        name: 'Can I move my class?',
        acceptedAnswer: { '@type': 'Answer', text: 'Yes, up to a day before.' },
      },
    ])
  })

  it('organisation: name and url', () => {
    expectRequired(organizationData({ name: 'Savi Studio', url: 'https://savi.example' }), ['name', 'url'])
  })

  it('local business: address and opening hours from Hours’ week, days with the same times together', () => {
    const data = localBusinessData({
      type: 'CafeOrCoffeeShop',
      name: 'Savi Café',
      address: { street: 'Telliskivi', locality: 'Tallinn', country: 'EE' },
      hours: {
        mon: [['08:00', '18:00']],
        tue: [['08:00', '18:00']],
        sat: [
          ['09:00', '13:00'],
          ['14:00', '17:00'],
        ],
        sun: 'closed',
      },
    })
    expectRequired(data, ['name', 'address'])
    expect(data['@type']).toBe('CafeOrCoffeeShop')
    expect(data.address).toEqual({
      '@type': 'PostalAddress',
      streetAddress: 'Telliskivi',
      addressLocality: 'Tallinn',
      addressCountry: 'EE',
    })
    expect(data.openingHoursSpecification).toEqual([
      {
        '@type': 'OpeningHoursSpecification',
        dayOfWeek: ['Monday', 'Tuesday'],
        opens: '08:00',
        closes: '18:00',
      },
      { '@type': 'OpeningHoursSpecification', dayOfWeek: ['Saturday'], opens: '09:00', closes: '13:00' },
      { '@type': 'OpeningHoursSpecification', dayOfWeek: ['Saturday'], opens: '14:00', closes: '17:00' },
    ])
    expect(openingHoursData({})).toEqual([])
  })

  it('product: an offer with a schema.org availability and a rating', () => {
    const data = productData({
      name: 'Mug',
      price: '24.00',
      currency: 'EUR',
      availability: 'InStock',
      rating: { value: 4.6, count: 128 },
      brand: 'Savi',
    })
    expectRequired(data, ['name', 'offers'])
    expect(data.offers).toEqual({
      '@type': 'Offer',
      price: '24.00',
      priceCurrency: 'EUR',
      availability: 'https://schema.org/InStock',
    })
    expect(data.aggregateRating).toEqual({ '@type': 'AggregateRating', ratingValue: 4.6, reviewCount: 128 })
    expect(data.brand).toEqual({ '@type': 'Brand', name: 'Savi' })
  })

  it('event: name, start and a location; the attendance mode from where it happens', () => {
    const place = { name: 'Savi Studio', address: { locality: 'Tallinn', country: 'EE' } }
    const offline = eventData({ name: 'Wheel class', startDate: '2027-03-12T18:00+02:00', place })
    expectRequired(offline, ['name', 'startDate', 'location'])
    expect(offline.location).toMatchObject({ '@type': 'Place', name: 'Savi Studio' })
    expect(offline.eventAttendanceMode).toBe('https://schema.org/OfflineEventAttendanceMode')
    const mixed = eventData({
      name: 'Talk',
      startDate: '2027-03-12',
      place,
      online: 'https://savi.example/live',
      status: 'EventScheduled',
    })
    expect(mixed.location).toHaveLength(2)
    expect(mixed.eventAttendanceMode).toBe('https://schema.org/MixedEventAttendanceMode')
    expect(mixed.eventStatus).toBe('https://schema.org/EventScheduled')
    expect(
      eventData({ name: 'Stream', startDate: '2027-03-12', online: 'https://savi.example/live' }).location,
    ).toEqual({
      '@type': 'VirtualLocation',
      url: 'https://savi.example/live',
    })
  })
})
