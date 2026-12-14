import { council } from '../politics/houses.ts'
import { studies } from '../research/research.ts'
import type { Caravan } from '../settlement/expansion.ts'
export const rates = ['Низкие', 'Обычные', 'Высокие']
export function initial(culture = 'fancesca') {
  return {
    edict: culture === 'throne' ? { rite: 1, bond: 1 } : null,
    council: culture === 'fancesca' ? council() : null,
    research: studies(culture),
    turn: 1,
    gold: 100,
    stability: 70,
    reserve: 30,
    tax: 1,
    food: 30,
    serial: 0,
    units: [] as Caravan[],
    get settlers() {
      return this.units.length
    },
  }
}
export type State = ReturnType<typeof initial>
