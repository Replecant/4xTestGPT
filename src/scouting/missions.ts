import { names, type Region } from '../world/world.ts'
import { route, type Scout } from './scout.ts'
const place = (a: Region) => a.name || 'Провинция № ' + a.id
const emblem =
  '<svg aria-hidden="true" viewBox="0 0 36 36"><circle cx="18" cy="18" r="16" fill="#103d43" stroke="#ffe1a2" stroke-width="2"/><path d="M18 3L21 15L33 18L21 21L18 33L15 21L3 18L15 15Z" fill="#f5c66e"/><path d="M27 9L21 21L9 27L15 15Z" fill="#fff5d6"/><circle cx="18" cy="18" r="3" fill="#934233"/></svg>'
export function missions(
  root: HTMLElement,
  get: () => Scout,
  refresh: () => void,
  focus: (r: Region) => void,
) {
  const article = root.querySelector('article')!
  const pin = document.createElement('button'),
    control = document.createElement('button'),
    d = document.createElement('dialog')
  pin.id = 'scoutPin'
  pin.innerHTML = emblem
  pin.title = 'Разведчик'
  pin.setAttribute('aria-label', 'Разведчик на карте')
  control.id = 'scoutControl'
  d.id = 'missions'
  article.append(pin)
  root.querySelector('aside')!.before(control)
  root.append(d)
  let picking = false
  function select(value: boolean) {
    if (value) root.dispatchEvent(new Event('scoutPick'))
    picking = value
    article.classList.toggle('picking', value)
    refresh()
  }
  function show(title: string, body: string, actions: [string, () => void][]) {
    d.innerHTML = '<h2>' + title + '</h2>' + body + '<div class="orders"></div>'
    for (const [label, fn] of actions) {
      const b = document.createElement('button')
      b.textContent = label
      b.onclick = () => {
        d.close()
        fn()
      }
      d.querySelector('.orders')!.append(b)
    }
    if (!d.open) d.showModal()
  }
  function report(a: Region) {
    show(
      'Отчёт разведчика',
      '<b>' +
        place(a) +
        '</b><p>Ход ' +
        get().reports.get(a) +
        ' · ' +
        names[a.type] +
        '</p><p>' +
        (a.coastal ? 'Морское побережье' : 'Вдали от моря') +
        ' · ' +
        (a.river ? 'Есть река' : 'Нет реки') +
        '</p><p>Соседних сухопутных провинций — ' +
        [...a.adj.keys()].filter((b) => b.type !== 5).length +
        '</p>',
      [
        ['На карте', () => focus(a)],
        ['К разведчику', open],
        ['Закрыть', () => {}],
      ],
    )
  }
  function open() {
    const u = get(),
      a = u.at
    if (!a) return
    if (picking) {
      select(false)
      return
    }
    const destination = u.path.at(-1)
    const actions: [string, () => void][] = [
      destination
        ? [
            'Отменить задание',
            () => {
              u.path = []
              refresh()
            },
          ]
        : ['Выбрать цель', () => select(true)],
      ['Показать юнита', () => focus(a)],
      ['Закрыть', () => {}],
    ]
    show(
      'Разведчик',
      '<b>' +
        place(a) +
        ' · ' +
        names[a.type] +
        '</b><p>' +
        (destination
          ? 'Цель — ' + place(destination) + '. Осталось ходов — ' + u.path.length
          : 'Обследование местности. За ход разведчик проходит одну провинцию по суше.') +
        '</p><div id="reports"></div>',
      actions,
    )
    const list = d.querySelector('#reports')!
    if (u.reports.size) list.textContent = 'Отчёты'
    for (const [r, t] of [...u.reports].reverse()) {
      const b = document.createElement('button')
      b.textContent = place(r) + ' · Ход ' + t
      b.onclick = () => report(r)
      list.append(b)
    }
  }
  pin.onclick = control.onclick = open
  function choose(target: Region) {
    if (!picking) return false
    const u = get(),
      path = route(u.at!, target)
    if (!path.length) {
      show(
        'Цель недоступна',
        target === u.at
          ? 'Разведчик уже здесь.'
          : target.type === 5
            ? 'Выберите провинцию на суше.'
            : 'Сухопутного пути нет.',
        [
          ['Другая цель', () => {}],
          ['Отмена', () => select(false)],
        ],
      )
      return true
    }
    show(
      'Обследование',
      '<b>' +
        place(target) +
        ' · ' +
        names[target.type] +
        '</b><p>Ходов до отчёта — ' +
        path.length +
        '</p>',
      [
        [
          'Отправить',
          () => {
            u.path = path
            select(false)
          },
        ],
        ['Другая цель', () => {}],
        ['Отмена', () => select(false)],
      ],
    )
    return true
  }
  function draw(ctx: CanvasRenderingContext2D, scale: number, home: Region) {
    const u = get(),
      a = u.at
    pin.hidden = control.hidden = !a
    if (!a) {
      picking = false
      article.classList.remove('picking')
      return
    }
    control.innerHTML =
      emblem +
      (picking
        ? 'Укажите цель · Отмена'
        : u.path.length
          ? 'В пути · ' + u.path.length
          : 'Разведчик')
    const point = ctx.getTransform().transformPoint(new DOMPoint(a.x, a.y))
    const c = ctx.canvas
    pin.style.left = (point.x * c.clientWidth) / c.width + 'px'
    pin.style.top =
      (point.y * c.clientHeight) / c.height -
      (a === home ? Math.min(54, Math.max(21, 39 * scale)) * 0.55 + 17 : 0) +
      'px'
    if (a === home && parseFloat(pin.style.top) < 18)
      pin.style.top =
        (point.y * c.clientHeight) / c.height +
        Math.min(54, Math.max(21, 39 * scale)) * 0.55 +
        44 +
        'px'
    if (u.path.length) {
      ctx.save()
      ctx.beginPath()
      ctx.moveTo(a.x, a.y)
      for (const b of u.path) ctx.lineTo(b.x, b.y)
      ctx.strokeStyle = '#273636'
      ctx.lineWidth = 5 / scale
      ctx.stroke()
      ctx.setLineDash([6 / scale, 5 / scale])
      ctx.strokeStyle = '#ffe78e'
      ctx.lineWidth = 3 / scale
      ctx.stroke()
      ctx.restore()
    }
  }
  return {
    draw,
    choose,
    report,
    open,
    cancel: () => {
      if (!picking) return false
      select(false)
      return true
    },
  }
}
