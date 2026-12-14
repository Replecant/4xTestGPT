import { races } from '../app/registry.ts'
import { cities } from '../population/population.ts'
import { throneCities } from '../politics/throne.ts'
export type Culture = 'throne' | 'fancesca'
export const cultures = {
  throne: {
    name: 'Чёрный Трон',
    people: 'Хашииты',
    cities: throneCities,
    reinforce: [4, 1, 4, 1, 0, 4, 1, 3, 4, 1],
  },
  fancesca: {
    name: 'Фанческа',
    people: 'Фанческанцы',
    cities,
    reinforce: [0, 1, 0, 1, 3, 0, 1, 2, 0, 1],
  },
}
export function availableRivals(player: string) {
  const ids = new Set(races.flatMap((race) => race.cultures.map((c) => c.id)))
  if (!ids.has(player)) return []
  return [...ids].filter((id): id is Culture => id !== player && Object.hasOwn(cultures, id))
}
export function garrison(c: Culture, capital: boolean) {
  const troops = [0, 0, 0, 0, 0, 0]
  for (const i of cultures[c].reinforce.slice(0, capital ? 10 : 5)) troops[i]++
  return troops
}
