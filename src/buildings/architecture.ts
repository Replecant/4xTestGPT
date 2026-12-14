import type { Kind } from './buildings.ts'
export type Style = { accent: string; names: Record<Kind, string>; icons: Record<Kind, string> }
export const renaissance: Style = {
  accent: '#873932',
  names: {
    mill: 'Мельница Сан-Бьяджо',
    market: 'Лоджия купцов',
    farm: 'Вилла с виноградником',
    barracks: 'Казармы кондотьеров',
    hall: 'Палаццо Совета',
    depot: 'Двор ополчения',
    harbour: 'Купеческая гавань',
  },
  icons: {
    mill: 'M17 20H31L36 43H27V33H21V43H12ZM24 14L33 2L39 8L27 16L41 24L35 30L24 19L15 30L9 24L21 16L8 9L14 3Z',
    market:
      'M3 15L24 5L45 15ZM5 18H43V21H5ZM8 23H12V38H8ZM22 23H26V38H22ZM36 23H40V38H36ZM4 40H44V43H4Z',
    farm: 'M3 26L18 15L33 26ZM7 28H29V41H22V32H15V41H7ZM38 5Q26 32 37 34V42H40V34Q49 31 38 5ZM20 17V9H26V21Z',
    barracks:
      'M4 10H9V15H13V10H18V22H30V10H35V15H39V10H44V41H30V33Q24 24 18 33V41H4ZM22 20V3L34 8L24 12V20Z',
    hall: 'M4 24H27V41H22V32Q17 24 12 32V41H4ZM4 21V17H8V20H13V17H18V20H23V17H27V21ZM30 13H42V41H30ZM27 11L36 2L45 11ZM34 17V23H38V17Z',
    depot: 'M3 17L24 6L45 17ZM6 20H42V41H37V30Q32 21 27 30V41H21V30Q16 21 11 30V41H6Z',
    harbour:
      'M3 30H45L36 38H12ZM22 4V27H6ZM25 7Q40 14 41 27H25ZM3 42Q9 38 15 42T27 42T39 42L45 42V45H3Z',
  },
}
