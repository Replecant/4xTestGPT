import type { Region } from '../world/world.ts'
export const scoutPrice = 25,
  scoutCost = 5
export type Scout = { at?: Region; path: Region[]; reports: Map<Region, number> }
export function createScout(): Scout {
  return { path: [], reports: new Map() }
}
export function recruitScout(unit: Scout, home: Region, s: { gold: number; reserve: number }) {
  if (unit.at || s.gold < scoutPrice || s.reserve < scoutCost) return false
  s.gold -= scoutPrice
  s.reserve -= scoutCost
  unit.at = home
  return true
}
export function route(start: Region, target: Region) {
  const seen = new Map<Region, Region[]>([[start, []]])
  for (const [a, path] of seen) {
    if (a === target) return path
    for (const b of a.adj.keys())
      if (b.type !== 5 && b.owner !== 'raiders' && !b.owner?.startsWith('rival') && !seen.has(b))
        seen.set(b, [...path, b])
  }
  return []
}
export function step(unit: Scout, turn: number) {
  const next = unit.path.shift()
  if (!next) return
  unit.at = next
  if (!unit.path.length) {
    unit.reports.set(next, turn)
    return next
  }
}
