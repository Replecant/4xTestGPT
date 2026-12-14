import assert from 'node:assert/strict'
import { begin, kinds, plans } from '../src/buildings/buildings.ts'
import { advance, initial, forecast } from '../src/economy/economy.ts'
const r = { owner: 'fancesca', type: 0 },
  s = initial()
assert(!begin(r, 'harbour', s))
assert(!begin(r, 'farm', { gold: 0 }))
r.coastal = true
s.gold = 1000
for (const k of kinds) {
  const gold = s.gold
  assert(begin(r, k, s))
  assert.equal(s.gold, gold - plans[k].price)
  assert(!begin(r, 'market', s))
  for (let i = 0; i < plans[k].time; i++) {
    assert(!r.built?.includes(k))
    advance(s, [r])
  }
  assert(r.built.includes(k))
  assert(!begin(r, k, s))
}
const f = forecast(s, [r])
assert.deepEqual(f.buildings, { food: 8, gold: 13, capacity: 65, recruits: 3, stability: 10 })
assert.equal(f.target, 90)
assert.equal(f.cap, 165)
console.log('Construction OK')
