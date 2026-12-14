import { personality, selectProvince } from '../ai/personality.ts'
import { cultures, garrison, availableRivals, type Culture } from './cultures.ts'
import type { Region } from '../world/world.ts'
import { banners, camps, alive, type Keep } from './raiders.ts'
function occupy(r: Region, id: number, turn: number, culture: Culture, capital: string): Keep {
  r.owner = 'rival' + id
  r.name = capital + (turn === 1 ? '' : ' · ' + r.id)
  return {
    r,
    realm: id,
    culture,
    capital,
    tier: turn === 1 ? 2 : 1,
    tribe: 2,
    guard: garrison(culture, turn === 1),
    next: turn + 5,
  }
}
export function populateWorld(
  sites: Region[],
  home: Region,
  o: import('../app/settings.ts').Options,
  random = Math.random,
) {
  const rivals: Keep[] = []
  const roster = availableRivals(home.owner!).slice(0, Math.max(0, o.rivals))
  for (const [i, culture] of roster.entries()) {
    const options = sites.filter((r) => !r.owner && r.type !== 5 && r !== home && !home.adj.has(r))
    const score = (r: Region) =>
      Math.min(...[home, ...rivals.map((b) => b.r)].map((a) => Math.hypot(a.x - r.x, a.y - r.y)))
    options.sort((a, b) => score(b) - score(a))
    const pool = options.filter((a) => [...a.adj.keys()].some((b) => b.type !== 5 && !b.owner))
    const names = cultures[culture].cities.filter(
      (n) => n !== home.census?.city && !sites.some((r) => r.name === n),
    )
    const capital = names[Math.floor(random() * names.length)]
    rivals.push(
      occupy(
        (pool.length ? pool : options)[
          Math.floor(random() * Math.min(4, pool.length || options.length))
        ],
        i,
        1,
        culture,
        capital,
      ),
    )
  }
  return [
    ...rivals,
    ...camps(sites, home, random, o.low + Math.floor(random() * (o.high - o.low + 1))),
  ]
}
export function expand(bases: Keep[], turn: number, blocked: Region[]) {
  for (let id = 0; id < banners.length; id++) {
    const own = bases.filter((b) => alive(b) && b.realm === id)
    if (!own.some((b) => b.tier === 2) || own.length >= 4) continue
    if (turn % personality(own[0].culture!).expansionInterval) continue
    const pool = own
      .flatMap((b) => [...b.r.adj.keys()])
      .filter((r) => !r.owner && r.type !== 5 && !blocked.includes(r))
    const target = selectProvince(own[0].culture!, pool)
    if (target) bases.push(occupy(target, id, turn, own[0].culture!, own[0].capital!))
  }
}
