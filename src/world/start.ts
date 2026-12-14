import { W, H, type Region } from './world.ts'
export type StartRule = {
  terrain: number
  preferSea: boolean
  minNeighbours?: number
  preferRiver?: boolean
}
export function settle(sites: Region[], owner: string, rule: StartRule, random = Math.random) {
  // Only water connected to a map edge counts as open sea.
  const sea = new Set(
    sites.filter(
      (a) =>
        a.type === 5 &&
        a.poly.some((p) => p.x < 1e-6 || p.y < 1e-6 || p.x > W - 1e-6 || p.y > H - 1e-6),
    ),
  )
  for (const a of sea) for (const b of a.adj.keys()) if (b.type === 5) sea.add(b)
  for (const a of sites) a.coastal = a.type !== 5 && [...a.adj.keys()].some((b) => sea.has(b))
  let pool = sites.filter((a) => a.type === rule.terrain && !a.owner)
  if (!pool.length) throw Error('Нет подходящих провинций')
  const connected = pool.filter(
    (a) => [...a.adj.keys()].filter((b) => b.type !== 5).length >= (rule.minNeighbours ?? 0),
  )
  if (connected.length) pool = connected
  if (rule.preferRiver && pool.some((a) => a.river)) pool = pool.filter((a) => a.river)
  if (rule.preferSea && sea.size) {
    const distance = new Map<Region, number>()
    for (const a of sea) distance.set(a, 0)
    for (const [a, d] of distance)
      for (const b of a.adj.keys()) {
        if (!distance.has(b) && b.type !== 5) distance.set(b, d + 1)
      }
    const steps = (a: Region) => distance.get(a) ?? Infinity
    const nearest = Math.min(...pool.map(steps))
    pool = pool.filter((a) => steps(a) === nearest)
  }
  const home = pool[Math.floor(random() * pool.length)]
  home.owner = owner
  return home
}
