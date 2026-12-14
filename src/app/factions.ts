import { settings, type Options } from './settings.ts'
import { throne } from '../politics/throne.ts'
import { renaissance, type Style } from '../buildings/architecture.ts'
import { fancescaNames } from '../world/provinceNames.ts'
import type { StartRule } from '../world/world.ts'
const humanSeal =
  '<svg aria-hidden="true" viewBox="0 0 48 54"><circle cx="24" cy="27" r="22" fill="#24484b" stroke="currentColor"/><path fill="currentColor" d="M10 17l9 7 5-12 5 12 9-7-4 15H14zm4 18h20v3H14z"/></svg>'
const lily =
  '<svg aria-hidden="true" viewBox="0 0 48 54"><path d="M3 4H45V25Q45 41 24 51Q3 41 3 25Z" fill="#8c2431" stroke="currentColor" stroke-width="2"/><path fill="currentColor" d="M24 8C14 21 24 20 23 30C19 12 5 21 13 29Q13 21 21 30H17V33H21L17 37Q22 37 23 34L24 42L26 34Q27 37 32 37L27 33H31V30H27Q35 21 35 29C43 21 29 12 25 30C24 20 34 21 24 8Z"/></svg>'
export const races = [
  {
    id: 'humans',
    name: 'Люди',
    seal: humanSeal,
    description:
      'От горных коммун до приморских республик люди живут по разным законам. В одних городах власть передают по наследству, в других правителей избирают на площади.',
    cultures: [
      {
        id: 'fancesca',
        name: 'Фанческа',
        seal: lily,
        style: renaissance,
        provinceNames: fancescaNames,
        startRule: { terrain: 0, preferSea: true, minNeighbours: 2 },
        government: 'Торговая республика',
        description:
          'В Фанческе правят купеческие дома. За право украсить собор новой фреской они соперничают столь же яростно, как за морские пути. Пока послы торгуются в лоджиях, кондотьеры собирают войска под знамёнами золотой лилии.',
      },
      throne,
    ],
  },
]
export type Faction = {
  world: Options
  raceId: string
  cultureId: string
  name: string
  style: Style
  seal: string
  provinceNames: readonly string[]
  startRule: StartRule
}
export function chooseFaction(cancel: () => void, start: (f: Faction) => void) {
  const root = document.createElement('div')
  root.id = 'setup'
  root.innerHTML =
    '<div class="frame"><header>Выбор фракции</header><div class="spread"><section><nav><button>Раса</button><button disabled>Культура</button></nav><div class="choices"></div></section><article><div class="copy"><small></small><h2></h2><p></p></div></article></div><div class="actions"><button>‹ Назад</button><button class="primary"></button></div></div>'
  document.body.append(root)
  const [raceTab, cultureTab, back, next] = root.querySelectorAll('button')
  const config = settings(root)
  const list = root.querySelector('.choices')!
  let race = races[0],
    culture = race.cultures[0],
    step = 0
  function render(stage: number) {
    step = stage
    config.box.hidden = step !== 2
    root.querySelector<HTMLElement>('.spread')!.hidden = step === 2
    root.querySelector('header')!.textContent =
      step === 2 ? 'Настройки мира · ' + culture.name : 'Выбор фракции'
    if (step === 2) {
      next.textContent = 'Начать игру'
      config.box.querySelector<HTMLButtonElement>('[aria-pressed=true]')!.focus()
      return
    }
    root.dataset.culture = step ? culture.id : ''
    raceTab.setAttribute('aria-pressed', String(!step))
    cultureTab.disabled = !step
    cultureTab.setAttribute('aria-pressed', String(!!step))
    const selected = step ? culture : race
    root.querySelector('small')!.textContent = step
      ? race.name + '  ◆  ' + culture.government
      : 'Раса'
    root.querySelector('h2')!.textContent = selected.name
    root.querySelector('p')!.textContent = selected.description
    next.textContent = step ? 'Настройки мира' : 'Выбрать культуру'
    list.replaceChildren()
    for (const item of step ? race.cultures : races) {
      const button = document.createElement('button')
      button.innerHTML = item.seal + '<span>' + item.name + '</span>'
      button.setAttribute('aria-pressed', String(selected === item))
      button.onclick = () => {
        if ('cultures' in item) {
          race = item
          culture = item.cultures[0]
        } else culture = item
        render(1)
      }
      list.append(button)
    }
    if (step) next.focus({ preventScroll: true })
  }
  function dispose() {
    window.removeEventListener('keydown', key)
    root.remove()
  }
  back.onclick = () => {
    if (step === 2) {
      render(1)
    } else if (step) {
      render(0)
      raceTab.focus()
    } else {
      dispose()
      cancel()
    }
  }
  raceTab.onclick = () => render(0)
  cultureTab.onclick = () => render(1)
  next.onclick = () => {
    if (!step) {
      render(1)
      return
    }
    if (step === 1) {
      render(2)
      return
    }
    dispose()
    start({
      world: config.read(),
      raceId: race.id,
      cultureId: culture.id,
      name: culture.name,
      seal: culture.seal,
      style: culture.style,
      provinceNames: culture.provinceNames,
      startRule: culture.startRule,
    })
  }
  function key(e: KeyboardEvent) {
    if (e.key === 'Escape') back.click()
  }
  window.addEventListener('keydown', key)
  render(0)
}
