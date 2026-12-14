# Венец эпох · 0.13 · Технологии

Эпохи «Рассвет», «Средина», «Империя». Экономика открывает улучшения зданий, армия — новые отряды. Политика пока закрыта. Фанческа получила черепаший танк.

## Основание записи

Запись восстановлена по истории разработки и сравнению исходников. Предыдущая версия — 0.12.

Архив — Crown-0.13-source.zip

SHA-256 — `0554f9ade1b9bf507a6f9828feba425af15c45be8953032a3dddbf5200153efc`

## Изменённые файлы

- academy.ts — добавлен
- army.ts — изменён
- atlas.css — изменён
- atlas.ts — изменён
- buildings.ts — изменён
- combat.ts — изменён
- construction.ts — изменён
- economy.ts — изменён
- main.ts — изменён
- menu.html — изменён
- research.ts — добавлен
- supplies.ts — изменён
- treasury.ts — изменён
- verify-combat.mjs — изменён
- verify-research.mjs — добавлен

## Изменения кода

Сравнение файлов TypeScript, CSS, HTML, сборки и проверок. Изображения и зависимости исключены.

```diff
--- a/academy.ts
+++ b/academy.ts
@@ -0,0 +1,28 @@
+import {ages,branches,era,count,catalogue,byId,choose,remaining,lock,type Studies} from './research'
+export function academy(root:HTMLElement,get:()=>Studies){
+ const d=document.createElement('dialog'),button=document.createElement('button')
+ d.id='academy';button.id='research'
+ root.append(d);root.querySelector('#commands')!.append(button)
+ let branch=0
+ function update(){
+  const s=get()
+  button.textContent='Технологии'+(s.active?' · '+remaining(s,byId(s.active)):s.completed?' ✓':'')
+  button.title=s.active?byId(s.active).title:s.completed?'Изучено · '+byId(s.completed).title:'Выберите исследование'
+ }
+ function show(){
+  const s=get(),age=era(s)
+  d.innerHTML='<div class="academyTop"><div><small>Эпоха · '+ages[age]+'</small><h2>Технологии</h2></div><button data-dismiss aria-label="Закрыть">×</button></div>'+
+   '<div class="studyStatus">'+(s.active?'Изучается · '+byId(s.active).title+' · Осталось ходов — '+remaining(s,byId(s.active)):s.completed?'Изучено · '+byId(s.completed).title+'. Выберите следующее исследование.':'Выберите исследование. При смене темы прогресс сохраняется.')+'</div>'+
+   '<div class="branches">'+branches.map((n,i)=>'<button data-branch="'+i+'" aria-pressed="'+(i===branch)+'">'+n+'</button>').join('')+'</div>'+
+   (branch===1?'<section class="later"><h3>Политика</h3><p>Исследования дипломатии и управления фракцией пока недоступны.</p></section>':
+   '<div class="eras">'+ages.map((name,i)=>'<section><h3>'+name+'</h3><small>'+count(s,i)+' изучено'+(i<2?' · 4 для перехода':'')+'</small>'+
+   catalogue.filter(t=>t.branch===branch&&t.era===i&&(!t.culture||t.culture===s.culture)).map(t=>{
+    const why=lock(s,t),active=s.active===t.id
+    return '<button class="topic '+(active?'active':s.known.has(t.id)?'known':'')+'" data-tech="'+t.id+'" '+(why||active?'disabled':'')+'><b>'+t.title+'</b>'+(t.culture?'<small>◆ Фанческа</small>':'')+'<span>'+t.desc+'</span><em>'+(why||(active?'В работе · ':'Изучить · ')+remaining(s,t)+' х.')+'</em></button>'
+   }).join('')+'</section>').join('')+'</div><p>Для перехода нужны 4 открытия из 6 в текущей эпохе. Учитываются обе действующие ветви.</p>')
+  d.querySelectorAll<HTMLButtonElement>('[data-branch]').forEach(b=>b.onclick=()=>{branch=Number(b.dataset.branch);show()})
+  d.querySelectorAll<HTMLButtonElement>('[data-tech]').forEach(b=>b.onclick=()=>{choose(s,b.dataset.tech!);update();show()})
+ }
+ button.onclick=()=>{const s=get();branch=s.active?byId(s.active).branch:0;show();d.showModal()}
+ return update
+}

--- a/army.ts
+++ b/army.ts
@@ -1,5 +1,6 @@
+import {byId,era} from './research'
 import {scoutPrice,scoutCost} from './scout'
-import {army,units,total,hire,encounter,resolve,finish,type Battle} from './combat'
+import {strength,duel,army,units,total,hire,encounter,resolve,finish,type Battle} from './combat'
 import type {State} from './economy'
 export function armyMenu(root:HTMLElement,get:()=>State,refresh:()=>void,hasScout:()=>boolean,recruit:()=>boolean,openScout:()=>void,origin:()=>import("./world").Region){
  const panel=document.createElement('dialog')
@@ -26,13 +27,14 @@
   panel.innerHTML=title(hiring?'Найм · '+r.name:'Армия Фанчески')+tabs+gold(s)+
   '<div class="summary">Отряды '+n+' / 12 · Победы по контрактам '+a.wins+'</div>'+
   (hiring?'<small>Пища '+s.food+' · Жители '+r.census?.total+' · Поселенцы '+s.settlers+' / 3</small>'+settlers+scoutRow+units.map((u,i)=>{
-   const reason=n>=12?'Армия заполнена':s.gold<u.price?'Мало золота':s.reserve<u.cost?'Мало резерва':''
-   return '<div class="unit"><i>'+u.symbol+'</i><div><b>'+u.name+' × '+a.counts[i]+'</b><small>'+['Побеждают кавалерию','Побеждают копейщиков','Побеждает аркебузиров'][i]+'</small></div><div class="price">'+u.price+' золота<small>'+u.cost+' резерва</small></div><button data-hire="'+i+'" '+(reason?'disabled':'')+'>'+(reason||'Нанять')+'</button></div>'
-  }).join(''):'<div class="counts">'+units.map((u,i)=>'<div>'+u.symbol+' '+u.name+' × '+a.counts[i]+'</div>').join('')+'</div>'+
+   const locked=u.need&&!s.research.known.has(u.need)
+   const reason=locked?'Закрыто':n>=12?'Армия заполнена':s.gold<u.price?'Мало золота':s.reserve<u.cost?'Мало резерва':''
+   return '<div class="unit"><i>'+u.symbol+'</i><div><b>'+u.name+' × '+a.counts[i]+'</b><small>'+(i===5?'Особое · ':'')+'Сила '+strength(i,s.research)+' · '+(locked?'Нужно: '+byId(u.need).title:'+6 против: '+u.beats.map(j=>units[j].name).join(', '))+'</small></div><div class="price">'+u.price+' золота<small>'+u.cost+' резерва</small></div><button data-hire="'+i+'" '+(reason?'disabled':'')+'>'+(reason||'Нанять')+'</button></div>'
+  }).join(''):'<div class="counts">'+units.map((u,i)=>'<div>'+u.symbol+' '+u.name+' × '+a.counts[i]+(n>=12&&a.counts[i]?'<button data-release="'+i+'">Распустить один</button>':'')+'</div>').join('')+'</div>'+
   '<div class="modes"><section><h3>Учебный бой</h3><p>Текущий состав армии. Без наград и потерь.</p><button data-do="practice" '+(!n?'disabled':'')+'>Тренировка</button></section>'+
   '<section><h3>Контракт республики</h3><p>Победа приносит 45 золота. Потери сохраняются. Один бой за ход.</p><button data-do="contract" '+(!n||a.last===s.turn?'disabled':'')+'>'+(a.last===s.turn?'Доступно со следующего хода':'Принять контракт')+'</button></section></div>'+
   (!n?'<p>Для боя наймите хотя бы один отряд.</p>':'')+
-  '<small>Противник выставляет по два отряда каждого типа. Расстановка открыта.</small>')
+  '<small>У противника 6 отрядов. Их состав и сила зависят от эпохи.</small>')
  }
  const unit=(i:number)=>i<0?'Пусто':units[i].symbol+' '+units[i].name
  function field(b:Battle){
@@ -43,11 +45,11 @@
    '<div class="morale"><div>Фанческа · '+total(b.own)+' отр.<br>Дух '+b.morale[0]+' / 6</div><div>Соперник · '+total(b.enemy)+' отр.<br>Дух '+b.morale[1]+' / 6</div></div>'+
    (b.result?'<div class="result"><h2>'+b.result+'</h2>Выбыло отрядов у Фанчески — '+losses+', у соперника — '+(6-total(b.enemy))+'.<p>'+(b.training?'Учебные потери отменены.':b.result==='Победа'?'В казну поступило 45 золота.':'Контракт завершён без награды.')+'</p><button data-do="return">К армии</button></div>':
    '<div class="lanes">'+['Левый фланг','Центр','Правый фланг'].map((name,i)=>
-    '<div><small>'+name+' · '+(i===1?2:1)+'</small><div class="enemy">'+unit(b.right[i])+'</div><label>Ваш отряд<select aria-label="'+name+'" data-lane="'+i+'">'+[-1,0,1,2].filter(j=>j<0||b.own[j]).map(j=>'<option value="'+j+'" '+(left[i]===j?'selected':'')+'>'+(j<0?'Пусто':units[j].name)+'</option>').join('')+'</select></label></div>').join('')+'</div>'+
+    '<div><small>'+name+' · '+(i===1?2:1)+'</small><div class="enemy">'+unit(b.right[i])+'</div><label>Ваш отряд<select aria-label="'+name+'" data-lane="'+i+'">'+[-1,...units.map((_,i)=>i)].filter(j=>j<0||b.own[j]).map(j=>'<option value="'+j+'" '+(left[i]===j?'selected':'')+'>'+(j<0?'Пусто':units[j].name)+'</option>').join('')+'</select></label><small>'+['Уступаем','Ничья','Побеждаем'][1+duel(left[i],b.right[i],b.science)]+'</small></div>').join('')+'</div>'+
    '<div class="summary">'+units.map((u,i)=>u.name+' × '+b.own[i]).join(' · ')+'</div>'+
    '<button data-do="round">Разыграть раунд</button>')+
    '<div class="history" aria-live="polite">'+b.history.map(t=>'<div>'+t+'</div>').join('')+'</div>'+
-   '<details><summary>Правила боя</summary><p>Копейщики побеждают кавалерию, кавалерия — аркебузиров, аркебузиры — копейщиков. Одинаковые отряды играют вничью.</p><p>Выберите отряды в списках. Если все отряды выбранного типа заняты, они поменяются местами. Противник меняет расстановку каждый раунд.</p><p>Проигравший теряет отряд и 1 пункт духа на фланге или 2 в центре. Пустой участок против занятого теряет только дух. При нулевом духе или отсутствии отрядов армия проигрывает. После пяти раундов побеждает сторона с большим духом. При равенстве — ничья.</p></details>'
+   '<details><summary>Правила боя</summary><p>Побеждает большая сила. Базовая сила соперника — '+(5+era(b.science))+'. Обе стороны получают +6 за преимущество типа. Равенство даёт ничью.</p><p>'+units.map((u,i)=>u.name+' ('+strength(i,b.science)+') → '+u.beats.map(j=>units[j].name).join(', ')).join('<br>')+'.</p><p>Выберите отряды в списках. Если все отряды выбранного типа заняты, они поменяются местами. Противник меняет расстановку каждый раунд.</p><p>Проигравший теряет отряд и 1 пункт духа на фланге или 2 в центре. Пустой участок против занятого теряет только дух. При нулевом духе или отсутствии отрядов армия проигрывает. После пяти раундов побеждает сторона с большим духом. При равенстве — ничья.</p></details>'
  }
  function close(){
   if(battle&&!battle.result&&!battle.training){
@@ -78,12 +80,18 @@
    if(!hasScout()&&!recruit())return
    update();panel.close();openScout();return
   }
+  if(el.dataset.release!==undefined){
+   const i=Number(el.dataset.release)
+   panel.innerHTML=title('Роспуск отряда')+'<p>'+units[i].name+' · Освободить одно место без возврата ресурсов?</p><button data-confirm="'+i+'">Распустить</button><button data-do="roster">Назад</button>'
+   return
+  }
+  if(el.dataset.confirm!==undefined){a.counts[Number(el.dataset.confirm)]--;update();roster();return}
   if(action==='close'){close();return}
   if(action==='return'){battle=undefined;roster();return}
   if(el.dataset.hire!==undefined){
    hire(a,get(),Number(el.dataset.hire));update();roster(true);return
   }
-  if(action==='practice'||action==='contract')battle=encounter(a,action==='practice')
+  if(action==='practice'||action==='contract')battle=encounter(a,action==='practice',get().research)
   if(!battle)return
   if(action==='round'){resolve(battle);finish(battle,a,get());update()}
   field(battle)

--- a/atlas.css
+++ b/atlas.css
@@ -245,3 +245,42 @@
 #atlas article.dispatch .provinceName,#atlas article.dispatch .wagon{pointer-events:none;opacity:.6}
 #atlas article.dispatch canvas{cursor:crosshair}
 @media(min-width:701px) and (max-width:900px){#atlas header strong{display:flex;font-size:16px}}
+#atlas #academy{width:min(960px,96vw);max-height:94dvh;padding:0 20px 12px;background:linear-gradient(130deg,#19393b,#09181e);font-size:17px}
+.academyTop,.branches{display:flex;align-items:center;justify-content:space-between}
+.academyTop{padding:14px 0 6px;text-align:left}
+.academyTop h2{margin:0}
+#academy small{color:#dac69c;font-size:15px}
+.studyStatus{color:#f8d99c;margin-bottom:10px}
+#atlas #academy .branches button{flex:1}
+#atlas #academy [aria-pressed=true]{background:#79382d}
+#academy .eras{display:grid;grid-template-columns:repeat(3,1fr);gap:14px}
+#academy h3{font:28px Royal;color:#ffe1a4;margin:10px 0 0}
+#atlas #academy .topic{display:flex;flex-direction:column;width:100%;text-align:left;align-items:start;margin-top:9px;min-height:116px;padding:10px 13px;gap:4px;border-color:#b99a62;background:#122d32}
+#atlas #academy .topic:hover:enabled{background:#225054}
+#atlas #academy .topic:disabled{cursor:default;background:#0b2025;border-color:#58605a;color:#d1c8b6}
+#atlas #academy .topic.active{background:#533127;border-color:#edbc73;color:#ffe4aa}
+#atlas #academy .topic.known{border-color:#72a78b;background:#153933;color:#bcf0cb}
+#atlas #academy .topic span{font-size:15px;display:block;color:#e1ded2;text-wrap:balance}
+#academy .topic em{font-style:normal;font-size:15px;margin-top:auto;color:#edc184}
+#academy .topic small{color:#f5ae8f}
+#academy p{font-size:15px;color:#dfd6c3;margin:12px 0}
+#atlas #research{background:#253b38}
+#atlas #army .unit small{font-size:14px}
+#atlas .lanes select{max-width:100%}
+@media(max-width:700px){
+#academy .eras{grid-template-columns:1fr}
+#atlas #academy .topic{min-height:0}
+#atlas #academy .branches button{padding:6px 2px}
+#atlas #commands{display:grid;grid-template-columns:1fr 1fr;gap:4px}
+#atlas #commands select{max-width:100%;min-width:0}
+#atlas #commands button{width:100%}
+}
+@media(min-width:701px) and (max-height:740px){
+#atlas #academy{padding:0 14px 6px}
+.academyTop{padding:5px 0}
+.academyTop h2{font-size:27px}
+#academy h3{font-size:24px;margin:3px 0 0}
+#atlas #academy .topic{min-height:98px;margin-top:5px;gap:2px;padding:5px 9px}
+#academy p{margin:5px 0}
+}
+#atlas #army .counts button{padding:3px 7px;font-size:14px}

--- a/atlas.ts
+++ b/atlas.ts
@@ -114,7 +114,7 @@
  root.innerHTML='<header><button id="back">‹ Меню</button><strong>Венец эпох</strong><output>Карта мира</output><button id="again">↻ Другая карта</button></header><div id="commands"><select aria-label="Провинция"></select><button id="hire">Найм</button></div><article><canvas></canvas><aside><button aria-label="Приблизить">+</button><button aria-label="Отдалить">−</button><button aria-label="Вся карта">⌖</button></aside></article><nav></nav>'
  document.body.append(root)
  let current:Region
- const bank=treasury(root,()=>current)
+ const bank=treasury(root,()=>current,faction.cultureId)
  const selector=root.querySelector('select')!
  function local(r:Region){
   current=r;selector.replaceChildren()

--- a/buildings.ts
+++ b/buildings.ts
@@ -1,3 +1,4 @@
+import {byId,type Studies} from './research.ts'
 import type {Region} from './world'
 export const plans={
  mill:{title:'Мельница',price:40,time:2,effect:{food:8}},
@@ -10,32 +11,40 @@
 }
 export type Kind=keyof typeof plans
 export const kinds=Object.keys(plans) as Kind[]
-export type Construction={built?:Kind[],project?:{kind:Kind,remaining:number}}
-export function reason(r:Region,k:Kind,gold:number){
+export type Construction={built?:Kind[],upgraded?:Kind[],project?:{kind:Kind,remaining:number,upgrade?:boolean}}
+export const requires:Record<Kind,string>={mill:'wheel',market:'guild',farm:'estate',barracks:'drill',hall:'palace',depot:'levy',harbour:'ports'}
+export function quote(r:Construction,k:Kind){
+ const plan=plans[k],upgrade=!!r.built?.includes(k)
+ return {upgrade,price:upgrade?Math.ceil(plan.price*1.5):plan.price,time:plan.time+(upgrade?1:0)}
+}
+export function reason(r:Region,k:Kind,gold:number,science?:Studies){
  if(!r.owner||r.type===5)return 'Недоступно'
- if(r.built?.includes(k))return 'Построено'
+ if(r.upgraded?.includes(k))return 'Максимум'
  if(r.project?.kind===k)return 'Строится'
  if(k==='harbour'&&!r.coastal)return 'Только на побережье'
  if(r.project)return 'Стройка занята'
- if(gold<plans[k].price)return 'Мало золота'
+ if(r.built?.includes(k)&&!science?.known.has(requires[k]))return 'Нужна технология'
+ if(gold<quote(r,k).price)return 'Мало золота'
  return ''
 }
-export function begin(r:Region,k:Kind,s:{gold:number}){
- if(reason(r,k,s.gold))return false
- s.gold-=plans[k].price
- r.project={kind:k,remaining:plans[k].time}
+export function begin(r:Region,k:Kind,s:{gold:number,research?:Studies}){
+ if(reason(r,k,s.gold,s.research))return false
+ const q=quote(r,k)
+ s.gold-=q.price
+ r.project={kind:k,remaining:q.time,upgrade:q.upgrade}
  return true
 }
 export function buildTurn(r:Construction){
  const p=r.project
  if(!p||--p.remaining>0)return
- ;(r.built??=[]).push(p.kind)
+ if(p.upgrade)(r.upgraded??=[]).push(p.kind)
+ else (r.built??=[]).push(p.kind)
  delete r.project
  return p.kind
 }
 export function bonuses(land:Construction[]){
  const sum={food:0,gold:0,stability:0,recruits:0,capacity:0}
- for(const r of land)for(const k of r.built??[]){
+ for(const r of land)for(const k of [...(r.built??[]),...(r.upgraded??[])]){
   const effect:Partial<typeof sum>=plans[k].effect
   for(const key of Object.keys(sum) as (keyof typeof sum)[])sum[key]+=effect[key]??0
  }

--- a/combat.ts
+++ b/combat.ts
@@ -1,14 +1,19 @@
+import {studies,era,type Studies} from './research.ts'
 export const units=[
- {name:'Копейщики',symbol:'♜',price:20,cost:8,beats:2},
- {name:'Аркебузиры',symbol:'✦',price:30,cost:7,beats:0},
- {name:'Кавалерия',symbol:'♞',price:40,cost:10,beats:1}
+ {name:'Копейщики',symbol:'♜',price:20,cost:8,power:7,beats:[3],need:''},
+ {name:'Мечники',symbol:'♠',price:30,cost:7,power:7,beats:[0],need:''},
+ {name:'Артиллерия',symbol:'◉',price:65,cost:14,power:5,beats:[0,1,5],need:'foundry'},
+ {name:'Кавалерия',symbol:'♞',price:40,cost:10,power:5,beats:[1,2,4],need:''},
+ {name:'Маги',symbol:'✦',price:35,cost:6,power:2,beats:[0,1,5],need:'runes'},
+ {name:'Черепаший танк',symbol:'⬢',price:220,cost:45,power:10,beats:[3],need:'turtle'}
 ]
-export function army(){return {counts:[3,2,1],last:0,wins:0}}
+export const strength=(i:number,s:Studies)=>units[i].power+Number(i===0&&s.known.has('pike')||i===1&&s.known.has('steel'))+(i===3&&s.known.has('stud')?2:0)
+export function army(){return {counts:[3,2,0,1,0,0],last:0,wins:0}}
 export type Army=ReturnType<typeof army>
 export const total=(arr:number[])=>arr.reduce((s,n)=>s+n,0)
-export function hire(a:Army,s:{gold:number,reserve:number},i:number){
+export function hire(a:Army,s:{gold:number,reserve:number,research?:Studies},i:number){
  const u=units[i]
- if(total(a.counts)>=12||s.gold<u.price||s.reserve<u.cost)return false
+ if(!u||(u.need&&!s.research?.known.has(u.need))||total(a.counts)>=12||s.gold<u.price||s.reserve<u.cost)return false
  s.gold-=u.price;s.reserve-=u.cost;a.counts[i]++
  return true
 }
@@ -16,23 +21,23 @@
  const pool=counts.flatMap((n,i)=>Array(n).fill(i) as number[])
  return Array.from({length:3},()=>pool.length?pool.splice(Math.floor(random()*pool.length),1)[0]:-1)
 }
-export function encounter(a:Army,training:boolean){
- const enemy=[2,2,2]
- return {training,round:1,morale:[6,6],initial:[...a.counts],own:[...a.counts],enemy,
+export function encounter(a:Army,training:boolean,science=studies()){
+ const enemy=[[2,2,0,2,0,0],[2,1,1,1,1,0],[1,1,2,1,1,0]][era(science)]
+ return {science,training,round:1,morale:[6,6],initial:[...a.counts],own:[...a.counts],enemy,
   left:deploy(a.counts),right:deploy(enemy),result:'',history:[] as string[]}
 }
 export type Battle=ReturnType<typeof encounter>
-export function duel(a:number,b:number){
- if(a===b)return 0
- if(a===-1)return -1
- if(b===-1)return 1
- return units[a].beats===b?1:-1
+export function duel(a:number,b:number,s=studies()){
+ if(a<0||b<0)return Math.sign(a-b)
+ const player=strength(a,s)+(units[a].beats.includes(b)?6:0)
+ const rival=5+era(s)+(units[b].beats.includes(a)?6:0)
+ return Math.sign(player-rival)
 }
 export function resolve(b:Battle){
  if(b.result)return
  const delta=[0,0]
  const lanes=b.left.map((a,i)=>{
-  const e=b.right[i],v=duel(a,e)
+  const e=b.right[i],v=duel(a,e,b.science)
   if(v===0)return 'ничья'
   const loser=v>0?1:0
   delta[loser]+=i===1?2:1

--- a/construction.ts
+++ b/construction.ts
@@ -1,4 +1,5 @@
-import {plans,kinds,reason,begin,type Kind} from './buildings'
+import {byId} from './research'
+import {requires,quote,plans,kinds,reason,begin,type Kind} from './buildings'
 import type {Region} from './world'
 import type {Style} from './architecture'
 import type {treasury} from './treasury'
@@ -35,11 +36,11 @@
   const s=bank.state(),p=r.project
   menu.innerHTML='<div class="cityHead"><div><small>Строительство · Ход '+s.turn+'</small><h2>'+r.name+'</h2></div><button aria-label="Закрыть" id="leaveCity">×</button></div>'+
    '<div class="cityStats">Казна <b>'+s.gold+'</b> · Построено <b>'+(r.built?.length??0)+' / '+(kinds.length-(r.coastal?0:1))+'</b></div>'+
-   (p?'<div class="project">'+style.names[p.kind]+' · Осталось ходов — '+p.remaining+'<progress max="'+plans[p.kind].time+'" value="'+(plans[p.kind].time-p.remaining)+'"></progress></div>':'<p>Можно строить одно здание за раз. Золото списывается сразу.</p>')+
+   (p?'<div class="project">'+style.names[p.kind]+' · Осталось ходов — '+p.remaining+'<progress max="'+quote(r,p.kind).time+'" value="'+(quote(r,p.kind).time-p.remaining)+'"></progress></div>':'<p>Можно строить одно здание за раз. Золото списывается сразу.</p>')+
    '<div class="catalogue">'+kinds.map(k=>{
-    const plan=plans[k],disabled=reason(r,k,s.gold)
+    const plan=plans[k],q=quote(r,k),max=r.upgraded?.includes(k),disabled=reason(r,k,s.gold,s.research)
     const effects=Object.entries(plan.effect).map(([id,n])=>'+'+n+' '+({food:'пищи за ход',gold:'золота за ход',stability:'п. к местной стабильности',recruits:'к пополнению за ход',capacity:'к пределу резерва'}[id])).join(' · ')
-    return '<section><div class="buildingTitle"><svg viewBox="0 0 48 48" aria-hidden="true"><path fill="currentColor" fill-rule="evenodd" d="'+style.icons[k]+'"/></svg><div><small>'+plan.title+'</small><b>'+style.names[k]+'</b></div></div><p>'+effects+'</p><div class="buy"><small>'+plan.price+' зол. · '+plan.time+' х.</small><button data-build="'+k+'" '+(disabled?'disabled':'')+'>'+(disabled||'Построить')+'</button></div></section>'
+    return '<section><div class="buildingTitle"><svg viewBox="0 0 48 48" aria-hidden="true"><path fill="currentColor" fill-rule="evenodd" d="'+style.icons[k]+'"/></svg><div><small>'+plan.title+'</small><b>'+style.names[k]+(max?' II':q.upgrade?' I':'')+'</b></div></div><p>'+(max?'Бонус ×2 · ':q.upgrade?'Уровень II добавит ещё ':'')+effects+'</p>'+(disabled==='Нужна технология'?'<small>Нужно · '+byId(requires[k]).title+'</small>':'')+'<div class="buy"><small>'+(max?'Уровень II':q.price+' зол. · '+q.time+' х.')+'</small><button data-build="'+k+'" '+(disabled?'disabled':'')+'>'+(disabled||(q.upgrade?'Улучшить':'Построить'))+'</button></div></section>'
    }).join('')+'</div><button id="toAtlas">К карте</button>'
   menu.querySelectorAll<HTMLButtonElement>('[data-build]').forEach(b=>b.onclick=()=>{
    if(begin(r,b.dataset.build as Kind,s)){bank.render();update();show(r)}

--- a/economy.ts
+++ b/economy.ts
@@ -1,8 +1,9 @@
+import {studies,study} from './research.ts'
 import type {Caravan} from './expansion'
 import {bonuses,buildTurn} from './buildings.ts'
 import type {Region} from './world'
 export const rates=['Низкие','Обычные','Высокие']
-export function initial(){return {turn:1,gold:100,stability:70,reserve:30,tax:1,food:30,serial:0,units:[] as Caravan[],get settlers(){return this.units.length}}}
+export function initial(culture="fancesca"){return {research:studies(culture),turn:1,gold:100,stability:70,reserve:30,tax:1,food:30,serial:0,units:[] as Caravan[],get settlers(){return this.units.length}}}
 export type State=ReturnType<typeof initial>
 export const citizens=(r:Region)=>r.census?.total??20000
 export const harvest=(r:Region)=>([5,3,1,3,2,0][r.type]??5)+(r.river?1:0)
@@ -11,24 +12,28 @@
 export function forecast(s:State,land:Region[]){
  const buildings=bonuses(land),n=land.length
  const sum=(fn:(r:Region)=>number)=>land.reduce((v,r)=>v+fn(r),0)
+ const knows=(id:string)=>s.research.known.has(id)
+ const innovation=(knows('coin')?3:0)+(knows('bank')?2*land.filter(r=>r.built?.includes('market')).length:0)+(knows('exchange')?5*land.filter(r=>r.built?.includes('harbour')).length:0)
+ const crops=knows('crop')?n:0
+ const training=(knows('roll')?2:0)+(knows('levy')?3:0)
  const scale=sum(productive)
  const base=Math.round(10*scale),sea=Math.round(sum(r=>r.coastal?4*productive(r):0)),river=Math.round(sum(r=>r.river?2*productive(r):0))
  const taxes=Math.round((s.tax-1)*4*scale)
  const adjustment=Math.round(Math.floor((s.stability-60)/10)*scale)
- const income=Math.max(1,base+sea+river+taxes+adjustment+buildings.gold)
+ const income=Math.max(1,base+sea+river+taxes+adjustment+buildings.gold+innovation)
  const fields=sum(harvest),eaten=sum(consumption),delivery=4*(n-1)+Math.max(0,n-4)
- const foodBalance=8+fields+buildings.food-eaten-delivery-s.settlers
+ const foodBalance=8+fields+crops+buildings.food-eaten-delivery-s.settlers
  const storage=80+20*(n-1),shortage=Math.max(0,-s.food-foodBalance)
  const nextFood=Math.min(storage,Math.max(0,s.food+foodBalance))
  const sprawl=Math.min(55,6*(n-1)),civic=Math.round(buildings.stability/n)
  const famine=shortage?20:0
  const target=Math.min(100,Math.max(0,[100,80,40][s.tax]+civic-sprawl-famine))
  const change=Math.max(-4,Math.min(4,target-s.stability))
- const cap=Math.round(100*scale)+buildings.capacity
- const recruits=Math.round(scale*(s.stability>=80?6:s.stability>=60?5:3))+buildings.recruits
+ const cap=Math.round(100*scale)+buildings.capacity+(knows('drill')?30:0)
+ const recruits=Math.round(scale*(s.stability>=80?6:s.stability>=60?5:3))+buildings.recruits+training
  const growth=shortage?-Math.min(.03,.005+shortage/(eaten+delivery+1)*.04):
   Math.max(0,(s.stability-30)/5000)*(foodBalance>0?1:foodBalance===0?0:.25)
- return {buildings,base,sea,river,taxes,adjustment,income,target,change,cap,recruits,gain:Math.min(recruits,Math.max(0,cap-s.reserve)),fields,eaten,delivery,foodBalance,storage,shortage,nextFood,sprawl,civic,famine,growth}
+ return {innovation,crops,training,buildings,base,sea,river,taxes,adjustment,income,target,change,cap,recruits,gain:Math.min(recruits,Math.max(0,cap-s.reserve)),fields,eaten,delivery,foodBalance,storage,shortage,nextFood,sprawl,civic,famine,growth}
 }
 export function delta(r:Region,growth:number){
  return Math.max(100-citizens(r),Math.round(citizens(r)*growth))
@@ -55,6 +60,7 @@
 export function advance(s:State,land:Region[]){
  const f=forecast(s,land)
  for(const r of land)if(r.census)resize(r,citizens(r)+delta(r,f.growth))
+ study(s.research)
  s.food=f.nextFood;s.gold+=f.income;s.reserve+=f.gain;s.stability+=f.change;s.turn++
  return land.map(r=>buildTurn(r))
 }

--- a/main.ts
+++ b/main.ts
@@ -50,7 +50,7 @@
  }
  modal.querySelector('h2')!.textContent=button.textContent
  const section=modal.querySelector('section')!
- section.textContent=['В этой версии доступно только главное меню.','Нет сохранённых партий.','','Венец эпох · 0.12\nПошаговая фэнтезийная 4X-стратегия.'][i]
+ section.textContent=['В этой версии доступно только главное меню.','Нет сохранённых партий.','','Венец эпох · 0.13\nПошаговая фэнтезийная 4X-стратегия.'][i]
  section.style.whiteSpace='pre-line'
  if(i===2){
  const label=document.createElement('label'),input=document.createElement('input')

--- a/menu.html
+++ b/menu.html
@@ -22,6 +22,6 @@
 <svg viewBox="0 0 340 90" fill="none" stroke="currentColor"><defs><g id="wing"><path d="M130 64H20l-9 -3 9 -3 9 3 90 0 -13 -6 22 3M133 70l-44 0 -12 -3M105 51l-13 -4 6 6z"/><path d="M144 59L119 25l32 21 -5 -22 18 22 -9 13z" fill="currentColor"/></g></defs><use href="#wing"/><use href="#wing" transform="translate(340) scale(-1 1)"/><circle cx="170" cy="48" r="34"/><path d="M170 0l9 37 -9 20 -9 -20zM143 63h54v4h-54zM145 71h50l-25 8z" fill="currentColor"/><path d="M170 22l3 14 -3 8 -3 -8z" fill="#173339" stroke="none"/></svg>
 <h1>ВЕНЕЦ<span>ЭПОХ</span></h1><div class="divider">◆</div>
 <button class="primary">Новая игра</button><button>Загрузить игру</button><button>Настройки</button><button>Об игре</button>
-</main><footer>v0.12</footer>
+</main><footer>v0.13</footer>
 <dialog><h2></h2><section></section><button type="button" data-dismiss>Назад</button></dialog>
 <script>GAMECODE</script></html>

--- a/research.ts
+++ b/research.ts
@@ -0,0 +1,50 @@
+export const ages=['Рассвет','Средина','Империя']
+export const branches=['Экономика','Политика','Армия']
+type Tech={id:string,title:string,desc:string,era:number,branch:number,need:string,culture?:string}
+const tech=(id:string,title:string,desc:string,era:number,branch:number,need='',culture?:string):Tech=>({id,title,desc,era,branch,need,culture})
+export const catalogue=[
+ tech('crop','Севооборот','+1 пищи с каждой провинции.',0,0),
+ tech('coin','Единая монета','+3 золота за ход.',0,0),
+ tech('wheel','Водяное колесо','Открывает мельницу II уровня.',0,0,'crop'),
+ tech('roll','Полковые списки','+2 к пополнению резерва за ход.',0,2),
+ tech('steel','Цеха оружейников','+1 к силе мечников.',0,2),
+ tech('pike','Пики золотой лилии','+1 к силе копейщиков.',0,2,'roll','fancesca'),
+ tech('guild','Купеческие гильдии','Открывает рынок II уровня.',1,0,'coin'),
+ tech('estate','Землемерие','Открывает поместье II уровня.',1,0,'crop'),
+ tech('bank','Банки Фанчески','+2 золота за каждую провинцию с рынком.',1,0,'guild','fancesca'),
+ tech('foundry','Литейные дворы','Открывает артиллерию.',1,2,'steel'),
+ tech('runes','Начертание рун','Открывает магов.',1,2,'roll'),
+ tech('drill','Постоянные полки','+30 к пределу резерва. Открывает казармы II уровня.',1,2,'roll'),
+ tech('ports','Морские консорциумы','Открывает порт II уровня.',2,0,'guild'),
+ tech('palace','Городское зодчество','Открывает ратушу II уровня.',2,0,'estate'),
+ tech('exchange','Биржа золотой лилии','+5 золота с каждого порта.',2,0,'bank','fancesca'),
+ tech('levy','Всеобщий сбор','+3 к пополнению за ход. Открывает сборный двор II уровня.',2,2,'drill'),
+ tech('stud','Имперские конюшни','+2 к силе кавалерии.',2,2,'drill'),
+ tech('turtle','Проект «Черепаха»','Открывает особый отряд — черепаший танк.',2,2,'foundry','fancesca')
+]
+export const byId=(id:string)=>catalogue.find(t=>t.id===id)!
+export function studies(culture='fancesca'){
+ return {culture,known:new Set<string>(),progress:{} as Record<string,number>,active:'',completed:''}
+}
+export type Studies=ReturnType<typeof studies>
+export const count=(s:Studies,era:number)=>catalogue.filter(t=>t.era===era&&s.known.has(t.id)).length
+export const era=(s:Studies)=>count(s,0)<4?0:count(s,1)<4?1:2
+export const remaining=(s:Studies,t:Tech)=>t.era+2-(s.progress[t.id]||0)
+export function lock(s:Studies,t:Tech){
+ if(t.culture&&t.culture!==s.culture)return 'Другая культура'
+ if(s.known.has(t.id))return 'Изучено'
+ if(t.era>era(s))return 'Нужна эпоха «'+ages[t.era]+'»'
+ if(t.need&&!s.known.has(t.need))return 'Нужно · '+byId(t.need).title
+ return ''
+}
+export function choose(s:Studies,id:string){
+ const t=byId(id)
+ if(!t||lock(s,t))return false
+ s.active=id;s.completed='';return true
+}
+export function study(s:Studies){
+ if(!s.active)return
+ const t=byId(s.active)
+ s.progress[t.id]=(s.progress[t.id]||0)+1
+ if(!remaining(s,t)){s.known.add(t.id);s.completed=t.id;s.active=''}
+}

--- a/supplies.ts
+++ b/supplies.ts
@@ -3,7 +3,7 @@
 export const signed=(n:number)=>n>0?'+'+n:String(n)
 export function localInfo(s:State,land:Region[],r:Region){
  const f=forecast(s,land)
- return '<div class="localFood">За ход · Население '+signed(delta(r,f.growth))+' · Урожай +'+(harvest(r)+(r.built?.includes('mill')?8:0))+' · Потребление '+consumption(r)+'</div>'
+ return '<div class="localFood">За ход · Население '+signed(delta(r,f.growth))+' · Урожай +'+(harvest(r)+(r.built?.includes('mill')?8:0)+(r.upgraded?.includes('mill')?8:0)+(s.research.known.has('crop')?1:0))+' · Потребление '+consumption(r)+'</div>'
 }
 export function supplies(root:HTMLElement,d:HTMLDialogElement,s:State,land:Region[]){
  const f=forecast(s,land)
@@ -11,7 +11,7 @@
  const growth=land.reduce((sum,r)=>sum+delta(r,f.growth),0)
 
  d.innerHTML='<h2>'+ 'Пища' +'</h2>'+
- rows([['Запас',s.food+' / '+f.storage],['Снабжение столицы','+8'],['Урожай провинций',signed(f.fields)],['Мельницы',signed(f.buildings.food)],['Питание жителей',-f.eaten],['Доставка по стране',-f.delivery],['Поселенцы',-s.settlers],['Баланс за ход',signed(f.foodBalance)],['Запас на следующий ход',f.nextFood],['Изменение населения',signed(growth)]])+
+ rows([['Запас',s.food+' / '+f.storage],['Снабжение столицы','+8'],['Урожай провинций',signed(f.fields)],['Технологии',signed(f.crops)],['Мельницы',signed(f.buildings.food)],['Питание жителей',-f.eaten],['Доставка по стране',-f.delivery],['Поселенцы',-s.settlers],['Баланс за ход',signed(f.foodBalance)],['Запас на следующий ход',f.nextFood],['Изменение населения',signed(growth)]])+
  '<p>'+(f.shortage?'Голод! Не хватает '+f.shortage+' ед. пищи. Население сокращается, цель стабильности снижена на 20 пунктов.':f.foodBalance<0?'Недостающее продовольствие берётся из запасов. Рост замедлен.':f.nextFood===f.storage?'Склады заполнены. Излишки не накапливаются.':'Пища поступает в общий запас.')+'</p>'+
  '<p>Каждые 4 000 жителей или их часть потребляют 1 пищу. При нулевом балансе рост останавливается. Доставка стоит 4 за каждую новую провинцию, с пятой — 5. Мельница даёт 8 пищи за ход.</p><button id="toSettlers">Поселенцы ›</button>'+
  '<button type="button" data-dismiss>Закрыть</button>'

--- a/treasury.ts
+++ b/treasury.ts
@@ -1,3 +1,4 @@
+import {academy} from './academy'
 import {supplies} from './supplies'
 import {createScout,recruitScout,step} from './scout'
 import {armyMenu} from './army'
@@ -9,7 +10,7 @@
  '<path fill="#566d88" stroke="#c4dcf1" stroke-width="2" d="M4 6L16 2l12 4v9q-1 9-12 15Q5 24 4 15Z"/><path fill="#c4dcf1" d="M16 5v21Q7 21 7 15V8Z"/>'
 ]
 const signed=(x:number)=>x>0?'+'+x:String(x)
-export function treasury(root:HTMLElement,origin:()=>Region){
+export function treasury(root:HTMLElement,origin:()=>Region,culture:string){
  const bar=document.createElement('div')
  bar.id='treasury'
  const info=document.createElement('dialog')
@@ -19,6 +20,7 @@
  icons.push('<path fill="#e6c96d" d="M15 31V21Q2 22 3 11Q12 11 15 18V12Q8 6 16 0Q24 6 17 12V18Q20 11 29 11Q28 22 17 21V31ZM13 12Q4 12 5 3Q12 3 13 12M19 12Q20 3 27 3Q28 12 19 12"/>','<g fill="#eab895"><circle cx="11" cy="9" r="6"/><circle cx="24" cy="12" r="4"/><path d="M1 29V25Q1 16 11 16Q21 16 21 25V29ZM22 19Q31 17 31 26V29H23Z"/></g>')
  const labels=['Казна','Стабильность','Военный ресурс','Пища','Поселенцы']
  let s=initial(),land:Region[]=[],tab=0
+ const updateScience=academy(root,()=>s.research)
  const stats=labels.map((label,i)=>{
   const b=document.createElement('button')
   b.innerHTML='<svg aria-hidden="true" viewBox="0 0 32 32">'+icons[i]+'</svg><div>'+(i===0?'Казна · Доход':label)+'<div><b></b> <em></em></div></div>'
@@ -31,6 +33,7 @@
  const resetArmy=armyMenu(root,()=>s,render,()=>!!scout.at,()=>recruitScout(scout,origin(),s),()=>root.dispatchEvent(new Event('scoutOpen')),origin)
  end.onclick=()=>{const done=advance(s,land);render();onTurn(done);const arrived=step(scout,s.turn);root.dispatchEvent(new CustomEvent("scoutTurn",{detail:arrived}))}
  function render(){
+  updateScience()
   const f=forecast(s,land)
   const stock=[s.gold,s.stability+'%',s.reserve+' / '+f.cap,s.food,s.settlers+' / 3']
   const changes=[f.income,f.change,f.gain,f.foodBalance,0]
@@ -47,9 +50,9 @@
   const f=forecast(s,land)
   if(tab>=3){supplies(root,info,s,land);return}
   const rows=[
-   [['В казне',s.gold],['Провинции',signed(f.base)],['Здания',signed(f.buildings.gold)],['Морская торговля',signed(f.sea)],['Речная торговля',signed(f.river)],['Налоговая ставка',signed(f.taxes)],['Стабильность',signed(f.adjustment)],['Доход за ход',signed(f.income)]],
+   [['В казне',s.gold],['Провинции',signed(f.base)],['Технологии',signed(f.innovation)],['Здания',signed(f.buildings.gold)],['Морская торговля',signed(f.sea)],['Речная торговля',signed(f.river)],['Налоговая ставка',signed(f.taxes)],['Стабильность',signed(f.adjustment)],['Доход за ход',signed(f.income)]],
    [['Сейчас',s.stability+'%'],['Ратуши в среднем',signed(f.civic)],['Размер государства',-f.sprawl],['Голод',-f.famine],['Целевой уровень',f.target+'%'],['В следующем ходу',(s.stability+f.change)+'%']],
-   [['В резерве',s.reserve],['Места от зданий',signed(f.buildings.capacity)],['Прирост от зданий',signed(f.buildings.recruits)],['Предел резерва',f.cap],['Пополнение за ход',signed(f.gain)]]
+   [['В резерве',s.reserve],['Места от зданий',signed(f.buildings.capacity)],['Прирост от зданий',signed(f.buildings.recruits)],['Прирост от технологий',signed(f.training)],['Предел резерва',f.cap],['Пополнение за ход',signed(f.gain)]]
   ]
   info.innerHTML='<h2>'+labels[tab]+'</h2>'+rows[tab].map(([k,v])=>'<div class="ledger">'+k+'<b>'+v+'</b></div>').join('')+
    (tab===2?'<p>При 12 000 жителей провинция даёт 100 мест и полное пополнение. При меньшем населении оба показателя уменьшаются пропорционально. При стабильности ниже 60% она даёт 3 новобранца за ход, от 60% — 5, от 80% — 6.</p>':
@@ -64,5 +67,5 @@
   })
  }
  let onTurn:(done:(import("./buildings").Kind|undefined)[])=>void=()=>{}
- return {land:()=>land,scout:()=>scout,reset(regions:Region[]){scout=createScout();land=regions;s=initial();resetArmy()},state:()=>s,render,watch(fn:typeof onTurn){onTurn=fn}}
+ return {land:()=>land,scout:()=>scout,reset(regions:Region[]){scout=createScout();land=regions;s=initial(culture);resetArmy()},state:()=>s,render,watch(fn:typeof onTurn){onTurn=fn}}
 }

--- a/verify-combat.mjs
+++ b/verify-combat.mjs
@@ -1,7 +1,7 @@
 import assert from 'node:assert/strict'
 import {army,hire,duel,encounter,total,resolve,finish} from './combat.ts'
-for(const [x,y] of [[0,2],[1,0],[2,1],[0,-1]]){
- assert.equal(duel(x,y),1);assert.equal(duel(y,x),-1);assert.equal(duel(x,x),0)
+for(const [x,y] of [[0,3],[1,0],[3,1],[0,-1]]){
+ assert.equal(duel(x,y),1);assert.equal(duel(y,x),-1)
 }
 for(let i=0;i<1000;i++){
  const a=army(),s={gold:100,reserve:30,turn:1}
@@ -10,6 +10,6 @@
  while(!b.result){resolve(b);assert(b.round<=5);assert([...b.own,...b.enemy].every(n=>n>=0))}
  finish(b,a,s);finish(b,a,s)
  assert.equal(s.gold,70+(!b.training&&b.result==='Победа'?45:0))
- assert.deepEqual(a.counts,b.training?[3,3,1]:b.own)
+ assert.deepEqual(a.counts,b.training?[3,3,0,1,0,0]:b.own)
 }
 console.log('1000 battles OK')

--- a/verify-research.mjs
+++ b/verify-research.mjs
@@ -0,0 +1,34 @@
+import assert from 'node:assert/strict'
+import {studies,catalogue,choose,era,study,lock} from './research.ts'
+import {advance,forecast,initial} from './economy.ts'
+import {begin,kinds,buildTurn,bonuses} from './buildings.ts'
+import {army,hire,duel} from './combat.ts'
+const s=initial(),a=army(),r={owner:'fancesca',type:0,coastal:true,built:[...kinds]},land=[r]
+s.gold=s.reserve=5000
+const sc=s.research
+assert(!choose(sc,'turtle'))
+assert(!hire(a,s,5))
+assert(!begin(r,'mill',s))
+assert(choose(sc,'crop'));study(sc);choose(sc,'coin');study(sc);choose(sc,'crop');study(sc)
+assert(sc.known.has('crop'))
+for(let i=0;i<3;i++){
+ assert.equal(era(sc),i)
+ for(const t of catalogue.filter(t=>t.era===i&&!sc.known.has(t.id))){
+  assert(choose(sc,t.id))
+  while(sc.active)advance(s,land)
+ }
+}
+assert.equal(sc.known.size,18)
+assert(lock(studies('other'),catalogue.at(-1)))
+const before=bonuses(land)
+for(const k of kinds){
+ assert(begin(r,k,s))
+ while(r.project)buildTurn(r)
+ assert(!begin(r,k,s))
+}
+for(const k in before)assert.equal(bonuses(land)[k],2*before[k])
+assert(hire(a,s,5))
+assert.equal(duel(5,2,sc),-1)
+assert.equal(duel(5,1,sc),1)
+assert.equal(forecast(s,land).innovation,10)
+console.log('Research OK')


```
