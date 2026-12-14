import {
  ages,
  branches,
  era,
  count,
  catalogue,
  byId,
  choose,
  remaining,
  lock,
  type Studies,
} from './research.ts'
export function academy(root: HTMLElement, get: () => Studies) {
  const d = document.createElement('dialog'),
    button = document.createElement('button')
  d.id = 'academy'
  button.id = 'research'
  root.append(d)
  root.querySelector('#commands')!.append(button)
  let branch = 0
  function update() {
    const s = get()
    button.textContent =
      'Технологии' + (s.active ? ' · ' + remaining(s, byId(s.active)) : s.completed ? ' ✓' : '')
    button.title = s.active
      ? byId(s.active).title
      : s.completed
        ? 'Изучено · ' + byId(s.completed).title
        : 'Выберите исследование'
  }
  function show() {
    const s = get(),
      age = era(s)
    d.innerHTML =
      '<div class="academyTop"><div><small>Эпоха · ' +
      ages[age] +
      '</small><h2>Технологии</h2></div><button data-dismiss aria-label="Закрыть">×</button></div>' +
      '<div class="studyStatus">' +
      (s.active
        ? 'Изучается · ' +
          byId(s.active).title +
          ' · Осталось ходов — ' +
          remaining(s, byId(s.active))
        : s.completed
          ? 'Изучено · ' + byId(s.completed).title + '. Выберите следующее исследование.'
          : 'Выберите исследование. При смене темы прогресс сохраняется.') +
      '</div>' +
      '<div class="branches">' +
      branches
        .map(
          (n, i) =>
            '<button data-branch="' +
            i +
            '" aria-pressed="' +
            (i === branch) +
            '">' +
            n +
            '</button>',
        )
        .join('') +
      '</div>' +
      (branch === 1
        ? '<section class="later"><h3>Политика</h3><p>Исследования дипломатии и управления фракцией пока недоступны.</p></section>'
        : '<div class="eras">' +
          ages
            .map(
              (name, i) =>
                '<section><h3>' +
                name +
                '</h3><small>' +
                count(s, i) +
                ' изучено' +
                (i < 2 ? ' · 4 для перехода' : '') +
                '</small>' +
                catalogue
                  .filter(
                    (t) =>
                      t.branch === branch && t.era === i && (!t.culture || t.culture === s.culture),
                  )
                  .map((t) => {
                    const why = lock(s, t),
                      active = s.active === t.id
                    return (
                      '<button class="topic ' +
                      (active ? 'active' : s.known.has(t.id) ? 'known' : '') +
                      '" data-tech="' +
                      t.id +
                      '" ' +
                      (why || active ? 'disabled' : '') +
                      '><b>' +
                      t.title +
                      '</b>' +
                      (t.culture
                        ? '<small>◆ ' +
                          (s.culture === 'throne' ? 'Чёрный Трон' : 'Фанческа') +
                          '</small>'
                        : '') +
                      '<span>' +
                      t.desc +
                      '</span><em>' +
                      (why || (active ? 'В работе · ' : 'Изучить · ') + remaining(s, t) + ' х.') +
                      '</em></button>'
                    )
                  })
                  .join('') +
                '</section>',
            )
            .join('') +
          '</div><p>Для перехода нужны 4 открытия из 6 в текущей эпохе. Учитываются обе действующие ветви.</p>')
    d.querySelectorAll<HTMLButtonElement>('[data-branch]').forEach(
      (b) =>
        (b.onclick = () => {
          branch = Number(b.dataset.branch)
          show()
        }),
    )
    d.querySelectorAll<HTMLButtonElement>('[data-tech]').forEach(
      (b) =>
        (b.onclick = () => {
          choose(s, b.dataset.tech!)
          update()
          show()
        }),
    )
  }
  button.onclick = () => {
    const s = get()
    branch = s.active ? byId(s.active).branch : 0
    show()
    d.showModal()
  }
  return update
}
