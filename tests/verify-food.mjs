import { initial, forecast, advance, prepare } from '../src/economy/economy.ts'
import { recruit, march, destination } from '../src/settlement/expansion.ts'
import assert from 'node:assert/strict'
const region = (i) => ({
  id: i,
  owner: 'fancesca',
  type: i % 5,
  adj: new Map(),
  built: [],
  census: { city: 'A', total: 24000, groups: { fancesca: 24000 } },
})
const a = region(0),
  b = region(1),
  s = initial(),
  land = [a]
delete b.owner
delete b.census
a.adj.set(b, {})
assert(!prepare(s, land))
s.food = 50
const unit = recruit(s, a)
assert(unit)
assert.equal(a.census.total, 23000)
assert.equal(s.food, 10)
unit.path = destination(s, unit, b)
assert.equal(march(s, land, ['City'])[0], b)
assert.equal(b.census.total, 1000)
assert.equal(s.settlers, 0)
assert.equal(forecast(s, land).target, 74)
for (const n of [1, 3, 6, 10]) {
  const l = Array.from({ length: n }, (_, i) => region(i)),
    t = initial()
  for (let i = 0; i < 25; i++) advance(t, l)
  console.log(n, 'before', t.food, t.stability, forecast(t, l).foodBalance, l[0].census.total)
  if (n >= 3) assert(l[0].census.total < 24000)
  for (const r of l) r.built.push('mill', 'hall')
  for (let i = 0; i < 25; i++) advance(t, l)
  console.log(n, 'after', t.food, t.stability, forecast(t, l).foodBalance, l[0].census.total)
  assert(t.food > 0)
  for (const r of l) assert.equal(r.census.total, r.census.groups.fancesca)
}
const state = initial(),
  start = region(0),
  road = region(1),
  end = region(2),
  water = region(3)
for (const r of [road, end, water]) delete r.owner
water.type = 5
start.adj.set(road, {})
start.adj.set(water, {})
road.adj.set(end, {})
const territory = [start]
state.food = 80
const first = recruit(state, start),
  second = recruit(state, start)
assert.equal(state.settlers, 2)
assert.equal(destination(state, first, water).length, 0)
first.path = destination(state, first, end)
assert.equal(destination(state, second, end).length, 0)
assert.equal(march(state, territory, ['A', 'B']).length, 0)
assert.equal(first.at, road)
assert.equal(march(state, territory, ['A', 'B'])[0], end)
assert.equal(state.settlers, 1)
assert(!road.owner)
