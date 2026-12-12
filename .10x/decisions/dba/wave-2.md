# DBA: wave-2

**Date:** 2026-12-12

Not applicable: the package has no data layer. Every new part keeps its state in React (the
palette's text and open state, a slider's value, chosen tags), owned by the page when controlled.
`Hours` takes the week as props and reads only the clock and `Intl`; it stores nothing.
