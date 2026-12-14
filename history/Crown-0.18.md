# Венец эпох · 0.18 · Настройки мира

Размеры карт — 96, 162 и 270 провинций. Пределы обителей — 12, 18 и 30. Доступны точное значение и диапазон. Пределы держав — 3, 5 и 8. Простой ИИ расширяется каждые 6 ходов до 4 провинций, пока удерживает столицу. Самостоятельная экономика, исследования и дипломатия соперников пока отсутствуют.

## Основание записи

Запись восстановлена по истории разработки и сравнению исходников. Предыдущая версия — 0.17.

Архив — Crown-0.18-source.zip

SHA-256 — `282743a7bc834bd807289957fdca35b824fe85fa05f3dc40ea56a0dc93a626b6`

## Изменённые файлы

- army.ts — изменён
- atlas.ts — изменён
- factions.css — изменён
- factions.ts — изменён
- hostiles.ts — изменён
- main.ts — изменён
- menu.html — изменён
- raiders.ts — изменён
- scout.ts — изменён
- settings.ts — добавлен
- verify-settings.mjs — добавлен
- world.ts — изменён

## Изменения кода

Сравнение файлов TypeScript, CSS, HTML, сборки и проверок. Изображения и зависимости исключены.

```diff
--- a/army.ts
+++ b/army.ts
@@ -1,4 +1,4 @@
-import {conclude,tribes,type Conflict} from './raiders'
+import {conclude,side,type Conflict} from './raiders'
 import {byId,era} from './research'
 import {scoutPrice,scoutCost} from './scout'
 import {strength,duel,army,rosterFor,total,hire,encounter,resolve,finish,type Battle} from './combat'
@@ -62,7 +62,7 @@
   const losses=total(b.initial)-total(b.own)
   const left=b.left
   panel.innerHTML=title(conflict?(conflict.target?'Оборона · '+conflict.target.name:'Штурм · '+conflict.base.r.name):b.training?'Учебный бой':mission())+
-   '<div class="summary">'+(conflict?tribes[conflict.base.tribe]+' · ':'')+'Раунд '+b.round+' / 5 · '+(b.training?'Без потерь для армии':'Потери сохраняются')+'</div>'+
+   '<div class="summary">'+(conflict?side(conflict.base)+' · ':'')+'Раунд '+b.round+' / 5 · '+(b.training?'Без потерь для армии':'Потери сохраняются')+'</div>'+
    '<div class="morale"><div>'+(throne()?'Чёрный Трон':'Фанческа')+' · '+total(b.own)+' отр.<br>Дух '+b.morale[0]+' / 6</div><div>Соперник · '+total(b.enemy)+' отр.<br>Дух '+b.morale[1]+' / 6</div></div>'+
    (b.result?'<div class="result"><h2>'+b.result+'</h2>Наши потери — '+losses+', у соперника — '+(b.startCount-total(b.enemy))+'.<p>'+(message||(b.training?'Учебные потери отменены.':b.result==='Победа'?'В казну поступило 45 золота.':'Задание завершено без награды.'))+'</p><button data-do="return">К армии</button></div>':
    '<div class="lanes">'+['Левый фланг','Центр','Правый фланг'].map((name,i)=>

--- a/atlas.ts
+++ b/atlas.ts
@@ -210,14 +210,14 @@
  }
  function reset(){zoom=1;x=y=0;draw()}
  function fresh(){
-  world=generate(crypto.getRandomValues(new Uint32Array(1))[0])
+  world=generate(crypto.getRandomValues(new Uint32Array(1))[0],faction.world.size)
   home=settle(world.sites,faction.cultureId,faction.startRule)
   plaque.textContent=assignName(home,world.sites,faction.provinceNames)
   home.census=populate(Math.random,faction.cultureId)
   plaque.title="Сведения о провинции · "+home.census.city
   locate.title='Моя провинция · '+home.name
   bank.reset(world.sites.filter(a=>a.owner===faction.cultureId))
-  enemies.reset(world.sites,home)
+  enemies.reset(world.sites,home,faction.world)
   local(home)
   layer=paint(world);selected=home;hover=undefined;reset()
  }
@@ -250,7 +250,7 @@
    const a=hit(e);if(a!==hover){hover=a;draw()}
   }
  }
- canvas.onpointerup=e=>{if(!moved){selected=hit(e);hover=undefined;draw();if(selected&&!settlers.choose(selected)&&!scout.choose(selected)){if(selected.owner===faction.cultureId){local(selected);inspect(selected)}else if(selected.owner==="raiders")enemies.open(selected);else if(bank.scout().reports.has(selected))scout.report(selected)}}drag=undefined}
+ canvas.onpointerup=e=>{if(!moved){selected=hit(e);hover=undefined;draw();if(selected&&!settlers.choose(selected)&&!scout.choose(selected)){if(selected.owner===faction.cultureId){local(selected);inspect(selected)}else if(selected.owner==="raiders"||selected.owner?.startsWith("rival"))enemies.open(selected);else if(bank.scout().reports.has(selected))scout.report(selected)}}drag=undefined}
  canvas.onpointercancel=()=>drag=undefined
  canvas.onpointerleave=()=>{hover=undefined;draw()}
  root.querySelector('#again')!.addEventListener('click',fresh)

--- a/factions.css
+++ b/factions.css
@@ -50,3 +50,15 @@
 #setup[data-culture=throne] article:after{background:linear-gradient(transparent 27%,#040c1a82 49%,#050e20fa 89%)}
 #setup .choices button{font-size:1.25em}
 @media(max-width:760px){#setup .choices{display:flex}#setup .choices button{font-size:1.07em;gap:.28em}}
+#worldSettings{max-width:760px;margin:auto;padding:1em 4%;color:#ffe8bc}
+#worldSettings h2{font-size:1.7em}
+#worldSettings .sizes{display:flex;gap:.4em;margin:.65em 0}
+#worldSettings button{flex:1;padding:.55em .1em;font-size:1em;color:#fff1d6;border:1px solid #98774680}
+#worldSettings button[aria-pressed=true]{background:#82502f80;border-color:#ffda8c}
+#worldSettings button span,#worldSettings p{font-size:.86em;color:#bcd2c9}
+#worldSettings label:not([hidden]){display:block;margin:.7em 0}
+#worldSettings b{float:right;color:#f6c36a}
+#worldSettings input{accent-color:#e5b962;cursor:pointer}
+#worldSettings input[type=range]{width:100%;display:block;margin:6px 0}
+#setup .spread[hidden]{display:none}
+@media(max-width:520px){#worldSettings button{font-size:.84em}}

--- a/factions.ts
+++ b/factions.ts
@@ -1,3 +1,4 @@
+import {settings,type Options} from './settings'
 import {throne} from './throne'
 import {renaissance,type Style} from './architecture'
 import {fancescaNames} from './provinceNames'
@@ -12,17 +13,22 @@
   description:'В Фанческе правят купеческие дома. За право украсить собор новой фреской они соперничают столь же яростно, как за морские пути. Пока послы торгуются в лоджиях, кондотьеры собирают войска под знамёнами золотой лилии.'
  },throne]
 }]
-export type Faction={raceId:string,cultureId:string,name:string,style:Style,seal:string,provinceNames:readonly string[],startRule:StartRule}
+export type Faction={world:Options,raceId:string,cultureId:string,name:string,style:Style,seal:string,provinceNames:readonly string[],startRule:StartRule}
 export function chooseFaction(cancel:()=>void,start:(f:Faction)=>void){
  const root=document.createElement('div')
  root.id='setup'
  root.innerHTML='<div class="frame"><header>Выбор фракции</header><div class="spread"><section><nav><button>Раса</button><button disabled>Культура</button></nav><div class="choices"></div></section><article><div class="copy"><small></small><h2></h2><p></p></div></article></div><div class="actions"><button>‹ Назад</button><button class="primary"></button></div></div>'
  document.body.append(root)
  const [raceTab,cultureTab,back,next]=root.querySelectorAll('button')
+ const config=settings(root)
  const list=root.querySelector('.choices')!
  let race=races[0],culture=race.cultures[0],step=0
  function render(stage:number){
   step=stage
+  config.box.hidden=step!==2
+  root.querySelector<HTMLElement>('.spread')!.hidden=step===2
+  root.querySelector('header')!.textContent=step===2?'Настройки мира · '+culture.name:'Выбор фракции'
+  if(step===2){next.textContent='Начать игру';config.box.querySelector<HTMLButtonElement>('[aria-pressed=true]')!.focus();return}
   root.dataset.culture=step?culture.id:""
   raceTab.setAttribute('aria-pressed',String(!step))
   cultureTab.disabled=!step
@@ -31,7 +37,7 @@
   root.querySelector('small')!.textContent=step?race.name+'  ◆  '+culture.government:'Раса'
   root.querySelector('h2')!.textContent=selected.name
   root.querySelector('p')!.textContent=selected.description
-  next.textContent=step?'Начать игру':'Выбрать культуру'
+  next.textContent=step?'Настройки мира':'Выбрать культуру'
   list.replaceChildren()
   for(const item of step?race.cultures:races){
    const button=document.createElement('button')
@@ -47,13 +53,14 @@
   if(step)next.focus({preventScroll:true})
  }
  function dispose(){window.removeEventListener('keydown',key);root.remove()}
- back.onclick=()=>{if(step){render(0);raceTab.focus()}else{dispose();cancel()}}
+ back.onclick=()=>{if(step===2){render(1)}else if(step){render(0);raceTab.focus()}else{dispose();cancel()}}
  raceTab.onclick=()=>render(0)
  cultureTab.onclick=()=>render(1)
  next.onclick=()=>{
   if(!step){render(1);return}
+  if(step===1){render(2);return}
   dispose()
-  start({raceId:race.id,cultureId:culture.id,name:culture.name,seal:culture.seal,style:culture.style,provinceNames:culture.provinceNames,startRule:culture.startRule})
+  start({world:config.read(),raceId:race.id,cultureId:culture.id,name:culture.name,seal:culture.seal,style:culture.style,provinceNames:culture.provinceNames,startRule:culture.startRule})
  }
  function key(e:KeyboardEvent){if(e.key==='Escape')back.click()}
  window.addEventListener('keydown',key)

--- a/hostiles.ts
+++ b/hostiles.ts
@@ -1,4 +1,4 @@
-import {camps,forts,tribes,tick,capacities,type Conflict,type Keep} from './raiders'
+import {populateWorld,expand,alive,rank,side,banners,tick,capacities,type Conflict,type Keep} from './raiders'
 import {total,units} from './combat'
 import {names,type Region} from './world'
 import type {treasury} from './treasury'
@@ -7,12 +7,12 @@
  const d=document.createElement('dialog');d.id='hostiles';root.append(d)
  const btn=document.createElement('button');btn.id='threats';root.querySelector('#commands')!.append(btn)
  const end=root.querySelector<HTMLButtonElement>('#endTurn')!
- const active=()=>bases.filter(b=>b.r.owner==='raiders')
+ const active=()=>bases.filter(alive)
  const near=(b:Keep)=>bank.land().some(r=>b.r.adj.has(r))
  const count=(arr:number[])=>arr.flatMap((n,i)=>n?[units[i].name+' × '+n]:[]).join(' · ')
  function badge(){
   const n=active().filter(b=>b.raid).length
-  btn.textContent=queue.length?'⚠ Защита · '+queue.length:n?'⚠ Набег · '+n:'Налётчики'
+  btn.textContent=queue.length?'⚠ Защита · '+queue.length:n?'⚠ Набег · '+n:'Противники'
   btn.classList.toggle('alarm',n>0)
  }
  function show(title:string,body:string,actions:[string,()=>void][]){
@@ -34,20 +34,21 @@
   const busy=end.disabled
   if(pending&&!busy)actions.push(['Защитить · '+pending.target!.name,()=>fight(pending)])
   const can=near(b)&&!busy&&!queue.length&&last!==bank.state().turn
-  if(can)actions.push(['Атаковать обитель',()=>fight({base:b,force:b.guard})])
+  if(can)actions.push(['Атаковать',()=>fight({base:b,force:b.guard})])
   actions.push(['Показать на карте',()=>focus(b.r)])
-  show(b.r.name!, '<b>'+forts[b.tier]+' · '+tribes[b.tribe]+'</b><p>'+names[b.r.type]+' · Гарнизон '+total(b.guard)+' / '+capacities[b.tier]+'</p><p>'+count(b.guard)+'</p>'+
+  show(b.r.name!, '<b>'+rank(b)+' · '+side(b)+'</b><p>'+names[b.r.type]+' · Гарнизон '+total(b.guard)+' / '+capacities[b.tier]+'</p><p>'+count(b.guard)+'</p>'+
    (b.raid?'<div class="warning">'+(pending?'Набег на ':'Через ход под ударом — ')+b.raid.target.name+'<p>'+count(b.raid.force)+'</p></div>':'')+
    '<p>'+(!near(b)?'Для атаки нужна общая граница.':busy?'Завершите текущий бой.':queue.length?'Сначала отразите набеги.':!can?'Одна атака за ход.':'Победа освободит землю для поселенцев и принесёт '+[30,55,90][b.tier]+' золота.')+'</p>',actions)
  }
  function list(){
   const arr=active().sort((a,b)=>Number(!!b.raid)-Number(!!a.raid)||Number(near(b))-Number(near(a)))
-  show('Налётчики','<p>'+(arr.length?'Обители восстанавливают один отряд каждые три хода в отсутствие похода. Набеги происходят с интервалом 4–8 ходов.':'Все обители уничтожены.')+'</p>',arr.map(b=>[(b.raid?'⚠ '+b.raid.target.name+' ← ':near(b)?'◆ ':'')+b.r.name+' · '+forts[b.tier]+' · '+total(b.guard),()=>inspect(b)]))
+  show('Противники','<p>'+(arr.length?'Державы · '+new Set(arr.filter(b=>b.realm!==undefined).map(b=>b.realm)).size+' · Обители · '+arr.filter(b=>b.realm===undefined).length+'</p><p>Державы занимают соседнюю землю раз в 6 ходов, до 4 провинций. Потеря столицы останавливает расширение. Гарнизоны восстанавливают один отряд каждые три хода в отсутствие похода. Набеги происходят с интервалом 4–8 ходов.':'Противников нет.')+'</p>',arr.map(b=>[(b.raid?'⚠ '+b.raid.target.name+' ← ':near(b)?'◆ ':'')+b.r.name+' · '+rank(b)+' · '+total(b.guard),()=>inspect(b)]))
  }
  btn.onclick=()=>queue.length?inspect(queue[0].base):list()
  end.addEventListener('click',e=>{if(queue.length){e.stopImmediatePropagation();inspect(queue[0].base)}},true)
  root.addEventListener('resolved',()=>{badge();draw()})
  function turn(){
+  expand(bases,bank.state().turn,[...bank.state().units.flatMap(u=>u.path),...bank.scout().path])
   queue=tick(bases,bank.land(),bank.state().turn)
   badge()
   if(queue.length)inspect(queue[0].base)
@@ -60,11 +61,11 @@
   for(const b of active()){
    const r=b.r,p=outline(r)
    ctx.save()
-   ctx.fillStyle='#06060aea';ctx.fill(p);ctx.strokeStyle='#040405';ctx.lineWidth=3;ctx.stroke(p)
+   ctx.fillStyle=b.realm===undefined?'#06060aea':banners[b.realm];ctx.fill(p);ctx.strokeStyle='#040405';ctx.lineWidth=3;ctx.stroke(p)
    ctx.strokeStyle='#d9c4a6';ctx.lineWidth=1;ctx.stroke(p)
    ctx.translate(r.x,r.y);const ratio=Math.min(1.65,Math.max(1,.77/scale));ctx.scale(ratio,ratio)
    ctx.fillStyle='#fff2d6';ctx.textAlign='center';ctx.font='24px Georgia'
-   ctx.fillText(['▲','♜','♛'][b.tier],0,1)
+   ctx.fillText(b.realm!==undefined?(b.tier===2?'♚':'⚑'):['▲','♜','♛'][b.tier],0,1)
    ctx.font='bold 16px Georgia';ctx.fillText(String(total(b.guard)),0,20)
    if(scale>1){ctx.font='15px Book';ctx.lineWidth=4;ctx.strokeStyle='#09090b';ctx.strokeText(r.name!,0,37);ctx.fillText(r.name!,0,37)}
    ctx.restore()
@@ -78,5 +79,5 @@
    }
   }
  }
- return {turn,paint,reset(sites:Region[],home:Region){bases=camps(sites,home);last=0;queue=[];badge()},open(r:Region){const b=active().find(b=>b.r===r);if(b)inspect(b)}}
+ return {turn,paint,reset(sites:Region[],home:Region,o:import("./settings").Options){bases=populateWorld(sites,home,o);last=0;queue=[];badge()},open(r:Region){const b=active().find(b=>b.r===r);if(b)inspect(b)}}
 }

--- a/main.ts
+++ b/main.ts
@@ -50,7 +50,7 @@
  }
  modal.querySelector('h2')!.textContent=button.textContent
  const section=modal.querySelector('section')!
- section.textContent=['В этой версии доступно только главное меню.','Нет сохранённых партий.','','Венец эпох · 0.17\nПошаговая фэнтезийная 4X-стратегия.'][i]
+ section.textContent=['В этой версии доступно только главное меню.','Нет сохранённых партий.','','Венец эпох · 0.18\nПошаговая фэнтезийная 4X-стратегия.'][i]
  section.style.whiteSpace='pre-line'
  if(i===2){
  const label=document.createElement('label'),input=document.createElement('input')

--- a/menu.html
+++ b/menu.html
@@ -22,6 +22,6 @@
 <svg viewBox="0 0 340 90" fill="none" stroke="currentColor"><defs><g id="wing"><path d="M130 64H20l-9 -3 9 -3 9 3 90 0 -13 -6 22 3M133 70l-44 0 -12 -3M105 51l-13 -4 6 6z"/><path d="M144 59L119 25l32 21 -5 -22 18 22 -9 13z" fill="currentColor"/></g></defs><use href="#wing"/><use href="#wing" transform="translate(340) scale(-1 1)"/><circle cx="170" cy="48" r="34"/><path d="M170 0l9 37 -9 20 -9 -20zM143 63h54v4h-54zM145 71h50l-25 8z" fill="currentColor"/><path d="M170 22l3 14 -3 8 -3 -8z" fill="#173339" stroke="none"/></svg>
 <h1>ВЕНЕЦ<span>ЭПОХ</span></h1><div class="divider">◆</div>
 <button class="primary">Новая игра</button><button>Загрузить игру</button><button>Настройки</button><button>Об игре</button>
-</main><footer>v0.17</footer>
+</main><footer>v0.18</footer>
 <dialog><h2></h2><section></section><button type="button" data-dismiss>Назад</button></dialog>
 <script>GAMECODE</script></html>

--- a/raiders.ts
+++ b/raiders.ts
@@ -9,19 +9,22 @@
 ]
 export const capacities=[4,7,10]
 const types=[[0,1,3,0,1,3,4,0,1,3],[0,1,4,0,2,4,1,0,2,4],[1,0,3,1,2,0,1,3,0,2]]
-export type Keep={r:Region,tier:number,tribe:number,guard:number[],next:number,raid?:{target:Region,force:number[],due:number}}
+export type Keep={realm?:number,r:Region,tier:number,tribe:number,guard:number[],next:number,raid?:{target:Region,force:number[],due:number}}
 export type Conflict={base:Keep,target?:Region,force:number[]}
 function delay(random:()=>number){return 4+Math.floor(random()*5)}
-export function camps(sites:Region[],home:Region,random=Math.random){
+export function camps(sites:Region[],home:Region,random=Math.random,count=12){
  const bases:Keep[]=[]
  const roll=(n:number)=>Math.floor(random()*n)
  const offset=roll(3)
  const pools=titles.map(v=>[...v])
- for(let i=0;i<12;i++){
-  const candidates=sites.filter(r=>r.type!==5&&!r.owner&&r!==home&&!home.adj.has(r)&&!r.adj.has(home)&&!bases.some(b=>b.r.adj.has(r)))
-  if(!candidates.length)continue
-  const r=candidates[roll(candidates.length)],tier=[0,1,2,0,1,0,2,0,1,0,2,0][i],tribe=(offset+i)%3
+ for(let i=0;i<count;i++){
+  const all=sites.filter(r=>r.type!==5&&!r.owner&&r!==home&&!home.adj.has(r)&&!r.adj.has(home))
+  const spaced=all.filter(r=>!bases.some(b=>b.r.adj.has(r)))
+  const candidates=spaced.length?spaced:all
+  if(!candidates.length)break
+  const r=candidates[roll(candidates.length)],tier=[0,1,2,0,1,0,2,0,1,0,2,0][i%12],tribe=(offset+i)%3
   r.owner='raiders'
+  if(!pools[tribe].length)pools[tribe]=titles[tribe].map(t=>t+" II")
   r.name=pools[tribe].splice(roll(pools[tribe].length),1)[0]
   const guard=[0,0,0,0,0,0]
   for(const t of types[tribe].slice(0,capacities[tier]))guard[t]++
@@ -32,7 +35,7 @@
 export function tick(bases:Keep[],land:Region[],turn:number,random=Math.random){
  const incoming:Conflict[]=[]
  for(const b of bases){
-  if(b.r.owner!=='raiders')continue
+  if(!alive(b))continue
   if(b.raid){
    if(turn>=b.raid.due)incoming.push({base:b,...b.raid})
    continue
@@ -60,11 +63,11 @@
   if(!win){
    b.guard=[...survivors]
    if(!total(b.guard))b.guard[0]=1
-   return 'Обитель устояла.'
+   return 'Гарнизон устоял.'
   }
   delete b.r.owner;delete b.raid
   const loot=[30,55,90][b.tier];s.gold+=loot
-  return 'Обитель уничтожена. Добыча — '+loot+' золота. Провинция открыта для заселения.'
+  return (b.realm===undefined?'Обитель уничтожена.':'Гарнизон разбит.')+' Добыча — '+loot+' золота. Провинция открыта для заселения.'
  }
  b.guard=b.guard.map((n,i)=>n+survivors[i]);delete b.raid
  if(win)return 'Набег отражён. Запасы целы.'
@@ -72,3 +75,33 @@
  s.gold-=gold;s.food-=food;s.stability-=order
  return c.target.name+' разграблена. Золото −'+gold+', пища −'+food+', стабильность −'+order+'.'
 }
+export const realms=['Астера','Веллар','Корвин','Тарнис','Ровена','Сармат','Иллион','Дорн']
+export const banners=['#9c3033','#3546a0','#813da0','#167378','#b25916','#5c741c','#984169','#436482']
+export const alive=(b:Keep)=>b.r.owner===(b.realm===undefined?'raiders':'rival'+b.realm)
+export const rank=(b:Keep)=>b.realm===undefined?forts[b.tier]:b.tier===2?'Столица':'Провинция'
+export const side=(b:Keep)=>b.realm===undefined?tribes[b.tribe]:realms[b.realm]
+function occupy(r:Region,id:number,turn:number):Keep{
+ r.owner='rival'+id
+ r.name=realms[id]+(turn===1?'':' · '+r.id)
+ return {r,realm:id,tier:turn===1?2:1,tribe:2,guard:turn===1?[2,4,1,2,1,0]:[2,2,0,1,0,0],next:turn+5}
+}
+export function populateWorld(sites:Region[],home:Region,o:import('./settings').Options,random=Math.random){
+ const rivals:Keep[]=[]
+ for(let i=0;i<o.rivals;i++){
+  const options=sites.filter(r=>!r.owner&&r.type!==5&&r!==home&&!home.adj.has(r))
+  const score=(r:Region)=>Math.min(...[home,...rivals.map(b=>b.r)].map(a=>Math.hypot(a.x-r.x,a.y-r.y)))
+  options.sort((a,b)=>score(b)-score(a))
+  const pool=options.filter(a=>[...a.adj.keys()].some(b=>b.type!==5&&!b.owner))
+  rivals.push(occupy((pool.length?pool:options)[Math.floor(random()*Math.min(4,pool.length||options.length))],i,1))
+ }
+ return [...rivals,...camps(sites,home,random,o.low+Math.floor(random()*(o.high-o.low+1)))]
+}
+export function expand(bases:Keep[],turn:number,blocked:Region[]){
+ if(turn%6)return
+ for(let id=0;id<realms.length;id++){
+  const own=bases.filter(b=>alive(b)&&b.realm===id)
+  if(!own.some(b=>b.tier===2)||own.length>=4)continue
+  const pool=own.flatMap(b=>[...b.r.adj.keys()]).filter(r=>!r.owner&&r.type!==5&&!blocked.includes(r))
+  if(pool.length)bases.push(occupy(pool[Math.floor(Math.random()*pool.length)],id,turn))
+ }
+}

--- a/scout.ts
+++ b/scout.ts
@@ -11,7 +11,7 @@
  const seen=new Map<Region,Region[]>([[start,[]]])
  for(const [a,path] of seen){
   if(a===target)return path
-  for(const b of a.adj.keys())if(b.type!==5&&b.owner!=='raiders'&&!seen.has(b))seen.set(b,[...path,b])
+  for(const b of a.adj.keys())if(b.type!==5&&b.owner!=='raiders'&&!b.owner?.startsWith('rival')&&!seen.has(b))seen.set(b,[...path,b])
  }
  return []
 }

--- a/settings.ts
+++ b/settings.ts
@@ -0,0 +1,29 @@
+export type Options={size:number,low:number,high:number,rivals:number}
+export function settings(root:HTMLElement){
+ const box=document.createElement('div')
+ box.id='worldSettings'
+ box.hidden=true
+ root.querySelector('.spread')!.after(box)
+ box.innerHTML='<h2>Размер карты</h2><div class="sizes">'+['Маленькая','Средняя','Большая'].map((s,i)=>'<button data-size="'+i+'">'+s+'<br><span>'+[96,162,270][i]+' провинций</span></button>').join('')+'</div><label><input type="checkbox"> Случайное число обителей</label>'+
+ ['Обители нейтралов','Максимум','Вражеские державы'].map((s,i)=>'<label><span>'+s+'</span> <b></b><input type="range" min="0" value="'+[12,16,2][i]+'"></label>').join('')+'<p>Каждая держава начинает с одной столицы. Значение 0 отключает соответствующих противников.</p>'
+ const [random,a,b,c]=box.querySelectorAll('input')
+ const buttons=box.querySelectorAll('button')
+ let size=1
+ function update(){
+  b.parentElement!.hidden=!random.checked
+  a.previousElementSibling!.previousElementSibling!.textContent=random.checked?'Минимум обителей':'Обители нейтралов'
+  for(const el of [a,b,c])el.previousElementSibling!.textContent=el.value+' / '+el.max
+ }
+ buttons.forEach((el,i)=>el.onclick=()=>{
+  size=i
+  buttons.forEach(x=>x.setAttribute('aria-pressed',String(x===el)))
+  a.max=b.max=String([12,18,30][i]);c.max=String([3,5,8][i])
+  update()
+ })
+ random.onchange=()=>{if(random.checked&&a.value===b.value&&+a.value>0)a.value=String(Math.max(0,+a.value-4));update()}
+ a.oninput=()=>{if(+a.value>+b.value)b.value=a.value;update()}
+ b.oninput=()=>{if(+b.value<+a.value)a.value=b.value;update()}
+ c.oninput=update
+ buttons[1].click()
+ return {box,read:():Options=>({size:[96,162,270][size],low:+a.value,high:random.checked?+b.value:+a.value,rivals:+c.value})}
+}

--- a/verify-settings.mjs
+++ b/verify-settings.mjs
@@ -0,0 +1,18 @@
+import {generate,settle,rng} from './world.ts'
+import {populateWorld,expand,alive} from './raiders.ts'
+import assert from 'node:assert/strict'
+for(const [size,limit,max] of [[96,12,3],[162,18,5],[270,30,8]])for(let i=1;i<=40;i++){
+ const {sites}=generate(i*892,size),random=rng(i)
+ assert.equal(sites.length,size)
+ const h=settle(sites,'fancesca',{terrain:0,preferSea:true,minNeighbours:2},random)
+ const low=i===1?0:i%2?2:limit,high=i===1?0:limit,rivals=i===1?0:max
+ const arr=populateWorld(sites,h,{size,low,high,rivals},random)
+ assert.equal(arr.filter(b=>b.realm!==undefined).length,rivals)
+ assert(arr.length>=low+rivals&&arr.length<=high+rivals)
+ assert(arr.every(b=>alive(b)&&!h.adj.has(b.r)))
+ assert.equal(new Set(arr.map(b=>b.r.name)).size,arr.length)
+ for(let t=6;t<=30;t+=6)expand(arr,t,[])
+ assert(arr.length<=rivals*4+high)
+ assert.equal(new Set(arr.map(b=>b.r)).size,arr.length)
+}
+console.log('120 worlds OK')

--- a/world.ts
+++ b/world.ts
@@ -27,11 +27,11 @@
  }
  return p
 }
-export function generate(seed:number){
+export function generate(seed:number,count=162){
  const rand=rng(seed),sites:Region[]=[]
- while(sites.length<162){
+ while(sites.length<count){
   const p={x:30+rand()*(W-60),y:30+rand()*(H-60)}
-  if(sites.every(a=>dist(p,a)>59))sites.push({...p,id:sites.length+1,poly:[],adj:new Map(),type:0,depth:Infinity,river:false})
+  if(sites.every(a=>dist(p,a)>59*Math.sqrt(162/count)))sites.push({...p,id:sites.length+1,poly:[],adj:new Map(),type:0,depth:Infinity,river:false})
  }
  // Cache shared coastlines in both directions to keep borders watertight.
  const edges=new Map<string,Point[]>()
@@ -68,7 +68,7 @@
  for(const a of queue)for(const b of a.adj.keys())if(b.depth>a.depth+1){
   b.depth=a.depth+1;queue.push(b)
  }
- if(queue.length!==sites.length)return generate(seed+1)
+ if(queue.length!==sites.length)return generate(seed+1,count)
  for(const a of sites)if(a.depth){
   const wet=Math.sin(a.x/155+w)+Math.cos(a.y/105+k)+rand()*.85
   const ridge=Math.sin(a.x/125+a.y/180+l)+Math.cos(a.y/140+v)+.35*a.depth+rand()*.55
@@ -93,7 +93,7 @@
   rivers.push(path)
   if(rivers.length===6)break
  }
- if(rivers.length<3||names.some((_,i)=>sites.filter(a=>a.type===i).length<4))return generate(seed+1)
+ if(rivers.length<3||names.some((_,i)=>sites.filter(a=>a.type===i).length<4))return generate(seed+1,count)
  return {sites,rivers,seed}
 }
 


```
