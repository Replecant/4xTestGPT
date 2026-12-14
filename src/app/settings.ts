import { availableRivals, cultures, type Culture } from '../opponents/cultures.ts'
export type Options = { size: number; low: number; high: number; rivals: number }
export function settings(root: HTMLElement) {
  const box = document.createElement('div')
  box.id = 'worldSettings'
  box.hidden = true
  root.querySelector('.spread')!.after(box)
  box.innerHTML =
    '<h2>Размер карты</h2><div class="sizes">' +
    ['Маленькая', 'Средняя', 'Большая']
      .map(
        (s, i) =>
          '<button data-size="' +
          i +
          '">' +
          s +
          '<br><span>' +
          [96, 162, 270][i] +
          ' провинций</span></button>',
      )
      .join('') +
    '</div><label><input type="checkbox"> Случайное число обителей</label>' +
    ['Обители нейтралов', 'Максимум', 'Державы-соперники']
      .map(
        (s, i) =>
          '<label><span>' +
          s +
          '</span> <b></b><input type="range" min="0" value="' +
          [12, 16, 1][i] +
          '"></label>',
      )
      .join('') +
    '<p></p>'
  const [random, a, b, c] = box.querySelectorAll('input')
  const buttons = box.querySelectorAll('button')
  let size = 1
  let roster: Culture[] = []
  function update() {
    box.querySelector('p')!.textContent =
      (+c.value
        ? 'Соперники — ' +
          roster
            .slice(0, +c.value)
            .map((id) => cultures[id].name)
            .join(', ')
        : 'Без других держав') + '. Обители нейтралов настраиваются отдельно.'
    b.parentElement!.hidden = !random.checked
    a.previousElementSibling!.previousElementSibling!.textContent = random.checked
      ? 'Минимум обителей'
      : 'Обители нейтралов'
    for (const el of [a, b, c]) el.previousElementSibling!.textContent = el.value + ' / ' + el.max
  }
  buttons.forEach(
    (el, i) =>
      (el.onclick = () => {
        size = i
        buttons.forEach((x) => x.setAttribute('aria-pressed', String(x === el)))
        a.max = b.max = String([12, 18, 30][i])
        if (roster.length) c.max = String(Math.min(roster.length, [3, 5, 8][i]))
        update()
      }),
  )
  random.onchange = () => {
    if (random.checked && a.value === b.value && +a.value > 0)
      a.value = String(Math.max(0, +a.value - 4))
    update()
  }
  a.oninput = () => {
    if (+a.value > +b.value) b.value = a.value
    update()
  }
  b.oninput = () => {
    if (+b.value < +a.value) a.value = b.value
    update()
  }
  c.oninput = update
  buttons[1].click()
  return {
    box,
    selectPlayer(player: string) {
      roster = availableRivals(player)
      c.max = String(Math.min(roster.length, [3, 5, 8][size]))
      c.disabled = !roster.length
      update()
    },
    read: (): Options => ({
      size: [96, 162, 270][size],
      low: +a.value,
      high: random.checked ? +b.value : +a.value,
      rivals: +c.value,
    }),
  }
}
