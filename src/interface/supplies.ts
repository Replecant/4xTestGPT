import { houses } from '../politics/houses.ts'
import { forecast, harvest, consumption, delta, type State } from '../economy/economy.ts'
import { names, type Region } from '../world/world.ts'
export const signed = (n: number) => (n > 0 ? '+' + n : String(n))
export function localInfo(s: State, land: Region[], r: Region) {
  const f = forecast(s, land)
  const owner = s.council?.titles.get(r)
  const title = s.council
    ? '<div class="localFood">' +
      (owner === undefined
        ? 'Владение республики'
        : 'Дом ' + houses[owner].name + ' · Доля дохода 2 золота за ход') +
      '</div>'
    : ''
  return (
    title +
    (s.edict && r.census
      ? '<div class="localFood">Свободные · ' +
        (r.census.total - (r.census.slaves ?? 0)) +
        ' · Рабы · ' +
        (r.census.slaves ?? 0) +
        '</div>'
      : '') +
    '<div class="localFood">За ход · Население ' +
    signed(delta(r, f.growth)) +
    ' · Урожай +' +
    (harvest(r) +
      (r.built?.includes('mill') ? 8 : 0) +
      (r.upgraded?.includes('mill') ? 8 : 0) +
      (s.research.known.has('crop') ? 1 : 0) +
      (s.research.known.has('canal') && r.river ? 2 : 0)) +
    ' · Потребление ' +
    consumption(r) +
    '</div>'
  )
}
export function supplies(root: HTMLElement, d: HTMLDialogElement, s: State, land: Region[]) {
  const f = forecast(s, land)
  const rows = (list: [string, string | number][]) =>
    list.map(([k, v]) => '<div class="ledger">' + k + '<b>' + v + '</b></div>').join('')
  const growth = land.reduce((sum, r) => sum + delta(r, f.growth), 0)

  d.innerHTML =
    '<h2>' +
    'Пища' +
    '</h2>' +
    rows([
      ['Запас', s.food + ' / ' + f.storage],
      ['Снабжение столицы', '+8'],
      ['Урожай провинций', signed(f.fields)],
      ['Технологии', signed(f.crops)],
      ...(s.council ? [['Землевладельцы', signed(f.politics.food)] as [string, string]] : []),
      ['Мельницы', signed(f.buildings.food)],
      ['Питание жителей', -f.eaten],
      ['Доставка по стране', -f.delivery],
      ['Поселенцы', -s.settlers],
      ['Баланс за ход', signed(f.foodBalance)],
      ['Запас на следующий ход', f.nextFood],
      ['Изменение населения', signed(growth)],
    ]) +
    '<p>' +
    (f.shortage
      ? 'Голод! Не хватает ' +
        f.shortage +
        ' ед. пищи. Население сокращается, цель стабильности снижена на 20 пунктов.'
      : f.foodBalance < 0
        ? 'Недостающее продовольствие берётся из запасов. Рост замедлен.'
        : f.nextFood === f.storage
          ? 'Склады заполнены. Излишки не накапливаются.'
          : 'Пища поступает в общий запас.') +
    '</p>' +
    '<p>Каждые 4 000 жителей или их часть потребляют 1 пищу. При нулевом балансе рост останавливается. Доставка стоит 4 за каждую новую провинцию, с пятой — 5. Мельница даёт 8 пищи за ход.</p><button id="toSettlers">Поселенцы ›</button>' +
    '<button type="button" data-dismiss>Закрыть</button>'
  d.querySelector('#toSettlers')?.addEventListener('click', () => {
    d.close()
    root.dispatchEvent(new Event('manageSettlers'))
  })
}
