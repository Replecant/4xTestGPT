# Венец эпох · 0.11 · Продовольствие

Добавлены пища, производство, потребление, рост населения, расходы расширения и поселенцы.

## Основание записи

Запись восстановлена по истории разработки и сравнению исходников. Предыдущая версия — 0.10.1.

Архив — Crown-0.11-source.zip

SHA-256 — `d77ad3195207a9ae5210381fc3cad185643aabd0a2d8baa019eaaeccfe92aaa0`

## Изменённые файлы

- architecture.ts — изменён
- atlas.css — изменён
- atlas.ts — изменён
- buildings.ts — изменён
- construction.ts — изменён
- economy.ts — изменён
- expansion.ts — добавлен
- main.ts — изменён
- menu.html — изменён
- province.ts — изменён
- supplies.ts — добавлен
- treasury.ts — изменён
- verify-buildings.mjs — изменён
- verify-food.mjs — добавлен

## Изменения кода

Сравнение файлов TypeScript, CSS, HTML, сборки и проверок. Изображения и зависимости исключены.

```diff
--- a/architecture.ts
+++ b/architecture.ts
@@ -2,8 +2,9 @@
 export type Style={accent:string,names:Record<Kind,string>,icons:Record<Kind,string>}
 export const renaissance:Style={
  accent:'#873932',
- names:{market:'Лоджия купцов',farm:'Вилла с виноградником',barracks:'Казармы кондотьеров',hall:'Палаццо Совета',depot:'Двор ополчения',harbour:'Купеческая гавань'},
+ names:{mill:'Мельница Сан-Бьяджо',market:'Лоджия купцов',farm:'Вилла с виноградником',barracks:'Казармы кондотьеров',hall:'Палаццо Совета',depot:'Двор ополчения',harbour:'Купеческая гавань'},
  icons:{
+ mill:'M17 20H31L36 43H27V33H21V43H12ZM24 14L33 2L39 8L27 16L41 24L35 30L24 19L15 30L9 24L21 16L8 9L14 3Z',
  market:'M3 15L24 5L45 15ZM5 18H43V21H5ZM8 23H12V38H8ZM22 23H26V38H22ZM36 23H40V38H36ZM4 40H44V43H4Z',
  farm:'M3 26L18 15L33 26ZM7 28H29V41H22V32H15V41H7ZM38 5Q26 32 37 34V42H40V34Q49 31 38 5ZM20 17V9H26V21Z',
  barracks:'M4 10H9V15H13V10H18V22H30V10H35V15H39V10H44V41H30V33Q24 24 18 33V41H4ZM22 20V3L34 8L24 12V20Z',

--- a/atlas.css
+++ b/atlas.css
@@ -203,3 +203,25 @@
 #atlas #reports{max-height:24vh;overflow:auto}
 #atlas #reports button{margin:6px auto}
 #province .pie{display:grid;place-items:center;font:clamp(22px,3vw,34px) Georgia;color:#402b1c}
+#treasury{grid-template-columns:1.1fr 1.1fr 1.3fr .9fr 1fr .85fr 1fr}
+#atlas #treasury button{gap:.4em}
+#atlas #treasury #endTurn{width:100%}
+#atlas #finances,#atlas #settlement{max-height:92dvh}
+#atlas #settlement{font-size:18px;padding:20px}
+#atlas #settlement button,#atlas #finances #toSettlers,#atlas #prepare{margin:10px auto;padding:7px 14px}
+#atlas #prepare:disabled{opacity:.48;cursor:default}
+#atlas #frontier{max-height:24vh;overflow:auto}
+#atlas #frontier button{width:100%;margin-bottom:5px}
+.localFood{font-size:16px;text-align:center;color:#b7deae;padding:0 6px 10px}
+@media(max-width:1080px){
+#treasury{grid-template-columns:repeat(12,1fr)}
+#atlas #treasury button{grid-column:span 3;font-size:14px}
+#atlas #treasury button:nth-child(n+5),#atlas #treasury #armyButton,#atlas #treasury #endTurn{grid-column:span 4}
+}
+@media(max-width:540px){
+#atlas #treasury button{font-size:12px;text-align:center}
+#atlas #treasury svg,#atlas #armyButton span{display:none}
+#atlas #treasury #endTurn{font-size:14px}
+}
+@media(min-width:1081px) and (max-width:1280px){#atlas #treasury button{font-size:14px}}
+#atlas #finances{overflow-y:auto}

--- a/atlas.ts
+++ b/atlas.ts
@@ -1,3 +1,6 @@
+import {frontier,colonize} from './expansion'
+import {forecast,harvest} from './economy'
+import {localInfo,signed} from './supplies'
 import {missions} from './missions'
 import {populate} from './population'
 import {province} from './province'
@@ -125,7 +128,24 @@
  root.querySelector('aside')!.prepend(locate)
  let home:Region
  const city=construction(root,faction.style,bank,()=>home)
- const inspect=province(root,faction,city.show)
+ const inspect=province(root,faction,city.show,r=>localInfo(bank.state(),bank.land(),r))
+ const offer=document.createElement('dialog')
+ offer.id='settlement';root.append(offer)
+ function preview(r:Region){
+  const s=bank.state(),land=bank.land()
+  if(!frontier(land).includes(r))return
+  const next=forecast({...s,settlers:Math.max(0,s.settlers-1)},[...land,{...r,census:{city:'',groups:{},total:1000}}])
+  offer.innerHTML='<h2>Провинция № '+r.id+'</h2><b>'+names[r.type]+(r.coastal?' · Побережье':'')+(r.river?' · Река':'')+'</b><p>Урожай +'+harvest(r)+' · Жители 1 000</p><p>После заселения при текущих налогах</p><div>Баланс пищи за ход <b>'+signed(next.foodBalance)+'</b></div><div>Цель стабильности <b>'+next.target+'%</b></div><p>Готовых групп — '+s.settlers+'</p><button id="found">'+(s.settlers?'Заселить · 1 группа':'Подготовить поселенцев')+'</button><form method="dialog"><button>Закрыть</button></form>'
+  offer.querySelector('#found')!.addEventListener('click',()=>{
+   offer.close()
+   if(!s.settlers){root.querySelector<HTMLButtonElement>('#treasury button:nth-child(5)')!.click();return}
+   if(colonize(s,land,r,faction.provinceNames)){
+    selected=r;hover=undefined;bank.render();draw();inspect(r)
+   }
+  })
+  offer.showModal()
+ }
+ root.addEventListener('preview',e=>{const r=(e as CustomEvent).detail;scout.cancel();focusRegion(r);preview(r)})
  const scout=missions(root,bank.scout,draw,focusRegion)
  root.addEventListener('scoutOpen',()=>{draw();scout.open()})
  root.addEventListener('scoutTurn',e=>{draw();const r=(e as CustomEvent).detail;if(r)scout.report(r)})
@@ -152,10 +172,23 @@
   x=clamp(x,(W*scale-w)/2);y=clamp(y,(H*scale-h)/2)
   ctx.scale(d,d);ctx.translate(w/2+x,h/2+y);ctx.scale(scale,scale);ctx.translate(-W/2,-H/2)
   ctx.drawImage(layer,0,0,W,H)
-  const border=outline(home)
+  for(const r of bank.land()){
+  const border=outline(r)
   ctx.fillStyle='#efb3404d';ctx.fill(border)
   ctx.strokeStyle='#6d1722';ctx.lineWidth=6/scale;ctx.stroke(border)
   ctx.strokeStyle='#ffd675';ctx.lineWidth=2.5/scale;ctx.stroke(border)
+  if(r!==home){
+   ctx.save();ctx.translate(r.x,r.y)
+   ctx.fillStyle='#842f31';ctx.strokeStyle='#ffe18d';ctx.lineWidth=2
+   ctx.fillRect(-11,-10,22,20);ctx.strokeRect(-11,-10,22,20)
+   ctx.textAlign='center';ctx.fillStyle='#ffedbb';ctx.font='16px Georgia';ctx.fillText('♜',0,6)
+   if(zoom>=1.6){
+    ctx.font='14px Book';ctx.strokeStyle='#261817';ctx.lineWidth=3
+    ctx.strokeText(r.name!,0,27);ctx.fillText(r.name!,0,27)
+   }
+   ctx.restore()
+  }
+  }
   marker.style.left=(w/2+x+(home.x-W/2)*scale)+'px'
   marker.style.top=(h/2+y+(home.y-H/2)*scale)+'px'
   marker.style.width=Math.min(54,Math.max(21,39*scale))+'px'
@@ -216,7 +249,7 @@
    const a=hit(e);if(a!==hover){hover=a;draw()}
   }
  }
- canvas.onpointerup=e=>{if(!moved){selected=hit(e);hover=undefined;draw();if(selected&&!scout.choose(selected)){if(selected===home)inspect(home);else if(bank.scout().reports.has(selected))scout.report(selected)}}drag=undefined}
+ canvas.onpointerup=e=>{if(!moved){selected=hit(e);hover=undefined;draw();if(selected&&!scout.choose(selected)){if(selected.owner===faction.cultureId)inspect(selected);else if(frontier(bank.land()).includes(selected))preview(selected);else if(bank.scout().reports.has(selected))scout.report(selected)}}drag=undefined}
  canvas.onpointercancel=()=>drag=undefined
  canvas.onpointerleave=()=>{hover=undefined;draw()}
  root.querySelector('#again')!.addEventListener('click',fresh)

--- a/buildings.ts
+++ b/buildings.ts
@@ -1,5 +1,6 @@
 import type {Region} from './world'
 export const plans={
+ mill:{title:'Мельница',price:40,time:2,effect:{food:8}},
  market:{title:'Рынок',price:45,time:2,effect:{gold:4}},
  farm:{title:'Поместье',price:35,time:1,effect:{gold:2,capacity:15}},
  barracks:{title:'Казармы',price:60,time:2,effect:{recruits:3}},
@@ -33,7 +34,7 @@
  return p.kind
 }
 export function bonuses(land:Construction[]){
- const sum={gold:0,stability:0,recruits:0,capacity:0}
+ const sum={food:0,gold:0,stability:0,recruits:0,capacity:0}
  for(const r of land)for(const k of r.built??[]){
   const effect:Partial<typeof sum>=plans[k].effect
   for(const key of Object.keys(sum) as (keyof typeof sum)[])sum[key]+=effect[key]??0

--- a/construction.ts
+++ b/construction.ts
@@ -22,16 +22,23 @@
    timer=window.setTimeout(()=>note.hidden=true,4500)
   }
  }
- bank.watch(update)
+ bank.watch(done=>{
+  update()
+  const completed=done.flatMap((k,i)=>k?[bank.land()[i].name+' · '+style.names[k]]:[])
+  if(completed.length){
+   note.hidden=false;note.textContent='Построено: '+completed.join(' · ')
+   timer=window.setTimeout(()=>note.hidden=true,4500)
+  }
+ })
  function show(r:Region){
   if(!r.owner)return
   const s=bank.state(),p=r.project
   menu.innerHTML='<div class="cityHead"><div><small>Строительство · Ход '+s.turn+'</small><h2>'+r.name+'</h2></div><button aria-label="Закрыть" id="leaveCity">×</button></div>'+
-   '<div class="cityStats">Казна <b>'+s.gold+'</b> · Построено <b>'+(r.built?.length??0)+' / '+(r.coastal?6:5)+'</b></div>'+
+   '<div class="cityStats">Казна <b>'+s.gold+'</b> · Построено <b>'+(r.built?.length??0)+' / '+(kinds.length-(r.coastal?0:1))+'</b></div>'+
    (p?'<div class="project">'+style.names[p.kind]+' · Осталось ходов — '+p.remaining+'<progress max="'+plans[p.kind].time+'" value="'+(plans[p.kind].time-p.remaining)+'"></progress></div>':'<p>Можно строить одно здание за раз. Золото списывается сразу.</p>')+
    '<div class="catalogue">'+kinds.map(k=>{
     const plan=plans[k],disabled=reason(r,k,s.gold)
-    const effects=Object.entries(plan.effect).map(([id,n])=>'+'+n+' '+({gold:'золота за ход',stability:'п. к цели стабильности',recruits:'к пополнению за ход',capacity:'к пределу резерва'}[id])).join(' · ')
+    const effects=Object.entries(plan.effect).map(([id,n])=>'+'+n+' '+({food:'пищи за ход',gold:'золота за ход',stability:'п. к местной стабильности',recruits:'к пополнению за ход',capacity:'к пределу резерва'}[id])).join(' · ')
     return '<section><div class="buildingTitle"><svg viewBox="0 0 48 48" aria-hidden="true"><path fill="currentColor" fill-rule="evenodd" d="'+style.icons[k]+'"/></svg><div><small>'+plan.title+'</small><b>'+style.names[k]+'</b></div></div><p>'+effects+'</p><div class="buy"><small>'+plan.price+' зол. · '+plan.time+' х.</small><button data-build="'+k+'" '+(disabled?'disabled':'')+'>'+(disabled||'Построить')+'</button></div></section>'
    }).join('')+'</div><button id="toAtlas">К карте</button>'
   menu.querySelectorAll<HTMLButtonElement>('[data-build]').forEach(b=>b.onclick=()=>{

--- a/economy.ts
+++ b/economy.ts
@@ -1,22 +1,59 @@
 import {bonuses,buildTurn} from './buildings.ts'
 import type {Region} from './world'
 export const rates=['Низкие','Обычные','Высокие']
-export function initial(){return {turn:1,gold:100,stability:70,reserve:30,tax:1}}
+export function initial(){return {turn:1,gold:100,stability:70,reserve:30,tax:1,food:30,settlers:0}}
 export type State=ReturnType<typeof initial>
+export const citizens=(r:Region)=>r.census?.total??20000
+export const harvest=(r:Region)=>([5,3,1,3,2,0][r.type]??5)+(r.river?1:0)
+export const consumption=(r:Region)=>Math.ceil(citizens(r)/4000)
+const productive=(r:Region)=>Math.min(1,citizens(r)/12000)
 export function forecast(s:State,land:Region[]){
- const buildings=bonuses(land)
- const base=land.length*10, sea=land.filter(a=>a.coastal).length*4,river=land.filter(a=>a.river).length*2
- const taxes=(s.tax-1)*4*land.length
- const adjustment=Math.floor((s.stability-60)/10)*land.length
- const income=base+sea+river+taxes+adjustment+buildings.gold
- const target=Math.min(100,[100,80,40][s.tax]+buildings.stability)
+ const buildings=bonuses(land),n=land.length
+ const sum=(fn:(r:Region)=>number)=>land.reduce((v,r)=>v+fn(r),0)
+ const scale=sum(productive)
+ const base=Math.round(10*scale),sea=Math.round(sum(r=>r.coastal?4*productive(r):0)),river=Math.round(sum(r=>r.river?2*productive(r):0))
+ const taxes=Math.round((s.tax-1)*4*scale)
+ const adjustment=Math.round(Math.floor((s.stability-60)/10)*scale)
+ const income=Math.max(1,base+sea+river+taxes+adjustment+buildings.gold)
+ const fields=sum(harvest),eaten=sum(consumption),delivery=4*(n-1)+Math.max(0,n-4)
+ const foodBalance=8+fields+buildings.food-eaten-delivery-s.settlers
+ const storage=80+20*(n-1),shortage=Math.max(0,-s.food-foodBalance)
+ const nextFood=Math.min(storage,Math.max(0,s.food+foodBalance))
+ const sprawl=Math.min(55,6*(n-1)),civic=Math.round(buildings.stability/n)
+ const famine=shortage?20:0
+ const target=Math.min(100,Math.max(0,[100,80,40][s.tax]+civic-sprawl-famine))
  const change=Math.max(-4,Math.min(4,target-s.stability))
- const cap=100*land.length+buildings.capacity
- const recruits=land.length*(s.stability>=80?6:s.stability>=60?5:3)+buildings.recruits
- return {buildings,base,sea,river,taxes,adjustment,income,target,change,cap,recruits,gain:Math.min(recruits,Math.max(0,cap-s.reserve))}
+ const cap=Math.round(100*scale)+buildings.capacity
+ const recruits=Math.round(scale*(s.stability>=80?6:s.stability>=60?5:3))+buildings.recruits
+ const growth=shortage?-Math.min(.03,.005+shortage/(eaten+delivery+1)*.04):
+  Math.max(0,(s.stability-30)/5000)*(foodBalance>0?1:foodBalance===0?0:.25)
+ return {buildings,base,sea,river,taxes,adjustment,income,target,change,cap,recruits,gain:Math.min(recruits,Math.max(0,cap-s.reserve)),fields,eaten,delivery,foodBalance,storage,shortage,nextFood,sprawl,civic,famine,growth}
+}
+export function delta(r:Region,growth:number){
+ return Math.max(100-citizens(r),Math.round(citizens(r)*growth))
+}
+function resize(r:Region,total:number){
+ const c=r.census!
+ let left=total
+ const ids=Object.keys(c.groups)
+ ids.forEach((id,i)=>{
+  const count=i===ids.length-1?left:Math.min(left,Math.round(total*c.groups[id]/c.total))
+  c.groups[id]=count;left-=count
+ })
+ c.total=total
+}
+export function source(land:Region[]){
+ return land.filter(r=>r.census&&citizens(r)>=3000).sort((a,b)=>citizens(b)-citizens(a))[0]
+}
+export function prepare(s:State,land:Region[]){
+ const r=source(land)
+ if(!r||s.food<40||s.settlers>=3)return false
+ resize(r,citizens(r)-1000);s.food-=40;s.settlers++
+ return true
 }
 export function advance(s:State,land:Region[]){
  const f=forecast(s,land)
- s.gold+=f.income;s.reserve+=f.gain;s.stability+=f.change;s.turn++
+ for(const r of land)if(r.census)resize(r,citizens(r)+delta(r,f.growth))
+ s.food=f.nextFood;s.gold+=f.income;s.reserve+=f.gain;s.stability+=f.change;s.turn++
  return land.map(r=>buildTurn(r))
 }

--- a/expansion.ts
+++ b/expansion.ts
@@ -0,0 +1,19 @@
+import type {Region} from './world'
+import type {State} from './economy'
+import {cities} from './population.ts'
+import {assignName} from './provinceNames.ts'
+export function frontier(land:Region[]){
+ const options=new Set<Region>()
+ for(const a of land)for(const b of a.adj.keys())if(!b.owner&&b.type!==5)options.add(b)
+ return [...options].sort((a,b)=>a.id-b.id)
+}
+export function colonize(s:State,land:Region[],target:Region,pool:readonly string[]){
+ if(!s.settlers||!frontier(land).includes(target))return false
+ const free=cities.filter(name=>!land.some(a=>a.census?.city===name))
+ const city=free[Math.floor(Math.random()*free.length)]??'Новая колония № '+target.id
+ target.owner=land[0].owner
+ target.census={city,total:1000,groups:{[target.owner!]:1000}}
+ assignName(target,land,pool)
+ land.push(target);s.settlers--
+ return true
+}

--- a/main.ts
+++ b/main.ts
@@ -55,7 +55,7 @@
  }
  modal.querySelector('h2')!.textContent=button.textContent
  const section=modal.querySelector('section')!
- section.textContent=['В этой версии доступно только главное меню.','Нет сохранённых партий.','','Венец эпох · 0.10.1\nПошаговая фэнтезийная 4X-стратегия.'][i]
+ section.textContent=['В этой версии доступно только главное меню.','Нет сохранённых партий.','','Венец эпох · 0.11\nПошаговая фэнтезийная 4X-стратегия.'][i]
  section.style.whiteSpace='pre-line'
  if(i===2)for(const key of ['motion','sound'] as const){
  const label=document.createElement('label'),input=document.createElement('input')

--- a/menu.html
+++ b/menu.html
@@ -22,6 +22,6 @@
 <svg viewBox="0 0 340 90" fill="none" stroke="currentColor"><defs><g id="wing"><path d="M130 64H20l-9 -3 9 -3 9 3 90 0 -13 -6 22 3M133 70l-44 0 -12 -3M105 51l-13 -4 6 6z"/><path d="M144 59L119 25l32 21 -5 -22 18 22 -9 13z" fill="currentColor"/></g></defs><use href="#wing"/><use href="#wing" transform="translate(340) scale(-1 1)"/><circle cx="170" cy="48" r="34"/><path d="M170 0l9 37 -9 20 -9 -20zM143 63h54v4h-54zM145 71h50l-25 8z" fill="currentColor"/><path d="M170 22l3 14 -3 8 -3 -8z" fill="#173339" stroke="none"/></svg>
 <h1>ВЕНЕЦ<span>ЭПОХ</span></h1><div class="divider">◆</div>
 <button class="primary">Новая игра</button><button>Загрузить игру</button><button>Настройки</button><button>Об игре</button>
-</main><footer>v0.10.1</footer>
+</main><footer>v0.11</footer>
 <dialog><h2></h2><section></section><form method="dialog"><button>Назад</button></form></dialog>
 <script>GAMECODE</script></html>

--- a/province.ts
+++ b/province.ts
@@ -3,7 +3,7 @@
 import {breakdown,attitude,attitudes} from './population'
 const colors=['#edbf71','#6cbbad','#bf7681','#95a7df','#bd94d6']
 const number=(n:number)=>n.toLocaleString('ru-RU')
-export function province(root:HTMLElement,f:Faction,build:(r:Region)=>void){
+export function province(root:HTMLElement,f:Faction,build:(r:Region)=>void,food:(r:Region)=>string){
  const d=document.createElement('dialog')
  d.id='province';root.append(d)
  return (r:Region)=>{
@@ -11,7 +11,7 @@
   if(!c)return
   d.innerHTML='<div class="provinceTop"><div><small>'+f.name+' · '+[names[r.type],r.coastal?'Побережье':'',r.river?'Река':''].filter(Boolean).join(' · ')+'</small><h2>'+r.name+'</h2></div><button aria-label="Закрыть">×</button></div>'+
    '<div class="facts"><div>Главный город<b>'+c.city+'</b></div><div>Население провинции<b>'+number(c.total)+'</b></div></div>'+
-   '<div class="views"><button>Раса</button><button>Народ</button><button disabled title="Религии пока не добавлены">Религия</button></div>'+
+   food(r)+'<div class="views"><button>Раса</button><button>Народ</button><button disabled title="Религии пока не добавлены">Религия</button></div>'+
    '<div class="census"><div class="pie" aria-hidden="true"></div><div class="groups"></div></div>'+
    '<div class="provinceBottom"><small>Религия пока недоступна</small><button>Строительство ›</button></div>'
   const [close,race,people,,construction]=d.querySelectorAll('button')

--- a/supplies.ts
+++ b/supplies.ts
@@ -0,0 +1,35 @@
+import {forecast,prepare,source,harvest,consumption,delta,type State} from './economy'
+import {frontier} from './expansion'
+import {names,type Region} from './world'
+export const signed=(n:number)=>n>0?'+'+n:String(n)
+export function localInfo(s:State,land:Region[],r:Region){
+ const f=forecast(s,land)
+ return '<div class="localFood">За ход · Население '+signed(delta(r,f.growth))+' · Урожай +'+(harvest(r)+(r.built?.includes('mill')?8:0))+' · Потребление '+consumption(r)+'</div>'
+}
+export function supplies(root:HTMLElement,d:HTMLDialogElement,s:State,land:Region[],refresh:()=>void,settlers:boolean){
+ const f=forecast(s,land),donor=source(land)
+ const rows=(list:[string,string|number][])=>list.map(([k,v])=>'<div class="ledger">'+k+'<b>'+v+'</b></div>').join('')
+ const growth=land.reduce((sum,r)=>sum+delta(r,f.growth),0)
+ const available=frontier(land)
+ d.innerHTML='<h2>'+(settlers?'Поселенцы':'Пища')+'</h2>'+
+ (settlers?
+ rows([['Готовые группы',s.settlers+' / 3'],['Пища в запасе',s.food],['Провинция отправления',donor?.name??'Нет']])+
+ '<p>Группа из 1 000 жителей самой населённой провинции требует 40 пищи. До основания города каждая группа потребляет ещё 1 пищу за ход. В провинции должны остаться минимум 2 000 жителей.</p>'+
+ '<button id="prepare" '+(s.food<40||s.settlers>=3||!donor||!available.length?'disabled':'')+'>Подготовить группу</button>'+
+ '<h3>Соседние земли</h3><p>Выберите провинцию для просмотра на карте. Заселение расходует одну группу.</p><div id="frontier"></div>':
+ rows([['Запас',s.food+' / '+f.storage],['Снабжение столицы','+8'],['Урожай провинций',signed(f.fields)],['Мельницы',signed(f.buildings.food)],['Питание жителей',-f.eaten],['Доставка по стране',-f.delivery],['Поселенцы',-s.settlers],['Баланс за ход',signed(f.foodBalance)],['Запас на следующий ход',f.nextFood],['Изменение населения',signed(growth)]])+
+ '<p>'+(f.shortage?'Голод! Не хватает '+f.shortage+' ед. пищи. Население сокращается, цель стабильности снижена на 20 пунктов.':f.foodBalance<0?'Недостающее продовольствие берётся из запасов. Рост замедлен.':f.nextFood===f.storage?'Склады заполнены. Излишки не накапливаются.':'Пища поступает в общий запас.')+'</p>'+
+ '<p>Каждые 4 000 жителей или их часть потребляют 1 пищу. При нулевом балансе рост останавливается. Доставка стоит 4 за каждую новую провинцию, с пятой — 5. Мельница даёт 8 пищи за ход.</p><button id="toSettlers">Поселенцы ›</button>')+
+ '<form method="dialog"><button>Закрыть</button></form>'
+ d.querySelector('#prepare')?.addEventListener('click',()=>{if(prepare(s,land)){refresh();supplies(root,d,s,land,refresh,true)}})
+ d.querySelector('#toSettlers')?.addEventListener('click',()=>supplies(root,d,s,land,refresh,true))
+ if(!settlers)return
+ const list=d.querySelector('#frontier')!
+ if(!available.length)list.textContent='Нет доступной суши'
+ for(const r of available){
+  const b=document.createElement('button')
+  b.textContent='№ '+r.id+' · '+names[r.type]+' · Урожай +'+harvest(r)
+  b.onclick=()=>{d.close();root.dispatchEvent(new CustomEvent('preview',{detail:r}))}
+  list.append(b)
+ }
+}

--- a/treasury.ts
+++ b/treasury.ts
@@ -1,3 +1,4 @@
+import {supplies} from './supplies'
 import {createScout,recruitScout,step} from './scout'
 import {armyMenu} from './army'
 import {initial,forecast,advance,rates} from './economy'
@@ -14,7 +15,9 @@
  const info=document.createElement('dialog')
  info.id='finances'
  root.prepend(bar);root.append(info)
- const labels=['Казна','Стабильность','Военный ресурс']
+ icons.length=3
+ icons.push('<path fill="#e6c96d" d="M15 31V21Q2 22 3 11Q12 11 15 18V12Q8 6 16 0Q24 6 17 12V18Q20 11 29 11Q28 22 17 21V31ZM13 12Q4 12 5 3Q12 3 13 12M19 12Q20 3 27 3Q28 12 19 12"/>','<g fill="#eab895"><circle cx="11" cy="9" r="6"/><circle cx="24" cy="12" r="4"/><path d="M1 29V25Q1 16 11 16Q21 16 21 25V29ZM22 19Q31 17 31 26V29H23Z"/></g>')
+ const labels=['Казна','Стабильность','Военный ресурс','Пища','Поселенцы']
  let s=initial(),land:Region[]=[],tab=0
  const stats=labels.map((label,i)=>{
   const b=document.createElement('button')
@@ -26,15 +29,15 @@
  end.id='endTurn';bar.append(end)
  let scout=createScout()
  const resetArmy=armyMenu(root,()=>s,render,()=>!!scout.at,()=>recruitScout(scout,land[0],s),()=>root.dispatchEvent(new Event('scoutOpen')))
- end.onclick=()=>{const done=advance(s,land);render();onTurn(done[0]);const arrived=step(scout,s.turn);root.dispatchEvent(new CustomEvent("scoutTurn",{detail:arrived}))}
+ end.onclick=()=>{const done=advance(s,land);render();onTurn(done);const arrived=step(scout,s.turn);root.dispatchEvent(new CustomEvent("scoutTurn",{detail:arrived}))}
  function render(){
   const f=forecast(s,land)
-  const stock=[s.gold,s.stability+'%',s.reserve+' / '+f.cap]
-  const changes=[f.income,f.change,f.gain]
+  const stock=[s.gold,s.stability+'%',s.reserve+' / '+f.cap,s.food,s.settlers+' / 3']
+  const changes=[f.income,f.change,f.gain,f.foodBalance,0]
   stats.forEach((b,i)=>{
    b.querySelector('b')!.textContent=String(stock[i])
    const delta=b.querySelector('em')!
-   delta.textContent=signed(changes[i])
+   delta.textContent=i===4?'':signed(changes[i])
    delta.style.color=changes[i]<0?'#ff9980':'#a6dfb4'
    b.title=labels[i]+' · '+(i===0?'Доход за ход':'Изменение за ход')+' '+signed(changes[i])+' · Подробнее'
   })
@@ -42,14 +45,15 @@
  }
  function details(){
   const f=forecast(s,land)
+  if(tab>=3){supplies(root,info,s,land,render,tab===4);return}
   const rows=[
    [['В казне',s.gold],['Провинции',signed(f.base)],['Здания',signed(f.buildings.gold)],['Морская торговля',signed(f.sea)],['Речная торговля',signed(f.river)],['Налоговая ставка',signed(f.taxes)],['Стабильность',signed(f.adjustment)],['Доход за ход',signed(f.income)]],
-   [['Сейчас',s.stability+'%'],['Бонус зданий',signed(f.buildings.stability)],['Целевой уровень',f.target+'%'],['В следующем ходу',(s.stability+f.change)+'%']],
+   [['Сейчас',s.stability+'%'],['Ратуши в среднем',signed(f.civic)],['Размер государства',-f.sprawl],['Голод',-f.famine],['Целевой уровень',f.target+'%'],['В следующем ходу',(s.stability+f.change)+'%']],
    [['В резерве',s.reserve],['Места от зданий',signed(f.buildings.capacity)],['Прирост от зданий',signed(f.buildings.recruits)],['Предел резерва',f.cap],['Пополнение за ход',signed(f.gain)]]
   ]
   info.innerHTML='<h2>'+labels[tab]+'</h2>'+rows[tab].map(([k,v])=>'<div class="ledger">'+k+'<b>'+v+'</b></div>').join('')+
-   (tab===2?'<p>Каждая провинция даёт 100 мест в резерве. При стабильности ниже 60% она даёт 3 новобранца за ход, от 60% — 5, от 80% — 6.</p>':
-   '<h3>Налоги</h3><div id="rates"></div><p>Высокие налоги приносят на 4 монеты больше с провинции, низкие — на 4 меньше. Стабильность меняется максимум на 4 пункта за ход до цели в '+f.target+'%.</p><p>Каждые 10 пунктов стабильности сверх 60% дают по монете с провинции. Ниже 60% каждые начатые 10 пунктов снижают доход на монету.</p>')+
+   (tab===2?'<p>При 12 000 жителей провинция даёт 100 мест и полное пополнение. При меньшем населении оба показателя уменьшаются пропорционально. При стабильности ниже 60% она даёт 3 новобранца за ход, от 60% — 5, от 80% — 6.</p>':
+   '<h3>Налоги</h3><div id="rates"></div><p>Минимальный доход государства — 1 монета. При 12 000 жителей провинция даёт полный доход. Высокие налоги добавляют до 4 монет, низкие отнимают до 4. Стабильность меняется максимум на 4 пункта за ход до цели в '+f.target+'%.</p><p>Каждая дополнительная провинция снижает цель стабильности на 6 пунктов, максимум на 55. Стабильность выше 30% позволяет населению расти при достаточном питании.</p>')+
    '<form method="dialog"><button>Закрыть</button></form>'
   const box=info.querySelector('#rates')
   if(box)rates.forEach((rate,i)=>{
@@ -59,6 +63,6 @@
    box.append(b)
   })
  }
- let onTurn:(done?:import("./buildings").Kind)=>void=()=>{}
- return {scout:()=>scout,reset(regions:Region[]){scout=createScout();land=regions;s=initial();resetArmy()},state:()=>s,render,watch(fn:typeof onTurn){onTurn=fn}}
+ let onTurn:(done:(import("./buildings").Kind|undefined)[])=>void=()=>{}
+ return {land:()=>land,scout:()=>scout,reset(regions:Region[]){scout=createScout();land=regions;s=initial();resetArmy()},state:()=>s,render,watch(fn:typeof onTurn){onTurn=fn}}
 }

--- a/verify-buildings.mjs
+++ b/verify-buildings.mjs
@@ -18,6 +18,6 @@
  assert(!begin(r,k,s))
 }
 const f=forecast(s,[r])
-assert.deepEqual(f.buildings,{gold:13,capacity:65,recruits:3,stability:10})
+assert.deepEqual(f.buildings,{food:8,gold:13,capacity:65,recruits:3,stability:10})
 assert.equal(f.target,90);assert.equal(f.cap,165)
 console.log('Construction OK')

--- a/verify-food.mjs
+++ b/verify-food.mjs
@@ -0,0 +1,26 @@
+import {initial,forecast,advance,prepare} from './economy.ts'
+import {colonize} from './expansion.ts'
+import assert from 'node:assert/strict'
+const region=(i)=>({id:i,owner:'fancesca',type:i%5,adj:new Map(),built:[],census:{city:'A',total:24000,groups:{fancesca:24000}}})
+const a=region(0),b=region(1),s=initial(),land=[a]
+delete b.owner;delete b.census;a.adj.set(b,{})
+assert(!prepare(s,land))
+s.food=50
+assert(prepare(s,land))
+assert.equal(a.census.total,23000)
+assert.equal(s.food,10)
+assert(colonize(s,land,b,['City']))
+assert.equal(b.census.total,1000)
+assert.equal(s.settlers,0)
+assert.equal(forecast(s,land).target,74)
+for(const n of [1,3,6,10]){
+ const l=Array.from({length:n},(_,i)=>region(i)),t=initial()
+ for(let i=0;i<25;i++)advance(t,l)
+ console.log(n,'before',t.food,t.stability,forecast(t,l).foodBalance,l[0].census.total)
+ if(n>=3)assert(l[0].census.total<24000)
+ for(const r of l)r.built.push('mill','hall')
+ for(let i=0;i<25;i++)advance(t,l)
+ console.log(n,'after',t.food,t.stability,forecast(t,l).foodBalance,l[0].census.total)
+ assert(t.food>0)
+ for(const r of l)assert.equal(r.census.total,r.census.groups.fancesca)
+}


```
