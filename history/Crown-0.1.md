# Венец эпох · 0.1 · Главное меню

Первый прототип на TypeScript и PixiJS. Меню, настройки и сборка автономного HTML.

## Основание записи

Запись восстановлена по истории разработки и сравнению исходников. Предыдущая версия — отсутствует.

Архив — Crown-source.zip

SHA-256 — `9758a58d53ff690a701f9a60f01995c17ef7ec2caee7e8ae6643d68d34c22dda`

## Изменённые файлы

- build.mjs — добавлен
- main.ts — добавлен
- menu.html — добавлен

## Изменения кода

Сравнение файлов TypeScript, CSS, HTML, сборки и проверок. Изображения и зависимости исключены.

```diff
--- a/build.mjs
+++ b/build.mjs
@@ -0,0 +1,6 @@
+import {build} from 'esbuild'
+import {readFileSync as read,writeFileSync} from 'node:fs'
+const data=(p,type)=>'data:'+type+';base64,'+read(p).toString('base64')
+const font=(name,w)=>data('node_modules/@fontsource/'+name+'/files/'+name+'-cyrillic-'+w+'-normal.woff2','font/woff2')
+const js=(await build({entryPoints:['main.ts'],bundle:true,minify:true,write:false})).outputFiles[0].text
+writeFileSync('Crown.html',read('menu.html','utf8').replace('ART',data('valley.png','image/png')).replace('TITLEFONT',font('cormorant-garamond',600)).replace('BOOKFONT',font('alegreya',400)).replace('GAMECODE',()=>js))

--- a/main.ts
+++ b/main.ts
@@ -0,0 +1,69 @@
+import {Application,Graphics} from 'pixi.js'
+const modal=document.querySelector('dialog')!
+const buttons=Array.from(document.querySelectorAll<HTMLButtonElement>('main button'))
+const options={motion:!matchMedia('(prefers-reduced-motion: reduce)').matches,sound:true}
+try{Object.assign(options,JSON.parse(localStorage.crownMenu||'{}'))}catch{}
+let audio:AudioContext|undefined
+function chime(){
+ if(!options.sound||!window.AudioContext)return
+ audio??=new AudioContext()
+ const osc=audio.createOscillator(), gain=audio.createGain()
+ osc.frequency.value=523.25
+ gain.gain.value=.045
+ gain.gain.exponentialRampToValueAtTime(.0001,audio.currentTime+.35)
+ osc.connect(gain).connect(audio.destination)
+ osc.start();osc.stop(audio.currentTime+.36)
+}
+const app=new Application()
+function motion(){
+ if(!app.renderer)return
+ app.canvas.hidden=!options.motion
+ if(options.motion)app.start()
+ else app.stop()
+}
+async function fireflies(){
+ await app.init({resizeTo:window,backgroundAlpha:0,preference:'webgl'})
+ document.body.prepend(app.canvas)
+ const sparks=Array.from({length:68},()=>({
+ sprite:app.stage.addChild(new Graphics().circle(0,0,1+Math.random()).fill(0xffda83)),
+ x:Math.random(),y:Math.random(),speed:Math.random()+.4
+ }))
+ app.ticker.maxFPS=30
+ let time=0
+ app.ticker.add(t=>{
+ time+=t.deltaMS/1000
+ for(const s of sparks){
+ const y=(s.y+time*.013*s.speed)%1
+ s.sprite.position.set(s.x*innerWidth+14*Math.sin(time*s.speed+s.y*20),innerHeight*(1-y*.78))
+ s.sprite.alpha=Math.sin(y*Math.PI)*(.38+.34*Math.sin(time*1.5+s.x*60))
+ }
+ })
+ motion()
+}
+fireflies().catch(()=>{options.motion=false})
+document.addEventListener('click',e=>{if((e.target as Element).closest('button'))chime()})
+buttons.forEach((button,i)=>button.onclick=()=>{
+ modal.querySelector('h2')!.textContent=button.textContent
+ const section=modal.querySelector('section')!
+ section.textContent=['В этой версии доступно только главное меню.','Нет сохранённых партий.','','Венец эпох · 0.1\nПошаговая фэнтезийная 4X-стратегия.'][i]
+ section.style.whiteSpace='pre-line'
+ if(i===2)for(const key of ['motion','sound'] as const){
+ const label=document.createElement('label'),input=document.createElement('input')
+ label.textContent=key==='motion'?'Светлячки':'Звуки меню'
+ input.type='checkbox';input.checked=options[key]
+ input.disabled=key==='motion'&&!app.renderer
+ input.onchange=()=>{
+ options[key]=input.checked
+ if(key==='motion')motion();else chime()
+ try{localStorage.crownMenu=JSON.stringify(options)}catch{}
+ }
+ label.append(input);section.append(label)
+ }
+ modal.showModal()
+})
+document.addEventListener('keydown',e=>{
+ if(modal.open||!['ArrowUp','ArrowDown'].includes(e.key))return
+ e.preventDefault()
+ const i=buttons.indexOf(document.activeElement as HTMLButtonElement)
+ buttons[i<0?0:(i+(e.key==='ArrowUp'?3:1))%4].focus()
+})

--- a/menu.html
+++ b/menu.html
@@ -0,0 +1,26 @@
+<!doctype html><html lang="ru"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Венец эпох</title>
+<style>
+@font-face{font-family:Royal;src:url(TITLEFONT)}@font-face{font-family:Book;src:url(BOOKFONT)}
+*{box-sizing:border-box}body{margin:0;height:100dvh;background:linear-gradient(90deg,#041116e8,#06151caa 32%,transparent 67%),linear-gradient(transparent 70%,#04101899),url(ART) center/cover fixed;color:#fff1ce;display:grid;align-items:center;font:20px Book,Georgia,serif}
+canvas{position:fixed;inset:0;pointer-events:none}main{position:relative;text-align:center;width:48%;font-size:min(1vw,1.62vh)}
+svg{width:23em;color:#eac382;display:block;margin:auto}h1{font:normal 7.6em/.85 Royal,Georgia;margin:.1em 0 0;letter-spacing:.05em;text-indent:.05em;background:linear-gradient(#fffadd 18%,#deb06a 50%,#fff6cf 63%,#c1904f);background-clip:text;color:transparent;filter:drop-shadow(0 3px 4px #0009)}
+h1 span{display:block;font-size:.79em;letter-spacing:.18em;text-indent:.18em;margin-top:.08em}
+.divider{display:flex;align-items:center;justify-content:center;gap:.7em;color:#e2b56e;margin:1.45em auto 3.3em;font-size:1.15em}
+.divider:before,.divider:after{content:"";width:12em;height:1px;background:linear-gradient(90deg,transparent,#dcb376)}.divider:after{transform:rotate(180deg)}
+button{display:block;background:none;border:1px solid transparent;color:inherit;font:inherit;cursor:pointer;margin:auto;transition:.2s}
+main button{font-size:max(17px,1.75em);width:12em;height:2.25em;letter-spacing:.025em;text-shadow:0 2px 4px #000;margin:.18em auto}
+button:hover,button:focus-visible{color:#ffda8d;background:#ebb25919;outline:1px solid #dcad6555}
+.primary,dialog button{position:relative;background:linear-gradient(#234647ee,#0e272dea);border-color:#d6ac68;box-shadow:inset 0 0 0 3px #102328,inset 0 0 0 4px #b792585c,0 4px 15px #0005;margin-bottom:.55em}
+.primary:before,.primary:after{content:"";position:absolute;top:50%;width:.36em;height:.36em;background:#ffdc94;transform:translate(-50%,-50%) rotate(45deg);left:0;box-shadow:0 0 0 2px #172f32,0 0 0 3px #cb9d59}.primary:after{left:100%}
+footer{position:fixed;bottom:3%;right:2.5%;color:#fff1d3bf;font:14px Georgia;letter-spacing:2px}
+dialog{color:inherit;background:#0c2026f7;border:1px solid #ceab6b;text-align:center;width:min(90vw,410px);padding:30px;box-shadow:0 15px 80px #0009}dialog::backdrop{background:#02090d9c}dialog button{padding:7px 42px;margin:26px auto 0}h2{font:36px Royal;margin:0 0 20px;color:#f9d698}label{display:flex;justify-content:space-between;margin:15px 0}input{accent-color:#dcaf68;width:20px}
+@media(max-aspect-ratio:1/1){body{background-position:70% center;background-color:#04111680;background-blend-mode:normal,normal,multiply}main{width:100%;font-size:min(2.3vw,1.55vh)}}
+@media(max-height:480px){main button{font-size:4vh}.divider{margin-bottom:1em}}
+</style>
+<main>
+<svg viewBox="0 0 340 90" fill="none" stroke="currentColor"><defs><g id="wing"><path d="M130 64H20l-9 -3 9 -3 9 3 90 0 -13 -6 22 3M133 70l-44 0 -12 -3M105 51l-13 -4 6 6z"/><path d="M144 59L119 25l32 21 -5 -22 18 22 -9 13z" fill="currentColor"/></g></defs><use href="#wing"/><use href="#wing" transform="translate(340) scale(-1 1)"/><circle cx="170" cy="48" r="34"/><path d="M170 0l9 37 -9 20 -9 -20zM143 63h54v4h-54zM145 71h50l-25 8z" fill="currentColor"/><path d="M170 22l3 14 -3 8 -3 -8z" fill="#173339" stroke="none"/></svg>
+<h1>ВЕНЕЦ<span>ЭПОХ</span></h1><div class="divider">◆</div>
+<button class="primary">Новая игра</button><button>Загрузить игру</button><button>Настройки</button><button>Об игре</button>
+</main><footer>v0.1</footer>
+<dialog><h2></h2><section></section><form method="dialog"><button>Назад</button></form></dialog>
+<script>GAMECODE</script></html>


```
