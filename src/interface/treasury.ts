import { bondPanel } from '../politics/bondPanel.ts'
import { housePanel } from '../politics/housePanel.ts'
import { academy } from '../research/academy.ts'
import { supplies } from './supplies.ts'
import { createScout, recruitScout, step } from '../scouting/scout.ts'
import { armyMenu } from '../military/army.ts'
import { initial, forecast, advance, rates } from '../economy/economy.ts'
import type { Region } from '../world/world.ts'
const icons = [
  '<circle cx="16" cy="16" r="13" fill="#ad671d" stroke="#ffe197" stroke-width="2"/><circle cx="16" cy="16" r="10" fill="#efbb53" stroke="#824617"/><path fill="#965615" d="M16 7l6 9-6 9-6-9z"/>',
  '<path stroke="#9de0bd" stroke-width="2" fill="none" d="M16 4v23M9 28h14M4 10l24 -3M7 10L2 20h10L7 10M25 8l-5 10h10L25 8"/><path fill="#9de0bd" d="M1 20q6 9 12 0M19 18q6 9 12 0"/><circle cx="16" cy="8" r="3" fill="#ffe5ac"/>',
  '<path fill="#566d88" stroke="#c4dcf1" stroke-width="2" d="M4 6L16 2l12 4v9q-1 9-12 15Q5 24 4 15Z"/><path fill="#c4dcf1" d="M16 5v21Q7 21 7 15V8Z"/>',
]
const signed = (x: number) => (x > 0 ? '+' + x : String(x))
export function treasury(root: HTMLElement, origin: () => Region, culture: string) {
  const bar = document.createElement('div')
  bar.id = 'treasury'
  const info = document.createElement('dialog')
  info.id = 'finances'
  root.prepend(bar)
  root.append(info)
  icons.length = 3
  icons.push(
    '<path fill="#e6c96d" d="M15 31V21Q2 22 3 11Q12 11 15 18V12Q8 6 16 0Q24 6 17 12V18Q20 11 29 11Q28 22 17 21V31ZM13 12Q4 12 5 3Q12 3 13 12M19 12Q20 3 27 3Q28 12 19 12"/>',
    '<g fill="#eab895"><circle cx="11" cy="9" r="6"/><circle cx="24" cy="12" r="4"/><path d="M1 29V25Q1 16 11 16Q21 16 21 25V29ZM22 19Q31 17 31 26V29H23Z"/></g>',
  )
  const labels = ['Казна', 'Стабильность', 'Военный ресурс', 'Пища', 'Поселенцы']
  let s = initial(),
    land: Region[] = [],
    tab = 0
  const updateCouncil =
    culture === 'fancesca'
      ? housePanel(
          root,
          () => s,
          () => land,
          render,
        )
      : bondPanel(
          root,
          () => s,
          () => land,
          render,
        )
  const updateScience = academy(root, () => s.research)
  const stats = labels.map((label, i) => {
    const b = document.createElement('button')
    b.innerHTML =
      '<svg aria-hidden="true" viewBox="0 0 32 32">' +
      icons[i] +
      '</svg><div>' +
      (i === 0 ? 'Казна · Доход' : label) +
      '<div><b></b> <em></em></div></div>'
    b.onclick = () => {
      if (i === 4) {
        root.dispatchEvent(new Event('manageSettlers'))
        return
      }
      tab = i
      details()
      info.showModal()
    }
    bar.append(b)
    return b
  })
  const end = document.createElement('button')
  end.id = 'endTurn'
  bar.append(end)
  let scout = createScout()
  const resetArmy = armyMenu(
    root,
    () => s,
    render,
    () => !!scout.at,
    () => recruitScout(scout, origin(), s),
    () => root.dispatchEvent(new Event('scoutOpen')),
    origin,
  )
  end.onclick = () => {
    const done = advance(s, land)
    render()
    onTurn(done)
    const arrived = step(scout, s.turn)
    root.dispatchEvent(new CustomEvent('scoutTurn', { detail: arrived }))
  }
  function render() {
    updateScience()
    updateCouncil()
    const f = forecast(s, land)
    const stock = [
      s.gold,
      s.stability + '%',
      s.reserve + ' / ' + f.cap,
      s.food,
      s.settlers + ' / 3',
    ]
    const changes = [f.income, f.change, f.gain, f.foodBalance, 0]
    stats.forEach((b, i) => {
      b.querySelector('b')!.textContent = String(stock[i])
      const delta = b.querySelector('em')!
      delta.textContent = i === 4 ? '' : signed(changes[i])
      delta.style.color = changes[i] < 0 ? '#ff9980' : '#a6dfb4'
      b.title =
        labels[i] +
        ' · ' +
        (i === 0 ? 'Доход за ход' : 'Изменение за ход') +
        ' ' +
        signed(changes[i]) +
        ' · Подробнее'
    })
    end.innerHTML = 'Ход ' + s.turn + ' <small>Завершить ход ›</small>'
  }
  function details() {
    const f = forecast(s, land)
    if (tab >= 3) {
      supplies(root, info, s, land)
      return
    }
    const rows = [
      [
        ['В казне', s.gold],
        ['Провинции', signed(f.base)],
        ['Технологии', signed(f.innovation)],
        ['Здания', signed(f.buildings.gold)],
        ['Морская торговля', signed(f.sea)],
        ['Речная торговля', signed(f.river)],
        ['Налоговая ставка', signed(f.taxes)],
        ['Стабильность', signed(f.adjustment)],
        ...(s.council
          ? [
              ['Банкиры', signed(f.politics.gold)],
              ['Доля домов', -f.politics.rent],
            ]
          : []),
        ['Доход за ход', signed(f.income)],
      ],
      [
        ['Сейчас', s.stability + '%'],
        ['Ратуши в среднем', signed(f.civic)],
        ['Размер государства', -f.sprawl],
        ['Голод', -f.famine],
        ...(s.council
          ? [
              ['Судьи', signed(f.politics.order)],
              ['Господство дома', -f.politics.penalty],
            ]
          : []),
        ['Целевой уровень', f.target + '%'],
        ['В следующем ходу', s.stability + f.change + '%'],
      ],
      [
        ['В резерве', s.reserve],
        ['Места от зданий', signed(f.buildings.capacity)],
        ['Прирост от зданий', signed(f.buildings.recruits)],
        ['Прирост от технологий', signed(f.training)],
        ...(s.council ? [['Кондотьеры', signed(f.politics.army)]] : []),
        ['Предел резерва', f.cap],
        ['Пополнение за ход', signed(f.gain)],
      ],
    ]
    info.innerHTML =
      '<h2>' +
      labels[tab] +
      '</h2>' +
      rows[tab].map(([k, v]) => '<div class="ledger">' + k + '<b>' + v + '</b></div>').join('') +
      (tab === 2
        ? '<p>При 12 000 жителей провинция даёт 100 мест и полное пополнение. При меньшем населении оба показателя уменьшаются пропорционально. При стабильности ниже 60% она даёт 3 новобранца за ход, от 60% — 5, от 80% — 6.</p>'
        : '<h3>Налоги</h3><div id="rates"></div><p>Минимальный доход государства — 1 монета. При 12 000 жителей провинция даёт полный доход. Высокие налоги добавляют до 4 монет, низкие отнимают до 4. Стабильность меняется максимум на 4 пункта за ход до цели в ' +
          f.target +
          '%.</p><p>Каждая дополнительная провинция снижает цель стабильности на 6 пунктов, максимум на 55. Стабильность выше 30% позволяет населению расти при достаточном питании.</p>') +
      '<button type="button" data-dismiss>Закрыть</button>'
    const box = info.querySelector('#rates')
    if (box)
      rates.forEach((rate, i) => {
        const b = document.createElement('button')
        b.textContent = rate
        b.setAttribute('aria-pressed', String(i === s.tax))
        b.onclick = () => {
          s.tax = i
          render()
          details()
          info.querySelector<HTMLButtonElement>('[aria-pressed=true]')!.focus()
        }
        box.append(b)
      })
  }
  let onTurn: (done: (import('../buildings/buildings.ts').Kind | undefined)[]) => void = () => {}
  return {
    land: () => land,
    scout: () => scout,
    reset(regions: Region[]) {
      scout = createScout()
      land = regions
      s = initial(culture)
      resetArmy()
    },
    state: () => s,
    render,
    watch(fn: typeof onTurn) {
      onTurn = fn
    },
  }
}
