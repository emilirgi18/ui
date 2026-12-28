/*
  The rules FileUpload sorts files by, with no React and no client code: a server function or a
  Server Component can import them from the entry and run the same checks on what it receives.
*/

export type FileRefusal = { file: File; reason: 'type' | 'size' | 'count' | 'duplicate' }

export type CheckFilesOptions = {
  /** MIME types (`application/pdf`, `image/*`) or extensions (`.docx`), as a file input's `accept`. */
  accept?: string[]
  /** The most bytes one file may have. */
  maxSize?: number
  /** The most files kept in all. */
  maxFiles?: number
  /** The files already kept. */
  kept?: File[]
}

/** Whether a file matches `accept` the way a file input's `accept` does. */
export function acceptsFile(file: File, accept: string[] | undefined): boolean {
  if (!accept || accept.length === 0) return true
  const name = file.name.toLowerCase()
  const type = (file.type || '').toLowerCase()
  return accept.some((entry) => {
    const a = entry.trim().toLowerCase()
    if (!a) return false
    if (a.startsWith('.')) return name.endsWith(a)
    if (a.endsWith('/*')) return type.startsWith(a.slice(0, -1))
    return type === a
  })
}

const sameFile = (a: File, b: File) =>
  a === b || (a.name === b.name && a.size === b.size && a.lastModified === b.lastModified)

/**
  Sorts newly picked files into kept and refused: the wrong type, too large, past `maxFiles`, or one
  already kept. Pure, so a server can run the same rules on what it receives.
*/
export function checkFiles(
  files: File[],
  { accept, maxSize, maxFiles = Infinity, kept = [] }: CheckFilesOptions = {},
): { kept: File[]; refused: FileRefusal[] } {
  const out = [...kept]
  const refused: FileRefusal[] = []
  for (const file of files) {
    if (!acceptsFile(file, accept)) refused.push({ file, reason: 'type' })
    else if (maxSize !== undefined && file.size > maxSize) refused.push({ file, reason: 'size' })
    else if (out.some((k) => sameFile(k, file))) refused.push({ file, reason: 'duplicate' })
    else if (out.length >= maxFiles) refused.push({ file, reason: 'count' })
    else out.push(file)
  }
  return { kept: out, refused }
}

/** "3 bytes", "12 kB", "2.4 MB" in the reader's locale (1 kB = 1,000 bytes, as the operating systems show). */
export function formatFileSize(bytes: number, locale = 'en-US'): string {
  const unit = (value: number, name: string, digits: number, display: 'short' | 'long' = 'short') =>
    new Intl.NumberFormat(locale, {
      style: 'unit',
      unit: name,
      unitDisplay: display,
      maximumFractionDigits: digits,
    }).format(value)
  if (bytes < 1000) return unit(bytes, 'byte', 0, 'long')
  if (bytes < 1e6) return unit(bytes / 1e3, 'kilobyte', 0)
  if (bytes < 1e9) return unit(bytes / 1e6, 'megabyte', 1)
  return unit(bytes / 1e9, 'gigabyte', 1)
}

const MIME_NAMES: Record<string, string> = {
  'application/pdf': 'PDF',
  'application/msword': 'Word',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document': 'Word',
  'application/vnd.ms-excel': 'Excel',
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': 'Excel',
  'text/plain': 'text',
  'text/csv': 'CSV',
}

/** "PDF or Word", "image": the kinds `accept` names, joined in the reader's language. */
export function describeAccept(accept: string[], locale = 'en-US'): string {
  const names = accept.map((raw) => {
    const a = raw.trim().toLowerCase()
    if (a.startsWith('.')) return a.slice(1).toUpperCase()
    if (a.endsWith('/*')) return a.slice(0, -2)
    return MIME_NAMES[a] ?? (a.split('/')[1] ?? a).toUpperCase()
  })
  return new Intl.ListFormat(locale, { type: 'disjunction' }).format([...new Set(names)])
}
