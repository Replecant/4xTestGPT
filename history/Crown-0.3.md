# Венец эпох · 0.3 · Выбор фракции

Два этапа выбора — раса и культура. Первая человеческая держава — Фанческа в стиле итальянского Возрождения.

## Основание записи

Запись восстановлена по истории разработки и сравнению исходников. Предыдущая версия — 0.2.

Архив — Crown-0.3-source.zip

SHA-256 — `888983c88e95a56e13d08bd3635996e232ef0ec865c553f970cd3a6b81e61272`

## Изменённые файлы

- atlas.ts — изменён
- build.mjs — изменён
- factions.css — добавлен
- factions.ts — добавлен
- main.ts — изменён
- menu.html — изменён

## Изменения кода

Сравнение файлов TypeScript, CSS, HTML, сборки и проверок. Изображения и зависимости исключены.

```diff
--- a/atlas.ts
+++ b/atlas.ts
@@ -1,3 +1,4 @@
+import type {Faction} from './factions'
 import {generate,W,H,colors,names,rng,type Point,type Region} from './world'
 type C=CanvasRenderingContext2D
 function icon(c:C,t:number,x:number,y:number,s:number){
@@ -98,10 +99,11 @@
  }
  return layer
 }
-export function openMap(close:()=>void){
+export function openMap(close:()=>void,faction:Faction){
  const root=document.createElement('div');root.id='atlas'
  root.innerHTML='<header><button id="back">‹ Меню</button><strong>Венец эпох</strong><output>Карта мира</output><button id="again">↻ Другая карта</button></header><article><canvas></canvas><aside><button aria-label="Приблизить">+</button><button aria-label="Отдалить">−</button><button aria-label="Вся карта">⌖</button></aside></article><nav></nav>'
  document.body.append(root)
+ root.querySelector('strong')!.innerHTML=faction.seal+faction.name
  const canvas=root.querySelector('canvas')!,ctx=canvas.getContext('2d')!,out=root.querySelector('output')!
  const legend=root.querySelector('nav')!
  names.concat('Река').forEach((name,t)=>{

--- a/build.mjs
+++ b/build.mjs
@@ -3,4 +3,4 @@
 const data=(p,type)=>'data:'+type+';base64,'+read(p).toString('base64')
 const font=(name,w)=>data('node_modules/@fontsource/'+name+'/files/'+name+'-cyrillic-'+w+'-normal.woff2','font/woff2')
 const js=(await build({entryPoints:['main.ts'],bundle:true,minify:true,write:false})).outputFiles[0].text
-writeFileSync('Crown.html',read('menu.html','utf8').replace('ATLASCSS',read('atlas.css','utf8')).replace('ART',data('valley.png','image/png')).replace('TITLEFONT',font('cormorant-garamond',600)).replace('BOOKFONT',font('alegreya',400)).replace('GAMECODE',()=>js))
+writeFileSync('Crown.html',read('menu.html','utf8').replace('ATLASCSS',read('atlas.css','utf8')+read('factions.css','utf8').replace('CITYIMAGE',data('fancesca.png','image/png'))).replace('ART',data('valley.png','image/png')).replace('TITLEFONT',font('cormorant-garamond',600)).replace('BOOKFONT',font('alegreya',400)).replace('GAMECODE',()=>js))

--- a/factions.css
+++ b/factions.css
@@ -0,0 +1,40 @@
+#setup{position:fixed;inset:0;display:grid;place-items:center;overflow:auto;background:#05151ae6;backdrop-filter:blur(7px);padding:3vh 3vw;font-size:clamp(16px,min(1.6vw,2.6vh),23px)}
+#setup .frame{width:min(94vw,145vh,1500px);background:linear-gradient(125deg,#173337,#08191e 55%);border:1px solid #ac884f;box-shadow:0 12px 70px #000b}
+#setup header{text-align:center;font:2em Royal;color:#ffe2a9;padding:.3em;border-bottom:1px solid #ad8b52}
+#setup header:before,#setup header:after{content:"◆";display:inline-block;font-size:.32em;margin:0 2em;vertical-align:middle;color:#d3a45d}
+#setup .spread{display:grid;grid-template-columns:29% 1fr;min-height:min(64vh,64vw,750px)}
+#setup section{border-right:1px solid #b58f56}
+#setup nav{display:flex;border-bottom:1px solid #ad8b5266}
+#setup nav button{flex:1;padding:.75em .1em;color:#ead0a0}
+#setup nav button[aria-pressed=true]{background:#dbad6517;border-bottom:2px solid #edc57f}
+#setup button:disabled{opacity:.48;cursor:default;outline:none;background:none}
+#setup .choices{padding:1em}
+#setup .choices button{width:100%;display:flex;align-items:center;gap:.6em;font:1.45em Royal;text-align:left;padding:.5em;color:#ffe1a9}
+#setup .choices button[aria-pressed=true]{border-color:#c59e60;background:linear-gradient(90deg,#88623355,#976b281a)}
+#setup .choices button:after{content:"›";margin-left:auto}
+#setup svg,#atlas svg{width:1.55em;margin:0;flex:none}
+#setup article{background:linear-gradient(transparent 29%,#07151a33 46%,#07151af5 85%),url(CITYIMAGE) center 23%/cover;display:flex;align-items:end;padding:2em}
+#setup .copy{max-width:38em;text-shadow:0 2px 4px #000}
+#setup small{font-size:.77em;color:#ffdf9a;letter-spacing:.16em;text-transform:uppercase}
+#setup h2{font:3.25em/1.12 Royal;margin:.07em 0;color:#fff0c7}
+#setup p{margin:.4em 0 0;line-height:1.34}
+#setup .actions{display:flex;justify-content:space-between;padding:.85em 1.6em;border-top:1px solid #ad8b52}
+#setup .actions button{margin:0;padding:.45em .65em}
+#setup .actions .primary{min-width:11em}
+#atlas strong{display:flex;align-items:center;gap:.45em}
+#atlas strong svg{width:1.12em}
+@media(max-width:760px),(max-aspect-ratio:1/1){
+ #setup .frame{width:94vw}
+ #setup .spread{display:block}
+ #setup section{border:0}
+ #setup .choices{padding:.45em}
+ #setup .choices button{padding:.24em;font-size:1.25em}
+ #setup article{min-height:55vh;padding:1em;background-position:65% center}
+ #setup .copy{padding-top:9em}
+ #setup h2{font-size:2.5em}
+ #setup .actions{padding:.8em}
+ #setup header{font-size:1.6em}
+ #setup small{font-size:.66em}
+}
+@media(max-width:820px){#atlas strong{display:none}}
+#setup nav button{transition:none}

--- a/factions.ts
+++ b/factions.ts
@@ -0,0 +1,56 @@
+const humanSeal='<svg aria-hidden="true" viewBox="0 0 48 54"><circle cx="24" cy="27" r="22" fill="#24484b" stroke="currentColor"/><path fill="currentColor" d="M10 17l9 7 5-12 5 12 9-7-4 15H14zm4 18h20v3H14z"/></svg>'
+const lily='<svg aria-hidden="true" viewBox="0 0 48 54"><path d="M3 4H45V25Q45 41 24 51Q3 41 3 25Z" fill="#8c2431" stroke="currentColor" stroke-width="2"/><path fill="currentColor" d="M24 8C14 21 24 20 23 30C19 12 5 21 13 29Q13 21 21 30H17V33H21L17 37Q22 37 23 34L24 42L26 34Q27 37 32 37L27 33H31V30H27Q35 21 35 29C43 21 29 12 25 30C24 20 34 21 24 8Z"/></svg>'
+export const races=[{
+ id:'humans',name:'Люди',seal:humanSeal,
+ description:'От горных коммун до приморских республик люди живут по разным законам. В одних городах власть передают по наследству, в других правителей избирают на площади.',
+ cultures:[{
+  id:'fancesca',name:'Фанческа',seal:lily,government:'Торговая республика',
+  description:'В Фанческе правят купеческие дома. За право украсить собор новой фреской они соперничают столь же яростно, как за морские пути. Пока послы торгуются в лоджиях, кондотьеры собирают войска под знамёнами золотой лилии.'
+ }]
+}]
+export type Faction={raceId:string,cultureId:string,name:string,seal:string}
+export function chooseFaction(cancel:()=>void,start:(f:Faction)=>void){
+ const root=document.createElement('div')
+ root.id='setup'
+ root.innerHTML='<div class="frame"><header>Выбор фракции</header><div class="spread"><section><nav><button>Раса</button><button disabled>Культура</button></nav><div class="choices"></div></section><article><div class="copy"><small></small><h2></h2><p></p></div></article></div><div class="actions"><button>‹ Назад</button><button class="primary"></button></div></div>'
+ document.body.append(root)
+ const [raceTab,cultureTab,back,next]=root.querySelectorAll('button')
+ const list=root.querySelector('.choices')!
+ let race=races[0],culture=race.cultures[0],step=0
+ function render(stage:number){
+  step=stage
+  raceTab.setAttribute('aria-pressed',String(!step))
+  cultureTab.disabled=!step
+  cultureTab.setAttribute('aria-pressed',String(!!step))
+  const selected=step?culture:race
+  root.querySelector('small')!.textContent=step?race.name+'  ◆  '+culture.government:'Раса'
+  root.querySelector('h2')!.textContent=selected.name
+  root.querySelector('p')!.textContent=selected.description
+  next.textContent=step?'Начать игру':'Выбрать культуру'
+  list.replaceChildren()
+  for(const item of step?race.cultures:races){
+   const button=document.createElement('button')
+   button.innerHTML=item.seal+'<span>'+item.name+'</span>'
+   button.setAttribute('aria-pressed',String(selected===item))
+   button.onclick=()=>{
+    if('cultures' in item){race=item;culture=item.cultures[0]}
+    else culture=item
+    render(1)
+   }
+   list.append(button)
+  }
+  if(step)next.focus({preventScroll:true})
+ }
+ function dispose(){window.removeEventListener('keydown',key);root.remove()}
+ back.onclick=()=>{if(step){render(0);raceTab.focus()}else{dispose();cancel()}}
+ raceTab.onclick=()=>render(0)
+ cultureTab.onclick=()=>render(1)
+ next.onclick=()=>{
+  if(!step){render(1);return}
+  dispose()
+  start({raceId:race.id,cultureId:culture.id,name:culture.name,seal:culture.seal})
+ }
+ function key(e:KeyboardEvent){if(e.key==='Escape')back.click()}
+ window.addEventListener('keydown',key)
+ render(0)
+}

--- a/main.ts
+++ b/main.ts
@@ -1,3 +1,4 @@
+import {chooseFaction} from './factions'
 import {openMap} from './atlas'
 import {Application,Graphics} from 'pixi.js'
 const modal=document.querySelector('dialog')!
@@ -18,7 +19,7 @@
 const app=new Application()
 function motion(){
  if(!app.renderer)return
- if(document.getElementById('atlas')){app.stop();return}
+ if(document.getElementById('setup')||document.getElementById('atlas')){app.stop();return}
  app.canvas.hidden=!options.motion
  if(options.motion)app.start()
  else app.stop()
@@ -45,10 +46,16 @@
 fireflies().catch(()=>{options.motion=false})
 document.addEventListener('click',e=>{if((e.target as Element).closest('button'))chime()})
 buttons.forEach((button,i)=>button.onclick=()=>{
- if(i===0){document.querySelector('main')!.inert=true;openMap(()=>{document.querySelector('main')!.inert=false;motion();button.focus()});motion();return}
+ if(i===0){
+  const menu=document.querySelector('main')!
+  menu.inert=true
+  function home(){menu.inert=false;motion();button.focus()}
+  chooseFaction(home,f=>openMap(home,f))
+  motion();return
+ }
  modal.querySelector('h2')!.textContent=button.textContent
  const section=modal.querySelector('section')!
- section.textContent=['В этой версии доступно только главное меню.','Нет сохранённых партий.','','Венец эпох · 0.2\nПошаговая фэнтезийная 4X-стратегия.'][i]
+ section.textContent=['В этой версии доступно только главное меню.','Нет сохранённых партий.','','Венец эпох · 0.3\nПошаговая фэнтезийная 4X-стратегия.'][i]
  section.style.whiteSpace='pre-line'
  if(i===2)for(const key of ['motion','sound'] as const){
  const label=document.createElement('label'),input=document.createElement('input')
@@ -65,7 +72,7 @@
  modal.showModal()
 })
 document.addEventListener('keydown',e=>{
- if(document.getElementById('atlas')||modal.open||!['ArrowUp','ArrowDown'].includes(e.key))return
+ if(document.getElementById('setup')||document.getElementById('atlas')||modal.open||!['ArrowUp','ArrowDown'].includes(e.key))return
  e.preventDefault()
  const i=buttons.indexOf(document.activeElement as HTMLButtonElement)
  buttons[i<0?0:(i+(e.key==='ArrowUp'?3:1))%4].focus()

--- a/menu.html
+++ b/menu.html
@@ -22,6 +22,6 @@
 <svg viewBox="0 0 340 90" fill="none" stroke="currentColor"><defs><g id="wing"><path d="M130 64H20l-9 -3 9 -3 9 3 90 0 -13 -6 22 3M133 70l-44 0 -12 -3M105 51l-13 -4 6 6z"/><path d="M144 59L119 25l32 21 -5 -22 18 22 -9 13z" fill="currentColor"/></g></defs><use href="#wing"/><use href="#wing" transform="translate(340) scale(-1 1)"/><circle cx="170" cy="48" r="34"/><path d="M170 0l9 37 -9 20 -9 -20zM143 63h54v4h-54zM145 71h50l-25 8z" fill="currentColor"/><path d="M170 22l3 14 -3 8 -3 -8z" fill="#173339" stroke="none"/></svg>
 <h1>ВЕНЕЦ<span>ЭПОХ</span></h1><div class="divider">◆</div>
 <button class="primary">Новая игра</button><button>Загрузить игру</button><button>Настройки</button><button>Об игре</button>
-</main><footer>v0.2</footer>
+</main><footer>v0.3</footer>
 <dialog><h2></h2><section></section><form method="dialog"><button>Назад</button></form></dialog>
 <script>GAMECODE</script></html>


```
