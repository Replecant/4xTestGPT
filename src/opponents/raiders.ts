import { personality } from '../ai/personality.ts'
import { cultures, type Culture } from './cultures.ts'
import type { Region } from '../world/world.ts'
import { total } from '../military/combat.ts'
export const forts = ['Лагерь', 'Форпост', 'Цитадель']
export const tribes = ['Дикие гоблины', 'Кобольды', 'Мятежный сброд (люди)']
const titles = [
  ['Кривой Клык', 'Топь Шипов', 'Лунный Оскал', 'Гнилая Коряга', 'Волчий Лог', 'Ржавая Чаша'],
  [
    'Угольный Свод',
    'Серый Провал',
    'Гулкий Разлом',
    'Медная Жила',
    'Каменный Зев',
    'Обсидиановый Лаз',
  ],
  [
    'Беззаконье',
    'Вдовий Перевал',
    'Сломанная Печать',
    'Пепельный Брод',
    'Сухая Виселица',
    'Двор Изгнанников',
  ],
]
export const capacities = [4, 7, 10]
const types = [
  [0, 1, 3, 0, 1, 3, 4, 0, 1, 3],
  [0, 1, 4, 0, 2, 4, 1, 0, 2, 4],
  [1, 0, 3, 1, 2, 0, 1, 3, 0, 2],
]
export type Keep = {
  realm?: number
  culture?: Culture
  capital?: string
  r: Region
  tier: number
  tribe: number
  guard: number[]
  next: number
  raid?: { target: Region; force: number[]; due: number }
}
export type Conflict = { base: Keep; target?: Region; support?: number; force: number[] }
function delay(random: () => number) {
  return 4 + Math.floor(random() * 5)
}
export function camps(sites: Region[], home: Region, random = Math.random, count = 12) {
  const bases: Keep[] = []
  const roll = (n: number) => Math.floor(random() * n)
  const offset = roll(3)
  const pools = titles.map((v) => [...v])
  for (let i = 0; i < count; i++) {
    const all = sites.filter(
      (r) => r.type !== 5 && !r.owner && r !== home && !home.adj.has(r) && !r.adj.has(home),
    )
    const spaced = all.filter((r) => !bases.some((b) => b.r.adj.has(r)))
    const candidates = spaced.length ? spaced : all
    if (!candidates.length) break
    const r = candidates[roll(candidates.length)],
      tier = [0, 1, 2, 0, 1, 0, 2, 0, 1, 0, 2, 0][i % 12],
      tribe = (offset + i) % 3
    r.owner = 'raiders'
    if (!pools[tribe].length) pools[tribe] = titles[tribe].map((t) => t + ' II')
    r.name = pools[tribe].splice(roll(pools[tribe].length), 1)[0]
    const guard = [0, 0, 0, 0, 0, 0]
    for (const t of types[tribe].slice(0, capacities[tier])) guard[t]++
    bases.push({ r, tier, tribe, guard, next: 1 + delay(random) })
  }
  return bases
}
export function tick(
  bases: Keep[],
  land: Region[],
  turn: number,
  random = Math.random,
  mayAttack: (b: Keep) => boolean = (b) => b.realm === undefined,
) {
  const incoming: Conflict[] = []
  for (const b of bases) {
    if (!alive(b)) continue
    const canRaid = mayAttack(b) && (b.realm === undefined || personality(b.culture!).aggressive)
    if (!canRaid && b.raid) {
      const force = b.raid.force
      b.guard = b.guard.map((n, i) => n + force[i])
      delete b.raid
    }
    if (b.raid) {
      if (turn >= b.raid.due) incoming.push({ base: b, ...b.raid })
      continue
    }
    const n = total(b.guard)
    if (turn % 3 === 0 && n < capacities[b.tier])
      b.guard[(b.culture ? cultures[b.culture].reinforce : types[b.tribe])[n]]++
    if (!canRaid || turn < b.next) continue
    const targets = land.filter((r) => b.r.adj.has(r) && r.owner && r.owner !== 'raiders')
    if (!targets.length || total(b.guard) < 3) continue
    const target = targets[Math.floor(random() * targets.length)]
    const force = b.guard.map(() => 0)
    const size = Math.min([3, 4, 6][b.tier], total(b.guard) - 1)
    for (let j = 0; j < size; j++) {
      const pool = b.guard.flatMap((v, i) => Array(v).fill(i) as number[])
      const kind = pool[Math.floor(random() * pool.length)]
      force[kind]++
      b.guard[kind]--
    }
    b.raid = { target, force, due: turn + 1 }
    b.next = turn + delay(random)
  }
  return incoming
}
export function conclude(
  c: Conflict,
  s: { gold: number; food: number; stability: number },
  survivors: number[],
  win: boolean,
) {
  const b = c.base
  if (!c.target) {
    if (!win) {
      b.guard = [...survivors]
      if (!total(b.guard)) b.guard[0] = 1
      return 'Гарнизон устоял.'
    }
    delete b.r.owner
    delete b.raid
    const loot = [30, 55, 90][b.tier]
    s.gold += loot
    return (
      (b.realm === undefined ? 'Обитель уничтожена.' : 'Гарнизон разбит.') +
      ' Добыча — ' +
      loot +
      ' золота. Провинция открыта для заселения.'
    )
  }
  b.guard = b.guard.map((n, i) => n + survivors[i])
  delete b.raid
  if (win) return 'Набег отражён. Запасы целы.'
  const gold = Math.min(s.gold, 10 + 10 * b.tier),
    food = Math.min(s.food, 5 + 5 * b.tier),
    order = Math.min(s.stability, 3 + b.tier)
  s.gold -= gold
  s.food -= food
  s.stability -= order
  return (
    c.target.name +
    ' разграблена. Золото −' +
    gold +
    ', пища −' +
    food +
    ', стабильность −' +
    order +
    '.'
  )
}

export const banners = [
  '#9c3033',
  '#3546a0',
  '#813da0',
  '#167378',
  '#b25916',
  '#5c741c',
  '#984169',
  '#436482',
]
export const alive = (b: Keep) =>
  b.r.owner === (b.realm === undefined ? 'raiders' : 'rival' + b.realm)
export const rank = (b: Keep) =>
  b.realm === undefined ? forts[b.tier] : b.tier === 2 ? 'Столица' : 'Провинция'
export const side = (b: Keep) =>
  b.realm === undefined ? tribes[b.tribe] : cultures[b.culture!].name + ' · ' + b.capital
