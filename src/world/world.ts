import type { Census } from '../population/population.ts'
import type { Construction } from '../buildings/buildings.ts'
export type Point = { x: number; y: number }
export const W = 1600,
  H = 900
export const names = ['Луг', 'Лес', 'Горы', 'Холмы', 'Болото', 'Водоём']
export const colors = ['#c5cf79', '#60965e', '#adaba0', '#d8ac60', '#80af96', '#498da3']
export function rng(seed: number) {
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    return seed / 4294967296
  }
}
export const dist = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.y - b.y)
function mix(a: Point, b: Point, t: number) {
  return { x: a.x + t * (b.x - a.x), y: a.y + t * (b.y - a.y) }
}
export type Region = Point &
  Construction & {
    id: number
    poly: Point[]
    adj: Map<Region, Point>
    type: number
    depth: number
    river: boolean
    census?: Census
    owner?: string
    name?: string
    coastal?: boolean
  }
// Intersect perpendicular bisector half-planes to form a Voronoi cell.
function cell(a: Region, sites: Region[]) {
  let p = [
    { x: 0, y: 0 },
    { x: W, y: 0 },
    { x: W, y: H },
    { x: 0, y: H },
  ]
  for (const b of sites) {
    if (b === a) continue
    const m = mix(a, b, 0.5)
    const side = (q: Point) => (q.x - m.x) * (b.x - a.x) + (q.y - m.y) * (b.y - a.y)
    const next: Point[] = []
    p.forEach((q, i) => {
      const r = p[(i + 1) % p.length],
        u = side(q),
        v = side(r)
      if (u <= 0) next.push(q)
      if (u <= 0 !== v <= 0) next.push(mix(q, r, u / (u - v)))
    })
    p = next
  }
  return p
}
export function generate(seed: number, count = 162) {
  const rand = rng(seed),
    sites: Region[] = []
  while (sites.length < count) {
    const p = { x: 30 + rand() * (W - 60), y: 30 + rand() * (H - 60) }
    if (sites.every((a) => dist(p, a) > 59 * Math.sqrt(162 / count)))
      sites.push({
        ...p,
        id: sites.length + 1,
        poly: [],
        adj: new Map(),
        type: 0,
        depth: Infinity,
        river: false,
      })
  }
  // Cache shared coastlines in both directions to keep borders watertight.
  const edges = new Map<string, Point[]>()
  for (const a of sites) {
    const p = cell(a, sites)
    p.forEach((q, i) => {
      const b = p[(i + 1) % p.length],
        m = mix(q, b, 0.5),
        len = dist(q, b)
      const other = sites.find((c) => c !== a && Math.abs(dist(c, m) - dist(a, m)) < 1e-6)
      if (!other) {
        a.poly.push(q)
        return
      }
      const key = [a.id, other.id].sort().join('/')
      let edge = edges.get(key)
      if (!edge) {
        edge = [q]
        const n = Math.max(2, Math.round(len / 14) * 2)
        for (let j = 1; j < n; j++) {
          const t = j / n,
            v = mix(q, b, t),
            d = ((rand() - 0.5) * Math.min(11, len * 0.14) * Math.sin(t * Math.PI)) / len
          edge.push({ x: v.x + (q.y - b.y) * d, y: v.y + (b.x - q.x) * d })
        }
        edge.push(b)
        edges.set(key, edge)
      } else edge = edge.slice().reverse()
      a.poly.push(...edge.slice(0, -1))
      if (len > 14) a.adj.set(other, edge[(edge.length - 1) / 2])
    })
  }
  const phase = () => rand() * 6.28
  const [u, v, w, k, l] = Array.from({ length: 5 }, phase)
  const queue: Region[] = []
  for (const a of sites) {
    const x = a.x / W,
      y = a.y / H
    const sea =
      Math.hypot((x - 0.5) * 1.78, (y - 0.5) * 1.72) +
      0.16 * Math.sin(x * 12 + y * 6 + u) +
      0.12 * Math.cos(y * 12 + v) +
      rand() * 0.12
    if (sea > 0.96) {
      a.type = 5
      a.depth = 0
      queue.push(a)
    }
  }
  // Distance to open water provides a downhill drainage field.
  for (const a of queue)
    for (const b of a.adj.keys())
      if (b.depth > a.depth + 1) {
        b.depth = a.depth + 1
        queue.push(b)
      }
  if (queue.length !== sites.length) return generate(seed + 1, count)
  for (const a of sites)
    if (a.depth) {
      const wet = Math.sin(a.x / 155 + w) + Math.cos(a.y / 105 + k) + rand() * 0.85
      const ridge =
        Math.sin(a.x / 125 + a.y / 180 + l) +
        Math.cos(a.y / 140 + v) +
        0.35 * a.depth +
        rand() * 0.55
      a.type =
        ridge > 2.38 ? 2 : ridge > 1.58 ? 3 : a.depth <= 2 && wet > 1.3 ? 4 : wet > 0.55 ? 1 : 0
    }
  const rivers: Point[][] = [],
    sources: Region[] = []
  const score = (a: Region) => a.depth + (a.type === 2 ? 2 : a.type === 3 ? 1 : 0)
  for (const a of [...sites].sort((a, b) => score(b) - score(a))) {
    if (a.depth < 3 || sources.some((b) => dist(a, b) < 280) || a.river) continue
    sources.push(a)
    a.type = 2
    let q = a
    const path: Point[] = [a]
    while (q.depth && !q.river) {
      q.river = true
      const candidates = [...q.adj.keys()].filter((b) => b.depth < q.depth)
      const cost = (b: Region) => dist(q, b) + (b.type === 2 ? 200 : b.type === 3 ? 60 : 0)
      const b = candidates.sort((s, t) => cost(s) - cost(t))[0]
      path.push(q.adj.get(b)!)
      if (b.depth) path.push(b)
      q = b
    }
    rivers.push(path)
    if (rivers.length === 6) break
  }
  if (rivers.length < 3 || names.some((_, i) => sites.filter((a) => a.type === i).length < 4))
    return generate(seed + 1, count)
  return { sites, rivers, seed }
}

export { settle, type StartRule } from './start.ts'
