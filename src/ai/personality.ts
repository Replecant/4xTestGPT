import type { Culture } from '../opponents/cultures.ts'
import type { Region } from '../world/world.ts'
import { harvest } from '../economy/forecast.ts'

export const traits = {
  expansionist: 'Экспансионист',
  cruel: 'Жестокий',
  pragmatic: 'Прагматик',
  calm: 'Спокойный',
}
export type Trait = keyof typeof traits
export const personalities: Record<Culture, readonly Trait[]> = {
  fancesca: ['pragmatic', 'calm'],
  throne: ['cruel', 'expansionist'],
}
export function personality(culture: Culture) {
  const list = personalities[culture]
  const calm = list.includes('calm')
  const cruel = list.includes('cruel')
  return {
    label: list.map((t) => traits[t]).join(' · '),
    expansionInterval: list.includes('expansionist') ? 4 : 6,
    pragmatic: list.includes('pragmatic'),
    aggressive: !calm,
    borderLoss: calm ? 0 : cruel ? 5 : 3,
    warThreshold: cruel ? -35 : -40,
  }
}
export function selectProvince(culture: Culture, pool: Region[], random = Math.random) {
  if (!pool.length) return
  const value = (r: Region) => harvest(r) + (r.coastal ? 2 : 0)
  if (personality(culture).pragmatic) {
    const best = Math.max(...pool.map(value))
    pool = pool.filter((r) => value(r) === best)
  }
  return pool[Math.floor(random() * pool.length)]
}
