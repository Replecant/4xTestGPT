import type { Region } from '../world/world.ts'
export const houses = [
  { name: 'Валери', role: 'Банкиры', mark: '⚜', color: '#d27c6f', base: 4, label: 'золота за ход' },
  {
    name: 'Оливетти',
    role: 'Землевладельцы',
    mark: '♣',
    color: '#84c1a1',
    base: 4,
    label: 'пищи за ход',
  },
  {
    name: 'Ферранте',
    role: 'Кондотьеры',
    mark: '♞',
    color: '#87b8e0',
    base: 2,
    label: 'к пополнению резерва',
  },
  {
    name: 'Белланди',
    role: 'Судьи',
    mark: '⚖',
    color: '#d7abeb',
    base: 6,
    label: 'к цели стабильности',
  },
]
type Offer = { region: Region; bids: { buyer: number; price: number }[]; until: number }
export function council() {
  return {
    patron: -1,
    unlock: 1,
    favor: [0, 0, 0, 0],
    wealth: [55, 55, 55, 55],
    titles: new Map<Region, number>(),
    offer: null as Offer | null,
    history: [] as string[],
  }
}
type Realm = { council: ReturnType<typeof council> | null; turn: number; gold: number }
export function influence(s: Realm) {
  const c = s.council
  const power = houses.map(
    (_, i) =>
      20 + (c?.favor[i] ?? 0) + 12 * [...(c?.titles.values() ?? [])].filter((n) => n === i).length,
  )
  const raw = power.map((n) => (100 * n) / power.reduce((a, b) => a + b))
  const shares = raw.map(Math.floor)
  const order = raw.map((n, i) => ({ i, frac: n - shares[i] })).sort((a, b) => b.frac - a.frac)
  const missing = 100 - shares.reduce((a, b) => a + b, 0)
  for (let j = 0; j < missing; j++) shares[order[j].i]++
  const benefits = houses.map((h, i) => h.base * (shares[i] >= 45 ? 3 : shares[i] >= 35 ? 2 : 1))
  const active = benefits.map((v, i) => (c?.patron === i ? v : 0))
  return {
    shares,
    benefits,
    gold: active[0],
    food: active[1],
    army: active[2],
    order: active[3],
    rent: 2 * (c?.titles.size ?? 0),
    penalty: c && Math.max(...shares) >= 50 ? 10 : 0,
  }
}
function log(s: Realm, text: string) {
  const c = s.council!
  c.history.unshift('Ход ' + s.turn + ' · ' + text)
  c.history.length = Math.min(8, c.history.length)
}
export function patronize(s: Realm, i: number) {
  const c = s.council
  if (!c || s.turn < c.unlock || c.patron === i || !(i === -1 || houses[i])) return false
  c.patron = i
  c.unlock = s.turn + 3
  log(s, i < 0 ? 'Покровительство прекращено' : 'Поддержан дом ' + houses[i].name)
  return true
}
export function councilTurn(s: Realm, land: Region[], random = Math.random) {
  const c = s.council
  if (!c) return
  for (let i = 0; i < houses.length; i++) {
    c.favor[i] = Math.min(30, Math.max(0, c.favor[i] + (c.patron === i ? 2 : -1)))
    c.wealth[i] += 4 + (c.patron === i ? 2 : 0)
  }
  for (const owner of c.titles.values()) c.wealth[owner] += 2
  if (c.offer && c.offer.until < s.turn) {
    log(s, 'Торги завершились без сделки')
    c.offer = null
  }
  if (s.turn % 5) return
  const pool = land.filter((r) => r.owner === 'fancesca' && !c.titles.has(r))
  if (!pool.length) return
  const region = pool[Math.floor(random() * pool.length)]
  const price =
    25 +
    Math.min(35, Math.floor((region.census?.total ?? 0) / 1500)) +
    3 * (region.built?.length ?? 0)
  const bids = houses
    .map((_, buyer) => ({
      buyer,
      price: Math.min(
        c.wealth[buyer],
        price + Math.floor(random() * 16) + (buyer === c.patron ? 6 : 0),
      ),
    }))
    .filter((b) => b.price >= 25)
    .sort((a, b) => b.price - a.price)
  if (bids.length) c.offer = { region, bids, until: s.turn + 4 }
}
export function award(s: Realm, i: number) {
  const c = s.council,
    o = c?.offer
  if (!c || !o || s.turn > o.until || c.titles.has(o.region) || o.region.owner !== 'fancesca')
    return false
  if (i === -1) {
    log(s, 'Отклонены заявки на ' + o.region.name)
    c.offer = null
    return true
  }
  const bid = o.bids.find((b) => b.buyer === i)
  if (!bid || c.wealth[i] < bid.price) return false
  c.titles.set(o.region, i)
  c.wealth[i] -= bid.price
  s.gold += bid.price
  c.offer = null
  log(s, o.region.name + ' · ' + houses[i].name + ' купили права за ' + bid.price + ' золота')
  return true
}
