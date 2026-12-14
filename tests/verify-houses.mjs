import assert from 'node:assert/strict'
import { advance, forecast, initial } from '../src/economy/economy.ts'
import { influence, patronize, award } from '../src/politics/houses.ts'
for (const i of [0, 1, 2, 3]) {
  const s = initial(),
    r = { name: 'А', owner: 'fancesca', type: 0 },
    land = [r]
  const f = forecast(s, land)
  assert(patronize(s, i))
  assert(!patronize(s, (i + 1) % 4))
  const g = forecast(s, land)
  assert.equal(
    [
      g.income - f.income,
      g.foodBalance - f.foodBalance,
      g.recruits - f.recruits,
      g.target - f.target,
    ][i],
    [4, 4, 2, 6][i],
  )
  while (s.turn < 5) advance(s, land)
  const gold = s.gold,
    bid = s.council.offer.bids.find((b) => b.buyer === i)
  assert(award(s, i))
  assert(!award(s, i))
  assert.equal(s.gold, gold + bid.price)
  assert.equal(r.owner, 'fancesca')
  assert.equal(s.council.titles.get(r), i)
  assert.equal(influence(s).rent, 2)
  for (let n = 0; n < 14; n++) {
    advance(s, land)
    assert.equal(
      influence(s).shares.reduce((a, b) => a + b),
      100,
    )
  }
  assert.equal(influence(s).penalty, 10)
  assert(patronize(s, -1))
  for (let n = 0; n < 8; n++) advance(s, land)
  assert.equal(influence(s).penalty, 0)
}
const t = initial('throne')
assert(!patronize(t, 1))
assert(!award(t, 0))
assert.equal(t.council, null)
console.log('Houses OK')
