import type { State } from '../economy/economy.ts'
import type { Region } from '../world/world.ts'
import { houses, influence, patronize, award } from './houses.ts'
export function housePanel(
  root: HTMLElement,
  get: () => State,
  land: () => Region[],
  refresh: () => void,
) {
  const d = document.createElement('dialog'),
    btn = document.createElement('button')
  root.append(d)
  d.id = 'council'
  btn.id = 'houses'
  root.querySelector('#commands')!.append(btn)
  let tab = 0
  function update() {
    const c = get().council!
    btn.textContent = c.offer ? 'Дома · Торги' : influence(get()).penalty ? 'Дома · !' : 'Дома'
    btn.classList.toggle('auction', !!c.offer)
  }
  function show() {
    const s = get(),
      c = s.council!,
      f = influence(s),
      o = c.offer
    const holdings = (id: number) => land().filter((r) => c.titles.get(r) === id)
    const crown = land().filter((r) => !c.titles.has(r))
    const locked = c.unlock > s.turn
    d.innerHTML =
      '<div class="academyTop"><div><small>Фанческа · Ход ' +
      s.turn +
      ' · Казна ' +
      s.gold +
      '</small><h2>Совет домов</h2></div><button data-dismiss aria-label="Закрыть">×</button></div>' +
      '<div class="branches">' +
      ['Влияние', 'Владения' + (o ? ' ◆' : ''), 'Хроника']
        .map(
          (t, i) =>
            '<button data-house-tab="' +
            i +
            '" aria-pressed="' +
            (tab === i) +
            '">' +
            t +
            '</button>',
        )
        .join('') +
      '</div>' +
      '<div class="balance">' +
      houses
        .map(
          (h, i) =>
            '<div style="width:' +
            f.shares[i] +
            '%;background:' +
            h.color +
            '">' +
            h.mark +
            ' ' +
            f.shares[i] +
            '%</div>',
        )
        .join('') +
      '</div>' +
      (f.penalty
        ? '<p class="danger">Дом ' +
          houses[f.shares.indexOf(Math.max(...f.shares))].name +
          ' контролирует половину совета или больше. Цель стабильности −10.</p>'
        : '') +
      (tab === 0
        ? '<div class="dynasties">' +
          houses
            .map((h, i) => {
              const selected = i === c.patron
              return (
                '<section style="--herald:' +
                h.color +
                '" class="' +
                (selected ? 'favored' : '') +
                '"><div class="family"><i>' +
                h.mark +
                '</i><div><b>' +
                h.name +
                '</b><small>' +
                h.role +
                '</small></div><strong>' +
                f.shares[i] +
                '%</strong></div><p>' +
                (selected ? 'Действует' : 'При поддержке') +
                ' · +' +
                f.benefits[i] +
                ' ' +
                h.label +
                '</p><small>Владения ' +
                holdings(i).length +
                ' · Капитал ' +
                c.wealth[i] +
                ' · Поддержка ' +
                c.favor[i] +
                '/30</small><button data-patron="' +
                (selected ? -1 : i) +
                '" ' +
                (locked ? 'disabled' : '') +
                '>' +
                (selected
                  ? locked
                    ? 'Под вашим покровительством'
                    : 'Снять поддержку'
                  : 'Поддержать') +
                '</button></section>'
              )
            })
            .join('') +
          '</div><p>' +
          (locked
            ? 'Смена покровительства доступна с хода ' + c.unlock + '. '
            : 'Можно поддержать один дом. Сменить выбор можно через 3 хода. ') +
          'При 35% влияния бонус удваивается, при 45% утраивается. От 50% совет теряет 10 пунктов целевой стабильности.</p><details><summary>Как распределяется влияние</summary><p>У каждого дома 20 очков. Каждая провинция добавляет 12. Покровительство даёт 2 очка за ход до 30. Без поддержки накопленные очки убывают на 1 за ход. Доля дома равна его доле в общей сумме очков.</p></details>'
        : tab === 1
          ? '<p>Дома покупают права на 2 золота за ход с провинции. Вы получаете плату сразу и сохраняете управление, строительство и найм. Сделка постоянная.</p>' +
            (o
              ? '<section class="bidding"><h3>' +
                o.region.name +
                ' · торги до хода ' +
                o.until +
                ' включительно</h3>' +
                o.bids
                  .map(
                    (b) =>
                      '<button data-bid="' +
                      b.buyer +
                      '">' +
                      houses[b.buyer].name +
                      ' · ' +
                      b.price +
                      ' зол.</button>',
                  )
                  .join('') +
                '<button data-bid="-1">Отклонить все</button></section>'
              : '<p>' +
                (crown.length
                  ? 'Следующие торги на ходу ' + (s.turn + 5 - (s.turn % 5)) + '.'
                  : 'Все права распределены.') +
                '</p>') +
            '<h3>Доля домов · ' +
            f.rent +
            ' золота за ход</h3>' +
            houses
              .map(
                (h, i) =>
                  '<div class="estate"><b style="color:' +
                  h.color +
                  '">' +
                  h.mark +
                  ' ' +
                  h.name +
                  '</b><div>' +
                  (holdings(i)
                    .map((r) => r.name)
                    .join(', ') || '—') +
                  '</div></div>',
              )
              .join('') +
            '<div class="estate"><b>Республика</b><div>' +
            crown.map((r) => r.name).join(', ') +
            '</div></div><p>Капитал каждого дома растёт на 4 за ход, ещё на 2 при поддержке и на 2 за каждое владение.</p>'
          : '<h3>Решения совета</h3>' +
            (c.history.map((line) => '<p>' + line + '</p>').join('') || '<p>Решений пока нет.</p>'))
    d.querySelectorAll<HTMLButtonElement>('[data-house-tab]').forEach(
      (b) =>
        (b.onclick = () => {
          tab = Number(b.dataset.houseTab)
          show()
        }),
    )
    d.querySelectorAll<HTMLButtonElement>('[data-patron]').forEach(
      (b) =>
        (b.onclick = () => {
          patronize(s, Number(b.dataset.patron))
          refresh()
          show()
        }),
    )
    d.querySelectorAll<HTMLButtonElement>('[data-bid]').forEach(
      (b) =>
        (b.onclick = () => {
          const id = Number(b.dataset.bid)
          if (id < 0) {
            award(s, id)
            refresh()
            show()
            return
          }
          const bid = o!.bids.find((v) => v.buyer === id)!
          const box = d.querySelector('.bidding')!
          box.innerHTML =
            '<p>' +
            o!.region.name +
            ' · Дом ' +
            houses[id].name +
            ' заплатит ' +
            bid.price +
            ' золота за постоянное право получать 2 золота за ход и 12 очков влияния.</p><button>Подтвердить сделку</button><button>Назад</button>'
          const [ok, back] = box.querySelectorAll('button')
          ok.onclick = () => {
            award(s, id)
            refresh()
            show()
          }
          back.onclick = show
        }),
    )
  }
  btn.onclick = () => {
    tab = get().council!.offer ? 1 : 0
    show()
    d.showModal()
  }
  return update
}
