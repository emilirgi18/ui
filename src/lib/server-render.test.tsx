// @vitest-environment node
import { renderToString } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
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
