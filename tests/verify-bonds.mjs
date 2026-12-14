import assert from 'node:assert/strict'
import { decree, initial, advance, prepare } from '../src/economy/economy.ts'
import { populate } from '../src/population/population.ts'
const region = () => ({ owner: 'throne', type: 0, census: populate(() => 0, 'throne') })
const a = region(),
  b = region(),
  s = initial('throne'),
  c = a.census
assert.equal(c.slaves, 2400)
assert(decree(initial(), a, 'bond'))
assert(!decree(s, a, 'bond'))
assert(decree(s, b, 'bond'))
assert.equal(c.total, 12000)
assert.equal(s.stability, 55)
assert(!decree(s, a, 'rite'))
assert(decree(s, b, 'rite'))
assert.equal(s.stability, 67)
assert.equal(c.total, 11250)
assert.equal(c.slaves, 2650)
a.project = { kind: 'mill', remaining: 1 }
assert(!decree(s, a, 'rush'))
assert.deepEqual(a.built, ['mill'])
assert(decree(s, a, 'rush'))
assert.equal(c.groups.throne, 10850)
assert.equal(c.slaves, 2250)
s.food = 60
assert(prepare(s, [a]))
assert.equal(c.slaves, 2250)
for (let i = 0; i < 4; i++) advance(s, [a, b])
assert(!decree(s, b, 'rite'))
console.log('Bonds OK')
