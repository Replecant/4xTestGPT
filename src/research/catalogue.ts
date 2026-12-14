export const ages = ['Рассвет', 'Средина', 'Империя']
export const branches = ['Экономика', 'Политика', 'Армия']
export type Tech = {
  id: string
  title: string
  desc: string
  era: number
  branch: number
  need: string
  culture?: string
}
const tech = (
  id: string,
  title: string,
  desc: string,
  era: number,
  branch: number,
  need = '',
  culture?: string,
): Tech => ({ id, title, desc, era, branch, need, culture })
export const catalogue = [
  tech('crop', 'Севооборот', '+1 пищи с каждой провинции.', 0, 0),
  tech('coin', 'Единая монета', '+3 золота за ход.', 0, 0),
  tech('wheel', 'Водяное колесо', 'Открывает мельницу II уровня.', 0, 0, 'crop'),
  tech('roll', 'Полковые списки', '+2 к пополнению резерва за ход.', 0, 2),
  tech('steel', 'Цеха оружейников', '+1 к силе мечников.', 0, 2),
  tech('pike', 'Пики золотой лилии', '+1 к силе копейщиков.', 0, 2, 'roll', 'fancesca'),
  tech('guild', 'Купеческие гильдии', 'Открывает рынок II уровня.', 1, 0, 'coin'),
  tech('estate', 'Землемерие', 'Открывает поместье II уровня.', 1, 0, 'crop'),
  tech(
    'bank',
    'Банки Фанчески',
    '+2 золота за каждую провинцию с рынком.',
    1,
    0,
    'guild',
    'fancesca',
  ),
  tech('foundry', 'Литейные дворы', 'Открывает артиллерию.', 1, 2, 'steel'),
  tech('runes', 'Начертание рун', 'Открывает магов.', 1, 2, 'roll', 'fancesca'),
  tech('tablet', 'Таблички заклинаний', '+1 к силе магов.', 0, 2, 'roll', 'throne'),
  tech('canal', 'Царские каналы', '+2 пищи в каждой речной провинции.', 1, 0, 'crop', 'throne'),
  tech('bronze', 'Стража зиккурата', '+1 к силе мечников.', 1, 2, 'steel', 'throne'),
  tech('tribute', 'Храмовая дань', '+4 золота с каждого зиккурата.', 2, 0, 'canal', 'throne'),
  tech(
    'pazuzu',
    'Печать Пазузу',
    'Призыв Пазузу, львиноголового демона с двумя парами рук.',
    2,
    2,
    'tablet',
    'throne',
  ),
  tech(
    'drill',
    'Постоянные полки',
    '+30 к пределу резерва. Открывает казармы II уровня.',
    1,
    2,
    'roll',
  ),
  tech('ports', 'Морские консорциумы', 'Открывает порт II уровня.', 2, 0, 'guild'),
  tech('palace', 'Городское зодчество', 'Открывает ратушу II уровня.', 2, 0, 'estate'),
  tech('exchange', 'Биржа золотой лилии', '+5 золота с каждого порта.', 2, 0, 'bank', 'fancesca'),
  tech(
    'levy',
    'Всеобщий сбор',
    '+3 к пополнению за ход. Открывает сборный двор II уровня.',
    2,
    2,
    'drill',
  ),
  tech('stud', 'Имперские конюшни', '+2 к силе кавалерии.', 2, 2, 'drill'),
  tech(
    'turtle',
    'Проект «Черепаха»',
    'Открывает особый отряд — черепаший танк.',
    2,
    2,
    'foundry',
    'fancesca',
  ),
]
export const byId = (id: string) => catalogue.find((t) => t.id === id)!
