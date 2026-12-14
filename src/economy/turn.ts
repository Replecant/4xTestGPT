import type { Region } from '../world/world.ts'
import type { State } from './state.ts'
import { delta, citizens, resize } from '../population/growth.ts'
import { forecast } from './forecast.ts'
import { study } from '../research/research.ts'
import { councilTurn } from '../politics/houses.ts'
import { buildTurn } from '../buildings/buildings.ts'
export function advance(s: State, land: Region[]) {
  const f = forecast(s, land)
  for (const r of land)
    if (r.census) {
      const n = citizens(r) + delta(r, f.growth)
      if (n < citizens(r) && r.census.slaves)
        r.census.slaves = Math.round((r.census.slaves * n) / citizens(r))
      resize(r, n)
    }
  study(s.research)
  s.food = f.nextFood
  s.gold += f.income
  s.reserve += f.gain
  s.stability += f.change
  s.turn++
  councilTurn(s, land)
  return land.map((r) => buildTurn(r))
}
