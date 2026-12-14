import { chooseFaction } from './factions.ts'
import { openMap } from '../map/atlas.ts'
import { Application, Graphics } from 'pixi.js'
const modal = document.querySelector('dialog')!
const buttons = Array.from(document.querySelectorAll<HTMLButtonElement>('main button'))
const options = { motion: !matchMedia('(prefers-reduced-motion: reduce)').matches }
try {
  const saved = JSON.parse(localStorage.crownMenu || '{}')
  if (typeof saved.motion === 'boolean') options.motion = saved.motion
} catch {}
document.addEventListener('click', (e) => {
  if (e.target instanceof Element)
    e.target.closest('button[data-dismiss]')?.closest('dialog')?.close()
})
const app = new Application()
function motion() {
  if (!app.renderer) return
  if (document.getElementById('setup') || document.getElementById('atlas')) {
    app.stop()
    return
  }
  app.canvas.hidden = !options.motion
  if (options.motion) app.start()
  else app.stop()
}
async function fireflies() {
  await app.init({ resizeTo: window, backgroundAlpha: 0, preference: 'webgl' })
  document.body.prepend(app.canvas)
  const sparks = Array.from({ length: 68 }, () => ({
    sprite: app.stage.addChild(new Graphics().circle(0, 0, 1 + Math.random()).fill(0xffda83)),
    x: Math.random(),
    y: Math.random(),
    speed: Math.random() + 0.4,
  }))
  app.ticker.maxFPS = 30
  let time = 0
  app.ticker.add((t) => {
    time += t.deltaMS / 1000
    for (const s of sparks) {
      const y = (s.y + time * 0.013 * s.speed) % 1
      s.sprite.position.set(
        s.x * innerWidth + 14 * Math.sin(time * s.speed + s.y * 20),
        innerHeight * (1 - y * 0.78),
      )
      s.sprite.alpha = Math.sin(y * Math.PI) * (0.38 + 0.34 * Math.sin(time * 1.5 + s.x * 60))
    }
  })
  motion()
}
fireflies().catch(() => {
  options.motion = false
})

buttons.forEach(
  (button, i) =>
    (button.onclick = () => {
      if (i === 0) {
        const menu = document.querySelector('main')!
        menu.inert = true
        function home() {
          menu.inert = false
          motion()
          button.focus()
        }
        chooseFaction(home, (f) => openMap(home, f))
        motion()
        return
      }
      modal.querySelector('h2')!.textContent = button.textContent
      const section = modal.querySelector('section')!
      section.textContent = [
        'В этой версии доступно только главное меню.',
        'Нет сохранённых партий.',
        '',
        'Венец эпох · 0.21\nПошаговая фэнтезийная 4X-стратегия.',
      ][i]
      section.style.whiteSpace = 'pre-line'
      if (i === 2) {
        const label = document.createElement('label'),
          input = document.createElement('input')
        label.textContent = 'Светлячки'
        input.type = 'checkbox'
        input.checked = options.motion
        input.disabled = !app.renderer
        input.onchange = () => {
          options.motion = input.checked
          motion()
          try {
            localStorage.crownMenu = JSON.stringify(options)
          } catch {}
        }
        label.append(input)
        section.append(label)
      }
      modal.showModal()
    }),
)
document.addEventListener('keydown', (e) => {
  if (
    document.getElementById('setup') ||
    document.getElementById('atlas') ||
    modal.open ||
    !['ArrowUp', 'ArrowDown'].includes(e.key)
  )
    return
  e.preventDefault()
  const i = buttons.indexOf(document.activeElement as HTMLButtonElement)
  buttons[i < 0 ? 0 : (i + (e.key === 'ArrowUp' ? 3 : 1)) % 4].focus()
})
