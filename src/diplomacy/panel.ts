import { personality } from '../ai/personality.ts'
import {
  actions,
  states,
  reason,
  available,
  negotiate,
  support,
  type Embassy,
  type Action,
} from './relations.ts'
import { banners, side, type Keep } from '../opponents/raiders.ts'
import { cultures } from '../opponents/cultures.ts'
import type { treasury } from '../interface/treasury.ts'
const signed = (n: number) => (n > 0 ? '+' + n : String(n))
const terms = {
  gift: '20 золота за +20 к отношениям, раз в 3 хода',
  pact: 'Блокирует нападения. Отношения +2 за ход',
  alliance: 'Поддержка в бою. Отношения +2 за ход',
  war: 'Открывает атаки. Минимум 5 ходов войны',
  peace: 'Отношения −25. Перемирие на 5 ходов',
  cancel: 'Перемирие на 3 хода',
}
export function embassyPanel(
  root: HTMLElement,
  bank: ReturnType<typeof treasury>,
  table: () => Embassy,
  bases: () => Keep[],
  near: (b: Keep) => boolean,
  focus: (b: Keep) => void,
) {
  const btn = document.createElement('button'),
    d = document.createElement('dialog')
  btn.id = 'diplomacy'
  btn.textContent = 'Дипломатия'
  root.querySelector('#commands')!.append(btn)
  d.id = 'embassy'
  root.append(d)
  function open(id?: number, notice = '', confirm?: Action) {
    const t = table(),
      s = bank.state(),
      all = bases()
    const leaders = [...t.keys()].map((k) => all.find((b) => b.realm === k)!).filter(Boolean)
    const b = leaders.find((b) => b.realm === id) ?? leaders[0]
    const status = (k: number) => states[t.get(k)!.status]
    d.innerHTML =
      '<div class="envoyHead"><div><small>Ход ' +
      s.turn +
      ' · Казна ' +
      s.gold +
      ' · Поддержка +' +
      support(t) +
      '</small><h2>Дипломатия</h2></div><button id="leaveEmbassy" aria-label="Закрыть">×</button></div>' +
      (notice ? '<p role="status">' + notice + '</p>' : '') +
      '<nav>' +
      leaders
        .map(
          (x) =>
            '<button data-realm="' +
            x.realm +
            '" style="border-left:5px solid ' +
            banners[x.realm!] +
            '" aria-pressed="' +
            (x === b) +
            '">' +
            side(x) +
            '<br><small>' +
            status(x.realm!) +
            ' · ' +
            signed(t.get(x.realm!)!.score) +
            '</small></button>',
        )
        .join('') +
      '</nav>'
    if (!b) d.innerHTML += '<p>В мире нет других держав. Налётчики не ведут переговоров.</p>'
    else {
      const ai = personality(b.culture!)
      const key = b.realm!,
        r = t.get(key)!,
        lands = all.filter((x) => x.realm === key)
      const border = lands.some(near),
        truce = s.turn < r.warAt
      d.innerHTML +=
        '<section><small>' +
        cultures[b.culture!].people +
        ' · Провинций ' +
        lands.length +
        ' · ' +
        (border ? 'Общая граница' : 'Нет общей границы') +
        '</small><h3>' +
        side(b) +
        ' · ' +
        status(key) +
        '</h3><small>' +
        ai.label +
        '</small><p>Расширение каждые ' +
        ai.expansionInterval +
        ' ходов.' +
        (ai.pragmatic ? ' Предпочитает урожайные земли и побережье.' : '') +
        (!ai.aggressive ? ' Не объявляет войну и не совершает набегов. Защищает свои земли.' : '') +
        '</p><b>Отношения ' +
        signed(r.score) +
        '</b><meter min="-100" max="100" low="-20" high="39" optimum="100" value="' +
        r.score +
        '"></meter>' +
        '<p>' +
        (r.status === 'peace'
          ? (truce ? 'Перемирие до начала хода ' + r.warAt + '. ' : '') +
            (ai.aggressive
              ? 'Общая граница без договора и перемирия даёт −' +
                ai.borderLoss +
                ' за ход. При ' +
                ai.warThreshold +
                ' сосед объявит войну.'
              : 'Общая граница не ухудшает отношения.')
          : r.status === 'war'
            ? 'Отношения −2 за ход. Для атаки нужна общая граница.'
            : 'Договор исключает нападение и даёт +2 за ход.') +
        '</p>' +
        (confirm
          ? '<p>' +
            actions[confirm] +
            '? ' +
            terms[confirm] +
            '. ' +
            (confirm === 'cancel' ? 'Отношения −' + (r.status === 'pact' ? 20 : 35) + '.' : '') +
            '</p><button data-act="' +
            confirm +
            '">Подтвердить</button><button data-realm="' +
            key +
            '">Отмена</button>'
          : available(r)
              .map((a) => {
                const why = reason(r, a, s)
                return (
                  '<button data-act="' +
                  a +
                  '" ' +
                  (why ? 'disabled' : '') +
                  '>' +
                  actions[a] +
                  '<small>' +
                  (why || terms[a]) +
                  '</small></button>'
                )
              })
              .join('') + '<button id="locateRealm">Показать на карте</button>') +
        '</section><p>Шкала от −100 до +100. Для пакта нужно +10, для союза — пакт и +40. Каждый союзник даёт +1 к духу армии в боях на карте, максимум +2.</p>'
      const locate = d.querySelector<HTMLButtonElement>('#locateRealm')
      if (locate)
        locate.onclick = () => {
          d.close()
          focus(b)
        }
      d.querySelectorAll<HTMLButtonElement>('[data-act]').forEach(
        (el) =>
          (el.onclick = () => {
            const a = el.dataset.act as Action
            if (!confirm && (a === 'war' || a === 'cancel')) return open(key, '', a)
            if (negotiate(r, a, s)) {
              bank.render()
              open(key, a === 'gift' ? 'Дар принят.' : 'Новый статус · ' + states[r.status])
            }
          }),
      )
    }
    d.querySelector<HTMLButtonElement>('#leaveEmbassy')!.onclick = () => d.close()
    d.querySelectorAll<HTMLButtonElement>('[data-realm]').forEach(
      (el) => (el.onclick = () => open(Number(el.dataset.realm))),
    )
    if (!d.open) d.showModal()
  }
  btn.onclick = () => open()
  return open
}
