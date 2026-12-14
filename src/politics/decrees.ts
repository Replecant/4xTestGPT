import type { Region } from '../world/world.ts'
import type { State } from '../economy/state.ts'
import { resize } from '../population/growth.ts'
import { buildTurn } from '../buildings/buildings.ts'
export function decree(s: State, r: Region, act: 'bond' | 'rite' | 'rush', apply = true) {
  const c = r.census,
    e = s.edict
  if (!e || !c || r.owner !== 'throne') return 'Недоступно'
  const n = c.slaves ?? 0
  if (act === 'bond') {
    if (s.turn < e.bond) return 'Доступно с хода ' + e.bond
    if (s.stability < 15) return 'Нужно 15 стабильности'
    if (c.total - n < 1500) return 'Должно остаться 500 свободных'
    if (apply) {
      c.slaves = n + 1000
      s.stability -= 15
      e.bond = s.turn + 2
    }
  } else {
    if (act === 'rite') {
      if (s.turn < e.rite) return 'Доступно с хода ' + e.rite
      if (s.stability >= 100) return 'Стабильность максимальна'
    } else if (!r.project) return 'Нет стройки'
    const cost = act === 'rite' ? 750 : 400
    if (n < cost) return 'Недостаточно рабов'
    if (c.total - cost < 100) return 'Должно остаться 100 жителей'
    if (apply) {
      c.slaves = n - cost
      resize(r, c.total - cost)
      if (act === 'rite') {
        s.stability = Math.min(100, s.stability + 12)
        e.rite = s.turn + 4
      } else buildTurn(r)
    }
  }
  return ''
}
