import { studies, era, type Studies } from '../research/research.ts'
export const units = [
  { name: 'Копейщики', symbol: '♜', price: 20, cost: 8, power: 7, beats: [3], need: '' },
  { name: 'Мечники', symbol: '♠', price: 30, cost: 7, power: 7, beats: [0], need: '' },
  {
    name: 'Артиллерия',
    symbol: '◉',
    price: 65,
    cost: 14,
    power: 5,
    beats: [0, 1, 5],
    need: 'foundry',
  },
  { name: 'Кавалерия', symbol: '♞', price: 40, cost: 10, power: 5, beats: [1, 2, 4], need: '' },
  { name: 'Маги', symbol: '✦', price: 35, cost: 6, power: 2, beats: [0, 1, 5], need: 'runes' },
  {
    name: 'Черепаший танк',
    symbol: '⬢',
    price: 220,
    cost: 45,
    power: 10,
    beats: [3],
    need: 'turtle',
  },
]
const hashUnits = [
  { ...units[0], power: 4 },
  { ...units[1], power: 8 },
  { ...units[2], power: 4 },
  { ...units[3], power: 4 },
  { ...units[4], power: 8, price: 50, cost: 10, need: '' },
  { name: 'Пазузу', symbol: '♌', price: 240, cost: 45, power: 11, beats: [1, 3], need: 'pazuzu' },
]
export const rosterFor = (culture?: string) => (culture === 'throne' ? hashUnits : units)
export const strength = (i: number, s: Studies) =>
  rosterFor(s.culture)[i].power +
  Number((i === 4 && s.known.has('tablet')) || (i === 1 && s.known.has('bronze'))) +
  Number((i === 0 && s.known.has('pike')) || (i === 1 && s.known.has('steel'))) +
  (i === 3 && s.known.has('stud') ? 2 : 0)
export function army(culture = 'fancesca') {
  return {
    counts: culture === 'throne' ? [1, 3, 0, 0, 2, 0] : [3, 2, 0, 1, 0, 0],
    last: 0,
    wins: 0,
  }
}
export type Army = ReturnType<typeof army>
export const total = (arr: number[]) => arr.reduce((s, n) => s + n, 0)
export function hire(a: Army, s: { gold: number; reserve: number; research?: Studies }, i: number) {
  const u = rosterFor(s.research?.culture)[i]
  if (
    !u ||
    (u.need && !s.research?.known.has(u.need)) ||
    total(a.counts) >= 12 ||
    s.gold < u.price ||
    s.reserve < u.cost
  )
    return false
  s.gold -= u.price
  s.reserve -= u.cost
  a.counts[i]++
  return true
}
