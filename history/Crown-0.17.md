# Венец эпох · 0.17 · Скрижали неволи

У Чёрного Трона 20% стартового населения в рабстве. Указ переводит 1 000 свободных в рабство за 15 стабильности. Ритуал расходует 750 рабов за 12 стабильности. Ускорение стройки на ход расходует 400 рабов.

## Основание записи

Запись восстановлена по истории разработки и сравнению исходников. Предыдущая версия — 0.16.

Архив — Crown-0.17-source.zip

SHA-256 — `bdd6f4f306df13ea0de4c7d404f9d5258b51e1b74ebe4f0125e7bc25c7e722f0`

## Изменённые файлы

- atlas.css — изменён
- bondPanel.ts — добавлен
- construction.ts — изменён
- economy.ts — изменён
- main.ts — изменён
- menu.html — изменён
- population.ts — изменён
- supplies.ts — изменён
- treasury.ts — изменён
- verify-bonds.mjs — добавлен

## Изменения кода

Сравнение файлов TypeScript, CSS, HTML, сборки и проверок. Изображения и зависимости исключены.

```diff
--- a/atlas.css
+++ b/atlas.css
@@ -321,3 +321,7 @@
 #council .danger{color:#ffa690}
 @media(max-width:1050px){#atlas[data-culture=fancesca] #commands{display:grid;grid-template-columns:repeat(3,1fr);gap:3px}#atlas[data-culture=fancesca] #commands>*{grid-column:auto;width:100%;max-width:100%;padding:4px;min-width:0}}
 @media(max-width:680px){#council .dynasties{grid-template-columns:1fr}#atlas #council{padding:0 9px 12px;font-size:15px}#atlas #council .branches button{padding:6px 1px}#council .balance{font-size:12px}}
+#atlas #bonds{color:#ffd49b;background:linear-gradient(#563349,#261d32)}
+#atlas #council:has(select){background:linear-gradient(135deg,#39253b,#0e1928)}
+#council select{font:inherit;padding:9px;color:#ffdfaa;background:#221f2b;border:1px solid #b69260;width:100%}
+#council [data-act]{width:100%;margin-bottom:6px}

--- a/bondPanel.ts
+++ b/bondPanel.ts
@@ -0,0 +1,32 @@
+import {decree,type State} from './economy'
+import type {Region} from './world'
+export function bondPanel(root:HTMLElement,get:()=>State,land:()=>Region[],refresh:()=>void){
+ const d=document.createElement('dialog'),btn=document.createElement('button')
+ root.append(d);d.id='council';btn.id='bonds'
+ root.querySelector('#commands')!.append(btn)
+ const sum=()=>land().reduce((n,r)=>n+(r.census?.slaves??0),0)
+ let index=0
+ function show(msg=''){
+  const s=get(),r=land()[index],c=r.census!,n=c.slaves??0
+  const total=land().reduce((a,b)=>a+(b.census?.total??0),0)
+  const action=(key:'bond'|'rite',title:string,cost:string,label:string)=>{
+   const reason=decree(s,r,key,false)
+   return '<section><h3>'+title+'</h3><p>'+cost+'</p><button data-act="'+key+'" '+(reason?'disabled':'')+'>'+label+'</button><small>'+reason+'</small></section>'
+  }
+  d.innerHTML='<div class="academyTop"><div><small>Чёрный Трон · Ход '+s.turn+' · Стабильность '+s.stability+'%</small><h2>Скрижали неволи</h2></div><button data-dismiss aria-label="Закрыть">×</button></div>'+
+   '<p>Во всей державе · '+sum()+' рабов из '+total+' жителей</p><select aria-label="Провинция">'+land().map((v,i)=>'<option '+(i===index?'selected':'')+'>'+v.name+' · '+(v.census?.slaves??0)+' рабов</option>').join('')+'</select>'+
+   '<div class="balance"><div style="background:#dcac6b;width:'+100*n/c.total+'%"></div><div style="background:#7bbbb9;flex:1;height:10px"></div></div>'+
+   '<div class="estate"><b style="color:#dcac6b">Рабы · '+n+'</b><b style="color:#7bbbb9">Свободные · '+(c.total-n)+'</b></div>'+
+   '<div class="dynasties">'+action('bond','Указ владыки','1 000 свободных станут рабами. Стабильность −15. Раз в 2 хода.','Обратить в рабство')+
+   action('rite','Жертва зиккурата','Население −750. Стабильность +'+Math.min(12,100-s.stability)+' (до 100). Раз в 4 хода.','Пожертвовать 750 рабов')+'</div>'+
+   '<p role="status" style="color:#ffd28c">'+msg+'</p><p>В меню строительства 400 местных рабов можно пожертвовать за один ход стройки. Жертвы навсегда выбывают из населения. Сроки указов и ритуалов общие для всей державы.</p>'
+  const select=d.querySelector('select')!
+  select.onchange=()=>{index=select.selectedIndex;show()}
+  d.querySelectorAll<HTMLButtonElement>('[data-act]').forEach(b=>b.onclick=()=>{
+   const key=b.dataset.act as 'bond'|'rite'
+   if(!decree(s,r,key)){refresh();show(key==='bond'?'Указ исполнен. Численность населения не изменилась.':'Ритуал завершён. Население провинции сократилось на 750.')}
+  })
+ }
+ btn.onclick=()=>{index=0;show();d.showModal()}
+ return ()=>{btn.textContent='Рабы · '+sum()}
+}

--- a/construction.ts
+++ b/construction.ts
@@ -1,3 +1,4 @@
+import {decree} from './economy'
 import {byId} from './research'
 import {requires,quote,plans,kinds,reason,begin,type Kind} from './buildings'
 import type {Region} from './world'
@@ -37,6 +38,7 @@
   menu.innerHTML='<div class="cityHead"><div><small>Строительство · Ход '+s.turn+'</small><h2>'+r.name+'</h2></div><button aria-label="Закрыть" id="leaveCity">×</button></div>'+
    '<div class="cityStats">Казна <b>'+s.gold+'</b> · Построено <b>'+(r.built?.length??0)+' / '+(kinds.length-(r.coastal?0:1))+'</b></div>'+
    (p?'<div class="project">'+style.names[p.kind]+' · Осталось ходов — '+p.remaining+'<progress max="'+quote(r,p.kind).time+'" value="'+(quote(r,p.kind).time-p.remaining)+'"></progress></div>':'<p>Можно строить одно здание за раз. Золото списывается сразу.</p>')+
+   (p&&s.edict?'<div class="buy"><small>Рабы в провинции · '+(r.census?.slaves??0)+'</small><button id="rush" '+(decree(s,r,'rush',false)?'disabled':'')+'>−1 ход · пожертвовать 400 рабов</button></div>':'')+
    '<div class="catalogue">'+kinds.map(k=>{
     const plan=plans[k],q=quote(r,k),max=r.upgraded?.includes(k),disabled=reason(r,k,s.gold,s.research)
     const effects=Object.entries(plan.effect).map(([id,n])=>'+'+n+' '+({food:'пищи за ход',gold:'золота за ход',stability:'п. к местной стабильности',recruits:'к пополнению за ход',capacity:'к пределу резерва'}[id])).join(' · ')
@@ -45,7 +47,9 @@
   menu.querySelectorAll<HTMLButtonElement>('[data-build]').forEach(b=>b.onclick=()=>{
    if(begin(r,b.dataset.build as Kind,s)){bank.render();update();show(r)}
   })
-  menu.querySelectorAll('button:not([data-build])').forEach(b=>b.addEventListener('click',()=>menu.close()))
+  const rush=menu.querySelector<HTMLButtonElement>('#rush')
+  if(rush)rush.onclick=()=>{if(p&&!decree(s,r,'rush')){bank.render();update(r.project?undefined:p.kind);show(r)}}
+  menu.querySelectorAll('button:not([data-build]):not(#rush)').forEach(b=>b.addEventListener('click',()=>menu.close()))
   if(!menu.open)menu.showModal()
  }
  button.onclick=()=>show(home())

--- a/economy.ts
+++ b/economy.ts
@@ -4,7 +4,7 @@
 import {bonuses,buildTurn} from './buildings.ts'
 import type {Region} from './world'
 export const rates=['Низкие','Обычные','Высокие']
-export function initial(culture="fancesca"){return {council:culture==="fancesca"?council():null,research:studies(culture),turn:1,gold:100,stability:70,reserve:30,tax:1,food:30,serial:0,units:[] as Caravan[],get settlers(){return this.units.length}}}
+export function initial(culture="fancesca"){return {edict: culture==="throne"?{rite:1,bond:1}:null,council:culture==="fancesca"?council():null,research:studies(culture),turn:1,gold:100,stability:70,reserve:30,tax:1,food:30,serial:0,units:[] as Caravan[],get settlers(){return this.units.length}}}
 export type State=ReturnType<typeof initial>
 export const citizens=(r:Region)=>r.census?.total??20000
 export const harvest=(r:Region)=>([5,3,1,3,2,0][r.type]??5)+(r.river?1:0)
@@ -48,10 +48,11 @@
   const count=i===ids.length-1?left:Math.min(left,Math.round(total*c.groups[id]/c.total))
   c.groups[id]=count;left-=count
  })
+ if(c.slaves!==undefined)c.slaves=Math.min(total,c.slaves)
  c.total=total
 }
 export function source(land:Region[]){
- return land.filter(r=>r.census&&citizens(r)>=3000).sort((a,b)=>citizens(b)-citizens(a))[0]
+ return land.filter(r=>r.census&&citizens(r)>=3000&&citizens(r)-(r.census.slaves??0)>=1000).sort((a,b)=>citizens(b)-citizens(a))[0]
 }
 export function prepare(s:State,land:Region[]){
  const r=source(land)
@@ -61,9 +62,34 @@
 }
 export function advance(s:State,land:Region[]){
  const f=forecast(s,land)
- for(const r of land)if(r.census)resize(r,citizens(r)+delta(r,f.growth))
+ for(const r of land)if(r.census){const n=citizens(r)+delta(r,f.growth);if(n<citizens(r)&&r.census.slaves)r.census.slaves=Math.round(r.census.slaves*n/citizens(r));resize(r,n)}
  study(s.research)
  s.food=f.nextFood;s.gold+=f.income;s.reserve+=f.gain;s.stability+=f.change;s.turn++
  councilTurn(s,land)
  return land.map(r=>buildTurn(r))
 }
+export function decree(s:State,r:Region,act:'bond'|'rite'|'rush',apply=true){
+ const c=r.census,e=s.edict
+ if(!e||!c||r.owner!=='throne')return 'Недоступно'
+ const n=c.slaves??0
+ if(act==='bond'){
+  if(s.turn<e.bond)return 'Доступно с хода '+e.bond
+  if(s.stability<15)return 'Нужно 15 стабильности'
+  if(c.total-n<1500)return 'Должно остаться 500 свободных'
+  if(apply){c.slaves=n+1000;s.stability-=15;e.bond=s.turn+2}
+ }else{
+  if(act==='rite'){
+   if(s.turn<e.rite)return 'Доступно с хода '+e.rite
+   if(s.stability>=100)return 'Стабильность максимальна'
+  }else if(!r.project)return 'Нет стройки'
+  const cost=act==='rite'?750:400
+  if(n<cost)return 'Недостаточно рабов'
+  if(c.total-cost<100)return 'Должно остаться 100 жителей'
+  if(apply){
+   c.slaves=n-cost;resize(r,c.total-cost)
+   if(act==='rite'){s.stability=Math.min(100,s.stability+12);e.rite=s.turn+4}
+   else buildTurn(r)
+  }
+ }
+ return ''
+}

--- a/main.ts
+++ b/main.ts
@@ -50,7 +50,7 @@
  }
  modal.querySelector('h2')!.textContent=button.textContent
  const section=modal.querySelector('section')!
- section.textContent=['В этой версии доступно только главное меню.','Нет сохранённых партий.','','Венец эпох · 0.16\nПошаговая фэнтезийная 4X-стратегия.'][i]
+ section.textContent=['В этой версии доступно только главное меню.','Нет сохранённых партий.','','Венец эпох · 0.17\nПошаговая фэнтезийная 4X-стратегия.'][i]
  section.style.whiteSpace='pre-line'
  if(i===2){
  const label=document.createElement('label'),input=document.createElement('input')

--- a/menu.html
+++ b/menu.html
@@ -22,6 +22,6 @@
 <svg viewBox="0 0 340 90" fill="none" stroke="currentColor"><defs><g id="wing"><path d="M130 64H20l-9 -3 9 -3 9 3 90 0 -13 -6 22 3M133 70l-44 0 -12 -3M105 51l-13 -4 6 6z"/><path d="M144 59L119 25l32 21 -5 -22 18 22 -9 13z" fill="currentColor"/></g></defs><use href="#wing"/><use href="#wing" transform="translate(340) scale(-1 1)"/><circle cx="170" cy="48" r="34"/><path d="M170 0l9 37 -9 20 -9 -20zM143 63h54v4h-54zM145 71h50l-25 8z" fill="currentColor"/><path d="M170 22l3 14 -3 8 -3 -8z" fill="#173339" stroke="none"/></svg>
 <h1>ВЕНЕЦ<span>ЭПОХ</span></h1><div class="divider">◆</div>
 <button class="primary">Новая игра</button><button>Загрузить игру</button><button>Настройки</button><button>Об игре</button>
-</main><footer>v0.16</footer>
+</main><footer>v0.17</footer>
 <dialog><h2></h2><section></section><button type="button" data-dismiss>Назад</button></dialog>
 <script>GAMECODE</script></html>

--- a/population.ts
+++ b/population.ts
@@ -12,14 +12,14 @@
  const base=raceRelations[race]?.[people?peoples[target][1]:target]??0
  return people?(peopleRelations[culture]?.[target]??base):base
 }
-export type Census={city:string,total:number,groups:Record<string,number>}
+export type Census={slaves?:number,city:string,total:number,groups:Record<string,number>}
 export function populate(random=Math.random,culture='fancesca'):Census{
  const roll=(n:number)=>Math.floor(random()*n)
  const pool=culture==='throne'?throneCities:cities
  const city=pool[roll(pool.length)]
  const total=(120+roll(281))*100
  const groups:Record<string,number>={[culture]:total}
- return {city,total,groups}
+ return {city,total,groups,...(culture==="throne"?{slaves:total/5}:{})}
 }
 export function breakdown(c:Census,people:boolean){
  const sums:Record<string,number>={}

--- a/supplies.ts
+++ b/supplies.ts
@@ -6,7 +6,7 @@
  const f=forecast(s,land)
  const owner=s.council?.titles.get(r)
  const title=s.council?'<div class="localFood">'+(owner===undefined?'Владение республики':'Дом '+houses[owner].name+' · Доля дохода 2 золота за ход')+'</div>':''
- return title+'<div class="localFood">За ход · Население '+signed(delta(r,f.growth))+' · Урожай +'+(harvest(r)+(r.built?.includes('mill')?8:0)+(r.upgraded?.includes('mill')?8:0)+(s.research.known.has('crop')?1:0)+(s.research.known.has('canal')&&r.river?2:0))+' · Потребление '+consumption(r)+'</div>'
+ return title+(s.edict&&r.census?'<div class="localFood">Свободные · '+(r.census.total-(r.census.slaves??0))+' · Рабы · '+(r.census.slaves??0)+'</div>':'')+'<div class="localFood">За ход · Население '+signed(delta(r,f.growth))+' · Урожай +'+(harvest(r)+(r.built?.includes('mill')?8:0)+(r.upgraded?.includes('mill')?8:0)+(s.research.known.has('crop')?1:0)+(s.research.known.has('canal')&&r.river?2:0))+' · Потребление '+consumption(r)+'</div>'
 }
 export function supplies(root:HTMLElement,d:HTMLDialogElement,s:State,land:Region[]){
  const f=forecast(s,land)

--- a/treasury.ts
+++ b/treasury.ts
@@ -1,3 +1,4 @@
+import {bondPanel} from './bondPanel'
 import {housePanel} from './housePanel'
 import {academy} from './academy'
 import {supplies} from './supplies'
@@ -21,7 +22,7 @@
  icons.push('<path fill="#e6c96d" d="M15 31V21Q2 22 3 11Q12 11 15 18V12Q8 6 16 0Q24 6 17 12V18Q20 11 29 11Q28 22 17 21V31ZM13 12Q4 12 5 3Q12 3 13 12M19 12Q20 3 27 3Q28 12 19 12"/>','<g fill="#eab895"><circle cx="11" cy="9" r="6"/><circle cx="24" cy="12" r="4"/><path d="M1 29V25Q1 16 11 16Q21 16 21 25V29ZM22 19Q31 17 31 26V29H23Z"/></g>')
  const labels=['Казна','Стабильность','Военный ресурс','Пища','Поселенцы']
  let s=initial(),land:Region[]=[],tab=0
- const updateCouncil=culture==='fancesca'?housePanel(root,()=>s,()=>land,render):()=>{}
+ const updateCouncil=culture==='fancesca'?housePanel(root,()=>s,()=>land,render):bondPanel(root,()=>s,()=>land,render)
  const updateScience=academy(root,()=>s.research)
  const stats=labels.map((label,i)=>{
   const b=document.createElement('button')

--- a/verify-bonds.mjs
+++ b/verify-bonds.mjs
@@ -0,0 +1,18 @@
+import assert from 'node:assert/strict'
+import {decree,initial,advance,prepare} from './economy.ts'
+import {populate} from './population.ts'
+const region=()=>({owner:'throne',type:0,census:populate(()=>0,'throne')})
+const a=region(),b=region(),s=initial('throne'),c=a.census
+assert.equal(c.slaves,2400)
+assert(decree(initial(),a,'bond'))
+assert(!decree(s,a,'bond'));assert(decree(s,b,'bond'))
+assert.equal(c.total,12000);assert.equal(s.stability,55)
+assert(!decree(s,a,'rite'));assert(decree(s,b,'rite'));assert.equal(s.stability,67)
+assert.equal(c.total,11250);assert.equal(c.slaves,2650)
+a.project={kind:'mill',remaining:1}
+assert(!decree(s,a,'rush'));assert.deepEqual(a.built,['mill']);assert(decree(s,a,'rush'))
+assert.equal(c.groups.throne,10850);assert.equal(c.slaves,2250)
+s.food=60;assert(prepare(s,[a]));assert.equal(c.slaves,2250)
+for(let i=0;i<4;i++)advance(s,[a,b])
+assert(!decree(s,b,'rite'))
+console.log('Bonds OK')


```
