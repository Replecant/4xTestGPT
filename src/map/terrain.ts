import {
  settle,
  generate,
  W,
  H,
  colors,
  names,
  rng,
  type Point,
  type Region,
} from '../world/world.ts'
type C = CanvasRenderingContext2D
export function icon(c: C, t: number, x: number, y: number, s: number) {
  c.save()
  c.translate(x, y)
  c.scale(s, s)
  c.lineJoin = 'round'
  c.lineCap = 'round'
  function ink(d: string, f: string, stroke = '', width = 1.7) {
    const p = new Path2D(d)
    if (f) {
      c.fillStyle = f
      c.fill(p)
    }
    if (stroke) {
      c.strokeStyle = stroke
      c.lineWidth = width
      c.stroke(p)
    }
  }
  if (t === 2) {
    ink('M-22 13L-11 -5L-6 0L2 -18L13 1L16 -3L24 13Z', '#645e57', '#453f37')
    ink(
      'M-20 12L-11 -4L-14 8L-9 4L-12 12M-12 13L2 -17L-1 2L3 -1L-5 12M11 12L16 -2L16 6Z',
      '#d8c6a5',
    )
    ink('M-5 -3L2 -17L10 -3L4 -6L3 -3L0 -7Z', '#fff7da')
  } else if (t === 1) {
    for (const [u, v] of [
      [-12, 1],
      [12, 0],
      [0, 5],
    ]) {
      c.save()
      c.translate(u, v)
      ink('M-1 13V8H1V13Z', '#483b24', '#373823')
      ink('M0 -19L-7 -6H-4L-9 2H-6L-11 10Q0 13 11 10L6 2H9L4 -6H7Z', '#24513b', '#173d30')
      ink('M0 -17L-6 -7L-2 -9L-8 1L-2 -2L-9 9L0 6Z', '#8cb762')
      c.restore()
    }
  } else if (t === 3) {
    ink('M-24 10Q-9 -25 8 9M-7 12Q10 -15 24 12', '#b57b3f', '#734829', 2)
    ink('M-22 9Q-12 -9 -5 -4Q-10 -3 -15 8M-4 11Q5 -1 12 1L3 11', '#ffe19a')
  } else if (t === 4) {
    ink(
      'M-21 6H-7M4 6H21M-14 12H14M-3 1L-7 -13M3 5L7 -9M-6 6Q-10 -2 -16 -3M6 7Q12 0 15 0',
      '',
      '#245550',
      2.5,
    )
    ink('M-6 -9L-8 -16M6 -6L8 -12', '', '#694829', 4)
  } else if (t === 0) {
    ink('M-6 7Q-8 0 -13 -3Q-5 -2 -3 2L-4 -10Q1 -6 1 2Q6 -7 12 -7L5 7Z', '#658439', '#567836', 1)
    ink('M-17 5L-17 -3M14 8L17 1', '', '#6d8b37')
    ink('M-20 -3l3 -4 4 4 -4 3M14 0l3 -4 4 4 -4 3', '#fff6b6')
  } else {
    ink('M-18 -3q5 5 10 0t10 0t10 0M-12 5q5 5 10 0t10 0t10 0', '', '#b9e1db', 2.4)
  }
  c.restore()
}
export function outline(a: Region) {
  const p = new Path2D()
  for (const b of a.poly) p.lineTo(b.x, b.y)
  p.closePath()
  return p
}
export function paint(world: ReturnType<typeof generate>) {
  const layer = document.createElement('canvas')
  layer.width = W * 2
  layer.height = H * 2
  const c = layer.getContext('2d')!,
    random = rng(world.seed)
  c.scale(2, 2)
  c.lineJoin = 'round'
  c.lineCap = 'round'
  for (const a of world.sites) {
    const p = outline(a)
    c.fillStyle = colors[a.type]
    c.strokeStyle = c.fillStyle
    c.lineWidth = 2
    c.stroke(p)
    c.fill(p)
    c.save()
    c.clip(p)
    const g = c.createLinearGradient(a.x - 30, a.y - 60, a.x + 25, a.y + 55)
    g.addColorStop(0, '#fff1ae44')
    g.addColorStop(1, '#172d351f')
    c.fillStyle = g
    c.fill(p)
    for (let i = 0; i < 105; i++) {
      const x = a.x + random() * 210 - 105,
        y = a.y + random() * 210 - 105
      c.fillStyle = random() < 0.5 ? '#fff5b349' : '#293d3026'
      c.fillRect(x, y, random() * 4 + 1, 1.6)
    }
    for (let i = 0; i < 20; i++) {
      const x = a.x + random() * 200 - 100,
        y = a.y + random() * 200 - 100
      if (Math.hypot(x - a.x, y - a.y) < 35) continue
      c.globalAlpha = 0.37
      icon(c, a.type, x, y, 0.23 + random() * 0.19)
    }
    c.restore()
  }
  for (const a of world.sites) {
    const p = outline(a)
    c.strokeStyle = a.type === 5 ? '#193f5355' : '#403b27a8'
    c.lineWidth = a.type === 5 ? 1 : 1.6
    c.stroke(p)
    if (a.type === 5) continue
    c.save()
    c.clip(p)
    c.strokeStyle = '#fff2b264'
    c.lineWidth = 4
    c.stroke(p)
    c.restore()
  }
  const streams = new Path2D()
  for (const river of world.rivers) {
    streams.moveTo(river[0].x, river[0].y)
    for (let i = 1; i < river.length; i++) {
      const a = river[i - 1],
        b = river[i],
        dx = b.x - a.x,
        dy = b.y - a.y
      const bend = (random() > 0.5 ? 1 : -1) * 0.24
      streams.bezierCurveTo(
        a.x + dx * 0.4 + dy * bend,
        a.y + dy * 0.4 - dx * bend,
        b.x - dx * 0.4 - dy * bend,
        b.y - dy * 0.4 + dx * bend,
        b.x,
        b.y,
      )
    }
  }
  for (const [width, color] of [
    [9, '#29565f'],
    [6.5, '#61d5ed'],
    [2, '#c4f4ef'],
  ] as const) {
    c.lineWidth = width
    c.strokeStyle = color
    c.stroke(streams)
  }
  for (const a of world.sites) {
    c.save()
    c.clip(outline(a))
    if (a.owner && a.owner !== 'raiders') {
      c.restore()
      continue
    }
    let pos: Point = a
    if (a.river) {
      let best = -1
      for (let i = 0; i < 16; i++) {
        const x = a.x + Math.cos(i * 0.393) * 21,
          y = a.y + Math.sin(i * 0.393) * 20
        c.lineWidth = 30
        if (c.isPointInStroke(streams, x * 2, y * 2)) continue
        const r = Math.min(...a.poly.map((b) => Math.hypot(x - b.x, y - b.y)))
        if (r > best) {
          pos = { x, y }
          best = r
        }
      }
    }
    icon(c, a.type, pos.x, pos.y, a.river ? 0.66 : 1)
    c.restore()
  }
  return layer
}
