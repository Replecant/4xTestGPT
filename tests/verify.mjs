import { generate, names, settle } from '../src/world/world.ts'
import assert from 'node:assert/strict'
for (let i = 1; i <= 100; i++) {
  const { sites, rivers } = generate(10043 * i)
  assert.equal(sites.length, 162)
  assert.equal(new Set(sites.map((a) => a.type)).size, names.length)
  assert(rivers.length >= 3)
  const home = settle(sites, 'fancesca', { terrain: 0, preferSea: true })
  assert.equal(home.type, 0)
  assert.equal(sites.filter((a) => a.owner).length, 1)
  if (sites.some((a) => a.type === 0 && a.coastal)) assert(home.coastal)
  const visited = new Set()
  for (const r of rivers) {
    assert.equal(r[0].type, 2)
    for (let j = 2; j < r.length; j += 2) assert(r[j].depth < r[j - 2].depth)
    if (r.length % 2) assert(visited.has(r.at(-1)))
    else assert([...r.at(-2).adj].some(([b, p]) => p === r.at(-1) && b.type === 5))
    r.forEach((x) => visited.add(x))
  }
}
console.log('100 maps OK')
const rule = { terrain: 0, preferSea: true }
for (const [water, roll, expected] of [
  [true, 0, 1],
  [true, 0.99, 3],
  [false, 0.5, 2],
]) {
  const chain = [5, water ? 0 : 1, 0, water ? 0 : 1, 5].map((type, id) => ({
    type,
    id,
    adj: new Map(),
    poly: [{ x: type === 5 ? 0 : 100, y: 100 }],
  }))
  for (let i = 1; i < chain.length; i++) {
    chain[i].adj.set(chain[i - 1], {})
    chain[i - 1].adj.set(chain[i], {})
  }
  assert.equal(settle(chain, 'fancesca', rule, () => roll).id, expected)
}
console.log('Coastal and inland starts OK')
import { assignName, fancescaNames } from '../src/world/provinceNames.ts'
const map = generate(700).sites
assert.equal(new Set(fancescaNames).size, 64)
const assigned = map.map((a) => assignName(a, map, fancescaNames))
assert.equal(new Set(assigned).size, map.length)
assert.deepEqual(
  map.map((a) => assignName(a, map, fancescaNames)),
  assigned,
)
console.log('Unique and persistent names OK')
