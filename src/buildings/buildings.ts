import { byId, type Studies } from '../research/research.ts'
import type { Region } from '../world/world.ts'
export const plans = {
  mill: { title: 'Мельница', price: 40, time: 2, effect: { food: 8 } },
  market: { title: 'Рынок', price: 45, time: 2, effect: { gold: 4 } },
  farm: { title: 'Поместье', price: 35, time: 1, effect: { gold: 2, capacity: 15 } },
  barracks: { title: 'Казармы', price: 60, time: 2, effect: { recruits: 3 } },
  hall: { title: 'Ратуша', price: 70, time: 3, effect: { stability: 10 } },
  depot: { title: 'Сборный двор', price: 45, time: 2, effect: { capacity: 50 } },
  harbour: { title: 'Порт', price: 85, time: 3, effect: { gold: 7 } },
}
export type Kind = keyof typeof plans
export const kinds = Object.keys(plans) as Kind[]
export type Construction = {
  built?: Kind[]
  upgraded?: Kind[]
  project?: { kind: Kind; remaining: number; upgrade?: boolean }
}
export const requires: Record<Kind, string> = {
  mill: 'wheel',
  market: 'guild',
  farm: 'estate',
  barracks: 'drill',
  hall: 'palace',
  depot: 'levy',
  harbour: 'ports',
}
export function quote(r: Construction, k: Kind) {
  const plan = plans[k],
    upgrade = !!r.built?.includes(k)
  return {
    upgrade,
    price: upgrade ? Math.ceil(plan.price * 1.5) : plan.price,
    time: plan.time + (upgrade ? 1 : 0),
  }
}
export function reason(r: Region, k: Kind, gold: number, science?: Studies) {
  if (!r.owner || r.type === 5) return 'Недоступно'
  if (r.upgraded?.includes(k)) return 'Максимум'
  if (r.project?.kind === k) return 'Строится'
  if (k === 'harbour' && !r.coastal) return 'Только на побережье'
  if (r.project) return 'Стройка занята'
  if (r.built?.includes(k) && !science?.known.has(requires[k])) return 'Нужна технология'
  if (gold < quote(r, k).price) return 'Мало золота'
  return ''
}
export function begin(r: Region, k: Kind, s: { gold: number; research?: Studies }) {
  if (reason(r, k, s.gold, s.research)) return false
  const q = quote(r, k)
  s.gold -= q.price
  r.project = { kind: k, remaining: q.time, upgrade: q.upgrade }
  return true
}
export function buildTurn(r: Construction) {
  const p = r.project
  if (!p || --p.remaining > 0) return
  if (p.upgrade) (r.upgraded ??= []).push(p.kind)
  else (r.built ??= []).push(p.kind)
  delete r.project
  return p.kind
}
export function bonuses(land: Construction[]) {
  const sum = { food: 0, gold: 0, stability: 0, recruits: 0, capacity: 0 }
  for (const r of land)
    for (const k of [...(r.built ?? []), ...(r.upgraded ?? [])]) {
      const effect: Partial<typeof sum> = plans[k].effect
      for (const key of Object.keys(sum) as (keyof typeof sum)[]) sum[key] += effect[key] ?? 0
    }
  return sum
}
