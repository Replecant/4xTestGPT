import { throne } from '../politics/throne.ts'
import { renaissance } from '../buildings/architecture.ts'
import { fancescaNames } from '../world/provinceNames.ts'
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
