import { ages, catalogue, byId, type Tech } from './catalogue.ts'
export * from './catalogue.ts'
export function studies(culture = 'fancesca') {
  return {
    culture,
    known: new Set<string>(),
    progress: {} as Record<string, number>,
    active: '',
    completed: '',
  }
}
export type Studies = ReturnType<typeof studies>
export const count = (s: Studies, era: number) =>
  catalogue.filter((t) => t.era === era && s.known.has(t.id)).length
export const era = (s: Studies) => (count(s, 0) < 4 ? 0 : count(s, 1) < 4 ? 1 : 2)
export const remaining = (s: Studies, t: Tech) => t.era + 2 - (s.progress[t.id] || 0)
export function lock(s: Studies, t: Tech) {
  if (t.culture && t.culture !== s.culture) return 'Другая культура'
  if (s.known.has(t.id)) return 'Изучено'
  if (t.era > era(s)) return 'Нужна эпоха «' + ages[t.era] + '»'
  if (t.need && !s.known.has(t.need)) return 'Нужно · ' + byId(t.need).title
  return ''
}
export function choose(s: Studies, id: string) {
  const t = byId(id)
  if (!t || lock(s, t)) return false
  s.active = id
  s.completed = ''
  return true
}
export function study(s: Studies) {
  if (!s.active) return
  const t = byId(s.active)
  s.progress[t.id] = (s.progress[t.id] || 0) + 1
  if (!remaining(s, t)) {
    s.known.add(t.id)
    s.completed = t.id
    s.active = ''
  }
}
