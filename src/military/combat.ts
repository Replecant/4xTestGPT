import { studies, era, type Studies } from '../research/research.ts'
import { total, rosterFor, strength, units, type Army } from './roster.ts'
export * from './roster.ts'
export function deploy(counts: number[], random = Math.random) {
  const pool = counts.flatMap((n, i) => Array(n).fill(i) as number[])
  return Array.from({ length: 3 }, () =>
    pool.length ? pool.splice(Math.floor(random() * pool.length), 1)[0] : -1,
  )
}
export function encounter(
  a: Army,
  training: boolean,
  science = studies(),
  force?: number[],
  enemyCulture?: string,
) {
  const enemy = force
    ? [...force]
    : [
        [2, 2, 0, 2, 0, 0],
        [2, 1, 1, 1, 1, 0],
        [1, 1, 2, 1, 1, 0],
      ][era(science)]
  return {
    enemyCulture,
    startCount: total(enemy),
    science,
    training,
    round: 1,
    morale: [6, 6],
    initial: [...a.counts],
    own: [...a.counts],
    enemy,
    left: deploy(a.counts),
    right: deploy(enemy),
    result: '',
    history: [] as string[],
  }
}
export type Battle = ReturnType<typeof encounter>
export function duel(a: number, b: number, s = studies(), culture?: string) {
  if (a < 0 || b < 0) return Math.sign(a - b)
  const player = strength(a, s) + (rosterFor(s.culture)[a].beats.includes(b) ? 6 : 0)
  const rival =
    (culture ? rosterFor(culture)[b].power : 5) + era(s) + (units[b].beats.includes(a) ? 6 : 0)
  return Math.sign(player - rival)
}
export function resolve(b: Battle) {
  if (b.result) return
  const delta = [0, 0]
  const lanes = b.left.map((a, i) => {
    const e = b.right[i],
      v = duel(a, e, b.science, b.enemyCulture)
    if (v === 0) return 'ничья'
    const loser = v > 0 ? 1 : 0
    delta[loser] += i === 1 ? 2 : 1
    if (v > 0 && e >= 0) b.enemy[e]--
    if (v < 0 && a >= 0) b.own[a]--
    return v > 0 ? 'выиграно' : 'уступлено'
  })
  b.morale = b.morale.map((n, i) => Math.max(0, n - delta[i]))
  b.history.unshift(
    'Раунд ' + b.round + ' · ' + lanes.join(' / ') + ' · Дух ' + b.morale.join(' : '),
  )
  const lost = !total(b.own) || !b.morale[0],
    won = !total(b.enemy) || !b.morale[1]
  if (lost || won || b.round === 5) {
    const score = Number(won) - Number(lost) || (won ? 0 : b.morale[0] - b.morale[1])
    b.result = score > 0 ? 'Победа' : score < 0 ? 'Поражение' : 'Ничья'
  } else {
    b.round++
    b.left = deploy(b.own)
    b.right = deploy(b.enemy)
  }
}
export function finish(b: Battle, a: Army, s: { gold: number; turn: number }) {
  if (b.training || !b.result || a.last === s.turn) return
  a.last = s.turn
  a.counts = [...b.own]
  if (b.result === 'Победа') {
    a.wins++
    s.gold += 45
  }
}
