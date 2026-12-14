import { generate, settle, rng } from '../src/world/world.ts'
import { camps, tick, conclude, capacities } from '../src/opponents/raiders.ts'
import { total } from '../src/military/combat.ts'
import assert from 'node:assert/strict'
for (let i = 1; i <= 100; i++) {
  const { sites } = generate(10043 * i),
    random = rng(i * 3571)
  const home = settle(sites, 'fancesca', { terrain: 0, preferSea: true, minNeighbours: 2 }, random)
  const bases = camps(sites, home, random)
  assert.equal(bases.length, 12)
  assert.equal(new Set(bases.map((b) => b.r.name)).size, 12)
  assert(bases.every((b) => !home.adj.has(b.r)))
  assert.equal(bases.filter((b) => b.r.adj.has(home)).length, 0)
  for (const b of bases) assert.equal(total(b.guard), capacities[b.tier])
  const land = [home],
    s = { gold: 200, food: 100, stability: 80 }
  for (let t = 2; t <= 20; t++) {
    const incoming = tick(bases, land, t, random)
    assert.equal(incoming.length, 0)
    assert(bases.every((b) => !b.raid))
  }
  const b = bases[0]
  conclude({ base: b, force: b.guard }, s, [], true)
  assert(!b.r.owner && !b.raid)
  for (const r of sites)
    if (!r.owner && r.type !== 5) {
      r.owner = 'fancesca'
      land.push(r)
    }
  for (const k of bases) k.next = 21
  tick(bases, land, 21, random)
  const all = tick(bases, land, 22, random)
  assert(all.length > 1)
  for (const c of all) {
    assert(c.target !== home && c.base.r.adj.has(c.target) && c.target.owner === 'fancesca')
    conclude(c, s, c.force, false)
    assert.equal(total(c.base.guard), capacities[c.base.tier])
  }
  assert(s.gold < 200)
}
console.log('100 neutral worlds OK')
