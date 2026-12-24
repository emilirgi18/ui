import { fill } from '../../lib/fill.js'

/** The plot's accessible name: kind, series, x range and value range, in the chart's labels. */
export function summary(
  template: string,
  parts: { kind: string; names: string[]; from: string; to: string; min: string; max: string },
): string {
  const names =
    parts.names.length > 6
      ? [...parts.names.slice(0, 5), `+${parts.names.length - 5}`].join(', ')
      : parts.names.join(', ')
  return fill(template, { ...parts, count: parts.names.length, names })
}
