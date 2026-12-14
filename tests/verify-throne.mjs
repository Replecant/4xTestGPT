import assert from 'node:assert/strict'
import { throne, throneCities } from '../src/politics/throne.ts'
import { initial, forecast } from '../src/economy/economy.ts'
import { choose, catalogue, study, era } from '../src/research/research.ts'
import { army, hire, strength, rosterFor } from '../src/military/combat.ts'
import { populate, breakdown } from '../src/population/population.ts'
import { recruit, destination, march } from '../src/settlement/expansion.ts'
const s = initial('throne'),
  a = army('throne'),
  r = s.research
const first = {
    owner: 'throne',
    river: true,
    census: populate(Math.random, 'throne'),
    built: ['hall'],
    adj: new Map(),
  },
  second = { id: 2, type: 0, adj: new Map() }
first.adj.set(second, {})
const land = [first]
s.food = 70
const u = recruit(s, first)
u.path = destination(s, u, second)
march(s, land, throne.provinceNames)
assert.equal(land.length, 2)
for (const p of land) {
  assert(throneCities.includes(p.census.city))
  assert.equal(breakdown(p.census, true)[0].name, 'Хашииты')
  assert.equal(breakdown(p.census, false)[0].name, 'Люди')
}
assert(!hire(a, s, 5))
assert(hire(a, s, 4))
for (let i = 0; i < 3; i++) {
  assert.equal(era(r), i)
  for (const t of catalogue.filter((t) => t.era === i && t.culture !== 'fancesca')) {
    assert(choose(r, t.id))
    while (r.active) study(r)
  }
}
assert(!choose(r, 'turtle'))
assert.equal(r.known.size, 18)
assert.equal(strength(1, r), 10)
assert.equal(strength(4, r), 9)
assert.equal(forecast(s, land).innovation, 7)
assert.equal(forecast(s, land).crops, 4)
assert.equal(rosterFor(r.culture)[5].name, 'Пазузу')
s.gold = 240
s.reserve = 45
assert(hire(a, s, 5))
assert.equal(s.gold + s.reserve, 0)
console.log('Throne OK')
