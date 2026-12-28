// @vitest-environment node
import { renderToString } from 'react-dom/server'
import { AuthLayout } from '../account/AuthLayout.js'
import { AvatarField } from '../account/AvatarField.js'
import { ConfirmDelete } from '../account/ConfirmDelete.js'
import { InviteForm } from '../account/InviteForm.js'
import { InviteList } from '../account/InviteList.js'
import { InvoiceList } from '../account/InvoiceList.js'
import { MemberList } from '../account/MemberList.js'
import { PaymentMethod } from '../account/PaymentMethod.js'
import { PlanCard } from '../account/PlanCard.js'
import { PlanPicker } from '../account/PlanPicker.js'
import { UsageMeters } from '../account/UsageMeters.js'
import { OnboardingChecklist } from '../account/OnboardingChecklist.js'
import { PasswordChangeForm } from '../account/PasswordChangeForm.js'
import { RecoveryCodes } from '../account/RecoveryCodes.js'
import { SessionList } from '../account/SessionList.js'
import { ForgotPasswordForm } from '../account/ForgotPasswordForm.js'
import { ResetPasswordForm } from '../account/ResetPasswordForm.js'
import { SignInForm } from '../account/SignInForm.js'
import { SignUpForm } from '../account/SignUpForm.js'
import { VerifyCodeForm } from '../account/VerifyCodeForm.js'
import { OneTimeCode } from '../forms/OneTimeCode.js'
import { PasswordField } from '../forms/PasswordField.js'
import { CartLink } from '../site/CartLink.js'
import { Callout } from '../site/Callout.js'
import { Changelog } from '../site/Changelog.js'
import { CodeBlock } from '../site/CodeBlock.js'
import { DocsLayout } from '../site/DocsLayout.js'
import { SearchResults } from '../site/SearchResults.js'
import { SearchTrigger, SiteSearch } from '../site/SiteSearch.js'
import { CookieSettings } from '../site/CookieSettings.js'
import { Helpful } from '../site/Helpful.js'
import { LanguageSwitch } from '../site/LanguageSwitch.js'
import { Share } from '../site/Share.js'
import { ThemeSwitch } from '../site/ThemeSwitch.js'
import { HelpHome } from '../site/HelpHome.js'
import { PostPager } from '../site/PostPager.js'
import { StatusBoard } from '../site/StatusBoard.js'
import { OrderSummary } from '../site/OrderSummary.js'
import { PriceList } from '../site/PriceList.js'
import { ProductHeader } from '../site/ProductHeader.js'
import { Price } from '../site/prices.js'
import { ProductGrid } from '../site/ProductCard.js'
import { BeforeAfter } from '../site/BeforeAfter.js'
import { Cart } from '../site/Cart.js'
import { Locations } from '../site/Locations.js'
import { Rating } from '../site/Rating.js'
import { RatingInput } from '../site/RatingInput.js'
import { ScrollRow } from '../site/ScrollRow.js'
import { ColorField } from '../forms/ColorField.js'
import { FileUpload } from '../forms/FileUpload.js'
import { TagInput } from '../forms/TagInput.js'
import { ProgressList, ProgressListItem } from '../navigation/ProgressList.js'
import {
  Wizard,
  WizardButtons,
  WizardPanel,
  WizardPanels,
  WizardStep,
  WizardStepList,
} from '../navigation/Wizard.js'
import { describe, expect, it } from 'vitest'
import { DataTable, type DataTableColumn } from '../data/DataTable.js'
import { ListView, ListViewItem } from '../data/ListView.js'
import { Tree, TreeItem } from '../data/Tree.js'
import { Calendar, RangeCalendar } from '../dates/Calendar.js'
import { DateField } from '../dates/DateField.js'
import { DatePicker, DateRangePicker } from '../dates/DatePicker.js'
import { TimeField } from '../dates/TimeField.js'
import { TimeSlots } from '../dates/TimeSlots.js'
import { Disclosure, DisclosureGroup } from '../foundations/Disclosure.js'
import { SkipLink } from '../foundations/SkipLink.js'
import { SearchField } from '../forms/SearchField.js'
import { DescriptionList } from '../data/DescriptionList.js'
import { Cell, Column, Row, RowToggle, Table, TableBody, TableHeader } from '../data/Table.js'
import { TruncatedCell } from '../data/TruncatedCell.js'
import { EmptyState } from '../feedback/EmptyState.js'
import { AppHeader } from '../navigation/AppHeader.js'
import { AppShell } from '../navigation/AppShell.js'
import { NavMenu } from '../navigation/NavMenu.js'
import { SideNav } from '../navigation/SideNav.js'
import { SiteFooter } from '../site/SiteFooter.js'
import { SiteHeader } from '../site/SiteHeader.js'
import { Kbd } from '../foundations/Kbd.js'
import { ToggleButton } from '../foundations/ToggleButton.js'
import { Toolbar, ToolbarGroup, ToolbarSeparator } from '../foundations/Toolbar.js'
import { ToolbarAction } from '../foundations/ToolbarAction.js'
import { InspectorButton } from '../navigation/Inspector.js'
import { HoverCard, HoverCardTrigger } from '../overlays/HoverCard.js'
import { Sheet, SheetTrigger } from '../overlays/Sheet.js'
import { Button } from '../foundations/Button.js'
import { TextLink } from '../foundations/TextLink.js'
import { Checkbox } from '../forms/Checkbox.js'
import { ComboBox, ComboBoxItem } from '../forms/ComboBox.js'
import { NumberField } from '../forms/NumberField.js'
import { Radio, RadioGroup } from '../forms/Radio.js'
import { SegmentedControl } from '../forms/SegmentedControl.js'
import { RangeSlider, Slider } from '../forms/Slider.js'
import { Switch } from '../forms/Switch.js'
import { Stat } from '../data/Stat.js'
import { TableFooter } from '../data/Table.js'
import { Tag, TagGroup } from '../data/TagGroup.js'
import { Meter } from '../feedback/Meter.js'
import { BottomNav } from '../navigation/BottomNav.js'
import { CommandPalette, CommandPaletteTrigger } from '../overlays/CommandPalette.js'
import { ActionBar } from '../site/ActionBar.js'
import { AppFrame } from '../site/AppFrame.js'
import { ComparisonTable } from '../site/ComparisonTable.js'
import { FAQ } from '../site/FAQ.js'
import { FeatureGrid } from '../site/FeatureGrid.js'
import { Hours } from '../site/Hours.js'
import { LogoRow } from '../site/LogoRow.js'
import { PeopleRow } from '../site/PeopleRow.js'
import { PhotoBand } from '../site/PhotoBand.js'
import { PhotoPair } from '../site/PhotoPair.js'
import { Pricing } from '../site/Pricing.js'
import { Quote } from '../site/Quote.js'
import { Steps } from '../site/Steps.js'

import { Card, CardFooter, CardHeader } from '../data/Card.js'
import { LinkCard } from '../data/LinkCard.js'
import { ListCard } from '../data/ListCard.js'
import { ProfileCard } from '../data/ProfileCard.js'
import { SettingsCard } from '../data/SettingsCard.js'
import { StatCard } from '../data/StatCard.js'
import { SaveBar } from '../forms/SaveBar.js'
import { SettingsSection } from '../forms/SettingsSection.js'
import { PageHeader } from '../navigation/PageHeader.js'
import { Tab, TabList, TabPanel, Tabs } from '../navigation/Tabs.js'

import { ActionBand } from '../site/ActionBand.js'
import { AnnouncementBar } from '../site/AnnouncementBar.js'
import { CentredHero } from '../site/CentredHero.js'
import { Closing } from '../site/Closing.js'
import { FeatureRows } from '../site/FeatureRows.js'
import { FigureBand } from '../site/FigureBand.js'
import { PhotoHero } from '../site/PhotoHero.js'
import { QuoteRow } from '../site/QuoteRow.js'
import { SectionHead } from '../site/SectionHead.js'
import { SignupForm } from '../site/SignupForm.js'
import { SplitHero } from '../site/SplitHero.js'
import { VideoFrame } from '../site/VideoFrame.js'
import { ContactDetails } from '../site/ContactDetails.js'
import { ContactForm } from '../site/ContactForm.js'
import { Gallery } from '../site/Gallery.js'
import { NotFound } from '../site/NotFound.js'
import { ArticleHeader } from '../site/ArticleHeader.js'
import { CaseHeader } from '../site/CaseHeader.js'
import { CookieBar } from '../site/CookieBar.js'
import { EventList } from '../site/EventList.js'
import { OnThisPage } from '../site/OnThisPage.js'
import { OpenRoles } from '../site/OpenRoles.js'
import { PostList } from '../site/PostList.js'
import { ProjectGrid } from '../site/ProjectGrid.js'
import { Prose } from '../site/Prose.js'
import { TagFilter } from '../site/TagFilter.js'
import { AddToCalendar } from '../site/AddToCalendar.js'
import { EventHeader } from '../site/EventHeader.js'
import { Schedule } from '../site/Schedule.js'
import { ZoneNote } from '../site/ZoneNote.js'
import { PageTop } from '../site/PageTop.js'
import { Pagination } from '../navigation/Pagination.js'
import { Booking } from '../site/Booking.js'
import { EventCalendar } from '../site/EventCalendar.js'
const evil = 'javascript:alert(1)'
const html = {
  disclosure: renderToString(
    <DisclosureGroup>
      <Disclosure title="Open" defaultExpanded>
        a
      </Disclosure>
      <Disclosure title="Shut">b</Disclosure>
    </DisclosureGroup>,
  ),
  skip: renderToString(<SkipLink />),
  search: renderToString(<SearchField label="Search" />),
  dl: renderToString(<DescriptionList items={[{ term: 'a', details: 'b' }]} />),
  table: renderToString(
    <Table aria-label="t" defaultExpandedKeys={['a']}>
      <TableHeader>
        <Column isRowHeader>A</Column>
        <Column>B</Column>
      </TableHeader>
      <TableBody>
        <Row id="a" detail={<p>detail</p>}>
          <Cell>
            <RowToggle />a
          </Cell>
          <TruncatedCell>long text</TruncatedCell>
        </Row>
      </TableBody>
    </Table>,
  ),
  empty: renderToString(<EmptyState title="Nothing" />),
  shell: renderToString(
    <AppShell
      header={<AppHeader brand={{ name: 'Acme', href: evil }} />}
      nav={
        <SideNav
          currentHref="#b"
          items={[
            { id: 'a', label: 'A', href: evil },
            { id: 'g', label: 'G', children: [{ id: 'b', label: 'B', href: '#b' }] },
          ]}
        />
      }
    >
      x
    </AppShell>,
  ),
  navMenu: renderToString(
    <NavMenu label="P" href="#p">
      <a href="#x">x</a>
    </NavMenu>,
  ),
  footer: renderToString(
    <SiteFooter
      brand={{ name: 'Acme' }}
      columns={[
        {
          title: 'C',
          links: [
            { label: 'Bad', href: evil },
            { label: 'Out', href: 'https://x.example', external: true },
          ],
        },
      ]}
      copyright="c"
    />,
  ),
  header: renderToString(
    <SiteHeader
      brand={{ name: 'Acme', href: '#' }}
      variant="split"
      items={[
        { label: 'P', href: '#p', menu: { columns: [{ title: 'T', links: [{ label: 'L', href: '#l' }] }] } },
      ]}
    />,
  ),
}

describe('wave 1 on the server', () => {
  it('renders every new part to HTML without throwing', () => {
    for (const [name, out] of Object.entries(html)) expect(out.length, name).toBeGreaterThan(20)
  })

  it('writes only the inline styles the README names for a CSP', () => {
    const properties = new Set(
      Object.values(html).flatMap((out) =>
        [...out.matchAll(/style="([^"]*)"/g)].flatMap(([, style = '']) =>
          style
            .split(';')
            .filter(Boolean)
            .map((d) => d.slice(0, d.indexOf(':')).trim()),
        ),
      ),
    )
    expect([...properties].sort()).toEqual(['--table-row-level', '--tree-item-level', 'display'])
  })

  it('never writes a javascript: URL that runs', () => {
    for (const [name, out] of Object.entries(html)) expect(out, name).not.toMatch(/javascript:alert/)
  })
})

const photo = { src: '/p.jpg', alt: 'p', width: 800, height: 600 }
const wave2 = {
  tools: renderToString(
    <Toolbar aria-label="Format">
      <ToolbarGroup aria-label="Style">
        <ToggleButton label="Bold" icon={<b>B</b>} />
      </ToolbarGroup>
      <ToolbarSeparator />
      <Kbd>K</Kbd>
    </Toolbar>,
  ),
  combo: renderToString(
    <ComboBox label="Town">
      <ComboBoxItem id="a" href={evil}>
        A
      </ComboBoxItem>
    </ComboBox>,
  ),
  number: renderToString(<NumberField label="Seats" defaultValue={2} />),
  slider: renderToString(<Slider label="Volume" defaultValue={40} />),
  range: renderToString(<RangeSlider label="Price" defaultValue={[10, 60]} />),
  segmented: renderToString(
    <SegmentedControl
      aria-label="View"
      items={[
        { id: 'list', label: 'List' },
        { id: 'board', label: 'Board' },
      ]}
    />,
  ),
  checks: renderToString(
    <>
      <Checkbox>Agree</Checkbox>
      <RadioGroup label="Size">
        <Radio value="s">S</Radio>
      </RadioGroup>
      <Switch>Wi-Fi</Switch>
    </>,
  ),
  stat: renderToString(
    <Stat label="Revenue" value="€1" change={{ value: '+1%', direction: 'up', tone: 'good' }} />,
  ),
  meter: renderToString(<Meter label="Storage" value={40} />),
  tags: renderToString(
    <TagGroup label="Filters" onRemove={() => {}}>
      <Tag id="a" href={evil}>
        A
      </Tag>
    </TagGroup>,
  ),
  footerRow: renderToString(
    <Table aria-label="t">
      <TableHeader>
        <Column isRowHeader>A</Column>
      </TableHeader>
      <TableBody>
        <Row id="a">
          <Cell>a</Cell>
        </Row>
      </TableBody>
      <TableFooter>
        <Row id="t">
          <Cell>total</Cell>
        </Row>
      </TableFooter>
    </Table>,
  ),
  palette: renderToString(
    <CommandPalette sections={[{ id: 's', items: [{ id: 'a', label: 'A', href: evil }] }]} defaultOpen>
      <CommandPaletteTrigger />
    </CommandPalette>,
  ),
  shellWithBar: renderToString(
    <AppShell
      header={<AppHeader brand={{ name: 'Acme' }} />}
      nav={<SideNav items={[{ id: 'a', label: 'A', href: '#a' }]} />}
      bottomNav={<BottomNav items={[{ id: 'a', label: 'A', href: evil, icon: <b /> }]} more="Menu" />}
    >
      x
    </AppShell>,
  ),
  actionBar: renderToString(
    <ActionBar watch="#hero">
      <a href="#book">Book</a>
    </ActionBar>,
  ),
  blocks: renderToString(
    <>
      <FeatureGrid items={[{ id: 'a', title: 'A', href: evil }]} layout="bento" />
      <LogoRow logos={[{ name: 'N', logo: '/n.svg', href: evil }]} />
      <Steps items={[{ id: '1', title: 'One' }]} />
      <Pricing
        plans={[{ id: 'p', name: 'P', price: '€1', features: ['f'], action: { label: 'Go', href: evil } }]}
      />
      <ComparisonTable
        caption="C"
        plans={['A']}
        groups={[{ id: 'g', rows: [{ feature: 'f', values: [true] }] }]}
      />
      <Quote text="q" name="n" cite={evil} photo={photo} />
      <PeopleRow people={[{ id: 'a', name: 'A', photo, href: evil }]} />
      <PhotoPair photos={[photo, photo]} />
      <PhotoBand photo={{ ...photo, position: '50% 30%' }} />
      <AppFrame url="app.example">x</AppFrame>
      <FAQ items={[{ id: 'q', question: 'Q', answer: 'A' }]} />
    </>,
  ),
  hours: renderToString(<Hours timeZone="Europe/Tallinn" week={{ mon: [['08:00', '18:00']] }} />),
}

describe('wave 2 on the server', () => {
  it('renders every new part to HTML without throwing', () => {
    for (const [name, out] of Object.entries(wave2)) expect(out.length, name).toBeGreaterThan(20)
  })

  it('writes only the inline styles the README names for a CSP', () => {
    const byPart = Object.fromEntries(
      Object.entries(wave2)
        .map(([name, out]) => [name, styleProperties(out)] as const)
        .filter(([, p]) => p.length),
    )
    expect(byPart).toMatchInlineSnapshot(`
      {
        "blocks": [
          "--pos",
        ],
        "checks": [
          "border",
          "clip",
          "clip-path",
          "height",
          "margin",
          "overflow",
          "padding",
          "position",
          "white-space",
          "width",
        ],
        "footerRow": [
          "--table-row-level",
        ],
        "meter": [
          "width",
        ],
        "range": [
          "border",
          "clip",
          "clip-path",
          "height",
          "left",
          "margin",
          "overflow",
          "padding",
          "position",
          "touch-action",
          "transform",
          "white-space",
          "width",
        ],
        "shellWithBar": [
          "--tree-item-level",
          "display",
        ],
        "slider": [
          "border",
          "clip",
          "clip-path",
          "height",
          "left",
          "margin",
          "overflow",
          "padding",
          "position",
          "touch-action",
          "transform",
          "white-space",
          "width",
        ],
        "tags": [
          "display",
        ],
      }
    `)
  })

  it('never writes a javascript: URL that runs', () => {
    for (const [name, out] of Object.entries(wave2)) expect(out, name).not.toMatch(/javascript:alert/)
  })

  it('keeps the clock and the open palette out of the server HTML', () => {
    expect(wave2.hours).not.toMatch(/Open now|Closed ·|aria-current/)
    expect(wave2.palette).not.toContain('role="dialog"')
    expect(wave2.actionBar).toContain('inert=""')
  })
})

function styleProperties(out: string): string[] {
  return [
    ...new Set(
      [...out.matchAll(/style="([^"]*)"/g)].flatMap(([, style = '']) =>
        style
          .split(';')
          .filter(Boolean)
          .map((d) => d.slice(0, d.indexOf(':')).trim()),
      ),
    ),
  ].sort()
}

const wave3 = {
  cards: renderToString(
    <>
      <Card variant="raised" padding="sm">
        <CardHeader title="T" description="d" action={<a href={evil}>a</a>} />
        <CardFooter>
          <a href="#f">f</a>
        </CardFooter>
      </Card>
      <LinkCard href={evil} variant="filled">
        x
      </LinkCard>
      <StatCard label="Revenue" value="€1" href={evil} icon={<b />} />
      <ProfileCard name="Dana Reyes" role="r" href={evil} meta={['m']} />
      <SettingsCard tone="danger" variant="filled" title="Delete" control={<b />} />
      <ListCard
        title="Orders"
        items={[
          { id: 'a', title: 'A', href: evil },
          { id: 'b', title: 'B' },
        ]}
        seeAll={{ label: 'All', href: evil }}
      />
      <ListCard title="Empty" items={[]} />
    </>,
  ),
  looks: renderToString(
    <>
      <Tabs variant="pills">
        <TabList aria-label="t">
          <Tab id="a">A</Tab>
        </TabList>
        <TabPanel id="a">a</TabPanel>
      </Tabs>
      <Table aria-label="t" density="compact">
        <TableHeader>
          <Column isRowHeader>A</Column>
        </TableHeader>
        <TableBody>
          <Row id="a">
            <Cell>a</Cell>
          </Row>
        </TableBody>
      </Table>
      <EmptyState size="page" title="Nothing" />
    </>,
  ),
  collapsed: renderToString(
    <AppShell
      collapsible
      collapsed
      navVariant="inset"
      header={<AppHeader brand={{ name: 'Acme' }} />}
      nav={
        <SideNav
          currentHref="#b"
          header={<b>full</b>}
          headerCompact={<b>K</b>}
          items={[
            { id: 'a', label: 'A', href: evil, badge: '3' },
            { id: 'g', label: 'G', children: [{ id: 'b', label: 'B', href: '#b' }] },
          ]}
        />
      }
      bottomNav={<BottomNav items={[{ id: 'a', label: 'A', href: '#a', icon: <b /> }]} more="Menu" />}
    >
      x
    </AppShell>,
  ),
  pageHeader: renderToString(
    <PageHeader
      title="Orders"
      actions={<b />}
      tabs={[
        { id: 'a', label: 'A', href: evil },
        { id: 'b', label: 'B', href: '/b', count: 2 },
      ]}
      currentHref="/b"
    />,
  ),
  settings: renderToString(
    <>
      <SettingsSection id="profile" title="Profile">
        x
      </SettingsSection>
      <SaveBar dirty={false} onDiscard={() => {}} formId="f" />
    </>,
  ),
}

describe('wave 3 on the server', () => {
  it('renders every new part to HTML without throwing', () => {
    for (const [name, out] of Object.entries(wave3)) expect(out.length, name).toBeGreaterThan(20)
  })

  it('adds no inline style', () => {
    const byPart = Object.fromEntries(
      Object.entries(wave3)
        .map(([name, out]) => [name, styleProperties(out)] as const)
        .filter(([, p]) => p.length),
    )
    // the tree and table levels are wave 1's; the new parts add none (ADR-013)
    expect(byPart).toEqual({ collapsed: ['--tree-item-level', 'display'], looks: ['--table-row-level'] })
  })

  it('never writes a javascript: URL that runs', () => {
    for (const [name, out] of Object.entries(wave3)) expect(out, name).not.toMatch(/javascript:alert/)
  })

  it('draws a folded menu right in the first HTML, with no tooltip yet', () => {
    expect(wave3.collapsed).toMatch(/data-slot="app-sidebar"[^>]*data-collapsed="true"/)
    expect(wave3.collapsed).toContain('aria-expanded="false"')
    expect(wave3.collapsed).toContain('Expand menu')
    expect(wave3.collapsed).not.toContain('role="tooltip"')
    // the phone's tab bar height, for SaveBar
    expect(wave3.collapsed).toContain('max-md:[--bottom-nav:calc(4rem+env(safe-area-inset-bottom))]')
  })

  it('keeps a clean SaveBar out of the page and its status empty', () => {
    expect(wave3.settings).toMatch(/data-slot="save-bar"[^>]*hidden=""/)
    expect(wave3.settings).toMatch(/role="status"[^>]*><\/div>/)
    expect(wave3.pageHeader).toContain('aria-current="page"')
  })
})

const photo4 = { src: '/p.jpg', width: 1600, height: 900, alt: 'A bench' }
const wave4 = {
  heroes: renderToString(
    <>
      <SplitHero
        title="T"
        lead="l"
        side="left"
        visual={<img src="/p.jpg" alt="p" />}
        actions={<a href={evil}>a</a>}
      />
      <CentredHero title="T" visual={<img src="/s.png" alt="s" />} />
      <CentredHero id="t2" title="T" />
      <PhotoHero id="t3" calm="centre" title="T" photo={photo4} />
    </>,
  ),
  signup: renderToString(
    <>
      <SignupForm action={evil} note="n" />
      <SignupForm action={async () => {}} message="Thanks" tone="success" />
    </>,
  ),
  video: renderToString(
    <>
      <VideoFrame
        src={evil}
        poster="/poster.jpg"
        title="Tour"
        captions={{ src: '/t.vtt', srclang: 'en', label: 'English' }}
      />
      <VideoFrame src="/loop.webm" poster="/loop.jpg" title="Loop" loop />
    </>,
  ),
  header: renderToString(
    <>
      <SiteHeader
        over
        brand={{ name: 'B' }}
        items={[
          {
            label: 'Shop',
            href: '/shop',
            menu: { columns: [], cards: [{ title: 'Gifts', description: 'd', href: evil }] },
          },
        ]}
      />
      <AnnouncementBar link={{ label: 'More', href: evil }} onDismiss={() => {}}>
        News
      </AnnouncementBar>
      <AnnouncementBar tone="plain">News</AnnouncementBar>
    </>,
  ),
  sections: renderToString(
    <>
      <SectionHead id="h" title="T" align="centre" aside={<a href="#a">a</a>} />
      <FeatureGrid layout="list" items={[{ id: 'a', title: 'A', href: evil }]} />
      <FeatureRows items={[{ id: 'a', title: 'A', visual: <img src="/p.jpg" alt="p" /> }]} start="text" />
      <FigureBand items={[{ id: 'a', value: '1', label: 'one' }]} />
      <Steps variant="line" items={[{ id: '1', title: 'One' }]} />
      <Quote
        variant="pull"
        text="q"
        name="n"
        cite={evil}
        logo={<img src="/l.svg" alt="L" />}
        figure={{ value: '1', label: 'l' }}
      />
      <QuoteRow
        items={[
          { id: 'a', text: 'q', name: 'n', cite: evil },
          { id: 'b', text: 'q', name: 'm', photo: photo4 },
        ]}
      />
    </>,
  ),
  closing: renderToString(
    <>
      <Closing id="c1" ground="brand" title="T" brand={{ name: 'B' }} action={{ label: 'Go', href: evil }} />
      <Closing id="c2" title="T" brand={{ name: 'B' }} photo={photo4} aside={<p>form</p>} />
      <Closing
        id="c3"
        title="T"
        brand={{ name: 'B' }}
        footerVariant="minimal"
        links={[{ label: 'L', href: evil }]}
      />
      <ActionBand title="T" ground="brand" actions={<a href="#b">b</a>} />
    </>,
  ),
}

describe('wave 4 on the server', () => {
  it('renders every new part to HTML without throwing', () => {
    for (const [name, out] of Object.entries(wave4)) expect(out.length, name).toBeGreaterThan(20)
  })

  it('adds no inline style', () => {
    const byPart = Object.fromEntries(
      Object.entries(wave4)
        .map(([name, out]) => [name, styleProperties(out)] as const)
        .filter(([, p]) => p.length),
    )
    expect(byPart).toEqual({})
  })

  it('never writes a javascript: URL that runs', () => {
    for (const [name, out] of Object.entries(wave4)) expect(out, name).not.toMatch(/javascript:alert/)
  })

  it('draws the see-through header, the bar and the heroes right in the first HTML', () => {
    expect(wave4.header).toMatch(/data-slot="site-header"[^>]*data-over="true"/)
    expect(wave4.header).toContain('data-slot="announcement-bar"')
    expect(wave4.heroes).toContain('data-hero="split"')
    expect(wave4.heroes).toContain('data-hero="centred"')
    expect(wave4.heroes).toContain('data-hero="photo"')
    // the video waits for a press: nothing loads before it
    expect(wave4.video).toContain('preload="none"')
    expect(wave4.video).not.toMatch(/<video[^>]*controls/)
  })
})

const wave5 = {
  pricing: renderToString(
    <Pricing
      id="plans"
      billing={{ note: 'Two months free' }}
      plans={[
        {
          id: 'team',
          name: 'Team',
          price: '€12',
          yearly: { price: '€120', href: evil },
          features: ['f'],
          action: { label: 'Start', href: evil },
        },
      ]}
    />,
  ),
  faq: renderToString(
    <>
      <FAQ layout="columns" items={[{ id: 'a', question: 'Q', answer: 'A' }]} />
      <FAQ items={[{ id: 'b', question: 'Q', answer: 'A' }]} aside={<a href={evil}>Write to us</a>} />
    </>,
  ),
  people: renderToString(
    <>
      <LogoRow variant="wall" logos={[{ name: 'K', logo: '/k.svg', href: evil }]} />
      <PeopleRow
        people={[{ id: 'p', name: 'P', role: 'r', photo: photo4, href: evil, bio: 'Cuts the boards.' }]}
      />
    </>,
  ),
  gallery: renderToString(
    <>
      <Gallery
        photos={[
          { id: 'a', ...photo4, full: evil },
          { id: 'b', ...photo4, full: '/b.jpg' },
        ]}
      />
      <Gallery layout="mosaic" photos={[{ id: 'c', ...photo4, full: '/c.jpg' }]} />
    </>,
  ),
  contact: renderToString(
    <>
      <ContactDetails
        ways={[
          { id: 'e', label: 'Email', value: 'hello@b.example', href: evil },
          {
            id: 'w',
            label: 'Workshop',
            value: 'Telliskivi',
            link: { label: 'Map', href: evil, external: true },
          },
        ]}
      />
      <ContactForm action={evil} />
      <ContactForm
        action={async () => {}}
        message="One field needs another look."
        tone="danger"
        errors={{ email: 'Use your full address' }}
        defaultValues={{ name: 'Ann', email: 'ann@b' }}
      />
    </>,
  ),
  notFound: renderToString(
    <NotFound
      title="We can’t find that page"
      actions={<a href={evil}>Home</a>}
      links={[{ label: 'Boards', href: evil }]}
    />,
  ),
}

describe('wave 5 on the server', () => {
  it('renders every new part to HTML without throwing', () => {
    for (const [name, out] of Object.entries(wave5)) expect(out.length, name).toBeGreaterThan(20)
  })

  it('adds no inline style', () => {
    const byPart = Object.fromEntries(
      Object.entries(wave5)
        .map(([name, out]) => [name, styleProperties(out)] as const)
        .filter(([, p]) => p.length),
    )
    expect(byPart).toEqual({})
  })

  it('never writes a javascript: URL that runs', () => {
    for (const [name, out] of Object.entries(wave5)) expect(out, name).not.toMatch(/javascript:alert/)
  })

  it('draws the switch, the gallery links and the form answer right in the first HTML', () => {
    // monthly is checked before any script runs, and both prices are in the HTML for the CSS rule
    expect(wave5.pricing).toMatch(/<input[^>]*data-billing="monthly"[^>]*checked=""/)
    expect(wave5.pricing).toContain('data-period="monthly"')
    expect(wave5.pricing).toContain('data-period="yearly"')
    // every photo is a link to its full image; the dialog is not in the page until a press
    expect(wave5.gallery).toContain('href="/b.jpg"')
    expect(wave5.gallery).not.toContain('role="dialog"')
    // a failed send arrives with the error, the refilled value and the alert
    expect(wave5.contact).toContain('aria-invalid="true"')
    expect(wave5.contact).toContain('value="ann@b"')
    expect(wave5.contact).toContain('role="alert"')
    expect(wave5.notFound.match(/<h1/g)).toHaveLength(1)
  })
})

const wave6 = {
  blog: renderToString(
    <>
      <PostList
        featured
        posts={[
          { id: 'a', title: 'A', href: evil, date: '2027-03-12', tag: 'Notes', photo: photo4, excerpt: 'E' },
          { id: 'b', title: 'B', href: '/b', date: 'Spring' },
        ]}
      />
      <PostList layout="rows" posts={[{ id: 'c', title: 'C', href: evil, date: '2027-03-12' }]} />
      <ArticleHeader
        title="T"
        lead="L"
        tag={{ label: 'Notes', href: evil }}
        author={{ name: 'Ann', href: evil, photo: { src: '/a.jpg', width: 80, height: 80, alt: '' } }}
        date="2027-03-12"
        readingTime="6 min read"
        photo={photo4}
      />
    </>,
  ),
  prose: renderToString(
    <Prose>
      <h2 id="a">A</h2>
      <p>
        Read <a href={evil}>this</a>.
      </p>
    </Prose>,
  ),
  onThisPage: renderToString(
    <OnThisPage
      items={[
        { id: 'a', label: 'A' },
        { id: 'b', label: 'B', level: 3 },
      ]}
    />,
  ),
  cookie: renderToString(
    <>
      <CookieBar action={evil} policy={{ label: 'Cookie policy', href: evil }}>
        We use cookies.
      </CookieBar>
      <CookieBar action={async () => {}}>We use cookies.</CookieBar>
    </>,
  ),
  work: renderToString(
    <>
      <TagFilter
        all={{ label: 'All work', href: evil }}
        tags={[{ id: 'web', label: 'Web', href: evil, count: 2 }]}
        current="web"
      />
      <ProjectGrid featured projects={[{ id: 'p', title: 'P', href: evil, tags: ['Web'], photo: photo4 }]} />
      <ProjectGrid projects={[]} empty="None yet." />
      <CaseHeader
        client="C"
        title="T"
        facts={[{ id: 'y', label: 'Year', value: '2026' }]}
        figures={[{ id: 'f', value: '3×', label: 'orders' }]}
        photo={photo4}
      />
    </>,
  ),
  events: renderToString(
    <>
      <EventList
        timeZone="Europe/Tallinn"
        events={[
          {
            id: 'e',
            title: 'E',
            href: evil,
            start: '2027-03-25T16:00:00Z',
            end: '2027-03-25T18:00:00Z',
            place: 'Tartu',
            action: { label: 'Book', href: evil },
          },
        ]}
      />
      <OpenRoles teams={[{ id: 't', name: 'Shop', roles: [{ id: 'r', title: 'R', href: evil }] }]} />
    </>,
  ),
}

describe('wave 6 on the server', () => {
  it('renders every new part to HTML without throwing', () => {
    for (const [name, out] of Object.entries(wave6)) expect(out.length, name).toBeGreaterThan(20)
  })

  it('adds no inline style, the covers included', () => {
    const byPart = Object.fromEntries(
      Object.entries(wave6)
        .map(([name, out]) => [name, styleProperties(out)] as const)
        .filter(([, p]) => p.length),
    )
    expect(byPart).toEqual({})
  })

  it('never writes a javascript: URL that runs', () => {
    for (const [name, out] of Object.entries(wave6)) expect(out, name).not.toMatch(/javascript:alert/)
  })

  it('draws the current tag, the dates, the consent form and a closed contents list right in the first HTML', () => {
    // the current tag is marked before any script runs
    expect(wave6.work).toMatch(/aria-current="page"[^>]*>Web/)
    expect(wave6.work.match(/aria-current=/g)).toHaveLength(1)
    expect(wave6.work).toContain('data-empty=""')
    // a moment shown in the venue's zone, whatever the server's own zone
    expect(wave6.events).toMatch(/<time[^>]*dateTime="2027-03-25T16:00:00Z"/)
    expect(wave6.events).toMatch(/25 March 2027, 18:00\s*–\s*20:00/)
    // the consent form posts two choices with no script at all
    expect(wave6.cookie).toMatch(/<form[^>]*method="post"/)
    expect(wave6.cookie.match(/value="accepted"[^>]*name="consent"/g)).toHaveLength(2)
    expect(wave6.cookie.match(/value="rejected"[^>]*name="consent"/g)).toHaveLength(2)
    // no heading is marked until the page has scrolled; the phone's list starts folded
    expect(wave6.onThisPage).not.toContain('aria-current')
    expect(wave6.onThisPage).not.toMatch(/<details[^>]*open/)
    expect(wave6.onThisPage).toContain('href="#a"')
    // each header is its page's one h1
    expect(wave6.blog.match(/<h1/g)).toHaveLength(1)
    expect(wave6.work.match(/<h1/g)).toHaveLength(1)
  })
})

const wave7 = {
  dateField: renderToString(<DateField label="Date" name="d" defaultValue="2027-03-12" />),
  timeField: renderToString(<TimeField label="Time" name="t" defaultValue="09:30" />),
  datePicker: renderToString(<DatePicker label="Delivery" name="d" defaultValue="2027-03-12" />),
  dateRangePicker: renderToString(
    <DateRangePicker
      label="Stay"
      startName="a"
      endName="b"
      defaultValue={{ start: '2027-06-10', end: '2027-06-13' }}
    />,
  ),
  calendar: renderToString(<Calendar aria-label="Day" defaultValue="2027-03-12" today="2027-03-10" />),
  rangeCalendar: renderToString(
    <RangeCalendar
      aria-label="Days"
      defaultValue={{ start: '2027-06-10', end: '2027-06-13' }}
      visibleMonths={2}
    />,
  ),
  timeSlots: renderToString(
    <TimeSlots label="Times" name="time" slots={['09:00', { time: '10:00', taken: true }]} />,
  ),
}

describe('wave 7 on the server', () => {
  it('writes plain spaces in dates and times, as browsers do, so the page hydrates', () => {
    // Node's ICU puts U+202F before "PM" and U+2009 round a range's dash; Chromium writes plain ones
    const twelveHour = renderToString(<TimeField label="Time" name="t" defaultValue="15:30" locale="en-US" />)
    expect(twelveHour).toContain('PM')
    const events = renderToString(
      <EventCalendar
        events={[{ id: 'm', title: 'Market', start: '2027-06-07T15:30', end: '2027-06-08T17:00' }]}
        defaultMonth="2027-06"
        today="2027-06-01"
        timeZone="UTC"
        locale="en-US"
      />,
    )
    for (const [name, out] of Object.entries({ ...wave7, twelveHour, events }))
      expect(out, name).not.toMatch(/[\u2009\u202f]/)
  })

  it('renders every new part to HTML without throwing', () => {
    for (const [name, out] of Object.entries(wave7)) expect(out.length, name).toBeGreaterThan(20)
  })

  it('writes only the inline styles the README names: React Aria’s hidden inputs and segments', () => {
    // hidden inputs (as in Checkbox), the hidden autofill input's top and left, each segment's caret
    // colour and bidi isolation
    const allowed = new Set([
      'border',
      'clip',
      'clip-path',
      'height',
      'margin',
      'overflow',
      'padding',
      'position',
      'white-space',
      'width',
      'top',
      'left',
      'caret-color',
      'unicode-bidi',
    ])
    for (const [name, out] of Object.entries(wave7))
      expect(
        styleProperties(out).filter((p) => !allowed.has(p)),
        name,
      ).toEqual([])
    // the calendars' still months and the slots write none
    for (const name of ['calendar', 'rangeCalendar'] as const)
      expect(styleProperties(wave7[name]), name).toEqual([])
  })

  it('puts the ISO strings in the first HTML and draws the calendars as still, hidden months', () => {
    expect(wave7.dateField).toMatch(/<input type="hidden" name="d" value="2027-03-12"/)
    expect(wave7.timeField).toMatch(/<input type="hidden" name="t" value="09:30"/)
    expect(wave7.dateRangePicker).toMatch(/name="a" value="2027-06-10"/)
    expect(wave7.dateRangePicker).toMatch(/name="b" value="2027-06-13"/)
    for (const out of [wave7.calendar, wave7.rangeCalendar]) {
      expect(out).toContain('data-preview')
      expect(out).toContain('aria-hidden="true"')
      expect(out).not.toContain('role="grid"')
    }
    expect(wave7.calendar).toContain('March 2027')
    expect(wave7.rangeCalendar).toContain('June – July 2027')
    // the picker's calendar is not in the page until it opens
    expect(wave7.datePicker).not.toContain('role="grid"')
    expect(wave7.timeSlots).toContain('value="09:00"')
  })
})

const market = {
  title: 'Spring market',
  start: '2027-04-17T10:00',
  end: '2027-04-17T17:00',
  timeZone: 'Europe/Tallinn',
}
const wave7Batch2 = {
  addToCalendar: renderToString(<AddToCalendar event={{ ...market, url: evil }} icsUrl={evil} />),
  addToCalendarFile: renderToString(<AddToCalendar event={market} />),
  eventHeader: renderToString(
    <EventHeader
      title="Spring market"
      start={market.start}
      end={market.end}
      timeZone={market.timeZone}
      place="Telliskivi, Tallinn"
      action={{ label: 'Get a ticket', href: evil }}
      calendar={{ url: evil }}
    />,
  ),
  schedule: renderToString(
    <Schedule
      timeZone="Europe/Tallinn"
      tracks={[
        { id: 'a', name: 'Main hall' },
        { id: 'b', name: 'Studio' },
      ]}
      sessions={[
        { id: '1', title: 'Welcome', start: '2027-04-17T09:30', end: '2027-04-17T10:00', track: 'all' },
        {
          id: '2',
          title: 'Type',
          start: '2027-04-17T10:00',
          end: '2027-04-17T11:00',
          track: 'a',
          href: evil,
        },
        { id: '3', title: 'Clay', start: '2027-04-17T10:00', end: '2027-04-17T11:30', track: 'b' },
      ]}
    />,
  ),
  zoneNote: renderToString(<ZoneNote timeZone="Europe/Tallinn" />),
  contactForm: renderToString(<ContactForm action="/contact" honeypot="website" />),
  eventCalendar: renderToString(
    <EventCalendar
      timeZone="Europe/Tallinn"
      today="2027-03-10"
      events={[{ id: 'e', title: 'Glaze night', start: '2027-03-12T18:00', href: evil }]}
    />,
  ),
  booking: renderToString(
    <Booking
      action="/book"
      timeZone="Europe/Tallinn"
      today="2027-03-10"
      honeypot="website"
      availability={[{ date: '2027-03-11', slots: ['10:00', '11:30'] }]}
    />,
  ),
}

describe('wave 7, batch 2 on the server', () => {
  it('renders every new part to HTML without throwing; the zone note waits for the browser', () => {
    for (const [name, out] of Object.entries(wave7Batch2))
      if (name !== 'zoneNote') expect(out.length, name).toBeGreaterThan(20)
    expect(wave7Batch2.zoneNote).toBe('')
    for (const out of [wave7Batch2.eventHeader, wave7Batch2.schedule, wave7Batch2.booking])
      expect(out).not.toContain('zone-note')
  })

  it('never writes a javascript: URL that runs', () => {
    for (const [name, out] of Object.entries(wave7Batch2)) expect(out, name).not.toMatch(/javascript:alert/)
  })

  it('writes no inline style but React Aria’s hidden inputs and segments', () => {
    const allowed = new Set([
      'border',
      'clip',
      'clip-path',
      'height',
      'margin',
      'overflow',
      'padding',
      'position',
      'white-space',
      'width',
      'top',
      'left',
      'caret-color',
      'unicode-bidi',
    ])
    for (const [name, out] of Object.entries(wave7Batch2))
      expect(
        styleProperties(out).filter((p) => !allowed.has(p)),
        name,
      ).toEqual([])
    // the site parts and the calendars' still months write none at all
    for (const name of ['addToCalendar', 'eventHeader', 'schedule', 'eventCalendar'] as const)
      expect(styleProperties(wave7Batch2[name]), name).toEqual([])
  })

  it('works before the page’s script: the calendar links, the schedule grid, the booking’s first day', () => {
    // Add to calendar: a closed <details> of plain links, the file built into the page
    expect(wave7Batch2.addToCalendar).toMatch(/<details[^>]*data-slot="add-to-calendar"/)
    expect(wave7Batch2.addToCalendar).not.toMatch(/<details[^>]*open/)
    expect(wave7Batch2.addToCalendarFile).toContain('href="data:text/calendar;charset=utf-8,')
    expect(wave7Batch2.addToCalendarFile).toContain('download="spring-market.ics"')
    expect(wave7Batch2.addToCalendar).toContain('https://calendar.google.com/calendar/render?')
    // the schedule's grid is set by attributes
    expect(wave7Batch2.schedule).toContain('data-tracks="2"')
    expect(wave7Batch2.schedule).toMatch(/data-row-start="3" data-row-end="4" data-track="2"/)
    // one h1 in the event header
    expect(wave7Batch2.eventHeader.match(/<h1/g)).toHaveLength(1)
    // the booking: the first free day posted from the first HTML; the calendars still months
    expect(wave7Batch2.booking).toMatch(/<input type="hidden" name="date" value="2027-03-11"/)
    expect(wave7Batch2.booking).toMatch(/<input type="hidden" name="timeZone" value="Europe\/Tallinn"/)
    expect(wave7Batch2.booking).toContain('name="website"')
    expect(wave7Batch2.contactForm).toContain('name="website"')
    for (const out of [wave7Batch2.booking, wave7Batch2.eventCalendar]) {
      expect(out).toContain('data-preview')
      expect(out).not.toContain('role="grid"')
    }
  })
})

const wave8Batch1 = {
  fileUpload: renderToString(
    <FileUpload label="Floor plans" name="plans" multiple accept={['application/pdf']} isRequired />,
  ),
  tagInput: renderToString(<TagInput label="Skills" name="skills" defaultValue={['wheel', 'kiln']} />),
  tagSuggestions: renderToString(
    <TagInput label="Towns" name="towns" suggestions={['Tartu', 'Tallinn']} defaultValue={['Tartu']} />,
  ),
  colorField: renderToString(
    <ColorField label="Brand colour" name="brand" defaultValue="#1F6FEB" swatches={['#1f6feb', '#2da44e']} />,
  ),
  wizard: renderToString(
    <form>
      <Wizard aria-label="Open a shop">
        <WizardStepList>
          <WizardStep id="shop">Shop</WizardStep>
          <WizardStep id="pay">Payments</WizardStep>
        </WizardStepList>
        <WizardPanels>
          <WizardPanel id="shop">
            <input name="shop" defaultValue="Savi" />
          </WizardPanel>
          <WizardPanel id="pay">
            <input name="account" defaultValue="EE00" />
          </WizardPanel>
        </WizardPanels>
        <WizardButtons />
      </Wizard>
    </form>,
  ),
  progressList: renderToString(
    <ProgressList aria-label="Order" currentStep="b">
      <ProgressListItem id="a" title="Placed" />
      <ProgressListItem id="b" title="Packed" />
    </ProgressList>,
  ),
}

describe('wave 8 batch 1 on the server', () => {
  it('posts from the first HTML: tags, the colour as #rrggbb, every wizard step', () => {
    expect(wave8Batch1.tagInput.match(/<input type="hidden" name="skills"/g)).toHaveLength(2)
    expect(wave8Batch1.tagSuggestions).toMatch(/<input type="hidden" name="towns" value="Tartu"/)
    expect(wave8Batch1.colorField).toMatch(/<input type="hidden" name="brand" value="#1f6feb"/)
    const fileInput = wave8Batch1.fileUpload.match(/<input type="file"[^>]*name="plans"[^>]*>/)?.[0] ?? ''
    // until the script runs, the named input is the field itself (ADR-026): shown, with accept
    for (const attr of ['multiple=""', 'required=""', 'accept="application/pdf"'])
      expect(fileInput).toContain(attr)
    expect(fileInput).not.toContain('hidden=""')
    expect(wave8Batch1.fileUpload).not.toContain('data-slot="file-upload-drop"')
    expect(wave8Batch1.wizard).toContain('name="shop"')
    expect(wave8Batch1.wizard).toContain('name="account"')
    expect(wave8Batch1.progressList).toContain('aria-current="step"')
  })

  it('writes only the inline styles the README lists', () => {
    const allowed = new Set([
      // React Aria's hidden inputs and buttons (FileTrigger, DropZone)
      'border',
      'clip',
      'clip-path',
      'height',
      'margin',
      'overflow',
      'padding',
      'position',
      'white-space',
      'width',
      'display',
      // ColorSwatch's colour, kept in forced-colours mode
      'background-color',
      'forced-color-adjust',
      // the wizard's panels (React Aria's TabPanels, for size transitions)
      '--tab-panel-width',
      '--tab-panel-height',
    ])
    for (const [name, out] of Object.entries(wave8Batch1))
      expect(
        styleProperties(out).filter((p) => !allowed.has(p)),
        name,
      ).toEqual([])
    // React Aria's tag cells are display: contents; the progress list writes none
    expect(styleProperties(wave8Batch1.tagInput)).toEqual(['display'])
    expect(styleProperties(wave8Batch1.progressList)).toEqual([])
  })
})

type Job = { id: string; name: string; town: string; total: number }
const jobs: Job[] = Array.from({ length: 120 }, (_, i) => ({
  id: `j${i}`,
  name: `Job ${i}`,
  town: ['Tartu', 'Pärnu', 'Narva'][i % 3] as string,
  total: (i * 37) % 400,
}))
const jobColumns: DataTableColumn<Job>[] = [
  { id: 'name', label: 'Job', sortable: true, isRowHeader: true },
  { id: 'town', label: 'Town', sortable: true },
  { id: 'total', label: 'Total', align: 'end' },
]

const wave8Batch2 = {
  list: renderToString(
    <ListView aria-label="Jobs" selectionMode="multiple" onReorder={() => {}}>
      <ListViewItem id="a" title="Glaze the cups" description="Tartu" />
      <ListViewItem id="b" title="Plan.pdf" href="/files/plan" />
    </ListView>,
  ),
  longList: renderToString(
    <ListView aria-label="Feed" items={jobs} height={440}>
      {(job) => <ListViewItem title={job.name} />}
    </ListView>,
  ),
  tree: renderToString(
    <Tree aria-label="Folders" defaultExpandedKeys={['shop']} onReorder={() => {}}>
      <TreeItem id="shop" title="Shop" description="2 items">
        <TreeItem id="cups" title="Cups" />
        <TreeItem id="bowls" title="Bowls" />
      </TreeItem>
      <TreeItem id="readme" title="Read me" />
    </Tree>,
  ),
  table: renderToString(
    <DataTable
      aria-label="Jobs"
      columns={jobColumns}
      rows={jobs.slice(0, 5)}
      searchable
      selectionMode="multiple"
    />,
  ),
  longTable: renderToString(
    <DataTable aria-label="All jobs" columns={jobColumns} rows={jobs} height={480} resizableColumns />,
  ),
  // rows open their own links, so a link from data must not reach them
  links: renderToString(
    <>
      <ListView aria-label="Files">
        <ListViewItem id="e" title="E" href={evil} />
      </ListView>
      <Tree aria-label="Folders">
        <TreeItem id="e" title="E" href={evil} />
      </Tree>
      <DataTable aria-label="Jobs" columns={jobColumns} rows={jobs.slice(0, 2)} rowHref={() => evil} />
      <DataTable aria-label="All jobs" columns={jobColumns} rows={jobs} height={480} rowHref={() => evil} />
    </>,
  ),
}

describe('wave 8 batch 2 on the server', () => {
  it('sends the rows in the first HTML, the long views only their first screen', () => {
    expect(wave8Batch2.list).toContain('Glaze the cups')
    expect(wave8Batch2.list).toContain('href="/files/plan"')
    expect(wave8Batch2.list.match(/role="row"/g)).toHaveLength(2)
    expect(wave8Batch2.longList.match(/role="row"/g)).toHaveLength(11)
    expect(wave8Batch2.longList).toContain('--list-height:440px')
    expect(wave8Batch2.tree).toContain('Cups')
    expect(wave8Batch2.tree).toContain('aria-expanded="true"')
    expect(wave8Batch2.table).toContain('5 rows')
    expect(wave8Batch2.table).toContain('Job 4')
    expect(wave8Batch2.longTable.match(/<tr/g)).toHaveLength(12)
    expect(wave8Batch2.longTable).toContain('--table-height:480px')
  })

  it('never writes a javascript: URL that runs', () => {
    expect(wave8Batch2.links.match(/role="row"/g)?.length).toBeGreaterThan(4)
    for (const [name, out] of Object.entries(wave8Batch2)) expect(out, name).not.toMatch(/javascript:alert/)
  })

  it('writes only the inline styles the README lists', () => {
    const allowed = new Set([
      // the long views' heights; React Aria's row levels
      '--list-height',
      '--table-height',
      '--tree-item-level',
      '--table-row-level',
      // React Aria's hidden inputs (selection checkboxes, column resizers)
      'border',
      'clip',
      'clip-path',
      'height',
      'margin',
      'overflow',
      'padding',
      'position',
      'white-space',
      'width',
      // React Aria's resizable table and its handles
      'table-layout',
      'touch-action',
      'display',
    ])
    const seen = new Set<string>()
    for (const [name, out] of Object.entries(wave8Batch2)) {
      const props = styleProperties(out)
      for (const p of props) seen.add(p)
      expect(
        props.filter((p) => !allowed.has(p)),
        name,
      ).toEqual([])
    }
    expect([...seen].sort()).toMatchInlineSnapshot(`
      [
        "--list-height",
        "--table-height",
        "--table-row-level",
        "--tree-item-level",
        "border",
        "clip",
        "clip-path",
        "display",
        "height",
        "margin",
        "overflow",
        "padding",
        "position",
        "table-layout",
        "touch-action",
        "white-space",
        "width",
      ]
    `)
  })
})

const wave8Batch3 = {
  toolbar: renderToString(
    <Toolbar aria-label="Text" overflow="menu">
      <ToolbarAction id="undo" label="Undo" icon={<svg />} />
      <ToolbarSeparator />
      <ToolbarAction id="bold" label="Bold" icon={<svg />} isSelected={false} />
      <ToolbarAction id="publish" label="Publish" keep />
    </Toolbar>,
  ),
  hoverCard: renderToString(
    <HoverCardTrigger>
      <TextLink href="/people/liis">Liis Tamm</TextLink>
      <HoverCard>Packing, Tartu</HoverCard>
    </HoverCardTrigger>,
  ),
  sheet: renderToString(
    <SheetTrigger>
      <Button>Filters</Button>
      <Sheet title="Filter orders">Tartu</Sheet>
    </SheetTrigger>,
  ),
  openSheet: renderToString(
    <Sheet title="Filter orders" defaultOpen>
      Tartu
    </Sheet>,
  ),
  shell: renderToString(
    <AppShell
      header={
        <header>
          <InspectorButton />
        </header>
      }
      nav={<nav aria-label="Main">Menu</nav>}
      inspector={<p>Order 1023</p>}
      inspectorLabel="Order details"
      defaultInspectorOpen
      defaultInspectorWidth={400}
    >
      Orders
    </AppShell>,
  ),
}

describe('wave 8 batch 3 on the server', () => {
  it('sends every toolbar action, the overlays only their triggers, and the open inspector column', () => {
    for (const label of ['Undo', 'Bold', 'Publish']) expect(wave8Batch3.toolbar).toContain(label)
    expect(wave8Batch3.toolbar).not.toContain(' hidden=')
    expect(wave8Batch3.hoverCard).toContain('href="/people/liis"')
    expect(wave8Batch3.hoverCard).not.toContain('Packing')
    expect(wave8Batch3.sheet).toContain('Filters')
    expect(wave8Batch3.sheet).not.toContain('Filter orders')
    expect(wave8Batch3.openSheet).toBe('')
    expect(wave8Batch3.shell).toContain('data-slot="app-inspector"')
    expect(wave8Batch3.shell).toContain('aria-label="Resize Order details"')
    expect(wave8Batch3.shell).toContain('aria-expanded="true"')
  })

  it('writes only the inline styles the README lists', () => {
    const allowed = new Set([
      // the open inspector's width
      '--inspector-w',
      // React Aria's hover card trigger: no long-press callout or drag on touch screens
      '-webkit-touch-callout',
      '-webkit-user-drag',
    ])
    const seen = new Set<string>()
    for (const [name, out] of Object.entries(wave8Batch3)) {
      const props = styleProperties(out)
      for (const p of props) seen.add(p)
      expect(
        props.filter((p) => !allowed.has(p)),
        name,
      ).toEqual([])
    }
    expect(wave8Batch3.shell).toContain('--inspector-w:400px')
    expect(wave8Batch3.hoverCard).toContain('-webkit-touch-callout:none')
    expect([...seen].sort()).toEqual(['--inspector-w', '-webkit-touch-callout', '-webkit-user-drag'])
  })
})

const shopPhoto = { src: '/mug.jpg', alt: '', width: 1200, height: 1500 }
const wave9 = {
  price: renderToString(<Price price="€24.00" was="€30.00" />),
  rating: renderToString(<Rating value={4.6} count={128} source="Google" href={evil} />),
  grid: renderToString(
    <ProductGrid
      products={[
        {
          id: 'mug',
          href: evil,
          name: 'Mug',
          photo: shopPhoto,
          price: '€24.00',
          was: '€30.00',
          badges: ['Sale'],
          rating: { value: 4.6, count: 128, source: 'Google' },
          swatches: [{ color: '#8a9a5b', label: 'Sage' }],
        },
      ]}
    />,
  ),
  summary: renderToString(
    <OrderSummary
      rows={[{ label: 'Subtotal', value: '€72.00' }]}
      total={{ label: 'Total', value: '€72.00' }}
      checkout={{ label: 'Go to checkout', href: evil }}
      code={{ action: '/cart/code', formFields: <input type="hidden" name="csrf" value="t" /> }}
    />,
  ),
  cartLink: renderToString(<CartLink href={evil} count={2} />),
  priceList: renderToString(
    <PriceList
      sections={[
        { id: 'a', title: 'Breakfast', items: [{ name: 'Porridge', price: '€6.50', marks: ['vg'] }] },
      ]}
      marks={[{ id: 'vg', short: 'VG', label: 'Vegan' }]}
    />,
  ),
  phone: renderToString(
    <AppFrame device="phone">
      <img src="/s.png" alt="An app" width={390} height={844} />
    </AppFrame>,
  ),
}

describe('wave 9 batch 1 on the server', () => {
  it('renders every part to HTML, with no inline style and no javascript: URL that runs', () => {
    for (const [name, out] of Object.entries(wave9)) {
      expect(out.length, name).toBeGreaterThan(20)
      expect(styleProperties(out), name).toEqual([])
      expect(out, name).not.toMatch(/javascript:alert/)
    }
  })

  it('sends the prices exactly, the rating’s sentence and a working code form', () => {
    expect(wave9.price).toContain('€30.00')
    expect(wave9.price).toContain('€24.00')
    expect(wave9.rating).toContain('4.6 out of 5 from 128 reviews on Google')
    expect(wave9.summary).toMatch(/<form[^>]*action="\/cart\/code"[^>]*method="post"/)
    expect(wave9.summary).toContain('name="code"')
    expect(wave9.summary).toContain('name="csrf"')
    expect(wave9.cartLink).toContain('Cart, 2 items')
    expect(wave9.priceList).toContain('Vegan')
  })
})

const wave9b = {
  ratingInput: renderToString(<RatingInput defaultValue={4} />),
  row: renderToString(
    <ScrollRow label="Photos">
      <img src="/a.jpg" alt="A" />
      <img src="/b.jpg" alt="B" />
    </ScrollRow>,
  ),
  beforeAfter: renderToString(
    <BeforeAfter label="Kitchen" before={shopPhoto} after={{ ...shopPhoto, alt: 'After' }} />,
  ),
  locations: renderToString(
    <Locations
      places={[
        {
          id: 'a',
          name: 'Kohvik',
          street: 'Rüütli',
          district: 'Pärnu',
          href: evil,
          mapUrl: evil,
          week: { mon: [['08:00', '18:00']] },
          timeZone: 'Europe/Tallinn',
        },
      ]}
    />,
  ),
}

describe('wave 9 batch 2 on the server', () => {
  it('renders every part, never a javascript: URL that runs, and no status or buttons that need the page to run', () => {
    for (const [name, out] of Object.entries(wave9b)) {
      expect(out.length, name).toBeGreaterThan(20)
      expect(out, name).not.toMatch(/javascript:alert/)
    }
    expect(wave9b.locations).not.toContain('Open now')
    expect(wave9b.row).not.toContain('<button')
    expect(wave9b.ratingInput.match(/type="radio"/g)).toHaveLength(5)
  })

  it('writes only the inline styles the README lists', () => {
    const allowed = new Set([
      // React Aria's hidden native inputs (radios, the slider's range input)
      ...[
        'border',
        'clip',
        'clip-path',
        'height',
        'margin',
        'overflow',
        'padding',
        'position',
        'width',
        'white-space',
      ],
      // the slider's track and thumb, and BeforeAfter's cut
      ...['left', 'transform', 'touch-action', '--split'],
    ])
    const seen = new Set<string>()
    for (const [name, out] of Object.entries(wave9b)) {
      const props = styleProperties(out)
      for (const p of props) seen.add(p)
      expect(
        props.filter((p) => !allowed.has(p)),
        name,
      ).toEqual([])
    }
    expect(styleProperties(wave9b.locations)).toEqual([])
    expect(styleProperties(wave9b.row)).toEqual([])
    expect(wave9b.beforeAfter).toContain('--split:50%')
    expect(wave9b.beforeAfter).toContain('touch-action:pan-y')
  })
})

describe('wave 9 batch 3 on the server', () => {
  const html = renderToString(
    <ProductHeader
      id="mug"
      name="Stoneware mug"
      price="€24.00"
      was="€30.00"
      rating={{ value: 4.8, count: 212, source: 'our customers', href: evil }}
      photos={[
        {
          id: 'a',
          src: '/a.jpg',
          full: evil,
          alt: 'The mug in sage',
          width: 1200,
          height: 1500,
          value: 'sage',
        },
        {
          id: 'b',
          src: '/b.jpg',
          full: '/b-large.jpg',
          alt: 'The mug from above',
          width: 1200,
          height: 1500,
        },
      ]}
      options={[
        {
          name: 'glaze',
          label: 'Glaze',
          kind: 'swatch',
          values: [{ id: 'sage', label: 'Sage', color: '#8a9a5b' }],
        },
        {
          name: 'size',
          label: 'Size',
          values: [
            { id: 's', label: 'S' },
            { id: 'l', label: 'L' },
          ],
        },
      ]}
      variants={[
        { id: 'sage-s', options: { glaze: 'sage', size: 's' }, left: 2 },
        { id: 'sage-l', options: { glaze: 'sage', size: 'l' }, soldOut: true },
      ]}
      action="/cart"
      formFields={<input type="hidden" name="csrf" value="t" />}
    />,
  )

  it('posts a working form before the script runs, never a javascript: URL that runs', () => {
    expect(html).not.toMatch(/javascript:alert/)
    expect(html).toMatch(/<form[^>]*action="\/cart"[^>]*method="post"/)
    for (const field of ['name="product"', 'name="csrf"', 'name="glaze"', 'name="size"', 'name="quantity"'])
      expect(html, field).toContain(field)
    expect(html).not.toContain('name="variant"')
    expect(html).toContain('Only 2 left')
  })

  it('writes only the inline styles the README lists: React Aria’s hidden radios', () => {
    const allowed = new Set([
      'border',
      'clip',
      'clip-path',
      'height',
      'margin',
      'overflow',
      'padding',
      'position',
      'width',
      'white-space',
    ])
    expect(styleProperties(html).filter((p) => !allowed.has(p))).toEqual([])
    // the swatch's colour is an SVG fill, not a style
    expect(html).toContain('fill="#8a9a5b"')
  })
})

describe('wave 9 review on the server', () => {
  const tracker = 'url(https://tracker.example/t.svg#g)'
  const swatches = [
    renderToString(
      <ProductGrid
        products={[
          {
            id: 'mug',
            href: '/mug',
            name: 'Mug',
            photo: shopPhoto,
            price: '€24.00',
            swatches: [
              { color: '#8a9a5b', label: 'Sage' },
              { color: tracker, label: 'Ink' },
              { color: 'u\\72 l(//tracker.example/t.svg#g)', label: 'Rust' },
            ],
          },
        ]}
      />,
    ),
    renderToString(
      <ProductHeader
        id="mug"
        name="Mug"
        price="€24.00"
        photos={[{ ...shopPhoto, id: 'a', full: '/a.jpg' }]}
        options={[
          {
            name: 'glaze',
            label: 'Glaze',
            kind: 'swatch',
            values: [
              { id: 'sage', label: 'Sage', color: '#8a9a5b' },
              { id: 'ink', label: 'Ink', color: tracker },
            ],
          },
        ]}
        action="/cart"
      />,
    ),
  ]

  it('draws a swatch colour that names a file (url) as an empty swatch, so nothing is fetched', () => {
    for (const html of swatches) {
      expect(html).toContain('fill="#8a9a5b"')
      expect(html).not.toMatch(/tracker\.example/)
      expect(html).toContain('fill="transparent"')
    }
  })

  it('never writes a javascript: URL that runs in the empty cart’s link', () => {
    const html = renderToString(<Cart lines={[]} action="/cart" shopHref={evil} />)
    expect(html).toContain('Back to the shop')
    expect(html).not.toMatch(/javascript:alert/)
  })
})

describe('wave 9 batch 4 on the server', () => {
  const html = renderToString(
    <Cart
      lines={[
        {
          id: 'l1',
          name: 'Mug',
          href: evil,
          photo: shopPhoto,
          options: ['Glaze: Sage'],
          price: '€24.00',
          total: '€48.00',
          quantity: 2,
        },
        { id: 'l2', name: 'Jug', price: '€32.00', quantity: 1, maxQuantity: 3 },
      ]}
      action="/cart"
      formFields={<input type="hidden" name="csrf" value="t" />}
      summary={
        <OrderSummary
          rows={[{ label: 'Subtotal', value: '€80.00' }]}
          total={{ label: 'Total', value: '€80.00' }}
        />
      }
    />,
  )

  it('posts a working form before the script runs, never a javascript: URL that runs', () => {
    expect(html).not.toMatch(/javascript:alert/)
    expect(html).toMatch(/<form[^>]*action="\/cart"[^>]*method="post"/)
    for (const field of ['name="line"', 'name="quantity"', 'name="remove"', 'name="intent"', 'name="csrf"'])
      expect(html, field).toContain(field)
    expect(html).toContain('Update cart')
  })

  it('writes no inline style', () => {
    expect(styleProperties(html)).toEqual([])
  })
})

const wave10 = {
  callout: renderToString(<Callout tone="warning">The kiln is hot.</Callout>),
  pager: renderToString(
    <PostPager previous={{ title: 'Glazes', href: evil }} next={{ title: 'Kilns', href: '/blog/kilns' }} />,
  ),
  changelog: renderToString(
    <Changelog
      entries={[{ version: '1.4.0', date: '2027-03-12', changes: [{ kind: 'added', text: 'Calendars.' }] }]}
    />,
  ),
  status: renderToString(
    <StatusBoard
      systems={[{ id: 'a', name: 'Booking', status: 'slow' }]}
      updated="2027-03-12T14:10:00Z"
      timeZone="Europe/Tallinn"
      incidents={[
        {
          id: 'i',
          title: 'Slow payments',
          status: 'monitoring',
          updates: [{ time: '2027-03-12T14:05:00Z', status: 'monitoring', text: 'Watching.' }],
        },
      ]}
      pastHref={evil}
    />,
  ),
  help: renderToString(
    <HelpHome title="How can we help?" topics={[{ id: 't', title: 'Paying', href: evil, count: 3 }]} />,
  ),
}

describe('wave 10 batch 1 on the server', () => {
  it('renders every part to HTML, with no inline style and no javascript: URL that runs', () => {
    for (const [name, out] of Object.entries(wave10)) {
      expect(out.length, name).toBeGreaterThan(20)
      expect(styleProperties(out), name).toEqual([])
      expect(out, name).not.toMatch(/javascript:alert/)
    }
  })

  it('sends the words, the dates in the venue’s zone and the ids', () => {
    expect(wave10.callout).toContain('role="note"')
    expect(wave10.pager).toContain('rel="next"')
    expect(wave10.changelog).toContain('id="v1.4.0"')
    expect(wave10.changelog).toContain('12 March 2027')
    expect(wave10.status).toContain('Some systems are slow')
    expect(wave10.status).toContain('12 March 2027 at 16:10')
    expect(wave10.help).toContain('3 articles')
  })
})

const wave10b = {
  code: renderToString(<CodeBlock title="stock.ts" language="ts" code={'const a = "</pre><b>"'} />),
  highlighted: renderToString(<CodeBlock html={'<span class="k">const</span> a'} />),
  docs: renderToString(
    <DocsLayout
      current="/docs/npm"
      nav={[
        {
          title: 'Start',
          items: [
            { label: 'Installing', href: '/docs/install', items: [{ label: 'npm', href: '/docs/npm' }] },
            { label: 'Evil', href: evil },
          ],
        },
      ]}
      aside={<p>On this page</p>}
    >
      <h1>npm</h1>
    </DocsLayout>,
  ),
}

describe('wave 10 batch 2 on the server', () => {
  it('renders every part to HTML, with no inline style and no javascript: URL that runs', () => {
    for (const [name, out] of Object.entries(wave10b)) {
      expect(out.length, name).toBeGreaterThan(20)
      expect(styleProperties(out), name).toEqual([])
      expect(out, name).not.toMatch(/javascript:alert/)
    }
  })

  it('sends the code as text, no copy button yet, and the docs folds open where the reader is', () => {
    expect(wave10b.code).toContain('const a = &quot;&lt;/pre&gt;&lt;b&gt;&quot;')
    expect(wave10b.code).not.toContain('<button')
    expect(wave10b.code).toContain('data-language="ts"')
    expect(wave10b.highlighted).toContain('<span class="k">const</span> a')
    expect(wave10b.docs).toMatch(/<details open=""[^>]*class="group"/)
    expect(wave10b.docs).toContain('aria-current="page"')
    expect(wave10b.docs.match(/aria-label="Docs"/g)).toHaveLength(2)
  })
})

const noSearch = () => Promise.resolve([])
const wave10c = {
  box: renderToString(<SiteSearch action="/search" defaultValue="glaze" onSearch={noSearch} />),
  trigger: renderToString(<SearchTrigger action="/search" onSearch={noSearch} />),
  results: renderToString(
    <SearchResults
      query="glaze"
      hits={[
        { title: 'Glazes <b>for</b> beginners', href: '/help/glazes', excerpt: 'A glaze.' },
        { title: 'Evil', href: evil },
      ]}
    />,
  ),
}

describe('wave 10 batch 3 on the server', () => {
  it('renders every part to HTML, with no inline style and no javascript: URL that runs', () => {
    for (const [name, out] of Object.entries(wave10c)) {
      expect(out.length, name).toBeGreaterThan(20)
      expect(styleProperties(out), name).toEqual([])
      expect(out, name).not.toMatch(/javascript:alert/)
    }
  })

  it('sends a GET form, a link for the trigger, and marked results as text', () => {
    expect(wave10c.box).toMatch(/<form[^>]*role="search"[^>]*action="\/search"[^>]*method="get"/)
    expect(wave10c.box).toMatch(/<input[^>]*name="q"/)
    expect(wave10c.box).toContain('value="glaze"')
    expect(wave10c.box).not.toContain('role="dialog"')
    expect(wave10c.trigger).toMatch(/^<a href="\/search"/)
    expect(wave10c.trigger).not.toContain('<button')
    expect(wave10c.results).toContain('2 results for “glaze”')
    expect(wave10c.results).toContain(
      '<mark class="rounded-[2px] bg-warning/30 text-ink">Glaze</mark>s &lt;b&gt;for&lt;/b&gt;',
    )
  })
})

const langs = [
  { label: 'Eesti', lang: 'et', href: '/et' },
  { label: 'English', lang: 'en', href: evil, current: true },
]
const wave10d = {
  theme: renderToString(<ThemeSwitch action="/theme" />),
  themeApp: renderToString(<ThemeSwitch onChange={() => {}} compact />),
  menu: renderToString(<LanguageSwitch languages={langs} />),
  list: renderToString(<LanguageSwitch variant="list" languages={langs} />),
  cookies: renderToString(
    <CookieSettings
      categories={[
        { id: 'needed', label: 'Needed', required: true },
        { id: 'analytics', label: 'Analytics' },
      ]}
      value={['analytics']}
      action="/cookies"
    />,
  ),
  bar: renderToString(
    <CookieBar action="/c" settings={{ label: 'Choose cookies', href: evil }}>
      We use cookies.
    </CookieBar>,
  ),
  share: renderToString(
    <Share url="https://savi.example/a" title="A" links={[{ label: 'Evil', href: evil }]} />,
  ),
  helpful: renderToString(<Helpful page="a" action="/helpful" />),
  tags: renderToString(
    <TagFilter
      tags={[{ id: 'web', label: 'Web', href: evil }]}
      all={{ label: 'All', href: '/work' }}
      onChange={() => {}}
      resultsLabel="3 projects"
    />,
  ),
}

describe('wave 10 batch 4 on the server', () => {
  it('renders every part to HTML, with no inline style and no javascript: URL that runs', () => {
    for (const [name, out] of Object.entries(wave10d)) {
      expect(out.length, name).toBeGreaterThan(20)
      expect(styleProperties(out), name).toEqual([])
      expect(out, name).not.toMatch(/javascript:alert/)
    }
  })

  it('sends forms and links that work before the script', () => {
    expect(wave10d.theme).toMatch(/<form[^>]* action="\/theme"[^>]* method="post"/)
    expect(wave10d.theme.match(/type="submit"/g)).toHaveLength(3)
    expect(wave10d.themeApp).not.toContain('<form')
    expect(wave10d.menu).toMatch(/^<details/)
    expect(wave10d.menu).toContain('hrefLang="et"')
    expect(wave10d.list).toMatch(/^<ul aria-label="Language"/)
    expect(wave10d.cookies).toContain('role="switch"')
    expect(wave10d.cookies).toMatch(/value="analytics" checked=""|checked="" [^>]*value="analytics"/)
    expect(wave10d.cookies.match(/name="intent"/g)).toHaveLength(3)
    expect(wave10d.bar).toContain('Choose cookies')
    // Copy link and Share… need the script
    expect(wave10d.share).not.toContain('<button')
    expect(wave10d.helpful).toContain('name="page"')
    expect(wave10d.helpful.match(/name="helpful"/g)).toHaveLength(2)
    expect(wave10d.tags).toContain('role="status"')
    expect(wave10d.tags).toContain('3 projects')
  })
})

const wave11a = {
  password: renderToString(
    <PasswordField
      label="Password"
      autoComplete="new-password"
      defaultValue="kept"
      rules={[
        { label: 'At least 12 characters', minLength: 12 },
        { label: 'A number', has: 'number' },
      ]}
    />,
  ),
  code: renderToString(<OneTimeCode label="Code" length={6} />),
  auth: renderToString(
    <AuthLayout
      brand={{ name: 'Savi', href: evil }}
      title="Sign in"
      intro="Welcome back"
      footer="No account?"
    >
      <form />
    </AuthLayout>,
  ),
  split: renderToString(
    <AuthLayout variant="split" title="Create your account" aside={<p>Aside</p>} as="div">
      <form />
    </AuthLayout>,
  ),
}

describe('wave 11 batch 1 on the server', () => {
  it('renders every part to HTML, with no inline style and no javascript: URL that runs', () => {
    for (const [name, out] of Object.entries(wave11a)) {
      expect(out.length, name).toBeGreaterThan(20)
      expect(styleProperties(out), name).toEqual([])
      expect(out, name).not.toMatch(/javascript:alert/)
    }
  })

  it('sends fields that work before the script', () => {
    expect(wave11a.password).toContain('type="password"')
    expect(wave11a.password).toContain('autoComplete="new-password"')
    expect(wave11a.password).toContain('minLength="12"')
    expect(wave11a.password).not.toContain('<button')
    expect(wave11a.code).toContain('autoComplete="one-time-code"')
    expect(wave11a.code).toContain('inputMode="numeric"')
    expect(wave11a.code).toContain('name="code"')
    expect(wave11a.code.match(/data-slot="code-cell"/g)).toHaveLength(6)
    expect(wave11a.auth).toMatch(/^<main/)
    expect(wave11a.auth).toContain('<h1')
    expect(wave11a.split).toMatch(/^<div/)
    expect(wave11a.split).toContain('data-slot="auth-aside"')
  })
})

const wave11b = {
  signIn: renderToString(
    <SignInForm
      action="/sign-in"
      remember
      forgotHref={evil}
      formFields={<input type="hidden" name="csrf" value="t" />}
      providers={[
        { id: 'savi', name: 'Savi ID' },
        { id: 'sso', name: 'SSO', href: evil },
      ]}
      defaultValues={{ email: 'mari@savi.example', remember: true }}
    />,
  ),
  link: renderToString(<SignInForm action="/link" password={false} />),
  signUp: renderToString(<SignUpForm action="/sign-up" name terms="I agree" honeypot="website" />),
  forgot: renderToString(<ForgotPasswordForm action="/forgot" />),
  reset: renderToString(<ResetPasswordForm action="/reset" email="mari@savi.example" />),
  verify: renderToString(<VerifyCodeForm action="/verify" sentTo="mari@savi.example" />),
}

describe('wave 11 batch 2 on the server', () => {
  it('renders every part to HTML, with no inline style and no javascript: URL that runs', () => {
    for (const [name, out] of Object.entries(wave11b)) {
      expect(out.length, name).toBeGreaterThan(20)
      expect(styleProperties(out), name).toEqual([])
      expect(out, name).not.toMatch(/javascript:alert/)
    }
  })

  it('sends forms that post before the script, with their tokens and no password', () => {
    expect(wave11b.signIn).toMatch(/<form[^>]* action="\/sign-in"[^>]* method="post"/)
    // the providers' own form, then the sign-in form, each with the token
    expect(wave11b.signIn.match(/<form/g)).toHaveLength(2)
    expect(wave11b.signIn.match(/name="csrf"/g)).toHaveLength(2)
    expect(wave11b.signIn).toContain('autoComplete="username"')
    expect(wave11b.signIn).toContain('autoComplete="current-password"')
    expect(wave11b.signIn).toMatch(/name="remember"[^>]*checked=""|checked=""[^>]*name="remember"/)
    expect(wave11b.link).not.toContain('type="password"')
    expect(wave11b.signUp).toContain('autoComplete="new-password"')
    expect(wave11b.signUp).toContain('name="website"')
    expect(wave11b.signUp).toMatch(/name="terms"[^>]*required=""|required=""[^>]*name="terms"/)
    expect(wave11b.forgot).toContain('autoComplete="email"')
    const username = wave11b.reset.match(/<input[^>]*name="username"[^>]*>/)?.[0] ?? ''
    expect(username).toContain('autoComplete="username"')
    expect(username).toContain('hidden=""')
    expect(username).toContain('value="mari@savi.example"')
    expect(wave11b.verify).toContain('autoComplete="one-time-code"')
    expect(wave11b.verify).toContain('formNoValidate=""')
    for (const [name, out] of Object.entries(wave11b))
      expect(out, name).not.toMatch(/type="password"[^>]* value="[^"]/)
  })
})

const wave11c = {
  onboarding: renderToString(
    <OnboardingChecklist
      steps={[
        { id: 'a', title: 'A', done: true, href: '/a' },
        { id: 'b', title: 'B', done: false, href: evil },
      ]}
      dismissAction="/dismiss"
    />,
  ),
  password: renderToString(<PasswordChangeForm action="/password" email="mari@savi.example" />),
  sessions: renderToString(
    <SessionList
      action="/sessions"
      timeZone="Europe/Tallinn"
      sessions={[
        { id: 's1', device: 'Firefox', lastActive: '2027-03-12T09:00:00Z', current: true },
        { id: 's2', device: 'Safari', lastActive: '2027-03-11T22:30:00Z' },
      ]}
    />,
  ),
  codes: renderToString(<RecoveryCodes codes={['a1b2-c3d4', 'e5f6-g7h8']} />),
  avatar: renderToString(
    <form>
      <AvatarField name="Mari Tamm" src={evil} removable />
    </form>,
  ),
  confirm: renderToString(<ConfirmDelete action="/delete" word="Savi (Studio)" />),
}

describe('wave 11 batch 3 on the server', () => {
  it('renders every part to HTML, with no inline style and no javascript: URL that runs', () => {
    for (const [name, out] of Object.entries(wave11c)) {
      expect(out.length, name).toBeGreaterThan(20)
      expect(styleProperties(out), name).toEqual([])
      expect(out, name).not.toMatch(/javascript:alert/)
    }
  })

  it('sends forms, a bar and a closed confirm that work before the script', () => {
    expect(wave11c.onboarding).toMatch(/<progress[^>]* value="1" max="2"/)
    expect(wave11c.onboarding).toContain('value="dismiss"')
    expect(wave11c.password).toContain('name="currentPassword"')
    expect(wave11c.password).toContain('name="newPassword"')
    expect(wave11c.sessions).toContain('12 March 2027 at 00:30')
    expect(wave11c.sessions.match(/<form/g)).toHaveLength(2)
    expect(wave11c.codes).not.toContain('<button')
    expect(wave11c.avatar).toContain('type="file"')
    expect(wave11c.avatar).toContain('value="remove-avatar"')
    expect(wave11c.confirm).toMatch(/^<details/)
    expect(wave11c.confirm).not.toMatch(/<details[^>]* open/)
    expect(wave11c.confirm).toContain('pattern="Savi \\(Studio\\)"')
    expect(wave11c.confirm).toContain('value="delete"')
  })
})

const teamRoles = [
  { id: 'admin', label: 'Admin' },
  { id: 'member', label: 'Member' },
]
const wave11d = {
  planCard: renderToString(
    <PlanCard
      name="Shop"
      status="trial"
      statusDate="2027-04-01"
      actions={[{ label: 'Cancel', href: evil }]}
    />,
  ),
  picker: renderToString(
    <PlanPicker
      action="/plan"
      current="a"
      intervals={[
        { id: 'm', label: 'Monthly' },
        { id: 'y', label: 'Yearly' },
      ]}
      plans={[
        { id: 'a', name: 'A', prices: { m: '€1', y: '€10' } },
        { id: 'b', name: 'B', prices: { m: '€2', y: '€20' } },
      ]}
    />,
  ),
  usage: renderToString(
    <UsageMeters usage={[{ id: 's', label: 'Storage', used: 7, limit: 10, unit: 'GB' }]} />,
  ),
  card: renderToString(<PaymentMethod brand="Visa" last4="4242" expires="04/28" updateHref={evil} />),
  invoices: renderToString(
    <InvoiceList
      invoices={[{ id: 'i', number: 'INV-1', date: '2027-03-01', amount: '€24', status: 'paid', href: evil }]}
    />,
  ),
  members: renderToString(
    <MemberList
      action="/team"
      roles={teamRoles}
      members={[
        { id: 'm1', name: 'Mari', email: 'mari@ladu.example', role: 'admin', you: true },
        { id: 'm2', name: 'Jaan', email: 'jaan@ladu.example', role: 'member' },
      ]}
    />,
  ),
  invite: renderToString(<InviteForm action="/invite" roles={teamRoles} />),
  invites: renderToString(
    <InviteList
      action="/invites"
      invites={[{ id: 'v', email: 'kai@ladu.example', role: 'Member', sent: '2027-03-10' }]}
    />,
  ),
}

describe('wave 11 batch 4 on the server', () => {
  it('renders every part to HTML, with no javascript: URL that runs', () => {
    for (const [name, out] of Object.entries(wave11d)) {
      expect(out.length, name).toBeGreaterThan(20)
      expect(out, name).not.toMatch(/javascript:alert/)
    }
    // RAC's Meter draws its fill with an inline width, as ProgressBar does; every other part has none
    for (const [name, out] of Object.entries(wave11d))
      if (name !== 'usage') expect(styleProperties(out), name).toEqual([])
  })

  it('sends forms that work before the script: radio cards, a role select with Save, small forms', () => {
    expect(wave11d.picker.match(/name="plan"/g)).toHaveLength(2)
    const inputs = wave11d.picker.match(/<input[^>]*>/g) ?? []
    const tag = (name: string, value: string) =>
      inputs.find((i) => i.includes(`name="${name}"`) && i.includes(`value="${value}"`)) ?? ''
    expect(tag('plan', 'a')).toContain('checked=""')
    expect(tag('plan', 'b')).not.toContain('checked')
    expect(tag('interval', 'm')).toContain('checked=""')
    expect(tag('interval', 'm')).toContain('data-index="0"')
    expect(wave11d.picker.match(/data-price=/g)).toHaveLength(4)
    expect(wave11d.card).not.toContain('<input')
    expect(wave11d.members).toMatch(/<select[^>]* name="role"/)
    expect(wave11d.members).toContain('value="role"')
    expect(wave11d.members).toMatch(/<details/)
    expect(wave11d.invite).toMatch(/type="email"[^>]* multiple=""|multiple=""[^>]* type="email"/)
    expect(wave11d.invites).toContain('value="resend"')
    expect(wave11d.invites).toContain('value="revoke"')
  })
})

describe('wave 11 with empty and bad data', () => {
  it('renders every part without throwing, and words what is missing', () => {
    const outs = {
      checklist: renderToString(<OnboardingChecklist steps={[]} />),
      sessions: renderToString(<SessionList sessions={[]} action="/s" />),
      badSession: renderToString(
        <SessionList sessions={[{ id: 'x', device: '', lastActive: '' }]} action="/s" />,
      ),
      invoices: renderToString(
        <InvoiceList invoices={[{ id: 'x', date: 'soon', amount: '', status: 'odd' as 'paid' }]} />,
      ),
      picker: renderToString(<PlanPicker plans={[]} action="/p" intervals={[]} />),
      usage: renderToString(<UsageMeters usage={[{ id: 'u', label: 'Seats', used: 3, limit: 0 }]} />),
      members: renderToString(<MemberList members={[]} roles={[]} action="/m" />),
      invites: renderToString(<InviteList invites={[]} action="/i" />),
      codes: renderToString(<RecoveryCodes codes={[]} />),
      trial: renderToString(<PlanCard name="Shop" status="trial" />),
      cancels: renderToString(<PlanCard name="Shop" status="cancels" statusDate="" />),
      confirm: renderToString(<ConfirmDelete action="/d" word="   " />),
    }
    for (const [name, out] of Object.entries(outs)) expect(out.length, name).toBeGreaterThan(10)
    expect(outs.checklist).toContain('0 of 0 done')
    expect(outs.checklist).not.toContain('onboarding-complete')
    expect(outs.invoices).toContain('soon')
    expect(outs.invoices).toContain('>odd<')
    expect(outs.trial).toContain('>Trial<')
    expect(outs.cancels).toContain('Cancels at the end of the period')
    // a word of spaces asks for nothing to type
    expect(outs.confirm).not.toContain('name="confirm"')
  })
})

const wave14 = {
  pageTop: renderToString(
    <PageTop
      trail={[
        { label: 'Home', href: '/' },
        { label: 'Bad', href: evil },
        { label: 'Here', href: '/here' },
      ]}
    >
      <h1>Here</h1>
    </PageTop>,
  ),
  people: renderToString(
    <PeopleRow
      people={[
        { id: 'i', name: 'Ines Varga', role: 'Founder', href: evil, bio: 'Ran a studio.' },
        { id: 't', name: <b>Tomas Lind</b>, initials: 'TL' },
      ]}
    />,
  ),
  mixed: renderToString(
    <PeopleRow
      people={[
        { id: 'i', name: 'Ines Varga', photo: { src: '/i.jpg', alt: '', width: 4, height: 5 } },
        { id: 'm', name: 'Mira Okafor' },
      ]}
    />,
  ),
  logos: renderToString(
    <LogoRow
      logos={[
        { name: 'Kiln Eleven', href: evil },
        { name: 'Clay', logo: '/c.svg' },
      ]}
    />,
  ),
  pagination: renderToString(
    <Pagination
      page={Number.NaN}
      totalPages={3}
      href="/search?q=a&page={page}"
      labels={{ page: 'Page {page}' }}
    />,
  ),
  file: renderToString(
    <ContactForm action="/apply" encType="multipart/form-data">
      <FileUpload label="CV" name="cv" accept={['application/pdf', '.docx']} isRequired />
    </ContactForm>,
  ),
  slider: renderToString(<Slider label="Bookings" name="bookings" defaultValue={300} maxValue={500} />),
}

describe('wave 14 on the server', () => {
  it('renders every part, with no inline style and no javascript: URL that runs', () => {
    for (const [name, out] of Object.entries(wave14)) {
      expect(out.length, name).toBeGreaterThan(20)
      expect(out, name).not.toMatch(/javascript:alert/)
    }
    // React Aria's slider places its thumb with an inline left; every other part has none
    for (const [name, out] of Object.entries(wave14))
      if (name !== 'slider') expect(styleProperties(out), name).toEqual([])
  })

  it('sends a page that works before the script', () => {
    expect(wave14.pageTop).toMatch(/<nav aria-label="Breadcrumbs"/)
    expect(wave14.pageTop.indexOf('<nav')).toBeLessThan(wave14.pageTop.indexOf('<h1'))
    expect(wave14.pageTop).toContain('aria-current="page"')
    expect(wave14.people).toContain('>IV<')
    expect(wave14.people).toContain('>TL<')
    expect(wave14.people).toContain('data-compact="true"')
    expect(wave14.mixed).toContain('aspect-[4/5]')
    expect(wave14.mixed).toContain('>MO<')
    expect(wave14.logos).toContain('>Kiln Eleven<')
    // a page number from a URL that is no number is page 1; the links follow the pattern
    expect(wave14.pagination).toMatch(
      /aria-label="Page 1"[^>]*aria-current="page"|aria-current="page"[^>]*aria-label="Page 1"/,
    )
    expect(wave14.pagination).toContain('href="/search?q=a&amp;page=2"')
    expect(wave14.file).toMatch(/enctype="multipart\/form-data"/i)
    const cv = wave14.file.match(/<input type="file"[^>]*name="cv"[^>]*>/)?.[0] ?? ''
    for (const attr of ['required=""', 'accept="application/pdf,.docx"', 'aria-labelledby='])
      expect(cv).toContain(attr)
    expect(cv).not.toContain('hidden')
    expect(wave14.file.match(/type="file"/g)).toHaveLength(1)
    expect(wave14.slider).toMatch(/name="bookings"/)
  })
})
