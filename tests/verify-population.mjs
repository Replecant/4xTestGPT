import { populate, cities, breakdown } from '../src/population/population.ts'
import assert from 'node:assert/strict'
for (let i = 0; i < 100; i++) {
  const c = populate()
  assert(cities.includes(c.city) && c.total > 0)
  assert.deepEqual(c.groups, { fancesca: c.total })
  for (const people of [false, true]) {
    const rows = breakdown(c, people)
    assert.equal(rows.length, 1)
    assert.equal(rows[0].name, people ? 'Фанческанцы' : 'Люди')
    assert.equal(rows[0].pct, 100)
    assert.equal(rows[0].count, c.total)
  }
}
