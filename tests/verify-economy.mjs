import { advance, forecast, initial } from '../src/economy/economy.ts'
import assert from 'node:assert/strict'
const land = [{ coastal: true, river: true }]
for (const tax of [0, 1, 2]) {
  const s = initial()
  s.tax = tax
  assert.equal(forecast(s, land).income, [13, 17, 21][tax])
  for (let i = 0; i < 50; i++) {
    const f = forecast(s, land),
      old = { ...s }
    advance(s, land)
    assert.equal(s.gold, old.gold + f.income)
    assert.equal(s.reserve, Math.min(100, old.reserve + f.recruits))
    assert.equal(s.turn, old.turn + 1)
  }
  assert.equal(s.reserve, 100)
  assert.equal(s.stability, [100, 80, 40][tax])
  assert.equal(forecast(s, land).gain, 0)
}
console.log('Economy OK')
