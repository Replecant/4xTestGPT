import { conclude, side, type Conflict } from '../opponents/raiders.ts'
import { byId, era } from '../research/research.ts'
import { scoutPrice, scoutCost } from '../scouting/scout.ts'
import {
  strength,
  duel,
  army,
  rosterFor,
  total,
  hire,
  encounter,
  resolve,
  finish,
  type Battle,
} from './combat.ts'
import type { State } from '../economy/economy.ts'
export function armyMenu(
  root: HTMLElement,
  get: () => State,
  refresh: () => void,
  hasScout: () => boolean,
  recruit: () => boolean,
  openScout: () => void,
  origin: () => import('../world/world.ts').Region,
) {
  const panel = document.createElement('dialog')
  panel.id = 'army'
  root.append(panel)
  const button = document.createElement('button')
  button.id = 'armyButton'
  root.querySelector('#endTurn')!.before(button)
  let units = rosterFor(get().research.culture)
  const throne = () => get().research.culture === 'throne'
  const mission = () => (throne() ? 'Приказ Владыки' : 'Контракт республики')
  let a = army(),
    battle: Battle | undefined,
    conflict: Conflict | undefined,
    message = ''
  root.addEventListener('conflict', (e) => {
    const c: Conflict = (e as CustomEvent).detail
    conflict = c
    message = ''
    battle = encounter(a, false, get().research, c.force, c.base.culture)
    battle.morale[0] += c.support ?? 0
    if (!total(a.counts)) {
      battle.result = 'Поражение'
      result(battle)
    }
    update()
    field(battle)
    panel.showModal()
  })
  function result(b: Battle) {
    if (!conflict) {
      finish(b, a, get())
      return
    }
    if (!b.result || message) return
    a.counts = [...b.own]
    message = conclude(conflict, get(), b.enemy, b.result === 'Победа')
    root.dispatchEvent(new Event('resolved'))
  }
  function update() {
    root.querySelector<HTMLButtonElement>('#endTurn')!.disabled =
      !!battle && !battle.training && !battle.result
    button.innerHTML =
      '<span aria-hidden="true">♞</span><div>Армия<br><b>' + total(a.counts) + '</b> отр.</div>'
    refresh()
  }
  const title = (text: string) =>
    '<div class="armyTitle"><h2>' +
    text +
    '</h2><button aria-label="Закрыть" data-do="close">×</button></div>'
  const gold = (s: State) =>
    '<div class="funds">Казна <b>' + s.gold + '</b> · Военный ресурс <b>' + s.reserve + '</b></div>'
  function roster(hiring = false) {
    const s = get(),
      n = total(a.counts)
    const tabs =
      '<div class="armyTabs"><button data-do="roster" aria-pressed="' +
      !hiring +
      '">Состав и бои</button><button data-do="hire" aria-pressed="' +
      hiring +
      '">Найм</button></div>'
    const disabled =
      s.gold < scoutPrice ? 'Мало золота' : s.reserve < scoutCost ? 'Мало резерва' : ''
    const scoutRow =
      '<div class="unit"><i>✧</i><div><b>Разведчик</b><small>Миссии на карте · Вне армии</small></div><div class="price">' +
      scoutPrice +
      ' золота<small>' +
      scoutCost +
      ' резерва</small></div>' +
      (hasScout()
        ? '<button data-do="scoutOpen">К юниту</button>'
        : '<button data-do="scout" ' +
          (disabled ? 'disabled' : '') +
          '>' +
          (disabled || 'Нанять') +
          '</button>') +
      '</div>'
    const r = origin()
    const blocked =
      s.settlers >= 3
        ? 'Лимит отрядов'
        : s.food < 40
          ? 'Мало пищи'
          : (r.census?.total ?? 0) < 3000
            ? 'Мало жителей'
            : ''
    const settlers =
      '<div class="unit"><i>⚑</i><div><b>Поселенцы</b><small>' +
      r.name +
      ' · От 3 000 жителей</small></div><div class="price">40 пищи<small>1 000 жителей</small></div><button data-do="settlers" ' +
      (blocked ? 'disabled' : '') +
      '>' +
      (blocked || 'Нанять') +
      '</button></div>'
    panel.innerHTML =
      title(hiring ? 'Найм · ' + r.name : throne() ? 'Армия Чёрного Трона' : 'Армия Фанчески') +
      tabs +
      gold(s) +
      '<div class="summary">Отряды ' +
      n +
      ' / 12 · Победы по заданиям ' +
      a.wins +
      '</div>' +
      (hiring
        ? '<small>Пища ' +
          s.food +
          ' · Жители ' +
          r.census?.total +
          ' · Поселенцы ' +
          s.settlers +
          ' / 3</small>' +
          settlers +
          scoutRow +
          units
            .map((u, i) => {
              const locked = u.need && !s.research.known.has(u.need)
              const reason = locked
                ? 'Закрыто'
                : n >= 12
                  ? 'Армия заполнена'
                  : s.gold < u.price
                    ? 'Мало золота'
                    : s.reserve < u.cost
                      ? 'Мало резерва'
                      : ''
              return (
                '<div class="unit"><i>' +
                u.symbol +
                '</i><div><b>' +
                u.name +
                ' × ' +
                a.counts[i] +
                '</b><small>' +
                (i === 5 ? (throne() ? 'Четырёхрукий демон с головой льва · ' : 'Особое · ') : '') +
                'Сила ' +
                strength(i, s.research) +
                ' · ' +
                (locked
                  ? 'Нужно: ' + byId(u.need).title
                  : '+6 против: ' + u.beats.map((j) => units[j].name).join(', ')) +
                '</small></div><div class="price">' +
                u.price +
                ' золота<small>' +
                u.cost +
                ' резерва</small></div><button data-hire="' +
                i +
                '" ' +
                (reason ? 'disabled' : '') +
                '>' +
                (reason || 'Нанять') +
                '</button></div>'
              )
            })
            .join('')
        : '<div class="counts">' +
          units
            .map(
              (u, i) =>
                '<div>' +
                u.symbol +
                ' ' +
                u.name +
                ' × ' +
                a.counts[i] +
                (n >= 12 && a.counts[i]
                  ? '<button data-release="' + i + '">Распустить один</button>'
                  : '') +
                '</div>',
            )
            .join('') +
          '</div>' +
          '<div class="modes"><section><h3>Учебный бой</h3><p>Текущий состав армии. Без наград и потерь.</p><button data-do="practice" ' +
          (!n ? 'disabled' : '') +
          '>Тренировка</button></section>' +
          '<section><h3>' +
          mission() +
          '</h3><p>Победа приносит 45 золота. Потери сохраняются. Один бой за ход.</p><button data-do="contract" ' +
          (!n || a.last === s.turn ? 'disabled' : '') +
          '>' +
          (a.last === s.turn ? 'Доступно со следующего хода' : 'Принять задание') +
          '</button></section></div>' +
          (!n ? '<p>Для боя наймите хотя бы один отряд.</p>' : '') +
          '<small>У противника 6 отрядов. Их состав и сила зависят от эпохи.</small>')
  }
  const unit = (i: number) => (i < 0 ? 'Пусто' : units[i].symbol + ' ' + units[i].name)
  function field(b: Battle) {
    const losses = total(b.initial) - total(b.own)
    const left = b.left
    panel.innerHTML =
      title(
        conflict
          ? conflict.target
            ? 'Оборона · ' + conflict.target.name
            : 'Штурм · ' + conflict.base.r.name
          : b.training
            ? 'Учебный бой'
            : mission(),
      ) +
      '<div class="summary">' +
      (conflict ? side(conflict.base) + ' · ' : '') +
      'Раунд ' +
      b.round +
      ' / 5 · ' +
      (b.training ? 'Без потерь для армии' : 'Потери сохраняются') +
      '</div>' +
      '<div class="morale"><div>' +
      (throne() ? 'Чёрный Трон' : 'Фанческа') +
      ' · ' +
      total(b.own) +
      ' отр.<br>Дух ' +
      b.morale[0] +
      ' / ' +
      (6 + (conflict?.support ?? 0)) +
      (conflict?.support ? ' · Союзники +' + conflict.support : '') +
      '</div><div>Соперник · ' +
      total(b.enemy) +
      ' отр.<br>Дух ' +
      b.morale[1] +
      ' / 6</div></div>' +
      (b.result
        ? '<div class="result"><h2>' +
          b.result +
          '</h2>Наши потери — ' +
          losses +
          ', у соперника — ' +
          (b.startCount - total(b.enemy)) +
          '.<p>' +
          (message ||
            (b.training
              ? 'Учебные потери отменены.'
              : b.result === 'Победа'
                ? 'В казну поступило 45 золота.'
                : 'Задание завершено без награды.')) +
          '</p><button data-do="return">К армии</button></div>'
        : '<div class="lanes">' +
          ['Левый фланг', 'Центр', 'Правый фланг']
            .map(
              (name, i) =>
                '<div><small>' +
                name +
                ' · ' +
                (i === 1 ? 2 : 1) +
                '</small><div class="enemy">' +
                unit(b.right[i]) +
                '</div><label>Ваш отряд<select aria-label="' +
                name +
                '" data-lane="' +
                i +
                '">' +
                [-1, ...units.map((_, i) => i)]
                  .filter((j) => j < 0 || b.own[j])
                  .map(
                    (j) =>
                      '<option value="' +
                      j +
                      '" ' +
                      (left[i] === j ? 'selected' : '') +
                      '>' +
                      (j < 0 ? 'Пусто' : units[j].name) +
                      '</option>',
                  )
                  .join('') +
                '</select></label><small>' +
                ['Уступаем', 'Ничья', 'Побеждаем'][1 + duel(left[i], b.right[i], b.science)] +
                '</small></div>',
            )
            .join('') +
          '</div>' +
          '<div class="summary">' +
          units.map((u, i) => u.name + ' × ' + b.own[i]).join(' · ') +
          '</div>' +
          '<button data-do="round">Разыграть раунд</button>') +
      '<div class="history" aria-live="polite">' +
      b.history.map((t) => '<div>' + t + '</div>').join('') +
      '</div>' +
      '<details><summary>Правила боя</summary><p>Побеждает большая сила. Базовая сила соперника — ' +
      (5 + era(b.science)) +
      '. Обе стороны получают +6 за преимущество типа. Равенство даёт ничью.</p><p>' +
      units
        .map(
          (u, i) =>
            u.name +
            ' (' +
            strength(i, b.science) +
            ') → ' +
            u.beats.map((j) => units[j].name).join(', '),
        )
        .join('<br>') +
      '.</p><p>Выберите отряды в списках. Если все отряды выбранного типа заняты, они поменяются местами. Противник меняет расстановку каждый раунд.</p><p>Проигравший теряет отряд и 1 пункт духа на фланге или 2 в центре. Пустой участок против занятого теряет только дух. При нулевом духе или отсутствии отрядов армия проигрывает. После пяти раундов побеждает сторона с большим духом. При равенстве — ничья.</p></details>'
  }
  function close() {
    if (battle && !battle.result && !battle.training) {
      update()
      button.innerHTML = 'Продолжить бой'
      panel.close()
      return
    }
    battle = undefined
    conflict = undefined
    message = ''
    panel.close()
  }
  panel.oncancel = (e) => {
    e.preventDefault()
    close()
  }
  root.addEventListener('hireMenu', () => {
    if (!battle) {
      roster(true)
      panel.showModal()
    } else button.click()
  })
  button.onclick = () => {
    if (battle) field(battle)
    else roster()
    panel.showModal()
  }
  panel.onchange = (e) => {
    const sel = e.target as HTMLSelectElement,
      b = battle
    if (!b || b.result || sel.dataset.lane === undefined) return
    const i = Number(sel.dataset.lane),
      j = Number(sel.value)
    if (j >= 0 && b.left.filter((v) => v === j).length >= b.own[j])
      b.left[b.left.indexOf(j)] = b.left[i]
    b.left[i] = j
    field(b)
    panel.querySelectorAll('select')[i].focus()
  }
  panel.onclick = (e) => {
    const el = (e.target as HTMLElement).closest('button')
    if (!el || el.disabled) return
    const action = el.dataset.do
    if (action === 'settlers') {
      panel.close()
      root.dispatchEvent(new Event('recruitSettler'))
      return
    }
    if (action === 'hire' || action === 'roster') {
      roster(action === 'hire')
      return
    }
    if (action === 'scout' || action === 'scoutOpen') {
      if (!hasScout() && !recruit()) return
      update()
      panel.close()
      openScout()
      return
    }
    if (el.dataset.release !== undefined) {
      const i = Number(el.dataset.release)
      panel.innerHTML =
        title('Роспуск отряда') +
        '<p>' +
        units[i].name +
        ' · Освободить одно место без возврата ресурсов?</p><button data-confirm="' +
        i +
        '">Распустить</button><button data-do="roster">Назад</button>'
      return
    }
    if (el.dataset.confirm !== undefined) {
      a.counts[Number(el.dataset.confirm)]--
      update()
      roster()
      return
    }
    if (action === 'close') {
      close()
      return
    }
    if (action === 'return') {
      if (conflict) {
        close()
        return
      }
      battle = undefined
      roster()
      return
    }
    if (el.dataset.hire !== undefined) {
      hire(a, get(), Number(el.dataset.hire))
      update()
      roster(true)
      return
    }
    if (action === 'practice' || action === 'contract')
      battle = encounter(a, action === 'practice', get().research)
    if (!battle) return
    if (action === 'round') {
      resolve(battle)
      result(battle)
      update()
    }
    field(battle)
  }
  return () => {
    units = rosterFor(get().research.culture)
    a = army(get().research.culture)
    battle = undefined
    conflict = undefined
    message = ''
    update()
  }
}
