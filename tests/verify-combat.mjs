import assert from 'node:assert/strict'
import { army, hire, duel, encounter, total, resolve, finish } from '../src/military/combat.ts'
for (const [x, y] of [
  [0, 3],
  [1, 0],
  [3, 1],
  [0, -1],
]) {
  assert.equal(duel(x, y), 1)
  assert.equal(duel(y, x), -1)
}
for (let i = 0; i < 1000; i++) {
  const a = army(),
    s = { gold: 100, reserve: 30, turn: 1 }
  assert(hire(a, s, 1))
  assert.equal(s.gold, 70)
  assert.equal(s.reserve, 23)
  const b = encounter(a, i % 2 === 0)
  while (!b.result) {
    resolve(b)
    assert(b.round <= 5)
    assert([...b.own, ...b.enemy].every((n) => n >= 0))
  }
  finish(b, a, s)
  finish(b, a, s)
  assert.equal(s.gold, 70 + (!b.training && b.result === 'Победа' ? 45 : 0))
  assert.deepEqual(a.counts, b.training ? [3, 3, 0, 1, 0, 0] : b.own)
}
console.log('1000 battles OK')
