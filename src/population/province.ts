import type { Faction } from '../app/factions.ts'
import { names, type Region } from '../world/world.ts'
import { breakdown, attitude, attitudes } from './population.ts'
const colors = ['#edbf71', '#6cbbad', '#bf7681', '#95a7df', '#bd94d6']
const number = (n: number) => n.toLocaleString('ru-RU')
export function province(
  root: HTMLElement,
  f: Faction,
  build: (r: Region) => void,
  food: (r: Region) => string,
) {
  const d = document.createElement('dialog')
  d.id = 'province'
  root.append(d)
  return (r: Region) => {
    const c = r.census
    if (!c) return
    d.innerHTML =
      '<div class="provinceTop"><div><small>' +
      f.name +
      ' · ' +
      [names[r.type], r.coastal ? 'Побережье' : '', r.river ? 'Река' : '']
        .filter(Boolean)
        .join(' · ') +
      '</small><h2>' +
      r.name +
      '</h2></div><button aria-label="Закрыть">×</button></div>' +
      '<div class="facts"><div>Главный город<b>' +
      c.city +
      '</b></div><div>Население провинции<b>' +
      number(c.total) +
      '</b></div></div>' +
      food(r) +
      '<div class="views"><button>Раса</button><button>Народ</button><button disabled title="Религии пока не добавлены">Религия</button></div>' +
      '<div class="census"><div class="pie" aria-hidden="true"></div><div class="groups"></div></div>' +
      '<div class="provinceBottom"><small>Религия пока недоступна</small><button>Строительство ›</button></div>'
    const [close, race, people, , construction] = d.querySelectorAll('button')
    close.onclick = () => d.close()
    construction.onclick = () => {
      d.close()
      build(r)
    }
    function render(byPeople: boolean) {
      race.setAttribute('aria-pressed', String(!byPeople))
      people.setAttribute('aria-pressed', String(byPeople))
      const rows = breakdown(c!, byPeople)
      let from = 0
      d.querySelector('.pie')!.textContent = rows.length === 1 ? '100%' : ''
      const parts = rows.map(({ pct }, i) => {
        const start = from
        from += pct
        return colors[i] + ' ' + start + '% ' + from + '%'
      })
      d.querySelector<HTMLElement>('.pie')!.style.background =
        'conic-gradient(' + parts.join(',') + ')'
      d.querySelector('.groups')!.innerHTML =
        '<div class="groupTitles"><small>' +
        (byPeople ? 'Народ' : 'Раса') +
        '</small><small>Жители</small><small>Доля</small><small>Отношение</small></div>' +
        rows
          .map(({ id, name, pct, count }, i) => {
            const v = attitude(f.raceId, f.cultureId, id, byPeople)
            return (
              '<div><div><i style="background:' +
              colors[i] +
              '"></i>' +
              name +
              '</div><div>' +
              number(count) +
              '</div><b>' +
              pct +
              '%</b><small style="color:' +
              (v < 0 ? '#ffad98' : v > 0 ? '#a8dcb7' : '#ded3bf') +
              '">' +
              attitudes[v + 2] +
              '</small></div>'
            )
          })
          .join('') +
        '<p>Отношение ' +
        (f.cultureId === 'throne' ? 'Чёрного Трона' : 'Фанчески') +
        ' к ' +
        (byPeople ? 'народам' : 'расам') +
        '. Сейчас не влияет на доход и стабильность.</p>'
    }
    race.onclick = () => render(false)
    people.onclick = () => render(true)
    render(false)
    d.showModal()
  }
}
