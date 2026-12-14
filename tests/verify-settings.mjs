import { generate, settle, rng } from '../src/world/world.ts'
import { populateWorld, expand } from '../src/opponents/rivals.ts'
import { alive } from '../src/opponents/raiders.ts'
import assert from 'node:assert/strict'
for (const [size, limit, max] of [
  [96, 12, 3],
  [162, 18, 5],
  [270, 30, 8],
])
  for (let i = 1; i <= 40; i++) {
    const { sites } = generate(i * 892, size),
      random = rng(i)
    assert.equal(sites.length, size)
    const h = settle(sites, 'fancesca', { terrain: 0, preferSea: true, minNeighbours: 2 }, random)
    const low = i === 1 ? 0 : i % 2 ? 2 : limit,
      high = i === 1 ? 0 : limit,
      rivals = i === 1 ? 0 : 1
    const arr = populateWorld(sites, h, { size, low, high, rivals: rivals ? max : 0 }, random)
    assert.equal(arr.filter((b) => b.realm !== undefined).length, rivals)
    assert(arr.length >= low + rivals && arr.length <= high + rivals)
    assert(arr.every((b) => alive(b) && !h.adj.has(b.r)))
    assert.equal(new Set(arr.map((b) => b.r.name)).size, arr.length)
    for (let t = 6; t <= 30; t += 6) expand(arr, t, [])
    assert(arr.length <= rivals * 4 + high)
    assert.equal(new Set(arr.map((b) => b.r)).size, arr.length)
  }
console.log('120 worlds OK')
