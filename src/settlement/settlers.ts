import type { Region } from '../world/world.ts'
import type { State } from '../economy/state.ts'
import { citizens, resize } from '../population/growth.ts'
export function source(land: Region[]) {
  return land
    .filter((r) => r.census && citizens(r) >= 3000 && citizens(r) - (r.census.slaves ?? 0) >= 1000)
    .sort((a, b) => citizens(b) - citizens(a))[0]
}
export function prepare(s: State, land: Region[]) {
  const r = source(land)
  if (!r || s.food < 40 || s.settlers >= 3) return false
  resize(r, citizens(r) - 1000)
  s.food -= 40
  return true
}
