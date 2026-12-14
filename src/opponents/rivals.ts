import type { Region } from '../world/world.ts'
import { realms, camps, alive, type Keep } from './raiders.ts'
function occupy(r: Region, id: number, turn: number): Keep {
  r.owner = 'rival' + id
  r.name = realms[id] + (turn === 1 ? '' : ' · ' + r.id)
  return {
    r,
    realm: id,
    tier: turn === 1 ? 2 : 1,
    tribe: 2,
    guard: turn === 1 ? [2, 4, 1, 2, 1, 0] : [2, 2, 0, 1, 0, 0],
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
  for (let i = 0; i < o.rivals; i++) {
    const options = sites.filter((r) => !r.owner && r.type !== 5 && r !== home && !home.adj.has(r))
    const score = (r: Region) =>
      Math.min(...[home, ...rivals.map((b) => b.r)].map((a) => Math.hypot(a.x - r.x, a.y - r.y)))
    options.sort((a, b) => score(b) - score(a))
    const pool = options.filter((a) => [...a.adj.keys()].some((b) => b.type !== 5 && !b.owner))
    rivals.push(
      occupy(
        (pool.length ? pool : options)[
          Math.floor(random() * Math.min(4, pool.length || options.length))
        ],
        i,
        1,
      ),
    )
  }
  return [
    ...rivals,
    ...camps(sites, home, random, o.low + Math.floor(random() * (o.high - o.low + 1))),
  ]
}
export function expand(bases: Keep[], turn: number, blocked: Region[]) {
  if (turn % 6) return
  for (let id = 0; id < realms.length; id++) {
    const own = bases.filter((b) => alive(b) && b.realm === id)
    if (!own.some((b) => b.tier === 2) || own.length >= 4) continue
    const pool = own
      .flatMap((b) => [...b.r.adj.keys()])
      .filter((r) => !r.owner && r.type !== 5 && !blocked.includes(r))
    if (pool.length) bases.push(occupy(pool[Math.floor(Math.random() * pool.length)], id, turn))
  }
}
