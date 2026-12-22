import type { Meta, StoryObj } from '@storybook/react-vite'
import { CookieBar } from './CookieBar.js'
import { CookieSettings, type CookieCategory } from './CookieSettings.js'
import { Helpful } from './Helpful.js'
import { LanguageSwitch, type Language } from './LanguageSwitch.js'
import { Prose } from './Prose.js'
import { Share } from './Share.js'
import { shareLinks } from './share-links.js'
import { SiteHeader } from './SiteHeader.js'
import { SearchTrigger } from './SiteSearch.js'
import { ThemeSwitch } from './ThemeSwitch.js'

const meta = {
  title: 'Site/Settings and sharing',
  component: ThemeSwitch,
  parameters: { layout: 'fullscreen', sideBySide: false },
} satisfies Meta<typeof ThemeSwitch>
export default meta
type Story = StoryObj<typeof meta>

/** The stories' actions: they take the form and keep nothing. */
const stay = async () => {}

const languages: Language[] = [
  { label: 'Eesti', lang: 'et', href: '#et' },
  { label: 'English (UK)', lang: 'en-GB', href: '#en', current: true },
  { label: 'Suomi', lang: 'fi', href: '#fi' },
  { label: 'Latviešu', lang: 'lv', href: '#lv' },
]

const pageTop = 'pt-[calc(var(--nav)+var(--announce,0px)+var(--hgap))]'

/** System, Light and Dark: with words, the icons alone, and as a form that posts `theme`. */
export const ThemeSwitches: Story = {
  render: () => (
    <div className="wrap flex flex-col items-start gap-8 py-16">
      <ThemeSwitch onChange={() => {}} />
      <ThemeSwitch onChange={() => {}} compact />
      <ThemeSwitch action={stay} labels={{ theme: 'Teema', system: 'Seade', light: 'Hele', dark: 'Tume' }} />
    </div>
  ),
}

/**
 * A header with a language menu from 768px and, under it, the languages at the end of the menu, so
 * the bar keeps room for its buttons with large text.
 */
export const HeaderLanguages: Story = {
  render: () => (
    <>
      <SiteHeader
        brand={{ name: 'Savi Studio' }}
        items={[
          { label: 'Classes', href: '#classes', current: true },
          { label: 'Shop', href: '#shop' },
          { label: 'Help', href: '#help' },
        ]}
        end={
          <>
            <SearchTrigger action="#search" compact="phone" />
            <LanguageSwitch languages={languages} className="max-md:hidden" />
          </>
        }
        menuEnd={<LanguageSwitch variant="list" languages={languages} />}
      />
      <main id="main" className={`wrap ${pageTop} pb-24`}>
        <h1 className="text-h2 text-ink">Classes in Tartu</h1>
        <p className="mt-4 max-w-[52ch] text-lead text-muted">
          Wheel, hand-building and glazing, in four-week courses.
        </p>
      </main>
    </>
  ),
}

/** A footer's settings: the languages in a row and the theme, icons alone. */
export const FooterSettings: Story = {
  render: () => (
    <footer className="border-t border-line bg-surface">
      <div className="wrap flex flex-col gap-6 py-10 md:flex-row md:items-center md:justify-between">
        <LanguageSwitch variant="list" languages={languages} />
        <ThemeSwitch onChange={() => {}} compact />
      </div>
    </footer>
  ),
}

const categories: CookieCategory[] = [
  {
    id: 'needed',
    label: 'Needed',
    description: 'Your basket, your booking and your sign-in. The site doesn’t work without them.',
    required: true,
  },
  { id: 'analytics', label: 'Analytics', description: 'Which pages people read, counted without names.' },
  { id: 'video', label: 'Video', description: 'Lets the class videos play from the video site.' },
  { id: 'ads', label: 'Advertising', description: 'Shows our classes on other sites you visit.' },
]

/** The cookie settings page, and the bar that links to it. */
export const CookieSettingsPage: Story = {
  render: () => (
    <>
      <main id="main" className="wrap max-w-3xl py-16">
        <h1 className="text-h2 text-ink">Cookie settings</h1>
        <p className="mt-4 text-lead text-muted">
          Choose which cookies Savi Studio may use. You can change this at any time.
        </p>
        <CookieSettings className="mt-10" categories={categories} value={['analytics']} action={stay} />
      </main>
      <CookieBar
        action={stay}
        policy={{ label: 'Cookie policy', href: '#policy' }}
        settings={{ label: 'Choose cookies', href: '#settings' }}
      >
        We use cookies to keep your basket and to count visits.
      </CookieBar>
    </>
  ),
}

/** After a save: the app's answer, announced. */
export const CookieSettingsSaved: Story = {
  render: () => (
    <main id="main" className="wrap max-w-3xl py-16">
      <h1 className="text-h2 text-ink">Cookie settings</h1>
      <CookieSettings
        className="mt-10"
        categories={categories}
        value={['analytics', 'video']}
        action={stay}
        message="Your choices are saved."
      />
    </main>
  ),
}

const url = 'https://savi.example/help/glazes'

/** The end of a help article: was it helpful, then sharing. */
export const ArticleEnd: Story = {
  render: () => (
    <main id="main" className="wrap max-w-3xl py-16">
      <h1 className="text-h2 text-ink">Glazes for beginners</h1>
      <Prose className="mt-6">
        <p>
          A glaze is a thin coat of glass. We keep twelve glazes in the studio; each looks different on red
          and on white clay, and the tiles by the door show both.
        </p>
      </Prose>
      <div className="mt-12 flex flex-col gap-8 border-t border-line pt-8">
        <Helpful page="glazes" action={stay} />
        <Share
          url={url}
          title="Glazes for beginners"
          links={shareLinks({ url, title: 'Glazes for beginners' }).filter((l) =>
            ['email', 'linkedin', 'bluesky', 'whatsapp'].includes(l.id),
          )}
        />
      </div>
    </main>
  ),
}

/** Answered "No", with a field to say what was missing. */
export const HelpfulAnswered: Story = {
  render: () => (
    <main id="main" className="wrap max-w-3xl py-16">
      <div className="flex flex-col gap-10">
        <Helpful page="glazes" action={stay} answered="no" comment />
        <Helpful page="kilns" action={stay} answered="yes" />
      </div>
    </main>
  ),
}
