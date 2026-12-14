import { throneCities } from '../politics/throne.ts'
import type { Region } from '../world/world.ts'
import { prepare, type State } from '../economy/economy.ts'
import { cities } from '../population/population.ts'
import { assignName } from '../world/provinceNames.ts'
import { route } from '../scouting/scout.ts'
export type Caravan = { id: number; at: Region; path: Region[] }
export function recruit(s: State, from: Region) {
  if (!from.owner || !prepare(s, [from])) return
  const unit: Caravan = { id: ++s.serial, at: from, path: [] }
  s.units.push(unit)
  return unit
}
export function destination(s: State, u: Caravan, r: Region) {
  if (
    !s.units.includes(u) ||
    r.owner ||
    r.type === 5 ||
    s.units.some((v) => v !== u && v.path.at(-1) === r)
  )
    return []
  return u.at === r ? [r] : route(u.at, r)
}
export function march(s: State, land: Region[], pool: readonly string[]) {
  const founded: Region[] = []
  for (const u of [...s.units]) {
    const target = u.path.shift()
    if (!target) continue
    u.at = target
    if (u.path.length || target.owner || target.type === 5) continue
    const free = (land[0].owner === 'throne' ? throneCities : cities).filter(
      (name) => !land.some((a) => a.census?.city === name),
    )
    const city = free[Math.floor(Math.random() * free.length)] ?? 'Новая колония № ' + target.id
    target.owner = land[0].owner
    target.census = { city, total: 1000, groups: { [target.owner!]: 1000 } }
    assignName(target, land, pool)
    land.push(target)
    s.units.splice(s.units.indexOf(u), 1)
    founded.push(target)
  }
  return founded
}
