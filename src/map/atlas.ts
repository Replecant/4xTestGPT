import { hostiles } from '../opponents/hostiles.ts'
import { caravans } from '../settlement/caravans.ts'
import { forecast, harvest } from '../economy/economy.ts'
import { localInfo, signed } from '../interface/supplies.ts'
import { missions } from '../scouting/missions.ts'
import { populate } from '../population/population.ts'
import { province } from '../population/province.ts'
import { construction } from '../buildings/construction.ts'
import { assignName } from '../world/provinceNames.ts'
import { treasury } from '../interface/treasury.ts'
import type { Faction } from '../app/factions.ts'
import { settle, generate, W, H, colors, names, type Point, type Region } from '../world/world.ts'
import { icon, paint, outline } from './terrain.ts'
export function openMap(close: () => void, faction: Faction) {
  const root = document.createElement('div')
  root.id = 'atlas'
  root.dataset.culture = faction.cultureId
  root.innerHTML =
    '<header><button id="back">‹ Меню</button><strong>Венец эпох</strong><output>Карта мира</output><button id="again">↻ Другая карта</button></header><div id="commands"><select aria-label="Провинция"></select><button id="hire">Найм</button></div><article><canvas></canvas><aside><button aria-label="Приблизить">+</button><button aria-label="Отдалить">−</button><button aria-label="Вся карта">⌖</button></aside></article><nav></nav>'
  document.body.append(root)
  let current: Region
  const bank = treasury(root, () => current, faction.cultureId)
  const selector = root.querySelector('select')!
  function local(r: Region) {
    current = r
    selector.replaceChildren()
    for (const a of bank.land()) selector.add(new Option(a.name, String(a.id), false, a === r))
    city.update()
  }
  selector.onchange = () => {
    local(bank.land()[selector.selectedIndex])
    focusRegion(current)
  }
  root
    .querySelector('#hire')!
    .addEventListener('click', () => root.dispatchEvent(new Event('hireMenu')))
  root.querySelector('strong')!.innerHTML = faction.seal + faction.name
  const canvas = root.querySelector('canvas')!,
    ctx = canvas.getContext('2d')!,
    out = root.querySelector('output')!
  const marker = document.createElement('div')
  marker.className = 'homeSeal'
  marker.innerHTML = faction.seal
  const plaque = document.createElement('div')
  plaque.className = 'provinceName'
  root.querySelector('article')!.prepend(marker, plaque)
  const locate = document.createElement('button')
  locate.innerHTML = faction.seal
  locate.title = 'Моя провинция'
  locate.setAttribute('aria-label', locate.title)
  root.querySelector('aside')!.prepend(locate)
  let home: Region
  const city = construction(root, faction.style, bank, () => current)
  const inspect = province(root, faction, city.show, (r) => localInfo(bank.state(), bank.land(), r))
  const enemies = hostiles(root, bank, draw, focusRegion)
  const scout = missions(root, bank.scout, draw, focusRegion)
  const settlers = caravans(
    root,
    bank,
    () => current,
    faction.provinceNames,
    draw,
    focusRegion,
    local,
  )
  root.addEventListener('cancelScout', scout.cancel)
  root.addEventListener('scoutOpen', () => {
    settlers.cancel()
    draw()
    scout.open()
  })
  root.addEventListener('manageSettlers', scout.cancel, true)
  root.addEventListener('recruitSettler', scout.cancel, true)
  root.addEventListener('scoutPick', settlers.cancel)
  root.addEventListener('scoutTurn', (e) => {
    settlers.turn()
    enemies.turn()
    draw()
    const r = (e as CustomEvent).detail
    if (r) scout.report(r)
  })
  plaque.onclick = () => {
    if (!settlers.choose(home) && !scout.choose(home)) {
      local(home)
      inspect(home)
    }
  }
  plaque.tabIndex = 0
  plaque.setAttribute('role', 'button')
  plaque.onkeydown = (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault()
      plaque.click()
    }
  }
  const legend = root.querySelector('nav')!
  names.concat('Река').forEach((name, t) => {
    const label = document.createElement('span'),
      sw = document.createElement('canvas')
    sw.width = 72
    sw.height = 52
    const c = sw.getContext('2d')!
    c.fillStyle = colors[t] || colors[0]
    c.fillRect(0, 0, 72, 52)
    if (t < 6) icon(c, t, 36, 26, 1.35)
    else {
      c.lineWidth = 10
      c.strokeStyle = '#246586'
      const p = new Path2D('M-2 41C32 44 36 3 74 12')
      c.stroke(p)
      c.lineWidth = 6
      c.strokeStyle = '#7ee5ff'
      c.stroke(p)
    }
    label.append(sw, name)
    legend.append(label)
  })
  let world: ReturnType<typeof generate>, layer: HTMLCanvasElement
  let zoom = 1,
    x = 0,
    y = 0,
    scale = 1,
    selected: Region | undefined,
    hover: Region | undefined
  function draw() {
    const w = canvas.clientWidth,
      h = canvas.clientHeight,
      d = Math.min(devicePixelRatio, 2)
    canvas.width = Math.round(w * d)
    canvas.height = Math.round(h * d)
    scale = Math.min(w / W, h / H) * zoom
    const clamp = (v: number, m: number) => (m > 0 ? Math.min(m, Math.max(-m, v)) : 0)
    x = clamp(x, (W * scale - w) / 2)
    y = clamp(y, (H * scale - h) / 2)
    ctx.scale(d, d)
    ctx.translate(w / 2 + x, h / 2 + y)
    ctx.scale(scale, scale)
    ctx.translate(-W / 2, -H / 2)
    ctx.drawImage(layer, 0, 0, W, H)
    enemies.paint(ctx, scale, outline)
    for (const r of bank.land()) {
      const border = outline(r)
      ctx.fillStyle = '#efb3404d'
      ctx.fill(border)
      ctx.strokeStyle = faction.style.accent
      ctx.lineWidth = 6 / scale
      ctx.stroke(border)
      ctx.strokeStyle = '#ffd675'
      ctx.lineWidth = 2.5 / scale
      ctx.stroke(border)
      if (r !== home) {
        ctx.save()
        ctx.translate(r.x, r.y)
        ctx.fillStyle = faction.style.accent
        ctx.strokeStyle = '#ffe18d'
        ctx.lineWidth = 2
        ctx.fillRect(-11, -10, 22, 20)
        ctx.strokeRect(-11, -10, 22, 20)
        ctx.textAlign = 'center'
        ctx.fillStyle = '#ffedbb'
        ctx.font = '16px Georgia'
        ctx.fillText('♜', 0, 6)
        if (zoom >= 1.6) {
          ctx.font = '14px Book'
          ctx.strokeStyle = '#261817'
          ctx.lineWidth = 3
          ctx.strokeText(r.name!, 0, 27)
          ctx.fillText(r.name!, 0, 27)
        }
        ctx.restore()
      }
    }
    marker.style.left = w / 2 + x + (home.x - W / 2) * scale + 'px'
    marker.style.top = h / 2 + y + (home.y - H / 2) * scale + 'px'
    marker.style.width = Math.min(54, Math.max(21, 39 * scale)) + 'px'
    const mx = w / 2 + x + (home.x - W / 2) * scale,
      my = h / 2 + y + (home.y - H / 2) * scale
    const offset = parseFloat(marker.style.width) * 0.56 + 15
    plaque.hidden = mx < 0 || mx > w || my < 0 || my > h
    const pad = plaque.offsetWidth / 2 + 5
    plaque.style.left = Math.max(pad, Math.min(w - pad, mx)) + 'px'
    plaque.style.top = (my + offset + 14 > h ? my - offset : my + offset) + 'px'
    for (const a of [selected, hover])
      if (a && a !== home) {
        const p = outline(a)
        ctx.fillStyle = '#fff9af35'
        ctx.fill(p)
        ctx.strokeStyle = '#352b21'
        ctx.lineWidth = 5 / scale
        ctx.stroke(p)
        ctx.strokeStyle = a === selected ? '#ffd267' : '#fff4cf'
        ctx.lineWidth = 2.6 / scale
        ctx.stroke(p)
      }
    scout.draw(ctx, scale, home)
    settlers.paint(ctx, scale)
    const a = hover || selected
    out.textContent = a
      ? (a.name || '№ ' + a.id) +
        ' · ' +
        names[a.type] +
        (a.coastal ? ' · Побережье' : '') +
        (a.river ? ' · Река' : '')
      : 'Карта мира'
  }
  function reset() {
    zoom = 1
    x = y = 0
    draw()
  }
  function fresh() {
    world = generate(crypto.getRandomValues(new Uint32Array(1))[0], faction.world.size)
    home = settle(world.sites, faction.cultureId, faction.startRule)
    plaque.textContent = assignName(home, world.sites, faction.provinceNames)
    home.census = populate(Math.random, faction.cultureId)
    plaque.title = 'Сведения о провинции · ' + home.census.city
    locate.title = 'Моя провинция · ' + home.name
    bank.reset(world.sites.filter((a) => a.owner === faction.cultureId))
    enemies.reset(world.sites, home, faction.world)
    local(home)
    layer = paint(world)
    selected = home
    hover = undefined
    reset()
  }
  function change(f: number, px = 0, py = 0) {
    const z = Math.min(6, Math.max(1, zoom * f))
    x = px + ((x - px) * z) / zoom
    y = py + ((y - py) * z) / zoom
    zoom = z
    hover = undefined
    draw()
  }
  locate.onclick = () => {
    local(home)
    focusRegion(home)
  }
  function focusRegion(r: Region) {
    selected = r
    hover = undefined
    zoom = Math.min(6, Math.max(2, 1.6 / Math.min(canvas.clientWidth / W, canvas.clientHeight / H)))
    const unit = Math.min(canvas.clientWidth / W, canvas.clientHeight / H) * zoom
    x = (W / 2 - r.x) * unit
    y = (H / 2 - r.y) * unit
    draw()
  }
  const controls = root.querySelectorAll('aside button:not(:first-child)')
  controls[0].addEventListener('click', () => change(1.4))
  controls[1].addEventListener('click', () => change(1 / 1.4))
  controls[2].addEventListener('click', reset)
  canvas.onwheel = (e) => {
    e.preventDefault()
    change(
      e.deltaY < 0 ? 1.18 : 1 / 1.18,
      e.offsetX - canvas.clientWidth / 2,
      e.offsetY - canvas.clientHeight / 2,
    )
  }
  function hit(e: PointerEvent) {
    return world.sites.find((a) =>
      ctx.isPointInPath(
        outline(a),
        (e.offsetX * canvas.width) / canvas.clientWidth,
        (e.offsetY * canvas.height) / canvas.clientHeight,
      ),
    )
  }
  let drag: Point | undefined,
    moved = false
  canvas.onpointerdown = (e) => {
    canvas.setPointerCapture(e.pointerId)
    drag = { x: e.clientX - x, y: e.clientY - y }
    moved = false
  }
  canvas.onpointermove = (e) => {
    if (drag) {
      if (Math.hypot(e.clientX - drag.x - x, e.clientY - drag.y - y) > 4) moved = true
      if (moved) {
        x = e.clientX - drag.x
        y = e.clientY - drag.y
        hover = undefined
        draw()
      }
    } else {
      const a = hit(e)
      if (a !== hover) {
        hover = a
        draw()
      }
    }
  }
  canvas.onpointerup = (e) => {
    if (!moved) {
      selected = hit(e)
      hover = undefined
      draw()
      if (selected && !settlers.choose(selected) && !scout.choose(selected)) {
        if (selected.owner === faction.cultureId) {
          local(selected)
          inspect(selected)
        } else if (selected.owner === 'raiders' || selected.owner?.startsWith('rival'))
          enemies.open(selected)
        else if (bank.scout().reports.has(selected)) scout.report(selected)
      }
    }
    drag = undefined
  }
  canvas.onpointercancel = () => (drag = undefined)
  canvas.onpointerleave = () => {
    hover = undefined
    draw()
  }
  root.querySelector('#again')!.addEventListener('click', fresh)
  const key = (e: KeyboardEvent) => {
    if (
      e.key === 'Escape' &&
      !root.querySelector('dialog[open]') &&
      !settlers.cancel() &&
      !scout.cancel()
    )
      exit()
  }
  function exit() {
    window.removeEventListener('resize', draw)
    window.removeEventListener('keydown', key)
    root.remove()
    close()
  }
  root.querySelector('#back')!.addEventListener('click', exit)
  window.addEventListener('resize', draw)
  window.addEventListener('keydown', key)
  fresh()
}
