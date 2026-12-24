/**
 * A grid index over points in px, to find the one nearest the pointer without looking at every
 * point: each lookup checks the pointer's cell and the eight around it.
 */
export class Nearest {
  private cells = new Map<number, number[]>()
  private across: number

  constructor(
    private xs: readonly number[],
    private ys: readonly number[],
    private size = 24,
    width = 4000,
  ) {
    this.across = Math.max(1, Math.ceil(width / size) + 2)
    xs.forEach((x, i) => {
      const k = this.key(x, ys[i] as number)
      const list = this.cells.get(k)
      if (list) list.push(i)
      else this.cells.set(k, [i])
    })
  }

  private key(x: number, y: number) {
    return Math.floor(y / this.size) * this.across + Math.floor(x / this.size)
  }

  /** The index of the nearest point within `reach` px, or -1. */
  find(x: number, y: number, reach = this.size): number {
    let best = -1
    let gap = reach
    const cx = Math.floor(x / this.size)
    const cy = Math.floor(y / this.size)
    for (let dy = -1; dy <= 1; dy++)
      for (let dx = -1; dx <= 1; dx++)
        for (const i of this.cells.get((cy + dy) * this.across + cx + dx) ?? []) {
          const d = Math.hypot((this.xs[i] as number) - x, (this.ys[i] as number) - y)
          if (d <= gap) [best, gap] = [i, d]
        }
    return best
  }
}
