import { destination, march, recruit, type Caravan } from './expansion.ts'
import { forecast, harvest } from '../economy/economy.ts'
import { names, type Region } from '../world/world.ts'
import type { treasury } from '../interface/treasury.ts'
import { signed } from '../interface/supplies.ts'
export function caravans(
  root: HTMLElement,
  bank: ReturnType<typeof treasury>,
  origin: () => Region,
  pool: readonly string[],
  draw: () => void,
  focus: (r: Region) => void,
  select: (r: Region) => void,
) {
  const d = document.createElement('dialog')
  d.id = 'settlement'
  root.append(d)
  const article = root.querySelector('article')!,
    hint = document.createElement('button')
  hint.id = 'settlerHint'
  article.append(hint)
  const pins = new Map<Caravan, HTMLButtonElement>()
  let active: Caravan | undefined
  const name = (r: Region) => r.name || '№ ' + r.id
  function cancel() {
    if (!active) return false
    active = undefined
    draw()
    return true
  }
  hint.onclick = cancel
  function pick(u: Caravan) {
    active = u
    draw()
  }
  function show(title: string, text: string, actions: [string, () => void][]) {
    d.innerHTML = '<h2>' + title + '</h2>' + text
    for (const [label, act] of actions) {
      const b = document.createElement('button')
      b.textContent = label
      b.onclick = () => {
        d.close()
        act()
      }
      d.append(b)
    }
    const close = document.createElement('button')
    close.textContent = 'Закрыть'
    close.onclick = () => d.close()
    d.append(close)
    d.showModal()
  }
  function manage() {
    cancel()
    const actions: [string, () => void][] = []
    for (const u of bank.state().units) {
      const to = u.path.at(-1)
      actions.push([
        'Отряд ' +
          u.id +
          ' · ' +
          name(u.at) +
          (to ? ' → ' + name(to) + ' · ' + u.path.length + ' х.' : ' · Ожидает'),
        () => {
          focus(u.at)
          show('Отряд ' + u.id, '<p>' + name(u.at) + ' · 1 000 жителей</p>', [
            ['Выбрать цель', () => pick(u)],
            ...(to
              ? [
                  [
                    'Остановиться',
                    () => {
                      u.path = []
                      draw()
                    },
                  ] as [string, () => void],
                ]
              : []),
          ])
        },
      ])
    }
    actions.push([
      'Найм · ' + origin().name,
      () => root.querySelector<HTMLButtonElement>('#hire')!.click(),
    ])
    show(
      'Поселенцы',
      '<p>Каждый отряд расходует 1 пищу за ход и проходит одну провинцию по суше. При прибытии он основывает город.</p>',
      actions,
    )
  }
  root.addEventListener('manageSettlers', manage)
  root.addEventListener('recruitSettler', () => {
    const unit = recruit(bank.state(), origin())
    if (unit) {
      bank.render()
      pick(unit)
    }
  })
  function choose(r: Region) {
    if (!active) return false
    const u = active,
      s = bank.state(),
      path = destination(s, u, r)
    if (!path.length) {
      show(
        'Цель недоступна',
        '<p>' +
          (r.owner
            ? 'Провинция уже заселена.'
            : r.type === 5
              ? 'Выберите сушу.'
              : s.units.some((v) => v !== u && v.path.at(-1) === r)
                ? 'Сюда уже направляется другой отряд.'
                : 'Нет сухопутного маршрута.') +
          '</p>',
        [['Отменить выбор', cancel]],
      )
      return true
    }
    const next = forecast({ ...s, settlers: s.settlers - 1 }, [
      ...bank.land(),
      { ...r, census: { city: '', groups: {}, total: 1000 } },
    ])
    show(
      'Провинция № ' + r.id,
      '<b>' +
        names[r.type] +
        ' · Урожай +' +
        harvest(r) +
        '</b><p>Отряд ' +
        u.id +
        ' · Ходов до основания города — ' +
        path.length +
        '</p><p>Прогноз при текущих условиях<br>Баланс пищи ' +
        signed(next.foodBalance) +
        ' · Цель стабильности ' +
        next.target +
        '%</p>',
      [
        [
          'Отправить',
          () => {
            u.path = path
            cancel()
          },
        ],
        ['Другая цель', () => {}],
      ],
    )
    return true
  }
  const arrival = document.createElement('button')
  arrival.id = 'arrival'
  arrival.hidden = true
  article.append(arrival)
  function turn() {
    const founded = march(bank.state(), bank.land(), pool)
    if (founded.length) {
      const last = founded[founded.length - 1]
      select(last)
      bank.render()
      arrival.hidden = false
      arrival.textContent = 'Основано · ' + founded.map(name).join(', ') + ' ›'
      arrival.onclick = () => {
        arrival.hidden = true
        focus(last)
      }
    } else arrival.hidden = true
  }
  function paint(ctx: CanvasRenderingContext2D, scale: number) {
    const list = bank.state().units
    if (!list.includes(active!)) active = undefined
    if (bank.state().turn === 1 && !list.length) arrival.hidden = true
    hint.hidden = !active
    article.classList.toggle('dispatch', !!active)
    if (active) hint.textContent = 'Отряд ' + active.id + ' · Выберите землю · Отмена'
    for (const [u, b] of pins)
      if (!list.includes(u)) {
        b.remove()
        pins.delete(u)
      }
    for (const u of list) {
      let pin = pins.get(u)
      if (!pin) {
        pin = document.createElement('button')
        pin.className = 'wagon'
        pin.innerHTML = '⚑ <b>' + u.id + '</b>'
        article.append(pin)
        pins.set(u, pin)
        pin.onclick = () => {
          if (active === u) manage()
          else {
            root.dispatchEvent(new Event('cancelScout'))
            pick(u)
          }
        }
      }
      const c = ctx.canvas,
        pt = ctx.getTransform().transformPoint(new DOMPoint(u.at.x, u.at.y))
      const at = list.filter((v) => v.at === u.at),
        i = at.indexOf(u)
      const x = (pt.x * c.clientWidth) / c.width,
        y = (pt.y * c.clientHeight) / c.height
      const side = x < c.clientWidth / 2 ? 1 : -1
      pin.style.left = x + side * (Math.min(30, scale * 19) + 21) + 'px'
      pin.style.top = y + (i - (at.length - 1) / 2) * 31 + 'px'
      pin.classList.toggle('current', active === u)
      pin.title =
        'Поселенцы ' +
        u.id +
        (u.path.length ? ' · Осталось ходов ' + u.path.length : ' · Выбрать цель')
      if (!u.path.length) continue
      ctx.save()
      ctx.beginPath()
      ctx.moveTo(u.at.x, u.at.y)
      for (const r of u.path) ctx.lineTo(r.x, r.y)
      ctx.strokeStyle = '#462325'
      ctx.lineWidth = 6 / scale
      ctx.stroke()
      ctx.setLineDash([9 / scale, 4 / scale])
      ctx.strokeStyle = '#ffb470'
      ctx.lineWidth = 3 / scale
      ctx.stroke()
      ctx.restore()
    }
  }
  return { choose, cancel, turn, paint }
}
