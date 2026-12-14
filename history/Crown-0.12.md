# Венец эпох · 0.12 · Отряды поселенцев

Игрок нанимает отряд и указывает цель. Найм и строительство вынесены на панель провинции.

## Основание записи

Запись восстановлена по истории разработки и сравнению исходников. Предыдущая версия — 0.11.1.

Архив — Crown-0.12-source.zip

SHA-256 — `411f7706be7779ad6270a56049325a2c742a870fa37e7a2fc02504666e9b3610`

## Изменённые файлы

- army.ts — изменён
- atlas.css — изменён
- atlas.ts — изменён
- caravans.ts — добавлен
- construction.ts — изменён
- economy.ts — изменён
- expansion.ts — изменён
- main.ts — изменён
- menu.html — изменён
- missions.ts — изменён
- supplies.ts — изменён
- treasury.ts — изменён
- verify-food.mjs — изменён

## Изменения кода

Сравнение файлов TypeScript, CSS, HTML, сборки и проверок. Изображения и зависимости исключены.

```diff
--- a/army.ts
+++ b/army.ts
@@ -1,7 +1,7 @@
 import {scoutPrice,scoutCost} from './scout'
 import {army,units,total,hire,encounter,resolve,finish,type Battle} from './combat'
 import type {State} from './economy'
-export function armyMenu(root:HTMLElement,get:()=>State,refresh:()=>void,hasScout:()=>boolean,recruit:()=>boolean,openScout:()=>void){
+export function armyMenu(root:HTMLElement,get:()=>State,refresh:()=>void,hasScout:()=>boolean,recruit:()=>boolean,openScout:()=>void,origin:()=>import("./world").Region){
  const panel=document.createElement('dialog')
  panel.id='army';root.append(panel)
  const button=document.createElement('button')
@@ -20,9 +20,12 @@
   const tabs='<div class="armyTabs"><button data-do="roster" aria-pressed="'+!hiring+'">Состав и бои</button><button data-do="hire" aria-pressed="'+hiring+'">Найм</button></div>'
   const disabled=s.gold<scoutPrice?'Мало золота':s.reserve<scoutCost?'Мало резерва':''
   const scoutRow='<div class="unit"><i>✧</i><div><b>Разведчик</b><small>Миссии на карте · Вне армии</small></div><div class="price">'+scoutPrice+' золота<small>'+scoutCost+' резерва</small></div>'+(hasScout()?'<button data-do="scoutOpen">К юниту</button>':'<button data-do="scout" '+(disabled?'disabled':'')+'>'+(disabled||'Нанять')+'</button>')+'</div>'
-  panel.innerHTML=title('Армия Фанчески')+tabs+gold(s)+
+  const r=origin()
+  const blocked=s.settlers>=3?'Лимит отрядов':s.food<40?'Мало пищи':(r.census?.total??0)<3000?'Мало жителей':''
+  const settlers='<div class="unit"><i>⚑</i><div><b>Поселенцы</b><small>'+r.name+' · От 3 000 жителей</small></div><div class="price">40 пищи<small>1 000 жителей</small></div><button data-do="settlers" '+(blocked?'disabled':'')+'>'+(blocked||'Нанять')+'</button></div>'
+  panel.innerHTML=title(hiring?'Найм · '+r.name:'Армия Фанчески')+tabs+gold(s)+
   '<div class="summary">Отряды '+n+' / 12 · Победы по контрактам '+a.wins+'</div>'+
-  (hiring?scoutRow+units.map((u,i)=>{
+  (hiring?'<small>Пища '+s.food+' · Жители '+r.census?.total+' · Поселенцы '+s.settlers+' / 3</small>'+settlers+scoutRow+units.map((u,i)=>{
    const reason=n>=12?'Армия заполнена':s.gold<u.price?'Мало золота':s.reserve<u.cost?'Мало резерва':''
    return '<div class="unit"><i>'+u.symbol+'</i><div><b>'+u.name+' × '+a.counts[i]+'</b><small>'+['Побеждают кавалерию','Побеждают копейщиков','Побеждает аркебузиров'][i]+'</small></div><div class="price">'+u.price+' золота<small>'+u.cost+' резерва</small></div><button data-hire="'+i+'" '+(reason?'disabled':'')+'>'+(reason||'Нанять')+'</button></div>'
   }).join(''):'<div class="counts">'+units.map((u,i)=>'<div>'+u.symbol+' '+u.name+' × '+a.counts[i]+'</div>').join('')+'</div>'+
@@ -54,6 +57,7 @@
   battle=undefined;panel.close()
  }
  panel.oncancel=e=>{e.preventDefault();close()}
+ root.addEventListener('hireMenu',()=>{if(!battle){roster(true);panel.showModal()}else button.click()})
  button.onclick=()=>{if(battle)field(battle);else roster();panel.showModal()}
  panel.onchange=e=>{
   const sel=e.target as HTMLSelectElement,b=battle
@@ -68,6 +72,7 @@
   const el=(e.target as HTMLElement).closest('button')
   if(!el||el.disabled)return
   const action=el.dataset.do
+  if(action==='settlers'){panel.close();root.dispatchEvent(new Event('recruitSettler'));return}
   if(action==='hire'||action==='roster'){roster(action==='hire');return}
   if(action==='scout'||action==='scoutOpen'){
    if(!hasScout()&&!recruit())return

--- a/atlas.css
+++ b/atlas.css
@@ -225,3 +225,23 @@
 }
 @media(min-width:1081px) and (max-width:1280px){#atlas #treasury button{font-size:14px}}
 #atlas #finances{overflow-y:auto}
+#atlas{grid-template-rows:auto auto auto minmax(0,1fr) auto}
+#commands{display:flex;justify-content:center;gap:10px;background:#091b20;padding:5px;border-bottom:1px solid #866942}
+#commands select,#atlas #commands button{font:inherit;font-size:.9em;padding:3px 20px;border:1px solid #b08c56;color:#ffe2aa}
+#commands select{background:#102d30;max-width:36vw}
+#atlas #commands #build{background:#64342b}
+#atlas .wagon{position:absolute;transform:translate(-50%,-50%);padding:2px 6px;border-radius:4px;background:#763d28;box-shadow:0 1px 4px #141412;font:16px Georgia}
+#atlas .wagon.current{outline:2px solid #ffdc78}
+#atlas #settlerHint,#atlas #arrival{position:absolute;left:50%;transform:translateX(-50%);bottom:12px;background:#45211c;z-index:2;font-size:16px;max-width:65%}
+#atlas #arrival{top:10px;bottom:auto}
+@media(max-width:700px){
+#atlas header{grid-template-columns:1fr 1fr}
+#atlas header strong{display:flex;grid-area:2/1;font-size:16px}
+#atlas header output{grid-area:2/2;font-size:12px}
+#atlas #commands button,#commands select{padding:4px;font-size:14px}
+#atlas #settlerHint{bottom:65px}
+}
+#atlas button[hidden]{display:none!important}
+#atlas article.dispatch .provinceName,#atlas article.dispatch .wagon{pointer-events:none;opacity:.6}
+#atlas article.dispatch canvas{cursor:crosshair}
+@media(min-width:701px) and (max-width:900px){#atlas header strong{display:flex;font-size:16px}}

--- a/atlas.ts
+++ b/atlas.ts
@@ -1,4 +1,4 @@
-import {frontier,colonize} from './expansion'
+import {caravans} from './caravans'
 import {forecast,harvest} from './economy'
 import {localInfo,signed} from './supplies'
 import {missions} from './missions'
@@ -111,9 +111,18 @@
 }
 export function openMap(close:()=>void,faction:Faction){
  const root=document.createElement('div');root.id='atlas'
- root.innerHTML='<header><button id="back">‹ Меню</button><strong>Венец эпох</strong><output>Карта мира</output><button id="again">↻ Другая карта</button></header><article><canvas></canvas><aside><button aria-label="Приблизить">+</button><button aria-label="Отдалить">−</button><button aria-label="Вся карта">⌖</button></aside></article><nav></nav>'
+ root.innerHTML='<header><button id="back">‹ Меню</button><strong>Венец эпох</strong><output>Карта мира</output><button id="again">↻ Другая карта</button></header><div id="commands"><select aria-label="Провинция"></select><button id="hire">Найм</button></div><article><canvas></canvas><aside><button aria-label="Приблизить">+</button><button aria-label="Отдалить">−</button><button aria-label="Вся карта">⌖</button></aside></article><nav></nav>'
  document.body.append(root)
- const bank=treasury(root)
+ let current:Region
+ const bank=treasury(root,()=>current)
+ const selector=root.querySelector('select')!
+ function local(r:Region){
+  current=r;selector.replaceChildren()
+  for(const a of bank.land())selector.add(new Option(a.name,String(a.id),false,a===r))
+  city.update()
+ }
+ selector.onchange=()=>{local(bank.land()[selector.selectedIndex]);focusRegion(current)}
+ root.querySelector('#hire')!.addEventListener('click',()=>root.dispatchEvent(new Event('hireMenu')))
  root.querySelector('strong')!.innerHTML=faction.seal+faction.name
  const canvas=root.querySelector('canvas')!,ctx=canvas.getContext('2d')!,out=root.querySelector('output')!
  const marker=document.createElement('div')
@@ -127,29 +136,17 @@
  locate.setAttribute('aria-label',locate.title)
  root.querySelector('aside')!.prepend(locate)
  let home:Region
- const city=construction(root,faction.style,bank,()=>home)
+ const city=construction(root,faction.style,bank,()=>current)
  const inspect=province(root,faction,city.show,r=>localInfo(bank.state(),bank.land(),r))
- const offer=document.createElement('dialog')
- offer.id='settlement';root.append(offer)
- function preview(r:Region){
-  const s=bank.state(),land=bank.land()
-  if(!frontier(land).includes(r))return
-  const next=forecast({...s,settlers:Math.max(0,s.settlers-1)},[...land,{...r,census:{city:'',groups:{},total:1000}}])
-  offer.innerHTML='<h2>Провинция № '+r.id+'</h2><b>'+names[r.type]+(r.coastal?' · Побережье':'')+(r.river?' · Река':'')+'</b><p>Урожай +'+harvest(r)+' · Жители 1 000</p><p>После заселения при текущих налогах</p><div>Баланс пищи за ход <b>'+signed(next.foodBalance)+'</b></div><div>Цель стабильности <b>'+next.target+'%</b></div><p>Готовых групп — '+s.settlers+'</p><button id="found">'+(s.settlers?'Заселить · 1 группа':'Подготовить поселенцев')+'</button><button type="button" data-dismiss>Закрыть</button>'
-  offer.querySelector('#found')!.addEventListener('click',()=>{
-   offer.close()
-   if(!s.settlers){root.querySelector<HTMLButtonElement>('#treasury button:nth-child(5)')!.click();return}
-   if(colonize(s,land,r,faction.provinceNames)){
-    selected=r;hover=undefined;bank.render();draw();inspect(r)
-   }
-  })
-  offer.showModal()
- }
- root.addEventListener('preview',e=>{const r=(e as CustomEvent).detail;scout.cancel();focusRegion(r);preview(r)})
  const scout=missions(root,bank.scout,draw,focusRegion)
- root.addEventListener('scoutOpen',()=>{draw();scout.open()})
- root.addEventListener('scoutTurn',e=>{draw();const r=(e as CustomEvent).detail;if(r)scout.report(r)})
- plaque.onclick=()=>{if(!scout.choose(home))inspect(home)}
+ const settlers=caravans(root,bank,()=>current,faction.provinceNames,draw,focusRegion,local)
+ root.addEventListener('cancelScout',scout.cancel)
+ root.addEventListener('scoutOpen',()=>{settlers.cancel();draw();scout.open()})
+ root.addEventListener('manageSettlers',scout.cancel,true)
+ root.addEventListener('recruitSettler',scout.cancel,true)
+ root.addEventListener('scoutPick',settlers.cancel)
+ root.addEventListener('scoutTurn',e=>{settlers.turn();draw();const r=(e as CustomEvent).detail;if(r)scout.report(r)})
+ plaque.onclick=()=>{if(!settlers.choose(home)&&!scout.choose(home)){local(home);inspect(home)}}
  plaque.tabIndex=0;plaque.setAttribute("role","button")
  plaque.onkeydown=e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();plaque.click()}}
  const legend=root.querySelector('nav')!
@@ -204,7 +201,7 @@
    ctx.strokeStyle='#352b21';ctx.lineWidth=5/scale;ctx.stroke(p)
    ctx.strokeStyle=a===selected?'#ffd267':'#fff4cf';ctx.lineWidth=2.6/scale;ctx.stroke(p)
   }
-  scout.draw(ctx,scale,home)
+  scout.draw(ctx,scale,home);settlers.paint(ctx,scale)
   const a=hover||selected
   out.textContent=a?(a.name||'№ '+a.id)+' · '+names[a.type]+(a.coastal?' · Побережье':'')+(a.river?' · Река':''):'Карта мира'
  }
@@ -217,14 +214,14 @@
   plaque.title="Сведения о провинции · "+home.census.city
   locate.title='Моя провинция · '+home.name
   bank.reset(world.sites.filter(a=>a.owner===faction.cultureId))
-  city.update()
+  local(home)
   layer=paint(world);selected=home;hover=undefined;reset()
  }
  function change(f:number,px=0,py=0){
   const z=Math.min(6,Math.max(1,zoom*f))
   x=px+(x-px)*z/zoom;y=py+(y-py)*z/zoom;zoom=z;hover=undefined;draw()
  }
- locate.onclick=()=>focusRegion(home)
+ locate.onclick=()=>{local(home);focusRegion(home)}
  function focusRegion(r:Region){
   selected=r;hover=undefined
   zoom=Math.min(6,Math.max(2,1.6/Math.min(canvas.clientWidth/W,canvas.clientHeight/H)))
@@ -249,11 +246,11 @@
    const a=hit(e);if(a!==hover){hover=a;draw()}
   }
  }
- canvas.onpointerup=e=>{if(!moved){selected=hit(e);hover=undefined;draw();if(selected&&!scout.choose(selected)){if(selected.owner===faction.cultureId)inspect(selected);else if(frontier(bank.land()).includes(selected))preview(selected);else if(bank.scout().reports.has(selected))scout.report(selected)}}drag=undefined}
+ canvas.onpointerup=e=>{if(!moved){selected=hit(e);hover=undefined;draw();if(selected&&!settlers.choose(selected)&&!scout.choose(selected)){if(selected.owner===faction.cultureId){local(selected);inspect(selected)}else if(bank.scout().reports.has(selected))scout.report(selected)}}drag=undefined}
  canvas.onpointercancel=()=>drag=undefined
  canvas.onpointerleave=()=>{hover=undefined;draw()}
  root.querySelector('#again')!.addEventListener('click',fresh)
- const key=(e:KeyboardEvent)=>{if(e.key==='Escape'&&!root.querySelector('dialog[open]')&&!scout.cancel())exit()}
+ const key=(e:KeyboardEvent)=>{if(e.key==='Escape'&&!root.querySelector('dialog[open]')&&!settlers.cancel()&&!scout.cancel())exit()}
  function exit(){
   window.removeEventListener('resize',draw);window.removeEventListener('keydown',key)
   root.remove();close()

--- a/caravans.ts
+++ b/caravans.ts
@@ -0,0 +1,94 @@
+import {destination,march,recruit,type Caravan} from './expansion'
+import {forecast,harvest} from './economy'
+import {names,type Region} from './world'
+import type {treasury} from './treasury'
+import {signed} from './supplies'
+export function caravans(root:HTMLElement,bank:ReturnType<typeof treasury>,origin:()=>Region,pool:readonly string[],draw:()=>void,focus:(r:Region)=>void,select:(r:Region)=>void){
+ const d=document.createElement('dialog');d.id='settlement';root.append(d)
+ const article=root.querySelector('article')!,hint=document.createElement('button')
+ hint.id='settlerHint';article.append(hint)
+ const pins=new Map<Caravan,HTMLButtonElement>()
+ let active:Caravan|undefined
+ const name=(r:Region)=>r.name||'№ '+r.id
+ function cancel(){if(!active)return false;active=undefined;draw();return true}
+ hint.onclick=cancel
+ function pick(u:Caravan){active=u;draw()}
+ function show(title:string,text:string,actions:[string,()=>void][]){
+  d.innerHTML='<h2>'+title+'</h2>'+text
+  for(const [label,act] of actions){
+   const b=document.createElement('button');b.textContent=label;b.onclick=()=>{d.close();act()};d.append(b)
+  }
+  const close=document.createElement('button');close.textContent='Закрыть';close.onclick=()=>d.close();d.append(close)
+  d.showModal()
+ }
+ function manage(){
+  cancel()
+  const actions:[string,()=>void][]=[]
+  for(const u of bank.state().units){
+   const to=u.path.at(-1)
+   actions.push(['Отряд '+u.id+' · '+name(u.at)+(to?' → '+name(to)+' · '+u.path.length+' х.':' · Ожидает'),()=>{
+    focus(u.at)
+    show('Отряд '+u.id,'<p>'+name(u.at)+' · 1 000 жителей</p>',[
+     ['Выбрать цель',()=>pick(u)],...(to?[['Остановиться',()=>{u.path=[];draw()}] as [string,()=>void]]:[])])
+   }])
+  }
+  actions.push(['Найм · '+origin().name,()=>root.querySelector<HTMLButtonElement>('#hire')!.click()])
+  show('Поселенцы','<p>Каждый отряд расходует 1 пищу за ход и проходит одну провинцию по суше. При прибытии он основывает город.</p>',actions)
+ }
+ root.addEventListener('manageSettlers',manage)
+ root.addEventListener('recruitSettler',()=>{
+  const unit=recruit(bank.state(),origin())
+  if(unit){bank.render();pick(unit)}
+ })
+ function choose(r:Region){
+  if(!active)return false
+  const u=active,s=bank.state(),path=destination(s,u,r)
+  if(!path.length){
+   show('Цель недоступна','<p>'+(r.owner?'Провинция уже заселена.':r.type===5?'Выберите сушу.':s.units.some(v=>v!==u&&v.path.at(-1)===r)?'Сюда уже направляется другой отряд.':'Нет сухопутного маршрута.')+'</p>',[['Отменить выбор',cancel]])
+   return true
+  }
+  const next=forecast({...s,settlers:s.settlers-1},[...bank.land(),{...r,census:{city:'',groups:{},total:1000}}])
+  show('Провинция № '+r.id,'<b>'+names[r.type]+' · Урожай +'+harvest(r)+'</b><p>Отряд '+u.id+' · Ходов до основания города — '+path.length+'</p><p>Прогноз при текущих условиях<br>Баланс пищи '+signed(next.foodBalance)+' · Цель стабильности '+next.target+'%</p>',[['Отправить',()=>{u.path=path;cancel()}],['Другая цель',()=>{}]])
+  return true
+ }
+ const arrival=document.createElement('button');arrival.id='arrival';arrival.hidden=true;article.append(arrival)
+ function turn(){
+  const founded=march(bank.state(),bank.land(),pool)
+  if(founded.length){
+   const last=founded[founded.length-1]
+   select(last);bank.render()
+   arrival.hidden=false;arrival.textContent='Основано · '+founded.map(name).join(', ')+' ›'
+   arrival.onclick=()=>{arrival.hidden=true;focus(last)}
+  }else arrival.hidden=true
+ }
+ function paint(ctx:CanvasRenderingContext2D,scale:number){
+  const list=bank.state().units
+  if(!list.includes(active!))active=undefined
+  if(bank.state().turn===1&&!list.length)arrival.hidden=true
+  hint.hidden=!active;article.classList.toggle('dispatch',!!active)
+  if(active)hint.textContent='Отряд '+active.id+' · Выберите землю · Отмена'
+  for(const [u,b] of pins)if(!list.includes(u)){b.remove();pins.delete(u)}
+  for(const u of list){
+   let pin=pins.get(u)
+   if(!pin){
+    pin=document.createElement('button');pin.className='wagon'
+    pin.innerHTML='⚑ <b>'+u.id+'</b>';article.append(pin);pins.set(u,pin)
+    pin.onclick=()=>{if(active===u)manage();else{root.dispatchEvent(new Event('cancelScout'));pick(u)}}
+   }
+   const c=ctx.canvas,pt=ctx.getTransform().transformPoint(new DOMPoint(u.at.x,u.at.y))
+   const at=list.filter(v=>v.at===u.at),i=at.indexOf(u)
+   const x=pt.x*c.clientWidth/c.width,y=pt.y*c.clientHeight/c.height
+   const side=x<c.clientWidth/2?1:-1
+   pin.style.left=x+side*(Math.min(30,scale*19)+21)+'px'
+   pin.style.top=y+(i-(at.length-1)/2)*31+'px'
+   pin.classList.toggle('current',active===u)
+   pin.title='Поселенцы '+u.id+(u.path.length?' · Осталось ходов '+u.path.length:' · Выбрать цель')
+   if(!u.path.length)continue
+   ctx.save();ctx.beginPath();ctx.moveTo(u.at.x,u.at.y)
+   for(const r of u.path)ctx.lineTo(r.x,r.y)
+   ctx.strokeStyle='#462325';ctx.lineWidth=6/scale;ctx.stroke()
+   ctx.setLineDash([9/scale,4/scale]);ctx.strokeStyle='#ffb470';ctx.lineWidth=3/scale;ctx.stroke();ctx.restore()
+  }
+ }
+ return {choose,cancel,turn,paint}
+}

--- a/construction.ts
+++ b/construction.ts
@@ -8,13 +8,13 @@
  root.append(menu)
  const button=document.createElement('button')
  button.id='build'
- root.querySelector('#again')!.before(button)
+ root.querySelector('#commands')!.append(button)
  const note=document.createElement('div')
  note.id='completion';note.role='status';root.append(note)
  let timer=0
  function update(done?:Kind){
   const p=home().project
-  button.textContent=p?style.names[p.kind]+' · '+p.remaining:'Строительство'
+  button.textContent='Строительство'+(p?' · '+p.remaining:'')
   note.hidden=!done
   clearTimeout(timer)
   if(done){

--- a/economy.ts
+++ b/economy.ts
@@ -1,7 +1,8 @@
+import type {Caravan} from './expansion'
 import {bonuses,buildTurn} from './buildings.ts'
 import type {Region} from './world'
 export const rates=['Низкие','Обычные','Высокие']
-export function initial(){return {turn:1,gold:100,stability:70,reserve:30,tax:1,food:30,settlers:0}}
+export function initial(){return {turn:1,gold:100,stability:70,reserve:30,tax:1,food:30,serial:0,units:[] as Caravan[],get settlers(){return this.units.length}}}
 export type State=ReturnType<typeof initial>
 export const citizens=(r:Region)=>r.census?.total??20000
 export const harvest=(r:Region)=>([5,3,1,3,2,0][r.type]??5)+(r.river?1:0)
@@ -48,7 +49,7 @@
 export function prepare(s:State,land:Region[]){
  const r=source(land)
  if(!r||s.food<40||s.settlers>=3)return false
- resize(r,citizens(r)-1000);s.food-=40;s.settlers++
+ resize(r,citizens(r)-1000);s.food-=40
  return true
 }
 export function advance(s:State,land:Region[]){

--- a/expansion.ts
+++ b/expansion.ts
@@ -1,19 +1,33 @@
 import type {Region} from './world'
-import type {State} from './economy'
+import {prepare,type State} from './economy.ts'
 import {cities} from './population.ts'
 import {assignName} from './provinceNames.ts'
-export function frontier(land:Region[]){
- const options=new Set<Region>()
- for(const a of land)for(const b of a.adj.keys())if(!b.owner&&b.type!==5)options.add(b)
- return [...options].sort((a,b)=>a.id-b.id)
+import {route} from './scout.ts'
+export type Caravan={id:number,at:Region,path:Region[]}
+export function recruit(s:State,from:Region){
+ if(!from.owner||!prepare(s,[from]))return
+ const unit:Caravan={id:++s.serial,at:from,path:[]}
+ s.units.push(unit)
+ return unit
 }
-export function colonize(s:State,land:Region[],target:Region,pool:readonly string[]){
- if(!s.settlers||!frontier(land).includes(target))return false
- const free=cities.filter(name=>!land.some(a=>a.census?.city===name))
- const city=free[Math.floor(Math.random()*free.length)]??'Новая колония № '+target.id
- target.owner=land[0].owner
- target.census={city,total:1000,groups:{[target.owner!]:1000}}
- assignName(target,land,pool)
- land.push(target);s.settlers--
- return true
+export function destination(s:State,u:Caravan,r:Region){
+ if(!s.units.includes(u)||r.owner||r.type===5||s.units.some(v=>v!==u&&v.path.at(-1)===r))return []
+ return u.at===r?[r]:route(u.at,r)
 }
+export function march(s:State,land:Region[],pool:readonly string[]){
+ const founded:Region[]=[]
+ for(const u of [...s.units]){
+  const target=u.path.shift()
+  if(!target)continue
+  u.at=target
+  if(u.path.length||target.owner||target.type===5)continue
+  const free=cities.filter(name=>!land.some(a=>a.census?.city===name))
+  const city=free[Math.floor(Math.random()*free.length)]??'Новая колония № '+target.id
+  target.owner=land[0].owner
+  target.census={city,total:1000,groups:{[target.owner!]:1000}}
+  assignName(target,land,pool)
+  land.push(target);s.units.splice(s.units.indexOf(u),1)
+  founded.push(target)
+ }
+ return founded
+}

--- a/main.ts
+++ b/main.ts
@@ -50,7 +50,7 @@
  }
  modal.querySelector('h2')!.textContent=button.textContent
  const section=modal.querySelector('section')!
- section.textContent=['В этой версии доступно только главное меню.','Нет сохранённых партий.','','Венец эпох · 0.11.1\nПошаговая фэнтезийная 4X-стратегия.'][i]
+ section.textContent=['В этой версии доступно только главное меню.','Нет сохранённых партий.','','Венец эпох · 0.12\nПошаговая фэнтезийная 4X-стратегия.'][i]
  section.style.whiteSpace='pre-line'
  if(i===2){
  const label=document.createElement('label'),input=document.createElement('input')

--- a/menu.html
+++ b/menu.html
@@ -22,6 +22,6 @@
 <svg viewBox="0 0 340 90" fill="none" stroke="currentColor"><defs><g id="wing"><path d="M130 64H20l-9 -3 9 -3 9 3 90 0 -13 -6 22 3M133 70l-44 0 -12 -3M105 51l-13 -4 6 6z"/><path d="M144 59L119 25l32 21 -5 -22 18 22 -9 13z" fill="currentColor"/></g></defs><use href="#wing"/><use href="#wing" transform="translate(340) scale(-1 1)"/><circle cx="170" cy="48" r="34"/><path d="M170 0l9 37 -9 20 -9 -20zM143 63h54v4h-54zM145 71h50l-25 8z" fill="currentColor"/><path d="M170 22l3 14 -3 8 -3 -8z" fill="#173339" stroke="none"/></svg>
 <h1>ВЕНЕЦ<span>ЭПОХ</span></h1><div class="divider">◆</div>
 <button class="primary">Новая игра</button><button>Загрузить игру</button><button>Настройки</button><button>Об игре</button>
-</main><footer>v0.11.1</footer>
+</main><footer>v0.12</footer>
 <dialog><h2></h2><section></section><button type="button" data-dismiss>Назад</button></dialog>
 <script>GAMECODE</script></html>

--- a/missions.ts
+++ b/missions.ts
@@ -9,7 +9,7 @@
  control.id='scoutControl';d.id='missions'
  article.append(pin);root.querySelector('aside')!.before(control);root.append(d)
  let picking=false
- function select(value:boolean){picking=value;article.classList.toggle('picking',value);refresh()}
+ function select(value:boolean){if(value)root.dispatchEvent(new Event('scoutPick'));picking=value;article.classList.toggle('picking',value);refresh()}
  function show(title:string,body:string,actions:[string,()=>void][]){
   d.innerHTML='<h2>'+title+'</h2>'+body+'<div class="orders"></div>'
   for(const [label,fn] of actions){

--- a/supplies.ts
+++ b/supplies.ts
@@ -1,35 +1,19 @@
-import {forecast,prepare,source,harvest,consumption,delta,type State} from './economy'
-import {frontier} from './expansion'
+import {forecast,harvest,consumption,delta,type State} from './economy'
 import {names,type Region} from './world'
 export const signed=(n:number)=>n>0?'+'+n:String(n)
 export function localInfo(s:State,land:Region[],r:Region){
  const f=forecast(s,land)
  return '<div class="localFood">За ход · Население '+signed(delta(r,f.growth))+' · Урожай +'+(harvest(r)+(r.built?.includes('mill')?8:0))+' · Потребление '+consumption(r)+'</div>'
 }
-export function supplies(root:HTMLElement,d:HTMLDialogElement,s:State,land:Region[],refresh:()=>void,settlers:boolean){
- const f=forecast(s,land),donor=source(land)
+export function supplies(root:HTMLElement,d:HTMLDialogElement,s:State,land:Region[]){
+ const f=forecast(s,land)
  const rows=(list:[string,string|number][])=>list.map(([k,v])=>'<div class="ledger">'+k+'<b>'+v+'</b></div>').join('')
  const growth=land.reduce((sum,r)=>sum+delta(r,f.growth),0)
- const available=frontier(land)
- d.innerHTML='<h2>'+(settlers?'Поселенцы':'Пища')+'</h2>'+
- (settlers?
- rows([['Готовые группы',s.settlers+' / 3'],['Пища в запасе',s.food],['Провинция отправления',donor?.name??'Нет']])+
- '<p>Группа из 1 000 жителей самой населённой провинции требует 40 пищи. До основания города каждая группа потребляет ещё 1 пищу за ход. В провинции должны остаться минимум 2 000 жителей.</p>'+
- '<button id="prepare" '+(s.food<40||s.settlers>=3||!donor||!available.length?'disabled':'')+'>Подготовить группу</button>'+
- '<h3>Соседние земли</h3><p>Выберите провинцию для просмотра на карте. Заселение расходует одну группу.</p><div id="frontier"></div>':
+
+ d.innerHTML='<h2>'+ 'Пища' +'</h2>'+
  rows([['Запас',s.food+' / '+f.storage],['Снабжение столицы','+8'],['Урожай провинций',signed(f.fields)],['Мельницы',signed(f.buildings.food)],['Питание жителей',-f.eaten],['Доставка по стране',-f.delivery],['Поселенцы',-s.settlers],['Баланс за ход',signed(f.foodBalance)],['Запас на следующий ход',f.nextFood],['Изменение населения',signed(growth)]])+
  '<p>'+(f.shortage?'Голод! Не хватает '+f.shortage+' ед. пищи. Население сокращается, цель стабильности снижена на 20 пунктов.':f.foodBalance<0?'Недостающее продовольствие берётся из запасов. Рост замедлен.':f.nextFood===f.storage?'Склады заполнены. Излишки не накапливаются.':'Пища поступает в общий запас.')+'</p>'+
- '<p>Каждые 4 000 жителей или их часть потребляют 1 пищу. При нулевом балансе рост останавливается. Доставка стоит 4 за каждую новую провинцию, с пятой — 5. Мельница даёт 8 пищи за ход.</p><button id="toSettlers">Поселенцы ›</button>')+
+ '<p>Каждые 4 000 жителей или их часть потребляют 1 пищу. При нулевом балансе рост останавливается. Доставка стоит 4 за каждую новую провинцию, с пятой — 5. Мельница даёт 8 пищи за ход.</p><button id="toSettlers">Поселенцы ›</button>'+
  '<button type="button" data-dismiss>Закрыть</button>'
- d.querySelector('#prepare')?.addEventListener('click',()=>{if(prepare(s,land)){refresh();supplies(root,d,s,land,refresh,true)}})
- d.querySelector('#toSettlers')?.addEventListener('click',()=>supplies(root,d,s,land,refresh,true))
- if(!settlers)return
- const list=d.querySelector('#frontier')!
- if(!available.length)list.textContent='Нет доступной суши'
- for(const r of available){
-  const b=document.createElement('button')
-  b.textContent='№ '+r.id+' · '+names[r.type]+' · Урожай +'+harvest(r)
-  b.onclick=()=>{d.close();root.dispatchEvent(new CustomEvent('preview',{detail:r}))}
-  list.append(b)
- }
+ d.querySelector('#toSettlers')?.addEventListener('click',()=>{d.close();root.dispatchEvent(new Event('manageSettlers'))})
 }

--- a/treasury.ts
+++ b/treasury.ts
@@ -9,7 +9,7 @@
  '<path fill="#566d88" stroke="#c4dcf1" stroke-width="2" d="M4 6L16 2l12 4v9q-1 9-12 15Q5 24 4 15Z"/><path fill="#c4dcf1" d="M16 5v21Q7 21 7 15V8Z"/>'
 ]
 const signed=(x:number)=>x>0?'+'+x:String(x)
-export function treasury(root:HTMLElement){
+export function treasury(root:HTMLElement,origin:()=>Region){
  const bar=document.createElement('div')
  bar.id='treasury'
  const info=document.createElement('dialog')
@@ -22,13 +22,13 @@
  const stats=labels.map((label,i)=>{
   const b=document.createElement('button')
   b.innerHTML='<svg aria-hidden="true" viewBox="0 0 32 32">'+icons[i]+'</svg><div>'+(i===0?'Казна · Доход':label)+'<div><b></b> <em></em></div></div>'
-  b.onclick=()=>{tab=i;details();info.showModal()}
+  b.onclick=()=>{if(i===4){root.dispatchEvent(new Event('manageSettlers'));return}tab=i;details();info.showModal()}
   bar.append(b);return b
  })
  const end=document.createElement('button')
  end.id='endTurn';bar.append(end)
  let scout=createScout()
- const resetArmy=armyMenu(root,()=>s,render,()=>!!scout.at,()=>recruitScout(scout,land[0],s),()=>root.dispatchEvent(new Event('scoutOpen')))
+ const resetArmy=armyMenu(root,()=>s,render,()=>!!scout.at,()=>recruitScout(scout,origin(),s),()=>root.dispatchEvent(new Event('scoutOpen')),origin)
  end.onclick=()=>{const done=advance(s,land);render();onTurn(done);const arrived=step(scout,s.turn);root.dispatchEvent(new CustomEvent("scoutTurn",{detail:arrived}))}
  function render(){
   const f=forecast(s,land)
@@ -45,7 +45,7 @@
  }
  function details(){
   const f=forecast(s,land)
-  if(tab>=3){supplies(root,info,s,land,render,tab===4);return}
+  if(tab>=3){supplies(root,info,s,land);return}
   const rows=[
    [['В казне',s.gold],['Провинции',signed(f.base)],['Здания',signed(f.buildings.gold)],['Морская торговля',signed(f.sea)],['Речная торговля',signed(f.river)],['Налоговая ставка',signed(f.taxes)],['Стабильность',signed(f.adjustment)],['Доход за ход',signed(f.income)]],
    [['Сейчас',s.stability+'%'],['Ратуши в среднем',signed(f.civic)],['Размер государства',-f.sprawl],['Голод',-f.famine],['Целевой уровень',f.target+'%'],['В следующем ходу',(s.stability+f.change)+'%']],

--- a/verify-food.mjs
+++ b/verify-food.mjs
@@ -1,15 +1,15 @@
 import {initial,forecast,advance,prepare} from './economy.ts'
-import {colonize} from './expansion.ts'
+import {recruit,march,destination} from './expansion.ts'
 import assert from 'node:assert/strict'
 const region=(i)=>({id:i,owner:'fancesca',type:i%5,adj:new Map(),built:[],census:{city:'A',total:24000,groups:{fancesca:24000}}})
 const a=region(0),b=region(1),s=initial(),land=[a]
 delete b.owner;delete b.census;a.adj.set(b,{})
 assert(!prepare(s,land))
 s.food=50
-assert(prepare(s,land))
+const unit=recruit(s,a);assert(unit)
 assert.equal(a.census.total,23000)
 assert.equal(s.food,10)
-assert(colonize(s,land,b,['City']))
+unit.path=destination(s,unit,b);assert.equal(march(s,land,['City'])[0],b)
 assert.equal(b.census.total,1000)
 assert.equal(s.settlers,0)
 assert.equal(forecast(s,land).target,74)
@@ -24,3 +24,19 @@
  assert(t.food>0)
  for(const r of l)assert.equal(r.census.total,r.census.groups.fancesca)
 }
+const state=initial(),start=region(0),road=region(1),end=region(2),water=region(3)
+for(const r of [road,end,water])delete r.owner
+water.type=5
+start.adj.set(road,{});start.adj.set(water,{});road.adj.set(end,{})
+const territory=[start]
+state.food=80
+const first=recruit(state,start),second=recruit(state,start)
+assert.equal(state.settlers,2)
+assert.equal(destination(state,first,water).length,0)
+first.path=destination(state,first,end)
+assert.equal(destination(state,second,end).length,0)
+assert.equal(march(state,territory,['A','B']).length,0)
+assert.equal(first.at,road)
+assert.equal(march(state,territory,['A','B'])[0],end)
+assert.equal(state.settlers,1)
+assert(!road.owner)


```
