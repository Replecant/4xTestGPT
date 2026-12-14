import {
  establish,
  hostile,
  support,
  diplomacyTurn,
  type Embassy,
  states,
} from '../diplomacy/relations.ts'
import { embassyPanel } from '../diplomacy/panel.ts'
import { populateWorld, expand } from './rivals.ts'
import {
  alive,
  rank,
  side,
  banners,
  tick,
  capacities,
  type Conflict,
  type Keep,
} from './raiders.ts'
import { total, units } from '../military/combat.ts'
import { names, type Region } from '../world/world.ts'
import type { treasury } from '../interface/treasury.ts'
export function hostiles(
  root: HTMLElement,
  bank: ReturnType<typeof treasury>,
  draw: () => void,
  focus: (r: Region) => void,
) {
  let bases: Keep[] = [],
    queue: Conflict[] = [],
    last = 0
  const d = document.createElement('dialog')
  d.id = 'hostiles'
  root.append(d)
  const btn = document.createElement('button')
  btn.id = 'threats'
  root.querySelector('#commands')!.append(btn)
  const end = root.querySelector<HTMLButtonElement>('#endTurn')!
  const active = () => bases.filter(alive)
  const near = (b: Keep) => bank.land().some((r) => b.r.adj.has(r))
  let table: Embassy = new Map()
  const diplomacy = embassyPanel(
    root,
    bank,
    () => table,
    active,
    near,
    (b) => focus(b.r),
  )
  const count = (arr: number[]) =>
    arr.flatMap((n, i) => (n ? [units[i].name + ' × ' + n] : [])).join(' · ')
  function badge() {
    const n = active().filter((b) => b.raid).length
    btn.textContent = queue.length ? '⚠ Защита · ' + queue.length : n ? '⚠ Набег · ' + n : 'Угрозы'
    btn.classList.toggle('alarm', n > 0)
  }
  function show(title: string, body: string, actions: [string, () => void][]) {
    d.innerHTML = '<h2>' + title + '</h2>' + body
    for (const [label, fn] of actions) {
      const el = document.createElement('button')
      el.textContent = label
      el.onclick = () => {
        d.close()
        fn()
      }
      d.append(el)
    }
    const close = document.createElement('button')
    close.textContent = 'К карте'
    close.onclick = () => d.close()
    d.append(close)
    d.showModal()
  }
  function fight(c: Conflict) {
    if (!hostile(c.base, table)) return
    c.support = support(table)
    if (!c.target) last = bank.state().turn
    else queue = queue.filter((x) => x !== c)
    root.dispatchEvent(new CustomEvent('conflict', { detail: c }))
    badge()
  }
  function inspect(b: Keep) {
    const pending = queue.find((c) => c.base === b)
    const actions: [string, () => void][] = []
    const busy = end.disabled
    if (pending && !busy) actions.push(['Защитить · ' + pending.target!.name, () => fight(pending)])
    const atWar = hostile(b, table)
    if (b.realm !== undefined && !busy && !queue.length)
      actions.push(['Дипломатия · ' + states[table.get(b.realm)!.status], () => diplomacy(b.realm)])
    const can = atWar && near(b) && !busy && !queue.length && last !== bank.state().turn
    if (can) actions.push(['Атаковать', () => fight({ base: b, force: b.guard })])
    actions.push(['Показать на карте', () => focus(b.r)])
    show(
      b.r.name!,
      '<b>' +
        rank(b) +
        ' · ' +
        side(b) +
        '</b><p>' +
        names[b.r.type] +
        ' · Гарнизон ' +
        total(b.guard) +
        ' / ' +
        capacities[b.tier] +
        '</p><p>' +
        count(b.guard) +
        '</p>' +
        (b.raid
          ? '<div class="warning">' +
            (pending ? 'Набег на ' : 'Через ход под ударом — ') +
            b.raid.target.name +
            '<p>' +
            count(b.raid.force) +
            '</p></div>'
          : '') +
        '<p>' +
        (!atWar
          ? 'Нападение возможно только в состоянии войны.'
          : !near(b)
            ? 'Для атаки нужна общая граница.'
            : busy
              ? 'Завершите текущий бой.'
              : queue.length
                ? 'Сначала отразите набеги.'
                : !can
                  ? 'Одна атака за ход.'
                  : 'Победа освободит землю для поселенцев и принесёт ' +
                    [30, 55, 90][b.tier] +
                    ' золота.') +
        '</p>',
      actions,
    )
  }
  function list() {
    const arr = active().sort(
      (a, b) => Number(!!b.raid) - Number(!!a.raid) || Number(near(b)) - Number(near(a)),
    )
    show(
      'Угрозы',
      '<p>' +
        (arr.length
          ? 'Державы · ' +
            new Set(arr.filter((b) => b.realm !== undefined).map((b) => b.realm)).size +
            ' · Обители · ' +
            arr.filter((b) => b.realm === undefined).length +
            '</p><p>Державы занимают соседнюю землю раз в 6 ходов, экспансионисты — раз в 4 хода, до 4 провинций. Потеря столицы останавливает расширение. Гарнизоны восстанавливают один отряд каждые три хода в отсутствие похода. Нейтралы и воюющие державы без черты «Спокойный» совершают набеги с интервалом 4–8 ходов.'
          : 'Противников нет.') +
        '</p>',
      arr.map((b) => [
        (b.raid ? '⚠ ' + b.raid.target.name + ' ← ' : near(b) ? '◆ ' : '') +
          b.r.name +
          ' · ' +
          (b.culture ? side(b) + ' · ' : '') +
          rank(b) +
          ' · ' +
          total(b.guard),
        () => inspect(b),
      ]),
    )
  }
  btn.onclick = () => (queue.length ? inspect(queue[0].base) : list())
  end.addEventListener(
    'click',
    (e) => {
      if (queue.length) {
        e.stopImmediatePropagation()
        inspect(queue[0].base)
      }
    },
    true,
  )
  root.addEventListener('resolved', () => {
    for (const id of table.keys()) if (!active().some((b) => b.realm === id)) table.delete(id)
    badge()
    draw()
  })
  function turn() {
    expand(bases, bank.state().turn, [
      ...bank.state().units.flatMap((u) => u.path),
      ...bank.scout().path,
    ])
    const wars = diplomacyTurn(table, active(), near, bank.state())
    queue = tick(bases, bank.land(), bank.state().turn, Math.random, (b) => hostile(b, table))
    if (wars.length) {
      const names = wars.map((id) => side(active().find((b) => b.realm === id)!))
      show(
        'Объявлена война',
        '<p>' + names.join(', ') + '</p><p>Пограничный конфликт привёл к войне.</p>',
        queue.length ? [['К обороне', () => inspect(queue[0].base)]] : [],
      )
      badge()
      return
    }
    badge()
    if (queue.length) inspect(queue[0].base)
    else {
      const b = active().find((b) => b.raid)
      if (b) inspect(b)
    }
  }
  function paint(ctx: CanvasRenderingContext2D, scale: number, outline: (r: Region) => Path2D) {
    for (const b of active()) {
      const r = b.r,
        p = outline(r)
      ctx.save()
      ctx.fillStyle = b.realm === undefined ? '#06060aea' : banners[b.realm]
      ctx.fill(p)
      ctx.strokeStyle = '#040405'
      ctx.lineWidth = 3
      ctx.stroke(p)
      ctx.strokeStyle = '#d9c4a6'
      ctx.lineWidth = 1
      ctx.stroke(p)
      ctx.translate(r.x, r.y)
      const ratio = Math.min(1.65, Math.max(1, 0.77 / scale))
      ctx.scale(ratio, ratio)
      ctx.fillStyle = '#fff2d6'
      ctx.textAlign = 'center'
      ctx.font = '24px Georgia'
      ctx.fillText(
        b.realm !== undefined ? (b.tier === 2 ? '♚' : '⚑') : ['▲', '♜', '♛'][b.tier],
        0,
        1,
      )
      ctx.font = 'bold 16px Georgia'
      ctx.fillText(String(total(b.guard)), 0, 20)
      if (scale > 1) {
        ctx.font = '15px Book'
        ctx.lineWidth = 4
        ctx.strokeStyle = '#09090b'
        ctx.strokeText(r.name!, 0, 37)
        ctx.fillText(r.name!, 0, 37)
      }
      ctx.restore()
      if (b.raid) {
        const t = b.raid.target,
          angle = Math.atan2(t.y - r.y, t.x - r.x)
        ctx.save()
        ctx.translate(r.x, r.y)
        ctx.rotate(angle)
        const length = Math.hypot(t.x - r.x, t.y - r.y) * 0.72
        ctx.fillStyle = '#ff6541'
        ctx.strokeStyle = '#44130f'
        ctx.lineWidth = 2
        const arrow = new Path2D(
          'M12 -4 H' + (length - 14) + ' V-11 L' + length + ' 0 L' + (length - 14) + ' 11 V4 H12Z',
        )
        ctx.fill(arrow)
        ctx.stroke(arrow)
        ctx.restore()
      }
    }
  }
  return {
    turn,
    paint,
    reset(sites: Region[], home: Region, o: import('../app/settings.ts').Options) {
      bases = populateWorld(sites, home, o)
      table = establish(bases, home.owner!)
      last = 0
      queue = []
      badge()
    },
    open(r: Region) {
      const b = active().find((b) => b.r === r)
      if (b) inspect(b)
    },
  }
}
