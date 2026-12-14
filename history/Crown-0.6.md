# Венец эпох · 0.6 · Топонимы

Для провинций Фанчески введён собственный набор случайных названий.

## Основание записи

Запись восстановлена по истории разработки и сравнению исходников. Предыдущая версия — 0.5.

Архив — Crown-0.6-source.zip

SHA-256 — `d556c1ef535cb2a1530862cc231b188a234cb766816298525975ea545d08848d`

## Изменённые файлы

- atlas.css — изменён
- atlas.ts — изменён
- factions.ts — изменён
- main.ts — изменён
- menu.html — изменён
- provinceNames.ts — добавлен
- verify.mjs — изменён
- world.ts — изменён

## Изменения кода

Сравнение файлов TypeScript, CSS, HTML, сборки и проверок. Изображения и зависимости исключены.

```diff
--- a/atlas.css
+++ b/atlas.css
@@ -46,3 +46,4 @@
 #atlas #treasury svg{width:1.6em}
 #atlas #finances{padding:14px}
 }
+#atlas .provinceName{position:absolute;pointer-events:none;transform:translate(-50%,-50%);white-space:nowrap;color:#ffe8b3;background:#391e21f2;border:1px solid #e7bc73;padding:1px 10px 2px;font:clamp(14px,1.2vw,21px) Book,serif;line-height:1.15;box-shadow:0 2px 4px #0006}

--- a/atlas.ts
+++ b/atlas.ts
@@ -1,3 +1,4 @@
+import {assignName} from './provinceNames'
 import {treasury} from './treasury'
 import type {Faction} from './factions'
 import {settle,generate,W,H,colors,names,rng,type Point,type Region} from './world'
@@ -110,7 +111,9 @@
  const canvas=root.querySelector('canvas')!,ctx=canvas.getContext('2d')!,out=root.querySelector('output')!
  const marker=document.createElement('div')
  marker.className='homeSeal';marker.innerHTML=faction.seal
- root.querySelector('article')!.prepend(marker)
+ const plaque=document.createElement('div')
+ plaque.className='provinceName'
+ root.querySelector('article')!.prepend(marker,plaque)
  const locate=document.createElement('button')
  locate.innerHTML=faction.seal
  locate.title='Моя провинция'
@@ -144,6 +147,12 @@
   marker.style.left=(w/2+x+(home.x-W/2)*scale)+'px'
   marker.style.top=(h/2+y+(home.y-H/2)*scale)+'px'
   marker.style.width=Math.min(54,Math.max(21,39*scale))+'px'
+  const mx=w/2+x+(home.x-W/2)*scale,my=h/2+y+(home.y-H/2)*scale
+  const offset=parseFloat(marker.style.width)*.56+15
+  plaque.hidden=mx<0||mx>w||my<0||my>h
+  const pad=plaque.offsetWidth/2+5
+  plaque.style.left=Math.max(pad,Math.min(w-pad,mx))+'px'
+  plaque.style.top=(my+offset+14>h?my-offset:my+offset)+'px'
   for(const a of [selected,hover])if(a&&a!==home){
    const p=outline(a)
    ctx.fillStyle='#fff9af35';ctx.fill(p)
@@ -151,12 +160,14 @@
    ctx.strokeStyle=a===selected?'#ffd267':'#fff4cf';ctx.lineWidth=2.6/scale;ctx.stroke(p)
   }
   const a=hover||selected
-  out.textContent=a?(a.owner===faction.cultureId?'Моя провинция ':'')+'№ '+a.id+' · '+names[a.type]+(a.coastal?' · Побережье':'')+(a.river?' · Река':''):'Карта мира'
+  out.textContent=a?(a.name||'№ '+a.id)+' · '+names[a.type]+(a.coastal?' · Побережье':'')+(a.river?' · Река':''):'Карта мира'
  }
  function reset(){zoom=1;x=y=0;draw()}
  function fresh(){
   world=generate(crypto.getRandomValues(new Uint32Array(1))[0])
   home=settle(world.sites,faction.cultureId,faction.startRule)
+  plaque.textContent=assignName(home,world.sites,faction.provinceNames)
+  locate.title='Моя провинция · '+home.name
   resetTreasury(world.sites.filter(a=>a.owner===faction.cultureId))
   layer=paint(world);selected=home;hover=undefined;reset()
  }

--- a/factions.ts
+++ b/factions.ts
@@ -1,3 +1,4 @@
+import {fancescaNames} from './provinceNames'
 import type {StartRule} from './world'
 const humanSeal='<svg aria-hidden="true" viewBox="0 0 48 54"><circle cx="24" cy="27" r="22" fill="#24484b" stroke="currentColor"/><path fill="currentColor" d="M10 17l9 7 5-12 5 12 9-7-4 15H14zm4 18h20v3H14z"/></svg>'
 const lily='<svg aria-hidden="true" viewBox="0 0 48 54"><path d="M3 4H45V25Q45 41 24 51Q3 41 3 25Z" fill="#8c2431" stroke="currentColor" stroke-width="2"/><path fill="currentColor" d="M24 8C14 21 24 20 23 30C19 12 5 21 13 29Q13 21 21 30H17V33H21L17 37Q22 37 23 34L24 42L26 34Q27 37 32 37L27 33H31V30H27Q35 21 35 29C43 21 29 12 25 30C24 20 34 21 24 8Z"/></svg>'
@@ -5,11 +6,11 @@
  id:'humans',name:'Люди',seal:humanSeal,
  description:'От горных коммун до приморских республик люди живут по разным законам. В одних городах власть передают по наследству, в других правителей избирают на площади.',
  cultures:[{
-  id:'fancesca',name:'Фанческа',seal:lily,startRule:{terrain:0,preferSea:true},government:'Торговая республика',
+  id:'fancesca',name:'Фанческа',seal:lily,provinceNames:fancescaNames,startRule:{terrain:0,preferSea:true},government:'Торговая республика',
   description:'В Фанческе правят купеческие дома. За право украсить собор новой фреской они соперничают столь же яростно, как за морские пути. Пока послы торгуются в лоджиях, кондотьеры собирают войска под знамёнами золотой лилии.'
  }]
 }]
-export type Faction={raceId:string,cultureId:string,name:string,seal:string,startRule:StartRule}
+export type Faction={raceId:string,cultureId:string,name:string,seal:string,provinceNames:readonly string[],startRule:StartRule}
 export function chooseFaction(cancel:()=>void,start:(f:Faction)=>void){
  const root=document.createElement('div')
  root.id='setup'
@@ -49,7 +50,7 @@
  next.onclick=()=>{
   if(!step){render(1);return}
   dispose()
-  start({raceId:race.id,cultureId:culture.id,name:culture.name,seal:culture.seal,startRule:culture.startRule})
+  start({raceId:race.id,cultureId:culture.id,name:culture.name,seal:culture.seal,provinceNames:culture.provinceNames,startRule:culture.startRule})
  }
  function key(e:KeyboardEvent){if(e.key==='Escape')back.click()}
  window.addEventListener('keydown',key)

--- a/main.ts
+++ b/main.ts
@@ -55,7 +55,7 @@
  }
  modal.querySelector('h2')!.textContent=button.textContent
  const section=modal.querySelector('section')!
- section.textContent=['В этой версии доступно только главное меню.','Нет сохранённых партий.','','Венец эпох · 0.5\nПошаговая фэнтезийная 4X-стратегия.'][i]
+ section.textContent=['В этой версии доступно только главное меню.','Нет сохранённых партий.','','Венец эпох · 0.6\nПошаговая фэнтезийная 4X-стратегия.'][i]
  section.style.whiteSpace='pre-line'
  if(i===2)for(const key of ['motion','sound'] as const){
  const label=document.createElement('label'),input=document.createElement('input')

--- a/menu.html
+++ b/menu.html
@@ -22,6 +22,6 @@
 <svg viewBox="0 0 340 90" fill="none" stroke="currentColor"><defs><g id="wing"><path d="M130 64H20l-9 -3 9 -3 9 3 90 0 -13 -6 22 3M133 70l-44 0 -12 -3M105 51l-13 -4 6 6z"/><path d="M144 59L119 25l32 21 -5 -22 18 22 -9 13z" fill="currentColor"/></g></defs><use href="#wing"/><use href="#wing" transform="translate(340) scale(-1 1)"/><circle cx="170" cy="48" r="34"/><path d="M170 0l9 37 -9 20 -9 -20zM143 63h54v4h-54zM145 71h50l-25 8z" fill="currentColor"/><path d="M170 22l3 14 -3 8 -3 -8z" fill="#173339" stroke="none"/></svg>
 <h1>ВЕНЕЦ<span>ЭПОХ</span></h1><div class="divider">◆</div>
 <button class="primary">Новая игра</button><button>Загрузить игру</button><button>Настройки</button><button>Об игре</button>
-</main><footer>v0.5</footer>
+</main><footer>v0.6</footer>
 <dialog><h2></h2><section></section><form method="dialog"><button>Назад</button></form></dialog>
 <script>GAMECODE</script></html>

--- a/provinceNames.ts
+++ b/provinceNames.ts
@@ -0,0 +1,22 @@
+import type {Region} from './world'
+export const fancescaNames=[
+ 'Вальдора','Монтевелья','Белларива','Кастельфьоре','Луцентия','Серравена','Фиорацца','Ардженца',
+ 'Роккамара','Понтеверде','Виллачиара','Камподоро','Розавелла','Сант-Аурелио','Червальта','Вальсерена',
+ 'Торребелла','Кастеллуче','Миральдо','Корвезе','Фонтанелла','Альтависта','Пьевелла','Форначче',
+ 'Сан-Леандро','Монтелуна','Лавиния','Вердимонте','Рокселла','Лимонайя','Оливетта','Сольфера',
+ 'Вальбруна','Кастельроссо','Палаццина','Мирафьоре','Чипрессето','Кампанелла','Виньяльта','Сан-Феличе',
+ 'Ривальба','Коллевенто','Роккадоро','Валентина','Пьетралуна','Санта-Виола','Сельвадольче','Вилланова',
+ 'Боргорозо','Монтечельсо','Кортеальта','Вальфредда','Торречьяра','Лауренца','Бельканто','Фонтедоро',
+ 'Сан-Витторе','Розальта','Вальдесте','Поджобелло','Монтесоле','Кастельверде','Пьетрафорта','Фьоренца'
+]
+export function assignName(region:Region,world:Region[],pool:readonly string[],random=Math.random){
+ if(region.name)return region.name
+ const used=new Set(world.map(r=>r.name))
+ const available=pool.filter(n=>!used.has(n))
+ const pick=(list:readonly string[])=>list[Math.floor(random()*list.length)]
+ if(available.length)return region.name=pick(available)
+ const base=pool.length?pick(pool):'Провинция'
+ let suffix=2
+ while(used.has(base+' '+suffix))suffix++
+ return region.name=base+' '+suffix
+}

--- a/verify.mjs
+++ b/verify.mjs
@@ -26,3 +26,10 @@
  assert.equal(settle(chain,'fancesca',rule,()=>roll).id,expected)
 }
 console.log('Coastal and inland starts OK')
+import {assignName,fancescaNames} from './provinceNames.ts'
+const map=generate(700).sites
+assert.equal(new Set(fancescaNames).size,64)
+const assigned=map.map(a=>assignName(a,map,fancescaNames))
+assert.equal(new Set(assigned).size,map.length)
+assert.deepEqual(map.map(a=>assignName(a,map,fancescaNames)),assigned)
+console.log('Unique and persistent names OK')

--- a/world.ts
+++ b/world.ts
@@ -7,7 +7,7 @@
 }
 export const dist=(a:Point,b:Point)=>Math.hypot(a.x-b.x,a.y-b.y)
 function mix(a:Point,b:Point,t:number){return {x:a.x+t*(b.x-a.x),y:a.y+t*(b.y-a.y)}}
-export type Region=Point & {id:number,poly:Point[],adj:Map<Region,Point>,type:number,depth:number,river:boolean,owner?:string,coastal?:boolean}
+export type Region=Point & {id:number,poly:Point[],adj:Map<Region,Point>,type:number,depth:number,river:boolean,owner?:string,name?:string,coastal?:boolean}
 // Intersect perpendicular bisector half-planes to form a Voronoi cell.
 function cell(a:Region,sites:Region[]){
  let p=[{x:0,y:0},{x:W,y:0},{x:W,y:H},{x:0,y:H}]


```
