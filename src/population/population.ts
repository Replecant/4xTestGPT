import { throneCities } from '../politics/throne.ts'
export const cities = [
  'Ауренцо',
  'Сан-Веро',
  'Вельтрино',
  'Порто-Люче',
  'Бельмонте',
  'Равеллия',
  'Фьорелло',
  'Корделла',
  'Сан-Ренато',
  'Альберини',
  'Монтеверо',
  'Лукария',
  'Виоланте',
  'Орсинья',
  'Серрависта',
  'Сан-Лоренцо',
  'Торре-Росса',
  'Риванца',
  'Белладжия',
  'Грациано',
  'Рокка-Бьянка',
  'Сан-Марцио',
  'Дораццо',
  'Читта-Нова',
  'Боргосанто',
  'Ливарно',
  'Кастель-Соле',
  'Веррано',
  'Альтамура',
  'Вальтерра',
  'Санта-Фьора',
  'Сольвенца',
]
const races: Record<string, string> = { humans: 'Люди' }
const peoples: Record<string, [string, string]> = {
  throne: ['Хашииты', 'humans'],
  fancesca: ['Фанческанцы', 'humans'],
}
type Relations = Record<string, Record<string, number>>
const raceRelations: Relations = { humans: { humans: 1 } }
const peopleRelations: Relations = { fancesca: { fancesca: 2 }, throne: { throne: 2 } }
export const attitudes = ['Враждебность', 'Неприязнь', 'Нейтралитет', 'Симпатия', 'Близость']
export function attitude(race: string, culture: string, target: string, people: boolean) {
  const base = raceRelations[race]?.[people ? peoples[target][1] : target] ?? 0
  return people ? (peopleRelations[culture]?.[target] ?? base) : base
}
export type Census = {
  slaves?: number
  city: string
  total: number
  groups: Record<string, number>
}
export function populate(random = Math.random, culture = 'fancesca'): Census {
  const roll = (n: number) => Math.floor(random() * n)
  const pool = culture === 'throne' ? throneCities : cities
  const city = pool[roll(pool.length)]
  const total = (120 + roll(281)) * 100
  const groups: Record<string, number> = { [culture]: total }
  return { city, total, groups, ...(culture === 'throne' ? { slaves: total / 5 } : {}) }
}
export function breakdown(c: Census, people: boolean) {
  const sums: Record<string, number> = {}
  for (const [id, count] of Object.entries(c.groups)) {
    const key = people ? id : peoples[id][1]
    sums[key] = (sums[key] ?? 0) + count
  }
  return Object.entries(sums).map(([id, count]) => ({
    id,
    count,
    name: people ? peoples[id][0] : races[id],
    pct: (count * 100) / c.total,
  }))
}
