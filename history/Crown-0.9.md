# Венец эпох · 0.9 · Перепись

Город, численность, диаграммы рас и народов, отношения между группами. Религия оставлена неактивной.

## Основание записи

Запись восстановлена по истории разработки и сравнению исходников. Предыдущая версия — 0.8.

Архив — Crown-0.9-source.zip

SHA-256 — `7a1461168bf4e4951f48b1d153bc0c4ac388ba65913985423d27a59a75a3c59c`

## Изменённые файлы

- atlas.css — изменён
- atlas.ts — изменён
- factions.css — изменён
- main.ts — изменён
- menu.html — изменён
- population.ts — добавлен
- province.ts — добавлен
- verify-population.mjs — добавлен
- world.ts — изменён

## Изменения кода

Сравнение файлов TypeScript, CSS, HTML, сборки и проверок. Изображения и зависимости исключены.

```diff
--- a/atlas.css
+++ b/atlas.css
@@ -153,3 +153,36 @@
 #construction p{margin:3px 0 5px}
 #construction .project{margin:4px}
 }
+#atlas #province{padding:0;width:min(96vw,760px);max-height:94dvh;background:#0d2329;color:#fff1ce;text-align:left;font-size:18px}
+#province .provinceTop,#province .provinceBottom,#province .facts,#province .views,#province .census{display:flex;align-items:center;justify-content:space-between}
+#province .provinceTop{padding:18px 26px;min-height:116px;background:linear-gradient(90deg,#07151beb,#0c20278c 55%,#06101b26) ;border-bottom:1px solid #cfab6a}
+#province h2{margin:0;font-size:43px;color:#fff0c7}
+#atlas #province .provinceTop button{align-self:flex-start;padding:0 9px;font-size:25px;background:#0b2025ce}
+#province .facts{padding:13px 26px;color:#d1c8af}
+#province .facts>div:last-child{text-align:right}
+#province .facts b{display:block;color:#ffe0a3;font:25px Royal}
+#province .views{border-block:1px solid #ac905855}
+#atlas #province .views button{flex:1;border:none;background:transparent;padding:9px 0}
+#atlas #province .views button[aria-pressed=true]{background:#dfb56322;box-shadow:inset 0 -2px #d5ab63}
+#atlas #province button:disabled{opacity:.4;cursor:default;outline:0}
+#province .census{padding:15px 25px;gap:28px;min-height:252px}
+#province .pie{width:25%;aspect-ratio:1;border-radius:50%;box-shadow:0 0 0 4px #0a191c,0 0 0 5px #bb9a60}
+#province .groups{flex:1;font-size:17px}
+#province .groups>div{display:grid;grid-template-columns:1.55fr .83fr .6fr 1.2fr;align-items:center;padding:5px 0;border-bottom:1px solid #f5d39823;text-align:right}
+#province .groups>div>div:first-child,#province .groupTitles small:first-child{text-align:left}
+#province i{display:inline-block;width:.63em;height:.63em;margin-right:.45em;border-radius:50%}
+#province small,#province p{color:#d6c9b2;font-size:15px}
+#province p{margin:9px 0 0;line-height:1.25}
+#province .provinceBottom{padding:12px 22px;border-top:1px solid #cbac7055}
+@media(max-width:650px){
+#atlas #province{font-size:15px}
+#province .census{flex-direction:column;padding:14px 9px;gap:11px}
+#province .pie{width:104px}
+#province .groups{width:100%;font-size:14px}
+#province .groups>div{grid-template-columns:1.55fr .72fr .6fr 1.18fr}
+#province small,#province p{font-size:13px}
+#province .facts,#province .provinceBottom,#province .provinceTop{padding:9px;min-height:0}
+#province .facts b{font-size:20px}
+#province h2{font-size:31px}
+#atlas #province button{padding:5px}
+}

--- a/atlas.ts
+++ b/atlas.ts
@@ -1,3 +1,5 @@
+import {populate} from './population'
+import {province} from './province'
 import {construction} from './construction'
 import {assignName} from './provinceNames'
 import {treasury} from './treasury'
@@ -122,7 +124,10 @@
  root.querySelector('aside')!.prepend(locate)
  let home:Region
  const city=construction(root,faction.style,bank,()=>home)
- plaque.onclick=()=>city.show(home)
+ const inspect=province(root,faction,city.show)
+ plaque.onclick=()=>inspect(home)
+ plaque.tabIndex=0;plaque.setAttribute("role","button")
+ plaque.onkeydown=e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();inspect(home)}}
  const legend=root.querySelector('nav')!
  names.concat('Река').forEach((name,t)=>{
   const label=document.createElement('span'),sw=document.createElement('canvas')
@@ -170,6 +175,8 @@
   world=generate(crypto.getRandomValues(new Uint32Array(1))[0])
   home=settle(world.sites,faction.cultureId,faction.startRule)
   plaque.textContent=assignName(home,world.sites,faction.provinceNames)
+  home.census=populate()
+  plaque.title="Сведения о провинции · "+home.census.city
   locate.title='Моя провинция · '+home.name
   bank.reset(world.sites.filter(a=>a.owner===faction.cultureId))
   city.update()
@@ -203,7 +210,7 @@
    const a=hit(e);if(a!==hover){hover=a;draw()}
   }
  }
- canvas.onpointerup=e=>{if(!moved){selected=hit(e);hover=undefined;draw();if(selected===home)city.show(home)}drag=undefined}
+ canvas.onpointerup=e=>{if(!moved){selected=hit(e);hover=undefined;draw();if(selected===home)inspect(home)}drag=undefined}
  canvas.onpointercancel=()=>drag=undefined
  canvas.onpointerleave=()=>{hover=undefined;draw()}
  root.querySelector('#again')!.addEventListener('click',fresh)

--- a/factions.css
+++ b/factions.css
@@ -13,7 +13,7 @@
 #setup .choices button[aria-pressed=true]{border-color:#c59e60;background:linear-gradient(90deg,#88623355,#976b281a)}
 #setup .choices button:after{content:"›";margin-left:auto}
 #setup svg,#atlas svg{width:1.55em;margin:0;flex:none}
-#setup article{background:linear-gradient(transparent 29%,#07151a33 46%,#07151af5 85%),url(CITYIMAGE) center 23%/cover;display:flex;align-items:end;padding:2em}
+#setup article{background:linear-gradient(transparent 29%,#07151a33 46%,#07151af5 85%);display:flex;align-items:end;padding:2em}
 #setup .copy{max-width:38em;text-shadow:0 2px 4px #000}
 #setup small{font-size:.77em;color:#ffdf9a;letter-spacing:.16em;text-transform:uppercase}
 #setup h2{font:3.25em/1.12 Royal;margin:.07em 0;color:#fff0c7}
@@ -38,3 +38,9 @@
 }
 @media(max-width:820px){#atlas strong{display:none}}
 #setup nav button{transition:none}
+#setup article,#province .provinceTop{position:relative;isolation:isolate}
+#setup article:before,#province .provinceTop:before{content:"";position:absolute;inset:0;z-index:-2;background:url(CITYIMAGE) center 23%/cover}
+#setup article:after,#province .provinceTop:after{content:"";position:absolute;inset:0;z-index:-1;background:linear-gradient(transparent 29%,#07151a33 46%,#07151af5 85%)}
+#province .provinceTop:before{background-position:center 39%}
+#province .provinceTop:after{background:linear-gradient(90deg,#07151beb,#0c20278c 55%,#06101b26)}
+#atlas #province .views button{transition:none}

--- a/main.ts
+++ b/main.ts
@@ -55,7 +55,7 @@
  }
  modal.querySelector('h2')!.textContent=button.textContent
  const section=modal.querySelector('section')!
- section.textContent=['В этой версии доступно только главное меню.','Нет сохранённых партий.','','Венец эпох · 0.8\nПошаговая фэнтезийная 4X-стратегия.'][i]
+ section.textContent=['В этой версии доступно только главное меню.','Нет сохранённых партий.','','Венец эпох · 0.9\nПошаговая фэнтезийная 4X-стратегия.'][i]
  section.style.whiteSpace='pre-line'
  if(i===2)for(const key of ['motion','sound'] as const){
  const label=document.createElement('label'),input=document.createElement('input')

--- a/menu.html
+++ b/menu.html
@@ -22,6 +22,6 @@
 <svg viewBox="0 0 340 90" fill="none" stroke="currentColor"><defs><g id="wing"><path d="M130 64H20l-9 -3 9 -3 9 3 90 0 -13 -6 22 3M133 70l-44 0 -12 -3M105 51l-13 -4 6 6z"/><path d="M144 59L119 25l32 21 -5 -22 18 22 -9 13z" fill="currentColor"/></g></defs><use href="#wing"/><use href="#wing" transform="translate(340) scale(-1 1)"/><circle cx="170" cy="48" r="34"/><path d="M170 0l9 37 -9 20 -9 -20zM143 63h54v4h-54zM145 71h50l-25 8z" fill="currentColor"/><path d="M170 22l3 14 -3 8 -3 -8z" fill="#173339" stroke="none"/></svg>
 <h1>ВЕНЕЦ<span>ЭПОХ</span></h1><div class="divider">◆</div>
 <button class="primary">Новая игра</button><button>Загрузить игру</button><button>Настройки</button><button>Об игре</button>
-</main><footer>v0.8</footer>
+</main><footer>v0.9</footer>
 <dialog><h2></h2><section></section><form method="dialog"><button>Назад</button></form></dialog>
 <script>GAMECODE</script></html>

--- a/population.ts
+++ b/population.ts
@@ -0,0 +1,33 @@
+export const cities=['Ауренцо','Сан-Веро','Вельтрино','Порто-Люче','Бельмонте','Равеллия','Фьорелло','Корделла','Сан-Ренато','Альберини','Монтеверо','Лукария','Виоланте','Орсинья','Серрависта','Сан-Лоренцо','Торре-Росса','Риванца','Белладжия','Грациано','Рокка-Бьянка','Сан-Марцио','Дораццо','Читта-Нова','Боргосанто','Ливарно','Кастель-Соле','Веррано','Альтамура','Вальтерра','Санта-Фьора','Сольвенца']
+const races:Record<string,string>={humans:'Люди',dwarves:'Гномы',elves:'Эльфы'}
+const peoples:Record<string,[string,string]>={
+ fancesca:['Фанческанцы','humans'],velari:['Веларцы','humans'],moreni:['Моренцы','humans'],
+ dorni:['Дорнцы','dwarves'],ilari:['Иларийцы','elves']
+}
+type Relations=Record<string,Record<string,number>>
+const raceRelations:Relations={humans:{humans:1,dwarves:1,elves:0}}
+const peopleRelations:Relations={fancesca:{fancesca:2,moreni:-1}}
+export const attitudes=['Враждебность','Неприязнь','Нейтралитет','Симпатия','Близость']
+export function attitude(race:string,culture:string,target:string,people:boolean){
+ const base=raceRelations[race]?.[people?peoples[target][1]:target]??0
+ return people?(peopleRelations[culture]?.[target]??base):base
+}
+export type Census={city:string,total:number,groups:Record<string,number>}
+export function populate(random=Math.random):Census{
+ const roll=(n:number)=>Math.floor(random()*n)
+ const city=cities[roll(cities.length)]
+ const total=(120+roll(281))*100
+ const groups:Record<string,number>={fancesca:total}
+ for(const [id,pct] of Object.entries({velari:6+roll(9),moreni:3+roll(5),dorni:5+roll(7),ilari:2+roll(5)})){
+  groups[id]=total*pct/100;groups.fancesca-=groups[id]
+ }
+ return {city,total,groups}
+}
+export function breakdown(c:Census,people:boolean){
+ const sums:Record<string,number>={}
+ for(const [id,count] of Object.entries(c.groups)){
+  const key=people?id:peoples[id][1]
+  sums[key]=(sums[key]??0)+count
+ }
+ return Object.entries(sums).map(([id,count])=>({id,count,name:people?peoples[id][0]:races[id],pct:count*100/c.total}))
+}

--- a/province.ts
+++ b/province.ts
@@ -0,0 +1,37 @@
+import type {Faction} from './factions'
+import {names,type Region} from './world'
+import {breakdown,attitude,attitudes} from './population'
+const colors=['#edbf71','#6cbbad','#bf7681','#95a7df','#bd94d6']
+const number=(n:number)=>n.toLocaleString('ru-RU')
+export function province(root:HTMLElement,f:Faction,build:(r:Region)=>void){
+ const d=document.createElement('dialog')
+ d.id='province';root.append(d)
+ return (r:Region)=>{
+  const c=r.census
+  if(!c)return
+  d.innerHTML='<div class="provinceTop"><div><small>'+f.name+' · '+[names[r.type],r.coastal?'Побережье':'',r.river?'Река':''].filter(Boolean).join(' · ')+'</small><h2>'+r.name+'</h2></div><button aria-label="Закрыть">×</button></div>'+
+   '<div class="facts"><div>Главный город<b>'+c.city+'</b></div><div>Население провинции<b>'+number(c.total)+'</b></div></div>'+
+   '<div class="views"><button>Раса</button><button>Народ</button><button disabled title="Религии пока не добавлены">Религия</button></div>'+
+   '<div class="census"><div class="pie" aria-hidden="true"></div><div class="groups"></div></div>'+
+   '<div class="provinceBottom"><small>Религия пока недоступна</small><button>Строительство ›</button></div>'
+  const [close,race,people,,construction]=d.querySelectorAll('button')
+  close.onclick=()=>d.close()
+  construction.onclick=()=>{d.close();build(r)}
+  function render(byPeople:boolean){
+   race.setAttribute('aria-pressed',String(!byPeople));people.setAttribute('aria-pressed',String(byPeople))
+   const rows=breakdown(c!,byPeople)
+   let from=0
+   const parts=rows.map(({pct},i)=>{
+    const start=from;from+=pct
+    return colors[i]+' '+start+'% '+from+'%'
+   })
+   d.querySelector<HTMLElement>('.pie')!.style.background='conic-gradient('+parts.join(',')+')'
+   d.querySelector('.groups')!.innerHTML='<div class="groupTitles"><small>'+(byPeople?'Народ':'Раса')+'</small><small>Жители</small><small>Доля</small><small>Отношение</small></div>'+rows.map(({id,name,pct,count},i)=>{
+    const v=attitude(f.raceId,f.cultureId,id,byPeople)
+    return '<div><div><i style="background:'+colors[i]+'"></i>'+name+'</div><div>'+number(count)+'</div><b>'+pct+'%</b><small style="color:'+(v<0?'#ffad98':v>0?'#a8dcb7':'#ded3bf')+'">'+attitudes[v+2]+'</small></div>'
+   }).join('')+'<p>Отношение Фанчески к '+(byPeople?'народам':'расам')+'. Сейчас не влияет на доход и стабильность.</p>'
+  }
+  race.onclick=()=>render(false);people.onclick=()=>render(true)
+  render(false);d.showModal()
+ }
+}

--- a/verify-population.mjs
+++ b/verify-population.mjs
@@ -0,0 +1,14 @@
+import {populate,breakdown,attitude} from './population.ts'
+import assert from 'node:assert/strict'
+for(let i=0;i<1000;i++){
+ const c=populate()
+ for(const axis of [true,false]){
+ const data=breakdown(c,axis)
+ assert.equal(data.reduce((sum,r)=>sum+r.pct,0),100)
+ assert.equal(data.reduce((sum,r)=>sum+r.count,0),c.total)
+ }
+ assert.equal(breakdown(c,false)[0].count,c.groups.fancesca+c.groups.velari+c.groups.moreni)
+}
+assert.equal(attitude('humans','fancesca','moreni',true),-1)
+assert.equal(attitude('humans','fancesca','velari',true),1)
+console.log('Census OK')

--- a/world.ts
+++ b/world.ts
@@ -1,3 +1,4 @@
+import type {Census} from './population'
 import type {Construction} from './buildings'
 export type Point={x:number,y:number}
 export const W=1600,H=900
@@ -8,7 +9,7 @@
 }
 export const dist=(a:Point,b:Point)=>Math.hypot(a.x-b.x,a.y-b.y)
 function mix(a:Point,b:Point,t:number){return {x:a.x+t*(b.x-a.x),y:a.y+t*(b.y-a.y)}}
-export type Region=Point & Construction & {id:number,poly:Point[],adj:Map<Region,Point>,type:number,depth:number,river:boolean,owner?:string,name?:string,coastal?:boolean}
+export type Region=Point & Construction & {id:number,poly:Point[],adj:Map<Region,Point>,type:number,depth:number,river:boolean,census?:Census,owner?:string,name?:string,coastal?:boolean}
 // Intersect perpendicular bisector half-planes to form a Voronoi cell.
 function cell(a:Region,sites:Region[]){
  let p=[{x:0,y:0},{x:W,y:0},{x:W,y:H},{x:0,y:H}]


```
