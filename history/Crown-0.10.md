# Венец эпох · 0.10 · Разведчик

Найм и миссии разведчика. Демографию временно сократили до города и численности.

## Основание записи

Запись восстановлена по истории разработки и сравнению исходников. Предыдущая версия — 0.9.

Архив — Crown-0.10-source.zip

SHA-256 — `1d1247d897cb76f9e64680be9fed083778a71e9090abb4b58a5dcd1ec18c32e2`

## Изменённые файлы

- army.ts — изменён
- atlas.css — изменён
- atlas.ts — изменён
- main.ts — изменён
- menu.html — изменён
- missions.ts — добавлен
- population.ts — изменён
- province.ts — изменён
- scout.ts — добавлен
- treasury.ts — изменён
- verify-population.mjs — изменён
- verify-scout.mjs — добавлен

## Изменения кода

Сравнение файлов TypeScript, CSS, HTML, сборки и проверок. Изображения и зависимости исключены.

```diff
--- a/army.ts
+++ b/army.ts
@@ -1,6 +1,7 @@
+import {scoutPrice,scoutCost} from './scout'
 import {army,units,total,hire,encounter,resolve,finish,type Battle} from './combat'
 import type {State} from './economy'
-export function armyMenu(root:HTMLElement,get:()=>State,refresh:()=>void){
+export function armyMenu(root:HTMLElement,get:()=>State,refresh:()=>void,hasScout:()=>boolean,recruit:()=>boolean,openScout:()=>void){
  const panel=document.createElement('dialog')
  panel.id='army';root.append(panel)
  const button=document.createElement('button')
@@ -14,18 +15,21 @@
  }
  const title=(text:string)=>'<div class="armyTitle"><h2>'+text+'</h2><button aria-label="Закрыть" data-do="close">×</button></div>'
  const gold=(s:State)=>'<div class="funds">Казна <b>'+s.gold+'</b> · Военный ресурс <b>'+s.reserve+'</b></div>'
- function roster(){
+ function roster(hiring=false){
   const s=get(),n=total(a.counts)
-  panel.innerHTML=title('Армия Фанчески')+gold(s)+
+  const tabs='<div class="armyTabs"><button data-do="roster" aria-pressed="'+!hiring+'">Состав и бои</button><button data-do="hire" aria-pressed="'+hiring+'">Найм</button></div>'
+  const disabled=s.gold<scoutPrice?'Мало золота':s.reserve<scoutCost?'Мало резерва':''
+  const scoutRow='<div class="unit"><i>✧</i><div><b>Разведчик</b><small>Миссии на карте · Вне армии</small></div><div class="price">'+scoutPrice+' золота<small>'+scoutCost+' резерва</small></div>'+(hasScout()?'<button data-do="scoutOpen">К юниту</button>':'<button data-do="scout" '+(disabled?'disabled':'')+'>'+(disabled||'Нанять')+'</button>')+'</div>'
+  panel.innerHTML=title('Армия Фанчески')+tabs+gold(s)+
   '<div class="summary">Отряды '+n+' / 12 · Победы по контрактам '+a.wins+'</div>'+
-  units.map((u,i)=>{
+  (hiring?scoutRow+units.map((u,i)=>{
    const reason=n>=12?'Армия заполнена':s.gold<u.price?'Мало золота':s.reserve<u.cost?'Мало резерва':''
    return '<div class="unit"><i>'+u.symbol+'</i><div><b>'+u.name+' × '+a.counts[i]+'</b><small>'+['Побеждают кавалерию','Побеждают копейщиков','Побеждает аркебузиров'][i]+'</small></div><div class="price">'+u.price+' золота<small>'+u.cost+' резерва</small></div><button data-hire="'+i+'" '+(reason?'disabled':'')+'>'+(reason||'Нанять')+'</button></div>'
-  }).join('')+
+  }).join(''):'<div class="counts">'+units.map((u,i)=>'<div>'+u.symbol+' '+u.name+' × '+a.counts[i]+'</div>').join('')+'</div>'+
   '<div class="modes"><section><h3>Учебный бой</h3><p>Текущий состав армии. Без наград и потерь.</p><button data-do="practice" '+(!n?'disabled':'')+'>Тренировка</button></section>'+
   '<section><h3>Контракт республики</h3><p>Победа приносит 45 золота. Потери сохраняются. Один бой за ход.</p><button data-do="contract" '+(!n||a.last===s.turn?'disabled':'')+'>'+(a.last===s.turn?'Доступно со следующего хода':'Принять контракт')+'</button></section></div>'+
   (!n?'<p>Для боя наймите хотя бы один отряд.</p>':'')+
-  '<small>Противник выставляет по два отряда каждого типа. Расстановка открыта.</small>'
+  '<small>Противник выставляет по два отряда каждого типа. Расстановка открыта.</small>')
  }
  const unit=(i:number)=>i<0?'Пусто':units[i].symbol+' '+units[i].name
  function field(b:Battle){
@@ -64,10 +68,15 @@
   const el=(e.target as HTMLElement).closest('button')
   if(!el||el.disabled)return
   const action=el.dataset.do
+  if(action==='hire'||action==='roster'){roster(action==='hire');return}
+  if(action==='scout'||action==='scoutOpen'){
+   if(!hasScout()&&!recruit())return
+   update();panel.close();openScout();return
+  }
   if(action==='close'){close();return}
   if(action==='return'){battle=undefined;roster();return}
   if(el.dataset.hire!==undefined){
-   hire(a,get(),Number(el.dataset.hire));update();roster();return
+   hire(a,get(),Number(el.dataset.hire));update();roster(true);return
   }
   if(action==='practice'||action==='contract')battle=encounter(a,action==='practice')
   if(!battle)return

--- a/atlas.css
+++ b/atlas.css
@@ -186,3 +186,19 @@
 #province h2{font-size:31px}
 #atlas #province button{padding:5px}
 }
+#army .armyTabs,#army .counts,#missions .orders{display:flex;justify-content:center;gap:8px;flex-wrap:wrap;margin:12px 0}
+#atlas #army .armyTabs button{margin:0;flex:1}
+#atlas #army .armyTabs button[aria-pressed=true]{background:#784033;color:#ffe5ae}
+#army .counts div{padding:6px;color:#ffdf9b}
+#atlas #scoutPin,#atlas #scoutControl{position:absolute;padding:0}
+#atlas #scoutPin{transform:translate(-50%,-50%);background:none;border:0;filter:drop-shadow(0 2px 2px #0008);border-radius:50%}
+#atlas #scoutPin svg{width:34px}
+#atlas #scoutControl:not([hidden]){bottom:12px;left:12px;display:flex;align-items:center;gap:7px;padding:5px 10px;background:#0b2329}
+#atlas .picking canvas{cursor:crosshair}
+#atlas .picking #scoutControl{background:#7d372d}
+#atlas #missions{width:min(480px,94vw);padding:22px;font-size:18px}
+#missions h2{margin-bottom:10px}
+#atlas #missions button{margin:0;font-size:17px;padding:6px 12px}
+#atlas #missions .orders button:first-child{background:#75372e}
+#atlas #reports{max-height:24vh;overflow:auto}
+#atlas #reports button{margin:6px auto}

--- a/atlas.ts
+++ b/atlas.ts
@@ -1,3 +1,4 @@
+import {missions} from './missions'
 import {populate} from './population'
 import {province} from './province'
 import {construction} from './construction'
@@ -125,9 +126,12 @@
  let home:Region
  const city=construction(root,faction.style,bank,()=>home)
  const inspect=province(root,faction,city.show)
- plaque.onclick=()=>inspect(home)
+ const scout=missions(root,bank.scout,draw,focusRegion)
+ root.addEventListener('scoutOpen',()=>{draw();scout.open()})
+ root.addEventListener('scoutTurn',e=>{draw();const r=(e as CustomEvent).detail;if(r)scout.report(r)})
+ plaque.onclick=()=>{if(!scout.choose(home))inspect(home)}
  plaque.tabIndex=0;plaque.setAttribute("role","button")
- plaque.onkeydown=e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();inspect(home)}}
+ plaque.onkeydown=e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();plaque.click()}}
  const legend=root.querySelector('nav')!
  names.concat('Река').forEach((name,t)=>{
   const label=document.createElement('span'),sw=document.createElement('canvas')
@@ -167,6 +171,7 @@
    ctx.strokeStyle='#352b21';ctx.lineWidth=5/scale;ctx.stroke(p)
    ctx.strokeStyle=a===selected?'#ffd267':'#fff4cf';ctx.lineWidth=2.6/scale;ctx.stroke(p)
   }
+  scout.draw(ctx,scale,home)
   const a=hover||selected
   out.textContent=a?(a.name||'№ '+a.id)+' · '+names[a.type]+(a.coastal?' · Побережье':'')+(a.river?' · Река':''):'Карта мира'
  }
@@ -186,11 +191,12 @@
   const z=Math.min(6,Math.max(1,zoom*f))
   x=px+(x-px)*z/zoom;y=py+(y-py)*z/zoom;zoom=z;hover=undefined;draw()
  }
- locate.onclick=()=>{
-  selected=home;hover=undefined
+ locate.onclick=()=>focusRegion(home)
+ function focusRegion(r:Region){
+  selected=r;hover=undefined
   zoom=Math.min(6,Math.max(2,1.6/Math.min(canvas.clientWidth/W,canvas.clientHeight/H)))
   const unit=Math.min(canvas.clientWidth/W,canvas.clientHeight/H)*zoom
-  x=(W/2-home.x)*unit;y=(H/2-home.y)*unit;draw()
+  x=(W/2-r.x)*unit;y=(H/2-r.y)*unit;draw()
  }
  const controls=root.querySelectorAll('aside button:not(:first-child)')
  controls[0].addEventListener('click',()=>change(1.4))
@@ -210,11 +216,11 @@
    const a=hit(e);if(a!==hover){hover=a;draw()}
   }
  }
- canvas.onpointerup=e=>{if(!moved){selected=hit(e);hover=undefined;draw();if(selected===home)inspect(home)}drag=undefined}
+ canvas.onpointerup=e=>{if(!moved){selected=hit(e);hover=undefined;draw();if(selected&&!scout.choose(selected)){if(selected===home)inspect(home);else if(bank.scout().reports.has(selected))scout.report(selected)}}drag=undefined}
  canvas.onpointercancel=()=>drag=undefined
  canvas.onpointerleave=()=>{hover=undefined;draw()}
  root.querySelector('#again')!.addEventListener('click',fresh)
- const key=(e:KeyboardEvent)=>{if(e.key==='Escape'&&!root.querySelector('dialog[open]'))exit()}
+ const key=(e:KeyboardEvent)=>{if(e.key==='Escape'&&!root.querySelector('dialog[open]')&&!scout.cancel())exit()}
  function exit(){
   window.removeEventListener('resize',draw);window.removeEventListener('keydown',key)
   root.remove();close()

--- a/main.ts
+++ b/main.ts
@@ -55,7 +55,7 @@
  }
  modal.querySelector('h2')!.textContent=button.textContent
  const section=modal.querySelector('section')!
- section.textContent=['В этой версии доступно только главное меню.','Нет сохранённых партий.','','Венец эпох · 0.9\nПошаговая фэнтезийная 4X-стратегия.'][i]
+ section.textContent=['В этой версии доступно только главное меню.','Нет сохранённых партий.','','Венец эпох · 0.10\nПошаговая фэнтезийная 4X-стратегия.'][i]
  section.style.whiteSpace='pre-line'
  if(i===2)for(const key of ['motion','sound'] as const){
  const label=document.createElement('label'),input=document.createElement('input')

--- a/menu.html
+++ b/menu.html
@@ -22,6 +22,6 @@
 <svg viewBox="0 0 340 90" fill="none" stroke="currentColor"><defs><g id="wing"><path d="M130 64H20l-9 -3 9 -3 9 3 90 0 -13 -6 22 3M133 70l-44 0 -12 -3M105 51l-13 -4 6 6z"/><path d="M144 59L119 25l32 21 -5 -22 18 22 -9 13z" fill="currentColor"/></g></defs><use href="#wing"/><use href="#wing" transform="translate(340) scale(-1 1)"/><circle cx="170" cy="48" r="34"/><path d="M170 0l9 37 -9 20 -9 -20zM143 63h54v4h-54zM145 71h50l-25 8z" fill="currentColor"/><path d="M170 22l3 14 -3 8 -3 -8z" fill="#173339" stroke="none"/></svg>
 <h1>ВЕНЕЦ<span>ЭПОХ</span></h1><div class="divider">◆</div>
 <button class="primary">Новая игра</button><button>Загрузить игру</button><button>Настройки</button><button>Об игре</button>
-</main><footer>v0.9</footer>
+</main><footer>v0.10</footer>
 <dialog><h2></h2><section></section><form method="dialog"><button>Назад</button></form></dialog>
 <script>GAMECODE</script></html>

--- a/missions.ts
+++ b/missions.ts
@@ -0,0 +1,68 @@
+import {names,type Region} from './world'
+import {route,type Scout} from './scout'
+const place=(a:Region)=>a.name||'Провинция № '+a.id
+const emblem='<svg aria-hidden="true" viewBox="0 0 36 36"><circle cx="18" cy="18" r="16" fill="#103d43" stroke="#ffe1a2" stroke-width="2"/><path d="M18 3L21 15L33 18L21 21L18 33L15 21L3 18L15 15Z" fill="#f5c66e"/><path d="M27 9L21 21L9 27L15 15Z" fill="#fff5d6"/><circle cx="18" cy="18" r="3" fill="#934233"/></svg>'
+export function missions(root:HTMLElement,get:()=>Scout,refresh:()=>void,focus:(r:Region)=>void){
+ const article=root.querySelector('article')!
+ const pin=document.createElement('button'),control=document.createElement('button'),d=document.createElement('dialog')
+ pin.id='scoutPin';pin.innerHTML=emblem;pin.title='Разведчик';pin.setAttribute('aria-label','Разведчик на карте')
+ control.id='scoutControl';d.id='missions'
+ article.append(pin);root.querySelector('aside')!.before(control);root.append(d)
+ let picking=false
+ function select(value:boolean){picking=value;article.classList.toggle('picking',value);refresh()}
+ function show(title:string,body:string,actions:[string,()=>void][]){
+  d.innerHTML='<h2>'+title+'</h2>'+body+'<div class="orders"></div>'
+  for(const [label,fn] of actions){
+   const b=document.createElement('button');b.textContent=label
+   b.onclick=()=>{d.close();fn()};d.querySelector('.orders')!.append(b)
+  }
+  if(!d.open)d.showModal()
+ }
+ function report(a:Region){
+  show('Отчёт разведчика','<b>'+place(a)+'</b><p>Ход '+get().reports.get(a)+' · '+names[a.type]+'</p><p>'+(a.coastal?'Морское побережье':'Вдали от моря')+' · '+(a.river?'Есть река':'Нет реки')+'</p><p>Соседних сухопутных провинций — '+[...a.adj.keys()].filter(b=>b.type!==5).length+'</p>',[['На карте',()=>focus(a)],['К разведчику',open],['Закрыть',()=>{}]])
+ }
+ function open(){
+  const u=get(),a=u.at
+  if(!a)return
+  if(picking){select(false);return}
+  const destination=u.path.at(-1)
+  const actions:[string,()=>void][]=[
+   destination?['Отменить задание',()=>{u.path=[];refresh()}]:['Выбрать цель',()=>select(true)],
+   ['Показать юнита',()=>focus(a)],['Закрыть',()=>{}]]
+  show('Разведчик','<b>'+place(a)+' · '+names[a.type]+'</b><p>'+(destination?'Цель — '+place(destination)+'. Осталось ходов — '+u.path.length:'Обследование местности. За ход разведчик проходит одну провинцию по суше.')+'</p><div id="reports"></div>',actions)
+  const list=d.querySelector('#reports')!
+  if(u.reports.size)list.textContent='Отчёты'
+  for(const [r,t] of [...u.reports].reverse()){
+   const b=document.createElement('button');b.textContent=place(r)+' · Ход '+t;b.onclick=()=>report(r);list.append(b)
+  }
+ }
+ pin.onclick=control.onclick=open
+ function choose(target:Region){
+  if(!picking)return false
+  const u=get(),path=route(u.at!,target)
+  if(!path.length){
+   show('Цель недоступна',target===u.at?'Разведчик уже здесь.':target.type===5?'Выберите провинцию на суше.':'Сухопутного пути нет.',[['Другая цель',()=>{}],['Отмена',()=>select(false)]])
+   return true
+  }
+  show('Обследование','<b>'+place(target)+' · '+names[target.type]+'</b><p>Ходов до отчёта — '+path.length+'</p>',[['Отправить',()=>{u.path=path;select(false)}],['Другая цель',()=>{}],['Отмена',()=>select(false)]])
+  return true
+ }
+ function draw(ctx:CanvasRenderingContext2D,scale:number,home:Region){
+  const u=get(),a=u.at
+  pin.hidden=control.hidden=!a
+  if(!a){picking=false;article.classList.remove('picking');return}
+  control.innerHTML=emblem+(picking?'Укажите цель · Отмена':u.path.length?'В пути · '+u.path.length:'Разведчик')
+  const point=ctx.getTransform().transformPoint(new DOMPoint(a.x,a.y))
+  const c=ctx.canvas
+  pin.style.left=point.x*c.clientWidth/c.width+'px'
+  pin.style.top=(point.y*c.clientHeight/c.height-(a===home?Math.min(54,Math.max(21,39*scale))*.55+17:0))+'px'
+  if(a===home&&parseFloat(pin.style.top)<18)pin.style.top=(point.y*c.clientHeight/c.height+Math.min(54,Math.max(21,39*scale))*.55+44)+'px'
+  if(u.path.length){
+   ctx.save();ctx.beginPath();ctx.moveTo(a.x,a.y)
+   for(const b of u.path)ctx.lineTo(b.x,b.y)
+   ctx.strokeStyle='#273636';ctx.lineWidth=5/scale;ctx.stroke()
+   ctx.setLineDash([6/scale,5/scale]);ctx.strokeStyle='#ffe78e';ctx.lineWidth=3/scale;ctx.stroke();ctx.restore()
+  }
+ }
+ return {draw,choose,report,open,cancel:()=>{if(!picking)return false;select(false);return true}}
+}

--- a/population.ts
+++ b/population.ts
@@ -1,33 +1,8 @@
 export const cities=['Ауренцо','Сан-Веро','Вельтрино','Порто-Люче','Бельмонте','Равеллия','Фьорелло','Корделла','Сан-Ренато','Альберини','Монтеверо','Лукария','Виоланте','Орсинья','Серрависта','Сан-Лоренцо','Торре-Росса','Риванца','Белладжия','Грациано','Рокка-Бьянка','Сан-Марцио','Дораццо','Читта-Нова','Боргосанто','Ливарно','Кастель-Соле','Веррано','Альтамура','Вальтерра','Санта-Фьора','Сольвенца']
-const races:Record<string,string>={humans:'Люди',dwarves:'Гномы',elves:'Эльфы'}
-const peoples:Record<string,[string,string]>={
- fancesca:['Фанческанцы','humans'],velari:['Веларцы','humans'],moreni:['Моренцы','humans'],
- dorni:['Дорнцы','dwarves'],ilari:['Иларийцы','elves']
-}
-type Relations=Record<string,Record<string,number>>
-const raceRelations:Relations={humans:{humans:1,dwarves:1,elves:0}}
-const peopleRelations:Relations={fancesca:{fancesca:2,moreni:-1}}
-export const attitudes=['Враждебность','Неприязнь','Нейтралитет','Симпатия','Близость']
-export function attitude(race:string,culture:string,target:string,people:boolean){
- const base=raceRelations[race]?.[people?peoples[target][1]:target]??0
- return people?(peopleRelations[culture]?.[target]??base):base
-}
-export type Census={city:string,total:number,groups:Record<string,number>}
+export type Census={city:string,total:number}
 export function populate(random=Math.random):Census{
  const roll=(n:number)=>Math.floor(random()*n)
  const city=cities[roll(cities.length)]
  const total=(120+roll(281))*100
- const groups:Record<string,number>={fancesca:total}
- for(const [id,pct] of Object.entries({velari:6+roll(9),moreni:3+roll(5),dorni:5+roll(7),ilari:2+roll(5)})){
-  groups[id]=total*pct/100;groups.fancesca-=groups[id]
- }
- return {city,total,groups}
+ return {city,total}
 }
-export function breakdown(c:Census,people:boolean){
- const sums:Record<string,number>={}
- for(const [id,count] of Object.entries(c.groups)){
-  const key=people?id:peoples[id][1]
-  sums[key]=(sums[key]??0)+count
- }
- return Object.entries(sums).map(([id,count])=>({id,count,name:people?peoples[id][0]:races[id],pct:count*100/c.total}))
-}

--- a/province.ts
+++ b/province.ts
@@ -1,7 +1,5 @@
 import type {Faction} from './factions'
 import {names,type Region} from './world'
-import {breakdown,attitude,attitudes} from './population'
-const colors=['#edbf71','#6cbbad','#bf7681','#95a7df','#bd94d6']
 const number=(n:number)=>n.toLocaleString('ru-RU')
 export function province(root:HTMLElement,f:Faction,build:(r:Region)=>void){
  const d=document.createElement('dialog')
@@ -11,27 +9,10 @@
   if(!c)return
   d.innerHTML='<div class="provinceTop"><div><small>'+f.name+' · '+[names[r.type],r.coastal?'Побережье':'',r.river?'Река':''].filter(Boolean).join(' · ')+'</small><h2>'+r.name+'</h2></div><button aria-label="Закрыть">×</button></div>'+
    '<div class="facts"><div>Главный город<b>'+c.city+'</b></div><div>Население провинции<b>'+number(c.total)+'</b></div></div>'+
-   '<div class="views"><button>Раса</button><button>Народ</button><button disabled title="Религии пока не добавлены">Религия</button></div>'+
-   '<div class="census"><div class="pie" aria-hidden="true"></div><div class="groups"></div></div>'+
    '<div class="provinceBottom"><small>Религия пока недоступна</small><button>Строительство ›</button></div>'
-  const [close,race,people,,construction]=d.querySelectorAll('button')
+  const [close,construction]=d.querySelectorAll('button')
   close.onclick=()=>d.close()
   construction.onclick=()=>{d.close();build(r)}
-  function render(byPeople:boolean){
-   race.setAttribute('aria-pressed',String(!byPeople));people.setAttribute('aria-pressed',String(byPeople))
-   const rows=breakdown(c!,byPeople)
-   let from=0
-   const parts=rows.map(({pct},i)=>{
-    const start=from;from+=pct
-    return colors[i]+' '+start+'% '+from+'%'
-   })
-   d.querySelector<HTMLElement>('.pie')!.style.background='conic-gradient('+parts.join(',')+')'
-   d.querySelector('.groups')!.innerHTML='<div class="groupTitles"><small>'+(byPeople?'Народ':'Раса')+'</small><small>Жители</small><small>Доля</small><small>Отношение</small></div>'+rows.map(({id,name,pct,count},i)=>{
-    const v=attitude(f.raceId,f.cultureId,id,byPeople)
-    return '<div><div><i style="background:'+colors[i]+'"></i>'+name+'</div><div>'+number(count)+'</div><b>'+pct+'%</b><small style="color:'+(v<0?'#ffad98':v>0?'#a8dcb7':'#ded3bf')+'">'+attitudes[v+2]+'</small></div>'
-   }).join('')+'<p>Отношение Фанчески к '+(byPeople?'народам':'расам')+'. Сейчас не влияет на доход и стабильность.</p>'
-  }
-  race.onclick=()=>render(false);people.onclick=()=>render(true)
-  render(false);d.showModal()
+  d.showModal()
  }
 }

--- a/scout.ts
+++ b/scout.ts
@@ -0,0 +1,23 @@
+import type {Region} from './world'
+export const scoutPrice=25, scoutCost=5
+export type Scout={at?:Region,path:Region[],reports:Map<Region,number>}
+export function createScout():Scout{return {path:[],reports:new Map()}}
+export function recruitScout(unit:Scout,home:Region,s:{gold:number,reserve:number}){
+ if(unit.at||s.gold<scoutPrice||s.reserve<scoutCost)return false
+ s.gold-=scoutPrice;s.reserve-=scoutCost;unit.at=home
+ return true
+}
+export function route(start:Region,target:Region){
+ const seen=new Map<Region,Region[]>([[start,[]]])
+ for(const [a,path] of seen){
+  if(a===target)return path
+  for(const b of a.adj.keys())if(b.type!==5&&!seen.has(b))seen.set(b,[...path,b])
+ }
+ return []
+}
+export function step(unit:Scout,turn:number){
+ const next=unit.path.shift()
+ if(!next)return
+ unit.at=next
+ if(!unit.path.length){unit.reports.set(next,turn);return next}
+}

--- a/treasury.ts
+++ b/treasury.ts
@@ -1,3 +1,4 @@
+import {createScout,recruitScout,step} from './scout'
 import {armyMenu} from './army'
 import {initial,forecast,advance,rates} from './economy'
 import type {Region} from './world'
@@ -23,8 +24,9 @@
  })
  const end=document.createElement('button')
  end.id='endTurn';bar.append(end)
- const resetArmy=armyMenu(root,()=>s,render)
- end.onclick=()=>{const done=advance(s,land);render();onTurn(done[0])}
+ let scout=createScout()
+ const resetArmy=armyMenu(root,()=>s,render,()=>!!scout.at,()=>recruitScout(scout,land[0],s),()=>root.dispatchEvent(new Event('scoutOpen')))
+ end.onclick=()=>{const done=advance(s,land);render();onTurn(done[0]);const arrived=step(scout,s.turn);root.dispatchEvent(new CustomEvent("scoutTurn",{detail:arrived}))}
  function render(){
   const f=forecast(s,land)
   const stock=[s.gold,s.stability+'%',s.reserve+' / '+f.cap]
@@ -58,5 +60,5 @@
   })
  }
  let onTurn:(done?:import("./buildings").Kind)=>void=()=>{}
- return {reset(regions:Region[]){land=regions;s=initial();resetArmy()},state:()=>s,render,watch(fn:typeof onTurn){onTurn=fn}}
+ return {scout:()=>scout,reset(regions:Region[]){scout=createScout();land=regions;s=initial();resetArmy()},state:()=>s,render,watch(fn:typeof onTurn){onTurn=fn}}
 }

--- a/verify-population.mjs
+++ b/verify-population.mjs
@@ -1,14 +1,7 @@
-import {populate,breakdown,attitude} from './population.ts'
+import {populate,cities} from './population.ts'
 import assert from 'node:assert/strict'
-for(let i=0;i<1000;i++){
+for(let i=0;i<100;i++){
  const c=populate()
- for(const axis of [true,false]){
- const data=breakdown(c,axis)
- assert.equal(data.reduce((sum,r)=>sum+r.pct,0),100)
- assert.equal(data.reduce((sum,r)=>sum+r.count,0),c.total)
- }
- assert.equal(breakdown(c,false)[0].count,c.groups.fancesca+c.groups.velari+c.groups.moreni)
+ assert(cities.includes(c.city)&&c.total>0)
+ assert.deepEqual(Object.keys(c),['city','total'])
 }
-assert.equal(attitude('humans','fancesca','moreni',true),-1)
-assert.equal(attitude('humans','fancesca','velari',true),1)
-console.log('Census OK')

--- a/verify-scout.mjs
+++ b/verify-scout.mjs
@@ -0,0 +1,22 @@
+import {generate,settle} from './world.ts'
+import {createScout,route,recruitScout,step} from './scout.ts'
+import assert from 'node:assert/strict'
+for(let i=1;i<=50;i++){
+ const {sites}=generate(i)
+ const home=settle(sites,'fancesca',{terrain:0,preferSea:true})
+ const u=createScout(),s={gold:100,reserve:30}
+ assert(!recruitScout(u,home,{gold:1,reserve:30}))
+ assert(recruitScout(u,home,s));assert(!recruitScout(u,home,s))
+ assert.deepEqual(s,{gold:75,reserve:25})
+ assert(!route(home,sites.find(a=>a.type===5)).length)
+ const goal=sites.find(a=>a.type!==5&&route(home,a).length>2)
+ if(!goal)continue
+ u.path=route(home,goal)
+ const n=u.path.length
+ for(let t=1;t<=n;t++){
+  assert(u.at.adj.has(u.path[0])&&u.path[0].type!==5)
+  assert.equal(step(u,t),t===n?goal:undefined)
+ }
+ assert.equal(u.reports.get(goal),n)
+}
+console.log('50 scout worlds OK')


```
