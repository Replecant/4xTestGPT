import { personality } from '../ai/personality.ts'
import type { Keep } from '../opponents/raiders.ts'
export const states = { peace: 'Мир', pact: 'Ненападение', alliance: 'Военный союз', war: 'Война' }
export const actions = {
  gift: 'Отправить дар',
  pact: 'Заключить пакт',
  alliance: 'Заключить союз',
  cancel: 'Расторгнуть договор',
  war: 'Объявить войну',
  peace: 'Заключить мир',
}
export type Action = keyof typeof actions
export type Relation = {
  score: number
  status: keyof typeof states
  giftAt: number
  warAt: number
  peaceAt: number
}
export type Embassy = Map<number, Relation>
export function establish(bases: Keep[], player: string) {
  const table: Embassy = new Map()
  for (const b of bases)
    if (b.realm !== undefined && !table.has(b.realm)) {
      table.set(b.realm, {
        score: b.culture === player ? 15 : -10,
        status: 'peace',
        giftAt: 1,
        warAt: 1,
        peaceAt: 1,
      })
    }
  return table
}
const adjust = (r: Relation, n: number) => (r.score = Math.max(-100, Math.min(100, r.score + n)))
type Bank = { turn: number; gold: number }
export function available(r: Relation): Action[] {
  switch (r.status) {
    case 'war':
      return ['peace']
    case 'pact':
      return ['gift', 'alliance', 'cancel']
    case 'alliance':
      return ['cancel']
    default:
      return ['gift', 'pact', 'war']
  }
}
export function reason(r: Relation, a: Action, s: Bank) {
  if (!available(r).includes(a)) return 'Сначала измените договор'
  if (a === 'gift' && s.turn < r.giftAt) return 'С хода ' + r.giftAt
  if (a === 'gift' && s.gold < 20) return 'Нужно 20 золота'
  if (a === 'pact' && r.score < 10) return 'Нужны отношения +10'
  if (a === 'alliance' && r.score < 40) return 'Нужны отношения +40'
  if (a === 'war' && s.turn < r.warAt) return 'Перемирие до хода ' + r.warAt
  if (a === 'peace' && s.turn < r.peaceAt) return 'С хода ' + r.peaceAt
  return ''
}
export function negotiate(r: Relation, a: Action, s: Bank) {
  if (reason(r, a, s)) return false
  switch (a) {
    case 'gift':
      s.gold -= 20
      adjust(r, 20)
      r.giftAt = s.turn + 3
      break
    case 'cancel':
      adjust(r, r.status === 'pact' ? -20 : -35)
      r.status = 'peace'
      r.warAt = s.turn + 3
      break
    case 'war':
      r.status = 'war'
      r.score = Math.min(-60, r.score - 60)
      r.peaceAt = s.turn + 5
      break
    case 'peace':
      r.status = 'peace'
      r.score = -25
      r.warAt = s.turn + 5
      break
    default:
      r.status = a
  }
  return true
}
export function diplomacyTurn(table: Embassy, bases: Keep[], near: (b: Keep) => boolean, s: Bank) {
  const wars: number[] = []
  for (const [id, r] of table) {
    const own = bases.filter((b) => b.realm === id)
    if (!own.length) {
      table.delete(id)
      continue
    }
    if (r.status === 'peace') {
      if (own.some(near) && s.turn >= r.warAt) {
        const ai = personality(own[0].culture!)
        if (!ai.aggressive) continue
        adjust(r, -ai.borderLoss)
        if (r.score <= ai.warThreshold && negotiate(r, 'war', s)) wars.push(id)
      }
    } else adjust(r, r.status === 'war' ? -2 : 2)
  }
  return wars
}
export function hostile(b: Keep, t: Embassy) {
  return b.realm === undefined || t.get(b.realm)?.status === 'war'
}
export function support(t: Embassy) {
  return Math.min(2, Array.from(t.values()).filter((r) => r.status === 'alliance').length)
}
