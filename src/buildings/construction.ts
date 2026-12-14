import { decree } from '../economy/economy.ts'
import { byId } from '../research/research.ts'
import { requires, quote, plans, kinds, reason, begin, type Kind } from './buildings.ts'
import type { Region } from '../world/world.ts'
import type { Style } from './architecture.ts'
import type { treasury } from '../interface/treasury.ts'
export function construction(
  root: HTMLElement,
  style: Style,
  bank: ReturnType<typeof treasury>,
  home: () => Region,
) {
  const menu = document.createElement('dialog')
  menu.id = 'construction'
  menu.style.setProperty('--accent', style.accent)
  root.append(menu)
  const button = document.createElement('button')
  button.id = 'build'
  root.querySelector('#commands')!.append(button)
  const note = document.createElement('div')
  note.id = 'completion'
  note.role = 'status'
  root.append(note)
  let timer = 0
  function update(done?: Kind) {
    const p = home().project
    button.textContent = 'Строительство' + (p ? ' · ' + p.remaining : '')
    note.hidden = !done
    clearTimeout(timer)
    if (done) {
      note.textContent = home().name + ' · Завершено строительство «' + style.names[done] + '»'
      timer = window.setTimeout(() => (note.hidden = true), 4500)
    }
  }
  bank.watch((done) => {
    update()
    const completed = done.flatMap((k, i) =>
      k ? [bank.land()[i].name + ' · ' + style.names[k]] : [],
    )
    if (completed.length) {
      note.hidden = false
      note.textContent = 'Построено: ' + completed.join(' · ')
      timer = window.setTimeout(() => (note.hidden = true), 4500)
    }
  })
  function show(r: Region) {
    if (!r.owner) return
    const s = bank.state(),
      p = r.project
    menu.innerHTML =
      '<div class="cityHead"><div><small>Строительство · Ход ' +
      s.turn +
      '</small><h2>' +
      r.name +
      '</h2></div><button aria-label="Закрыть" id="leaveCity">×</button></div>' +
      '<div class="cityStats">Казна <b>' +
      s.gold +
      '</b> · Построено <b>' +
      (r.built?.length ?? 0) +
      ' / ' +
      (kinds.length - (r.coastal ? 0 : 1)) +
      '</b></div>' +
      (p
        ? '<div class="project">' +
          style.names[p.kind] +
          ' · Осталось ходов — ' +
          p.remaining +
          '<progress max="' +
          quote(r, p.kind).time +
          '" value="' +
          (quote(r, p.kind).time - p.remaining) +
          '"></progress></div>'
        : '<p>Можно строить одно здание за раз. Золото списывается сразу.</p>') +
      (p && s.edict
        ? '<div class="buy"><small>Рабы в провинции · ' +
          (r.census?.slaves ?? 0) +
          '</small><button id="rush" ' +
          (decree(s, r, 'rush', false) ? 'disabled' : '') +
          '>−1 ход · пожертвовать 400 рабов</button></div>'
        : '') +
      '<div class="catalogue">' +
      kinds
        .map((k) => {
          const plan = plans[k],
            q = quote(r, k),
            max = r.upgraded?.includes(k),
            disabled = reason(r, k, s.gold, s.research)
          const effects = Object.entries(plan.effect)
            .map(
              ([id, n]) =>
                '+' +
                n +
                ' ' +
                {
                  food: 'пищи за ход',
                  gold: 'золота за ход',
                  stability: 'п. к местной стабильности',
                  recruits: 'к пополнению за ход',
                  capacity: 'к пределу резерва',
                }[id],
            )
            .join(' · ')
          return (
            '<section><div class="buildingTitle"><svg viewBox="0 0 48 48" aria-hidden="true"><path fill="currentColor" fill-rule="evenodd" d="' +
            style.icons[k] +
            '"/></svg><div><small>' +
            plan.title +
            '</small><b>' +
            style.names[k] +
            (max ? ' II' : q.upgrade ? ' I' : '') +
            '</b></div></div><p>' +
            (max ? 'Бонус ×2 · ' : q.upgrade ? 'Уровень II добавит ещё ' : '') +
            effects +
            '</p>' +
            (disabled === 'Нужна технология'
              ? '<small>Нужно · ' + byId(requires[k]).title + '</small>'
              : '') +
            '<div class="buy"><small>' +
            (max ? 'Уровень II' : q.price + ' зол. · ' + q.time + ' х.') +
            '</small><button data-build="' +
            k +
            '" ' +
            (disabled ? 'disabled' : '') +
            '>' +
            (disabled || (q.upgrade ? 'Улучшить' : 'Построить')) +
            '</button></div></section>'
          )
        })
        .join('') +
      '</div><button id="toAtlas">К карте</button>'
    menu.querySelectorAll<HTMLButtonElement>('[data-build]').forEach(
      (b) =>
        (b.onclick = () => {
          if (begin(r, b.dataset.build as Kind, s)) {
            bank.render()
            update()
            show(r)
          }
        }),
    )
    const rush = menu.querySelector<HTMLButtonElement>('#rush')
    if (rush)
      rush.onclick = () => {
        if (p && !decree(s, r, 'rush')) {
          bank.render()
          update(r.project ? undefined : p.kind)
          show(r)
        }
      }
    menu
      .querySelectorAll('button:not([data-build]):not(#rush)')
      .forEach((b) => b.addEventListener('click', () => menu.close()))
    if (!menu.open) menu.showModal()
  }
  button.onclick = () => show(home())
  return { show, update }
}
