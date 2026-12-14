import { decree, type State } from '../economy/economy.ts'
import type { Region } from '../world/world.ts'
export function bondPanel(
  root: HTMLElement,
  get: () => State,
  land: () => Region[],
  refresh: () => void,
) {
  const d = document.createElement('dialog'),
    btn = document.createElement('button')
  root.append(d)
  d.id = 'council'
  btn.id = 'bonds'
  root.querySelector('#commands')!.append(btn)
  const sum = () => land().reduce((n, r) => n + (r.census?.slaves ?? 0), 0)
  let index = 0
  function show(msg = '') {
    const s = get(),
      r = land()[index],
      c = r.census!,
      n = c.slaves ?? 0
    const total = land().reduce((a, b) => a + (b.census?.total ?? 0), 0)
    const action = (key: 'bond' | 'rite', title: string, cost: string, label: string) => {
      const reason = decree(s, r, key, false)
      return (
        '<section><h3>' +
        title +
        '</h3><p>' +
        cost +
        '</p><button data-act="' +
        key +
        '" ' +
        (reason ? 'disabled' : '') +
        '>' +
        label +
        '</button><small>' +
        reason +
        '</small></section>'
      )
    }
    d.innerHTML =
      '<div class="academyTop"><div><small>Чёрный Трон · Ход ' +
      s.turn +
      ' · Стабильность ' +
      s.stability +
      '%</small><h2>Скрижали неволи</h2></div><button data-dismiss aria-label="Закрыть">×</button></div>' +
      '<p>Во всей державе · ' +
      sum() +
      ' рабов из ' +
      total +
      ' жителей</p><select aria-label="Провинция">' +
      land()
        .map(
          (v, i) =>
            '<option ' +
            (i === index ? 'selected' : '') +
            '>' +
            v.name +
            ' · ' +
            (v.census?.slaves ?? 0) +
            ' рабов</option>',
        )
        .join('') +
      '</select>' +
      '<div class="balance"><div style="background:#dcac6b;width:' +
      (100 * n) / c.total +
      '%"></div><div style="background:#7bbbb9;flex:1;height:10px"></div></div>' +
      '<div class="estate"><b style="color:#dcac6b">Рабы · ' +
      n +
      '</b><b style="color:#7bbbb9">Свободные · ' +
      (c.total - n) +
      '</b></div>' +
      '<div class="dynasties">' +
      action(
        'bond',
        'Указ владыки',
        '1 000 свободных станут рабами. Стабильность −15. Раз в 2 хода.',
        'Обратить в рабство',
      ) +
      action(
        'rite',
        'Жертва зиккурата',
        'Население −750. Стабильность +' +
          Math.min(12, 100 - s.stability) +
          ' (до 100). Раз в 4 хода.',
        'Пожертвовать 750 рабов',
      ) +
      '</div>' +
      '<p role="status" style="color:#ffd28c">' +
      msg +
      '</p><p>В меню строительства 400 местных рабов можно пожертвовать за один ход стройки. Жертвы навсегда выбывают из населения. Сроки указов и ритуалов общие для всей державы.</p>'
    const select = d.querySelector('select')!
    select.onchange = () => {
      index = select.selectedIndex
      show()
    }
    d.querySelectorAll<HTMLButtonElement>('[data-act]').forEach(
      (b) =>
        (b.onclick = () => {
          const key = b.dataset.act as 'bond' | 'rite'
          if (!decree(s, r, key)) {
            refresh()
            show(
              key === 'bond'
                ? 'Указ исполнен. Численность населения не изменилась.'
                : 'Ритуал завершён. Население провинции сократилось на 750.',
            )
          }
        }),
    )
  }
  btn.onclick = () => {
    index = 0
    show()
    d.showModal()
  }
  return () => {
    btn.textContent = 'Рабы · ' + sum()
  }
}
