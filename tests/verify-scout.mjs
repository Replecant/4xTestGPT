import { generate, settle } from '../src/world/world.ts'
import { createScout, route, recruitScout, step } from '../src/scouting/scout.ts'
import assert from 'node:assert/strict'
for (let i = 1; i <= 50; i++) {
  const { sites } = generate(i)
  const home = settle(sites, 'fancesca', { terrain: 0, preferSea: true })
  const u = createScout(),
    s = { gold: 100, reserve: 30 }
  assert(!recruitScout(u, home, { gold: 1, reserve: 30 }))
  assert(recruitScout(u, home, s))
  assert(!recruitScout(u, home, s))
  assert.deepEqual(s, { gold: 75, reserve: 25 })
  assert(
    !route(
      home,
      sites.find((a) => a.type === 5),
    ).length,
  )
  const goal = sites.find((a) => a.type !== 5 && route(home, a).length > 2)
  if (!goal) continue
  u.path = route(home, goal)
  const n = u.path.length
  for (let t = 1; t <= n; t++) {
    assert(u.at.adj.has(u.path[0]) && u.path[0].type !== 5)
    assert.equal(step(u, t), t === n ? goal : undefined)
  }
  assert.equal(u.reports.get(goal), n)
}
console.log('50 scout worlds OK')
