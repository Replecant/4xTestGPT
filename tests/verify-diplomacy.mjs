import assert from 'node:assert/strict'
import {
  establish,
  hostile,
  negotiate,
  diplomacyTurn,
  support,
} from '../src/diplomacy/relations.ts'
import { tick } from '../src/opponents/raiders.ts'
const land = { owner: 'fancesca' }
const base = {
  realm: 0,
  culture: 'throne',
  tier: 2,
  tribe: 2,
  guard: [1, 4, 0, 1, 4, 0],
  r: { owner: 'rival0', adj: new Map([[land, true]]) },
  next: 1,
}
const other = { ...base, realm: 1, r: { ...base.r, owner: 'rival1' } }
const table = establish([base, other], 'fancesca'),
  r = table.get(0),
  s = { turn: 1, gold: 100 }
const act = (a) => negotiate(r, a, s)
const raid = () =>
  tick(
    [base],
    [land],
    s.turn,
    () => 0,
    (b) => hostile(b, table),
  )
assert(hostile({}, table))
assert(!act('pact'))
assert(act('gift'))
assert(!act('gift'))
assert.equal(s.gold, 80)
assert(act('pact'))
assert(!act('war'))
assert(!act('alliance'))
for (s.turn = 2; s.turn <= 16; s.turn++) {
  diplomacyTurn(table, [base, other], (b) => b === base, s)
  raid()
  assert(!base.raid)
}
assert(act('alliance'))
assert.equal(support(table), 1)
assert(!act('war'))
assert(act('cancel'))
assert(!act('war'))
s.turn += 3
assert(act('war'))
assert(!act('peace'))
raid()
assert(base.raid)
s.turn += 5
assert(act('peace'))
raid()
assert(!base.raid)
assert(!act('war'))
assert.equal(table.get(1).score, -10)
for (let i = 0; i < 10; i++) {
  s.turn++
  diplomacyTurn(table, [base, other], (b) => b === base, s)
}
assert.equal(r.status, 'war')
diplomacyTurn(table, [], () => false, s)
assert.equal(table.size, 0)
