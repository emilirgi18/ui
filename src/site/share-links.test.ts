import { describe, expect, it } from 'vitest'
import { shareLinks } from './share-links.js'

describe('shareLinks', () => {
  it('gives one plain link per network, in order, with the url and title encoded', () => {
    const links = shareLinks({
      url: 'https://savi.example/blog/kiln?a=1&b=2',
      title: 'Our new kiln & glazes',
    })
    expect(links.map((l) => l.id)).toEqual(['email', 'linkedin', 'x', 'bluesky', 'facebook', 'whatsapp'])
    expect(links.map((l) => l.label)).toEqual(['Email', 'LinkedIn', 'X', 'Bluesky', 'Facebook', 'WhatsApp'])
    const url = encodeURIComponent('https://savi.example/blog/kiln?a=1&b=2')
    const byId = Object.fromEntries(links.map((l) => [l.id, l.href]))
    expect(byId.email).toBe(`mailto:?subject=Our%20new%20kiln%20%26%20glazes&body=${url}`)
    expect(byId.linkedin).toBe(`https://www.linkedin.com/sharing/share-offsite/?url=${url}`)
    expect(byId.x).toBe(`https://x.com/intent/tweet?text=Our%20new%20kiln%20%26%20glazes&url=${url}`)
    expect(new URL(byId.bluesky!).searchParams.get('text')).toBe(
      'Our new kiln & glazes https://savi.example/blog/kiln?a=1&b=2',
    )
    expect(new URL(byId.whatsapp!).searchParams.get('text')).toContain(
      'https://savi.example/blog/kiln?a=1&b=2',
    )
    expect(new URL(byId.facebook!).searchParams.get('u')).toBe('https://savi.example/blog/kiln?a=1&b=2')
  })

  it('takes names in the page’s language', () => {
    expect(shareLinks({ url: 'https://a.example', title: 'A', labels: { email: 'E-post' } })[0]!.label).toBe(
      'E-post',
    )
  })
})
