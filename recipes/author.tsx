/*
  Author page: one writer, who they are, and their posts, newest first.
  Parts: Avatar, Heading, Text, PostList, ButtonLink.
  Bring along: company.ts, shell.tsx. Server-safe. It links to pages no recipe makes, for you to
  write or drop: the four posts (`/journal/one-room`, `/journal/first-reminder`,
  `/journal/waiting-lists`, `/journal/spreadsheets`).
  Wire it: pass the author and their posts from your content; "Older posts" is a link to page 2.
*/
import { Avatar, ButtonLink, ButtonRow, Heading, Text, Wrap } from '@emilirgi/ui'
import { PostList, type Post } from '@emilirgi/ui/site'
import { pages, people, sitePath } from './company'
import { SitePage } from './shell'

export type AuthorPageProps = {
  author?: { id: string; name: string; role: string; about: string }
  posts?: Post[]
  older?: string
}

const ines = people[0]

const samplePosts: Post[] = [
  {
    id: 'one-room',
    title: 'How we price for studios with one room',
    href: sitePath('/journal/one-room'),
    date: '2026-11-18',
    tag: 'Pricing',
    excerpt:
      'A potter with one wheel and a school with nine rooms pay for what they use, not for features they will never open.',
  },
  {
    id: 'first-reminder',
    title: 'Why the first reminder goes out on day seven',
    href: sitePath('/journal/first-reminder'),
    date: '2026-10-02',
    tag: 'Invoices',
    excerpt: 'Earlier felt pushy to the studios we asked; later, and the class had been forgotten.',
  },
  {
    id: 'waiting-lists',
    title: 'Waiting lists that fill the place themselves',
    href: sitePath('/journal/waiting-lists'),
    date: '2026-08-21',
    tag: 'Bookings',
    excerpt: 'When someone cancels, the next person gets a link and a day to take the place.',
  },
  {
    id: 'spreadsheets',
    title: 'What we learned moving studios off spreadsheets',
    href: sitePath('/journal/spreadsheets'),
    date: '2026-06-09',
    tag: 'Setup',
    excerpt: 'The hardest column is always notes. Here is how we keep them.',
  },
]

export function AuthorPage({
  author = {
    id: ines.id,
    name: ines.name,
    role: ines.role,
    about:
      'Ines ran Clayhouse, a ceramics studio in Lindmere, for six years before she started Fernlow. She writes about pricing, getting paid, and what small studios need from software.',
  },
  posts = samplePosts,
  older = sitePath('/journal/authors/ines?page=2'),
}: AuthorPageProps) {
  return (
    <SitePage
      trail={[pages.journal, { label: author.name, href: sitePath(`/journal/authors/${author.id}`) }]}
    >
      <Wrap className="pt-8 pb-24">
        <div className="flex items-center gap-5">
          <Avatar name={author.name} size="lg" decorative />
          <div>
            <Heading level={1}>{author.name}</Heading>
            <Text tone="muted">{author.role}</Text>
          </div>
        </div>
        <Text size="lead" measure className="mt-8">
          {author.about}
        </Text>
        <Heading level={2} size="h3" className="mt-16">
          Posts by {author.name.split(' ')[0]}
        </Heading>
        <PostList posts={posts} layout="rows" titleLevel={3} className="mt-6" />
        {older ? (
          <ButtonRow className="mt-12">
            <ButtonLink href={older} variant="secondary">
              Older posts
            </ButtonLink>
          </ButtonRow>
        ) : null}
      </Wrap>
    </SitePage>
  )
}
