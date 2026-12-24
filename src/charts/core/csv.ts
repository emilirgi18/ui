export type Cell = string | number | null | undefined

/**
 * One cell: numbers as they are, empty for no value; text quoted when it holds a comma, a quote or a
 * line break. Text starting with =, +, -, @, a tab or a carriage return gets a leading ' so a
 * spreadsheet shows it rather than running it as a formula.
 */
export function csvCell(cell: Cell): string {
  if (cell === null || cell === undefined) return ''
  if (typeof cell === 'number') return Number.isFinite(cell) ? String(cell) : ''
  let text = cell
  if (/^[=+\-@\t\r]/.test(text)) text = `'${text}`
  return /[",\r\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text
}

/** Rows to CSV text, lines ending in CRLF as RFC 4180 has them. */
export function toCsv(rows: readonly (readonly Cell[])[]): string {
  return rows.map((row) => row.map(csvCell).join(',')).join('\r\n') + '\r\n'
}
