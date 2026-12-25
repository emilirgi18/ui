'use client'
/*
  The search page's pages. Pagination takes `href` as a function, and a server page cannot hand a
  function to a client part, so the function lives here, in a client file.
*/
import { Pagination } from '@emilirgi/ui'

export function SearchPagination({
  query,
  page,
  totalPages,
}: {
  query: string
  page: number
  totalPages: number
}) {
  return (
    <Pagination
      page={page}
      totalPages={totalPages}
      href={(n) => `/search?q=${encodeURIComponent(query)}${n > 1 ? `&page=${n}` : ''}`}
    />
  )
}
