import assert from 'node:assert/strict'
import { generate, settle, rng } from '../src/world/world.ts'
import { populateWorld, expand } from '../src/opponents/rivals.ts'
import { duel } from '../src/military/combat.ts'
for (const player of ['fancesca', 'throne']) {
  const { sites } = generate(600)
  const h = settle(sites, player, { terrain: 0, preferSea: true }, rng(23))
  const bases = populateWorld(sites, h, { size: 162, rivals: 5, low: 0, high: 0 }, rng(11))
  assert.notEqual(bases[0].culture, player)
  assert.equal(bases[1].culture, player)
  assert.equal(new Set(bases.map((b) => b.capital)).size, 5)
  expand(bases, 6, [])
  for (const b of bases) {
    assert.equal(b.culture, bases[b.realm].culture)
    assert.equal(b.capital, bases[b.realm].capital)
    assert(b.culture === 'throne' ? b.guard[4] > b.guard[0] : b.guard[0] > b.guard[4])
  }
}
assert.notEqual(duel(0, 0, undefined, 'throne'), duel(0, 0, undefined, 'fancesca'))
