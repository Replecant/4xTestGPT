import type { Region } from '../world/world.ts'
import type { State } from './state.ts'
import { influence } from '../politics/houses.ts'
import { bonuses } from '../buildings/buildings.ts'
import { citizens } from '../population/growth.ts'
export const harvest = (r: Region) => ([5, 3, 1, 3, 2, 0][r.type] ?? 5) + (r.river ? 1 : 0)
export const consumption = (r: Region) => Math.ceil(citizens(r) / 4000)
const productive = (r: Region) => Math.min(1, citizens(r) / 12000)
export function forecast(s: State, land: Region[]) {
  const politics = influence(s)
  const buildings = bonuses(land),
    n = land.length
  const sum = (fn: (r: Region) => number) => land.reduce((v, r) => v + fn(r), 0)
  const knows = (id: string) => s.research.known.has(id)
  const innovation =
    (knows('tribute') ? 4 * land.filter((r) => r.built?.includes('hall')).length : 0) +
    (knows('coin') ? 3 : 0) +
    (knows('bank') ? 2 * land.filter((r) => r.built?.includes('market')).length : 0) +
    (knows('exchange') ? 5 * land.filter((r) => r.built?.includes('harbour')).length : 0)
  const crops =
    (knows('crop') ? n : 0) + (knows('canal') ? 2 * land.filter((r) => r.river).length : 0)
  const training = (knows('roll') ? 2 : 0) + (knows('levy') ? 3 : 0)
  const scale = sum(productive)
  const base = Math.round(10 * scale),
    sea = Math.round(sum((r) => (r.coastal ? 4 * productive(r) : 0))),
    river = Math.round(sum((r) => (r.river ? 2 * productive(r) : 0)))
  const taxes = Math.round((s.tax - 1) * 4 * scale)
  const adjustment = Math.round(Math.floor((s.stability - 60) / 10) * scale)
  const income = Math.max(
    1,
    base +
      sea +
      river +
      taxes +
      adjustment +
      buildings.gold +
      innovation +
      politics.gold -
      politics.rent,
  )
  const fields = sum(harvest),
    eaten = sum(consumption),
    delivery = 4 * (n - 1) + Math.max(0, n - 4)
  const foodBalance =
    8 + politics.food + fields + crops + buildings.food - eaten - delivery - s.settlers
  const storage = 80 + 20 * (n - 1),
    shortage = Math.max(0, -s.food - foodBalance)
  const nextFood = Math.min(storage, Math.max(0, s.food + foodBalance))
  const sprawl = Math.min(55, 6 * (n - 1)),
    civic = Math.round(buildings.stability / n)
  const famine = shortage ? 20 : 0
  const target = Math.min(
    100,
    Math.max(0, [100, 80, 40][s.tax] + civic - sprawl - famine + politics.order - politics.penalty),
  )
  const change = Math.max(-4, Math.min(4, target - s.stability))
  const cap = Math.round(100 * scale) + buildings.capacity + (knows('drill') ? 30 : 0)
  const recruits =
    Math.round(scale * (s.stability >= 80 ? 6 : s.stability >= 60 ? 5 : 3)) +
    buildings.recruits +
    training +
    politics.army
  const growth = shortage
    ? -Math.min(0.03, 0.005 + (shortage / (eaten + delivery + 1)) * 0.04)
    : Math.max(0, (s.stability - 30) / 5000) * (foodBalance > 0 ? 1 : foodBalance === 0 ? 0 : 0.25)
  return {
    politics,
    innovation,
    crops,
    training,
    buildings,
    base,
    sea,
    river,
    taxes,
    adjustment,
    income,
    target,
    change,
    cap,
    recruits,
    gain: Math.min(recruits, Math.max(0, cap - s.reserve)),
    fields,
    eaten,
    delivery,
    foodBalance,
    storage,
    shortage,
    nextFood,
    sprawl,
    civic,
    famine,
    growth,
  }
}
