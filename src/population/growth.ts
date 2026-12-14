import type { Region } from '../world/world.ts'
export const citizens = (r: Region) => r.census?.total ?? 20000
export function delta(r: Region, growth: number) {
  return Math.max(100 - citizens(r), Math.round(citizens(r) * growth))
}
export function resize(r: Region, total: number) {
  const c = r.census!
  let left = total
  const ids = Object.keys(c.groups)
  ids.forEach((id, i) => {
    const count =
      i === ids.length - 1 ? left : Math.min(left, Math.round((total * c.groups[id]) / c.total))
    c.groups[id] = count
    left -= count
  })
  if (c.slaves !== undefined) c.slaves = Math.min(total, c.slaves)
  c.total = total
}
