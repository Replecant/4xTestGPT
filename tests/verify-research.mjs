import assert from 'node:assert/strict'
import { studies, catalogue, choose, era, study, lock } from '../src/research/research.ts'
import { advance, forecast, initial } from '../src/economy/economy.ts'
import { begin, kinds, buildTurn, bonuses } from '../src/buildings/buildings.ts'
import { army, hire, duel } from '../src/military/combat.ts'
const s = initial(),
  a = army(),
  r = { owner: 'fancesca', type: 0, coastal: true, built: [...kinds] },
  land = [r]
s.gold = s.reserve = 5000
const sc = s.research
assert(!choose(sc, 'turtle'))
assert(!hire(a, s, 5))
assert(!begin(r, 'mill', s))
assert(choose(sc, 'crop'))
study(sc)
choose(sc, 'coin')
study(sc)
choose(sc, 'crop')
study(sc)
assert(sc.known.has('crop'))
for (let i = 0; i < 3; i++) {
  assert.equal(era(sc), i)
  for (const t of catalogue.filter(
    (t) => t.era === i && (!t.culture || t.culture === sc.culture) && !sc.known.has(t.id),
  )) {
    assert(choose(sc, t.id))
    while (sc.active) advance(s, land)
  }
}
assert.equal(sc.known.size, 18)
assert(lock(studies('other'), catalogue.at(-1)))
const before = bonuses(land)
for (const k of kinds) {
  assert(begin(r, k, s))
  while (r.project) buildTurn(r)
  assert(!begin(r, k, s))
}
for (const k in before) assert.equal(bonuses(land)[k], 2 * before[k])
assert(hire(a, s, 5))
assert.equal(duel(5, 2, sc), -1)
assert.equal(duel(5, 1, sc), 1)
assert.equal(forecast(s, land).innovation, 10)
console.log('Research OK')
