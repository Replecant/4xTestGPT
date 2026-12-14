# Венец эпох · 0.10.1 · Возврат демографии

Восстановлены диаграммы рас и народов. Демонстрационные народы исключены.

## Основание записи

Запись восстановлена по истории разработки и сравнению исходников. Предыдущая версия — 0.10.

Архив — Crown-0.10.1-source.zip

SHA-256 — `9fb7f8ac86e16cf8e68c6fe1614ec9ed380728721c83829e6fdc17767a57cd32`

## Изменённые файлы

- atlas.css — изменён
- main.ts — изменён
- menu.html — изменён
- population.ts — изменён
- province.ts — изменён
- verify-population.mjs — изменён

## Изменения кода

Сравнение файлов TypeScript, CSS, HTML, сборки и проверок. Изображения и зависимости исключены.

```diff
--- a/atlas.css
+++ b/atlas.css
@@ -202,3 +202,4 @@
 #atlas #missions .orders button:first-child{background:#75372e}
 #atlas #reports{max-height:24vh;overflow:auto}
 #atlas #reports button{margin:6px auto}
+#province .pie{display:grid;place-items:center;font:clamp(22px,3vw,34px) Georgia;color:#402b1c}

--- a/main.ts
+++ b/main.ts
@@ -55,7 +55,7 @@
  }
  modal.querySelector('h2')!.textContent=button.textContent
  const section=modal.querySelector('section')!
- section.textContent=['В этой версии доступно только главное меню.','Нет сохранённых партий.','','Венец эпох · 0.10\nПошаговая фэнтезийная 4X-стратегия.'][i]
+ section.textContent=['В этой версии доступно только главное меню.','Нет сохранённых партий.','','Венец эпох · 0.10.1\nПошаговая фэнтезийная 4X-стратегия.'][i]
  section.style.whiteSpace='pre-line'
  if(i===2)for(const key of ['motion','sound'] as const){
  const label=document.createElement('label'),input=document.createElement('input')

--- a/menu.html
+++ b/menu.html
@@ -22,6 +22,6 @@
 <svg viewBox="0 0 340 90" fill="none" stroke="currentColor"><defs><g id="wing"><path d="M130 64H20l-9 -3 9 -3 9 3 90 0 -13 -6 22 3M133 70l-44 0 -12 -3M105 51l-13 -4 6 6z"/><path d="M144 59L119 25l32 21 -5 -22 18 22 -9 13z" fill="currentColor"/></g></defs><use href="#wing"/><use href="#wing" transform="translate(340) scale(-1 1)"/><circle cx="170" cy="48" r="34"/><path d="M170 0l9 37 -9 20 -9 -20zM143 63h54v4h-54zM145 71h50l-25 8z" fill="currentColor"/><path d="M170 22l3 14 -3 8 -3 -8z" fill="#173339" stroke="none"/></svg>
 <h1>ВЕНЕЦ<span>ЭПОХ</span></h1><div class="divider">◆</div>
 <button class="primary">Новая игра</button><button>Загрузить игру</button><button>Настройки</button><button>Об игре</button>
-</main><footer>v0.10</footer>
+</main><footer>v0.10.1</footer>
 <dialog><h2></h2><section></section><form method="dialog"><button>Назад</button></form></dialog>
 <script>GAMECODE</script></html>

--- a/population.ts
+++ b/population.ts
@@ -1,8 +1,29 @@
 export const cities=['Ауренцо','Сан-Веро','Вельтрино','Порто-Люче','Бельмонте','Равеллия','Фьорелло','Корделла','Сан-Ренато','Альберини','Монтеверо','Лукария','Виоланте','Орсинья','Серрависта','Сан-Лоренцо','Торре-Росса','Риванца','Белладжия','Грациано','Рокка-Бьянка','Сан-Марцио','Дораццо','Читта-Нова','Боргосанто','Ливарно','Кастель-Соле','Веррано','Альтамура','Вальтерра','Санта-Фьора','Сольвенца']
-export type Census={city:string,total:number}
+const races:Record<string,string>={humans:'Люди'}
+const peoples:Record<string,[string,string]>={
+ fancesca:['Фанческанцы','humans']
+}
+type Relations=Record<string,Record<string,number>>
+const raceRelations:Relations={humans:{humans:1}}
+const peopleRelations:Relations={fancesca:{fancesca:2}}
+export const attitudes=['Враждебность','Неприязнь','Нейтралитет','Симпатия','Близость']
+export function attitude(race:string,culture:string,target:string,people:boolean){
+ const base=raceRelations[race]?.[people?peoples[target][1]:target]??0
+ return people?(peopleRelations[culture]?.[target]??base):base
+}
+export type Census={city:string,total:number,groups:Record<string,number>}
 export function populate(random=Math.random):Census{
  const roll=(n:number)=>Math.floor(random()*n)
  const city=cities[roll(cities.length)]
  const total=(120+roll(281))*100
- return {city,total}
+ const groups:Record<string,number>={fancesca:total}
+ return {city,total,groups}
 }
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
@@ -1,5 +1,7 @@
 import type {Faction} from './factions'
 import {names,type Region} from './world'
+import {breakdown,attitude,attitudes} from './population'
+const colors=['#edbf71','#6cbbad','#bf7681','#95a7df','#bd94d6']
 const number=(n:number)=>n.toLocaleString('ru-RU')
 export function province(root:HTMLElement,f:Faction,build:(r:Region)=>void){
  const d=document.createElement('dialog')
@@ -9,10 +11,28 @@
   if(!c)return
   d.innerHTML='<div class="provinceTop"><div><small>'+f.name+' · '+[names[r.type],r.coastal?'Побережье':'',r.river?'Река':''].filter(Boolean).join(' · ')+'</small><h2>'+r.name+'</h2></div><button aria-label="Закрыть">×</button></div>'+
    '<div class="facts"><div>Главный город<b>'+c.city+'</b></div><div>Население провинции<b>'+number(c.total)+'</b></div></div>'+
+   '<div class="views"><button>Раса</button><button>Народ</button><button disabled title="Религии пока не добавлены">Религия</button></div>'+
+   '<div class="census"><div class="pie" aria-hidden="true"></div><div class="groups"></div></div>'+
    '<div class="provinceBottom"><small>Религия пока недоступна</small><button>Строительство ›</button></div>'
-  const [close,construction]=d.querySelectorAll('button')
+  const [close,race,people,,construction]=d.querySelectorAll('button')
   close.onclick=()=>d.close()
   construction.onclick=()=>{d.close();build(r)}
-  d.showModal()
+  function render(byPeople:boolean){
+   race.setAttribute('aria-pressed',String(!byPeople));people.setAttribute('aria-pressed',String(byPeople))
+   const rows=breakdown(c!,byPeople)
+   let from=0
+   d.querySelector('.pie')!.textContent=rows.length===1?'100%':''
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
  }
 }

--- a/verify-population.mjs
+++ b/verify-population.mjs
@@ -1,7 +1,14 @@
-import {populate,cities} from './population.ts'
+import {populate,cities,breakdown} from './population.ts'
 import assert from 'node:assert/strict'
 for(let i=0;i<100;i++){
  const c=populate()
  assert(cities.includes(c.city)&&c.total>0)
- assert.deepEqual(Object.keys(c),['city','total'])
+ assert.deepEqual(c.groups,{fancesca:c.total})
+ for(const people of [false,true]){
+  const rows=breakdown(c,people)
+  assert.equal(rows.length,1)
+  assert.equal(rows[0].name,people?'Фанческанцы':'Люди')
+  assert.equal(rows[0].pct,100)
+  assert.equal(rows[0].count,c.total)
+ }
 }


```
