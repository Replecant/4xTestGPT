import assert from 'node:assert/strict'
import { establish, diplomacyTurn, negotiate, hostile } from '../src/diplomacy/relations.ts'
import { expand } from '../src/opponents/rivals.ts'
import { tick } from '../src/opponents/raiders.ts'
import { selectProvince } from '../src/ai/personality.ts'
for (const culture of ['throne', 'fancesca']) {
  const calm = culture === 'fancesca'
  const home = { owner: calm ? 'throne' : 'fancesca' }
  const free = { id: 2, type: 0, adj: new Map() }
  const b = {
    culture,
    realm: 0,
    capital: 'X',
    tier: 2,
    guard: [3, 4, 1, 1, 1, 0],
    next: 1,
    r: {
      owner: 'rival0',
      adj: new Map([
        [home, true],
        [free, true],
      ]),
    },
  }
  const bases = [b]
  expand(bases, 4, [])
  assert.equal(bases.length, calm ? 1 : 2)
  expand(bases, 6, [])
  assert.equal(bases.length, 2)
  const table = establish(bases, home.owner),
    r = table.get(0)
  const s = { turn: 1, gold: 0 }
  for (let i = 1; i <= 5; i++) {
    s.turn++
    diplomacyTurn(table, bases, (x) => x === b, s)
    assert.equal(r.status, calm || i < 5 ? 'peace' : 'war')
  }
  if (calm) {
    assert.equal(r.score, -10)
    r.score = -100
    diplomacyTurn(table, bases, () => true, s)
    assert.equal(r.status, 'peace')
    assert(negotiate(r, 'war', s))
    assert(hostile(b, table))
  }
  tick(
    bases,
    [home],
    s.turn,
    () => 0,
    (x) => hostile(x, table),
  )
  assert.equal(!!b.raid, !calm)
}
const land = [{ type: 2 }, { type: 0 }, { type: 0, coastal: true }]
assert.equal(
  selectProvince('fancesca', land, () => 0),
  land[2],
)
assert.equal(
  selectProvince('throne', land, () => 0),
  land[0],
)
