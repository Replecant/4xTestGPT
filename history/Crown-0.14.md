# Венец эпох · 0.14 · Налётчики

Лагеря, форпосты и цитадели с гарнизонами. Дикие гоблины, кобольды и мятежники нападают на соседние владения.

## Основание записи

Запись восстановлена по истории разработки и сравнению исходников. Предыдущая версия — 0.13.

Архив — Crown-0.14-source.zip

SHA-256 — `6dbe78539b8c1b85e1c0c6419e422088e27ee7e0927c5b9a96b7ba2591334098`

## Изменённые файлы

- army.ts — изменён
- atlas.css — изменён
- atlas.ts — изменён
- combat.ts — изменён
- factions.ts — изменён
- hostiles.ts — добавлен
- main.ts — изменён
- menu.html — изменён
- raiders.ts — добавлен
- scout.ts — изменён
- verify-raiders.mjs — добавлен
- world.ts — изменён

## Изменения кода

Сравнение файлов TypeScript, CSS, HTML, сборки и проверок. Изображения и зависимости исключены.

```diff
--- a/army.ts
+++ b/army.ts
@@ -1,3 +1,4 @@
+import {conclude,tribes,type Conflict} from './raiders'
 import {byId,era} from './research'
 import {scoutPrice,scoutCost} from './scout'
 import {strength,duel,army,units,total,hire,encounter,resolve,finish,type Battle} from './combat'
@@ -8,7 +9,24 @@
  const button=document.createElement('button')
  button.id='armyButton'
  root.querySelector('#endTurn')!.before(button)
- let a=army(),battle:Battle|undefined
+ let a=army(),battle:Battle|undefined,conflict:Conflict|undefined,message=''
+ root.addEventListener('conflict',e=>{
+  const c:Conflict=(e as CustomEvent).detail
+  conflict=c;message=''
+  battle=encounter(a,false,get().research,c.force)
+  if(!total(a.counts)){
+   battle.result='Поражение'
+   result(battle)
+  }
+  update();field(battle);panel.showModal()
+ })
+ function result(b:Battle){
+  if(!conflict){finish(b,a,get());return}
+  if(!b.result||message)return
+  a.counts=[...b.own]
+  message=conclude(conflict,get(),b.enemy,b.result==='Победа')
+  root.dispatchEvent(new Event('resolved'))
+ }
  function update(){
   root.querySelector<HTMLButtonElement>('#endTurn')!.disabled=!!battle&&!battle.training&&!battle.result
   button.innerHTML='<span aria-hidden="true">♞</span><div>Армия<br><b>'+total(a.counts)+'</b> отр.</div>'
@@ -40,10 +58,10 @@
  function field(b:Battle){
   const losses=total(b.initial)-total(b.own)
   const left=b.left
-  panel.innerHTML=title(b.training?'Учебный бой':'Контракт республики')+
-   '<div class="summary">Раунд '+b.round+' / 5 · '+(b.training?'Без потерь для армии':'Потери сохраняются')+'</div>'+
+  panel.innerHTML=title(conflict?(conflict.target?'Оборона · '+conflict.target.name:'Штурм · '+conflict.base.r.name):b.training?'Учебный бой':'Контракт республики')+
+   '<div class="summary">'+(conflict?tribes[conflict.base.tribe]+' · ':'')+'Раунд '+b.round+' / 5 · '+(b.training?'Без потерь для армии':'Потери сохраняются')+'</div>'+
    '<div class="morale"><div>Фанческа · '+total(b.own)+' отр.<br>Дух '+b.morale[0]+' / 6</div><div>Соперник · '+total(b.enemy)+' отр.<br>Дух '+b.morale[1]+' / 6</div></div>'+
-   (b.result?'<div class="result"><h2>'+b.result+'</h2>Выбыло отрядов у Фанчески — '+losses+', у соперника — '+(6-total(b.enemy))+'.<p>'+(b.training?'Учебные потери отменены.':b.result==='Победа'?'В казну поступило 45 золота.':'Контракт завершён без награды.')+'</p><button data-do="return">К армии</button></div>':
+   (b.result?'<div class="result"><h2>'+b.result+'</h2>Выбыло отрядов у Фанчески — '+losses+', у соперника — '+(b.startCount-total(b.enemy))+'.<p>'+(message||(b.training?'Учебные потери отменены.':b.result==='Победа'?'В казну поступило 45 золота.':'Контракт завершён без награды.'))+'</p><button data-do="return">К армии</button></div>':
    '<div class="lanes">'+['Левый фланг','Центр','Правый фланг'].map((name,i)=>
     '<div><small>'+name+' · '+(i===1?2:1)+'</small><div class="enemy">'+unit(b.right[i])+'</div><label>Ваш отряд<select aria-label="'+name+'" data-lane="'+i+'">'+[-1,...units.map((_,i)=>i)].filter(j=>j<0||b.own[j]).map(j=>'<option value="'+j+'" '+(left[i]===j?'selected':'')+'>'+(j<0?'Пусто':units[j].name)+'</option>').join('')+'</select></label><small>'+['Уступаем','Ничья','Побеждаем'][1+duel(left[i],b.right[i],b.science)]+'</small></div>').join('')+'</div>'+
    '<div class="summary">'+units.map((u,i)=>u.name+' × '+b.own[i]).join(' · ')+'</div>'+
@@ -56,7 +74,7 @@
    update();button.innerHTML='Продолжить бой'
    panel.close();return
   }
-  battle=undefined;panel.close()
+  battle=undefined;conflict=undefined;message="";panel.close()
  }
  panel.oncancel=e=>{e.preventDefault();close()}
  root.addEventListener('hireMenu',()=>{if(!battle){roster(true);panel.showModal()}else button.click()})
@@ -87,14 +105,14 @@
   }
   if(el.dataset.confirm!==undefined){a.counts[Number(el.dataset.confirm)]--;update();roster();return}
   if(action==='close'){close();return}
-  if(action==='return'){battle=undefined;roster();return}
+  if(action==='return'){if(conflict){close();return}battle=undefined;roster();return}
   if(el.dataset.hire!==undefined){
    hire(a,get(),Number(el.dataset.hire));update();roster(true);return
   }
   if(action==='practice'||action==='contract')battle=encounter(a,action==='practice',get().research)
   if(!battle)return
-  if(action==='round'){resolve(battle);finish(battle,a,get());update()}
+  if(action==='round'){resolve(battle);result(battle);update()}
   field(battle)
  }
- return ()=>{a=army();battle=undefined;update()}
+ return ()=>{a=army();battle=undefined;conflict=undefined;message="";update()}
 }

--- a/atlas.css
+++ b/atlas.css
@@ -284,3 +284,18 @@
 #academy p{margin:5px 0}
 }
 #atlas #army .counts button{padding:3px 7px;font-size:14px}
+#atlas #threats{background:#09090b;color:#ffebcd;border-color:#9c8875}
+#atlas #threats.alarm{background:#812f21;border-color:#ffaf65}
+#atlas #hostiles{width:min(94vw,510px);max-height:89dvh;background:linear-gradient(#212026,#101115);padding:22px;font-size:18px}
+#hostiles h2{margin-bottom:10px}
+#hostiles p{font-size:16px;line-height:1.3}
+#atlas #hostiles button{margin:7px auto;width:100%;background:#28262b}
+#atlas #hostiles button:hover{background:#52332b}
+#hostiles .warning{background:#642a20;padding:12px;color:#fff1c6}
+#hostiles .warning p{margin:5px 0 0}
+#atlas #hostiles button:last-child{background:#183639;width:auto}
+@media(max-width:840px){
+#atlas #commands{display:grid;grid-template-columns:repeat(6,1fr);gap:3px}
+#atlas #commands>*{grid-column:span 2;min-width:0;width:100%;max-width:100%;padding:4px;font-size:14px}
+#atlas #commands #build,#atlas #commands #threats{grid-column:span 3}
+}

--- a/atlas.ts
+++ b/atlas.ts
@@ -1,3 +1,4 @@
+import {hostiles} from './hostiles'
 import {caravans} from './caravans'
 import {forecast,harvest} from './economy'
 import {localInfo,signed} from './supplies'
@@ -92,7 +93,7 @@
  }
  for(const a of world.sites){
   c.save();c.clip(outline(a))
-  if(a.owner){c.restore();continue}
+  if(a.owner&&a.owner!=="raiders"){c.restore();continue}
   let pos:Point=a
   if(a.river){
    let best=-1
@@ -138,6 +139,7 @@
  let home:Region
  const city=construction(root,faction.style,bank,()=>current)
  const inspect=province(root,faction,city.show,r=>localInfo(bank.state(),bank.land(),r))
+ const enemies=hostiles(root,bank,draw,focusRegion)
  const scout=missions(root,bank.scout,draw,focusRegion)
  const settlers=caravans(root,bank,()=>current,faction.provinceNames,draw,focusRegion,local)
  root.addEventListener('cancelScout',scout.cancel)
@@ -145,7 +147,7 @@
  root.addEventListener('manageSettlers',scout.cancel,true)
  root.addEventListener('recruitSettler',scout.cancel,true)
  root.addEventListener('scoutPick',settlers.cancel)
- root.addEventListener('scoutTurn',e=>{settlers.turn();draw();const r=(e as CustomEvent).detail;if(r)scout.report(r)})
+ root.addEventListener('scoutTurn',e=>{settlers.turn();enemies.turn();draw();const r=(e as CustomEvent).detail;if(r)scout.report(r)})
  plaque.onclick=()=>{if(!settlers.choose(home)&&!scout.choose(home)){local(home);inspect(home)}}
  plaque.tabIndex=0;plaque.setAttribute("role","button")
  plaque.onkeydown=e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();plaque.click()}}
@@ -169,6 +171,7 @@
   x=clamp(x,(W*scale-w)/2);y=clamp(y,(H*scale-h)/2)
   ctx.scale(d,d);ctx.translate(w/2+x,h/2+y);ctx.scale(scale,scale);ctx.translate(-W/2,-H/2)
   ctx.drawImage(layer,0,0,W,H)
+  enemies.paint(ctx,scale,outline)
   for(const r of bank.land()){
   const border=outline(r)
   ctx.fillStyle='#efb3404d';ctx.fill(border)
@@ -214,6 +217,7 @@
   plaque.title="Сведения о провинции · "+home.census.city
   locate.title='Моя провинция · '+home.name
   bank.reset(world.sites.filter(a=>a.owner===faction.cultureId))
+  enemies.reset(world.sites,home)
   local(home)
   layer=paint(world);selected=home;hover=undefined;reset()
  }
@@ -246,7 +250,7 @@
    const a=hit(e);if(a!==hover){hover=a;draw()}
   }
  }
- canvas.onpointerup=e=>{if(!moved){selected=hit(e);hover=undefined;draw();if(selected&&!settlers.choose(selected)&&!scout.choose(selected)){if(selected.owner===faction.cultureId){local(selected);inspect(selected)}else if(bank.scout().reports.has(selected))scout.report(selected)}}drag=undefined}
+ canvas.onpointerup=e=>{if(!moved){selected=hit(e);hover=undefined;draw();if(selected&&!settlers.choose(selected)&&!scout.choose(selected)){if(selected.owner===faction.cultureId){local(selected);inspect(selected)}else if(selected.owner==="raiders")enemies.open(selected);else if(bank.scout().reports.has(selected))scout.report(selected)}}drag=undefined}
  canvas.onpointercancel=()=>drag=undefined
  canvas.onpointerleave=()=>{hover=undefined;draw()}
  root.querySelector('#again')!.addEventListener('click',fresh)

--- a/combat.ts
+++ b/combat.ts
@@ -21,9 +21,9 @@
  const pool=counts.flatMap((n,i)=>Array(n).fill(i) as number[])
  return Array.from({length:3},()=>pool.length?pool.splice(Math.floor(random()*pool.length),1)[0]:-1)
 }
-export function encounter(a:Army,training:boolean,science=studies()){
- const enemy=[[2,2,0,2,0,0],[2,1,1,1,1,0],[1,1,2,1,1,0]][era(science)]
- return {science,training,round:1,morale:[6,6],initial:[...a.counts],own:[...a.counts],enemy,
+export function encounter(a:Army,training:boolean,science=studies(),force?:number[]){
+ const enemy=force?[...force]:[[2,2,0,2,0,0],[2,1,1,1,1,0],[1,1,2,1,1,0]][era(science)]
+ return {startCount:total(enemy),science,training,round:1,morale:[6,6],initial:[...a.counts],own:[...a.counts],enemy,
   left:deploy(a.counts),right:deploy(enemy),result:'',history:[] as string[]}
 }
 export type Battle=ReturnType<typeof encounter>

--- a/factions.ts
+++ b/factions.ts
@@ -7,7 +7,7 @@
  id:'humans',name:'Люди',seal:humanSeal,
  description:'От горных коммун до приморских республик люди живут по разным законам. В одних городах власть передают по наследству, в других правителей избирают на площади.',
  cultures:[{
-  id:'fancesca',name:'Фанческа',seal:lily,style:renaissance,provinceNames:fancescaNames,startRule:{terrain:0,preferSea:true},government:'Торговая республика',
+  id:'fancesca',name:'Фанческа',seal:lily,style:renaissance,provinceNames:fancescaNames,startRule:{terrain:0,preferSea:true,minNeighbours:2},government:'Торговая республика',
   description:'В Фанческе правят купеческие дома. За право украсить собор новой фреской они соперничают столь же яростно, как за морские пути. Пока послы торгуются в лоджиях, кондотьеры собирают войска под знамёнами золотой лилии.'
  }]
 }]

--- a/hostiles.ts
+++ b/hostiles.ts
@@ -0,0 +1,82 @@
+import {camps,forts,tribes,tick,capacities,type Conflict,type Keep} from './raiders'
+import {total,units} from './combat'
+import {names,type Region} from './world'
+import type {treasury} from './treasury'
+export function hostiles(root:HTMLElement,bank:ReturnType<typeof treasury>,draw:()=>void,focus:(r:Region)=>void){
+ let bases:Keep[]=[],queue:Conflict[]=[],last=0
+ const d=document.createElement('dialog');d.id='hostiles';root.append(d)
+ const btn=document.createElement('button');btn.id='threats';root.querySelector('#commands')!.append(btn)
+ const end=root.querySelector<HTMLButtonElement>('#endTurn')!
+ const active=()=>bases.filter(b=>b.r.owner==='raiders')
+ const near=(b:Keep)=>bank.land().some(r=>b.r.adj.has(r))
+ const count=(arr:number[])=>arr.flatMap((n,i)=>n?[units[i].name+' × '+n]:[]).join(' · ')
+ function badge(){
+  const n=active().filter(b=>b.raid).length
+  btn.textContent=queue.length?'⚠ Защита · '+queue.length:n?'⚠ Набег · '+n:'Налётчики'
+  btn.classList.toggle('alarm',n>0)
+ }
+ function show(title:string,body:string,actions:[string,()=>void][]){
+  d.innerHTML='<h2>'+title+'</h2>'+body
+  for(const [label,fn] of actions){
+   const el=document.createElement('button');el.textContent=label;el.onclick=()=>{d.close();fn()};d.append(el)
+  }
+  const close=document.createElement('button');close.textContent='К карте';close.onclick=()=>d.close();d.append(close)
+  d.showModal()
+ }
+ function fight(c:Conflict){
+  if(!c.target)last=bank.state().turn
+  else queue.shift()
+  root.dispatchEvent(new CustomEvent('conflict',{detail:c}));badge()
+ }
+ function inspect(b:Keep){
+  const pending=queue.find(c=>c.base===b)
+  const actions:[string,()=>void][]=[]
+  const busy=end.disabled
+  if(pending&&!busy)actions.push(['Защитить · '+pending.target!.name,()=>fight(pending)])
+  const can=near(b)&&!busy&&!queue.length&&last!==bank.state().turn
+  if(can)actions.push(['Атаковать обитель',()=>fight({base:b,force:b.guard})])
+  actions.push(['Показать на карте',()=>focus(b.r)])
+  show(b.r.name!, '<b>'+forts[b.tier]+' · '+tribes[b.tribe]+'</b><p>'+names[b.r.type]+' · Гарнизон '+total(b.guard)+' / '+capacities[b.tier]+'</p><p>'+count(b.guard)+'</p>'+
+   (b.raid?'<div class="warning">'+(pending?'Набег на ':'Через ход под ударом — ')+b.raid.target.name+'<p>'+count(b.raid.force)+'</p></div>':'')+
+   '<p>'+(!near(b)?'Для атаки нужна общая граница.':busy?'Завершите текущий бой.':queue.length?'Сначала отразите набеги.':!can?'Одна атака за ход.':'Победа освободит землю для поселенцев и принесёт '+[30,55,90][b.tier]+' золота.')+'</p>',actions)
+ }
+ function list(){
+  const arr=active().sort((a,b)=>Number(!!b.raid)-Number(!!a.raid)||Number(near(b))-Number(near(a)))
+  show('Налётчики','<p>'+(arr.length?'Обители восстанавливают один отряд каждые три хода в отсутствие похода. Набеги происходят с интервалом 4–8 ходов.':'Все обители уничтожены.')+'</p>',arr.map(b=>[(b.raid?'⚠ '+b.raid.target.name+' ← ':near(b)?'◆ ':'')+b.r.name+' · '+forts[b.tier]+' · '+total(b.guard),()=>inspect(b)]))
+ }
+ btn.onclick=()=>queue.length?inspect(queue[0].base):list()
+ end.addEventListener('click',e=>{if(queue.length){e.stopImmediatePropagation();inspect(queue[0].base)}},true)
+ root.addEventListener('resolved',()=>{badge();draw()})
+ function turn(){
+  queue=tick(bases,bank.land(),bank.state().turn)
+  badge()
+  if(queue.length)inspect(queue[0].base)
+  else{
+   const b=active().find(b=>b.raid)
+   if(b)inspect(b)
+  }
+ }
+ function paint(ctx:CanvasRenderingContext2D,scale:number,outline:(r:Region)=>Path2D){
+  for(const b of active()){
+   const r=b.r,p=outline(r)
+   ctx.save()
+   ctx.fillStyle='#06060aea';ctx.fill(p);ctx.strokeStyle='#040405';ctx.lineWidth=3;ctx.stroke(p)
+   ctx.strokeStyle='#d9c4a6';ctx.lineWidth=1;ctx.stroke(p)
+   ctx.translate(r.x,r.y);const ratio=Math.min(1.65,Math.max(1,.77/scale));ctx.scale(ratio,ratio)
+   ctx.fillStyle='#fff2d6';ctx.textAlign='center';ctx.font='24px Georgia'
+   ctx.fillText(['▲','♜','♛'][b.tier],0,1)
+   ctx.font='bold 16px Georgia';ctx.fillText(String(total(b.guard)),0,20)
+   if(scale>1){ctx.font='15px Book';ctx.lineWidth=4;ctx.strokeStyle='#09090b';ctx.strokeText(r.name!,0,37);ctx.fillText(r.name!,0,37)}
+   ctx.restore()
+   if(b.raid){
+    const t=b.raid.target,angle=Math.atan2(t.y-r.y,t.x-r.x)
+    ctx.save();ctx.translate(r.x,r.y);ctx.rotate(angle)
+    const length=Math.hypot(t.x-r.x,t.y-r.y)*.72
+    ctx.fillStyle='#ff6541';ctx.strokeStyle='#44130f';ctx.lineWidth=2
+    const arrow=new Path2D('M12 -4 H'+(length-14)+' V-11 L'+length+' 0 L'+(length-14)+' 11 V4 H12Z')
+    ctx.fill(arrow);ctx.stroke(arrow);ctx.restore()
+   }
+  }
+ }
+ return {turn,paint,reset(sites:Region[],home:Region){bases=camps(sites,home);last=0;queue=[];badge()},open(r:Region){const b=active().find(b=>b.r===r);if(b)inspect(b)}}
+}

--- a/main.ts
+++ b/main.ts
@@ -50,7 +50,7 @@
  }
  modal.querySelector('h2')!.textContent=button.textContent
  const section=modal.querySelector('section')!
- section.textContent=['В этой версии доступно только главное меню.','Нет сохранённых партий.','','Венец эпох · 0.13\nПошаговая фэнтезийная 4X-стратегия.'][i]
+ section.textContent=['В этой версии доступно только главное меню.','Нет сохранённых партий.','','Венец эпох · 0.14\nПошаговая фэнтезийная 4X-стратегия.'][i]
  section.style.whiteSpace='pre-line'
  if(i===2){
  const label=document.createElement('label'),input=document.createElement('input')

--- a/menu.html
+++ b/menu.html
@@ -22,6 +22,6 @@
 <svg viewBox="0 0 340 90" fill="none" stroke="currentColor"><defs><g id="wing"><path d="M130 64H20l-9 -3 9 -3 9 3 90 0 -13 -6 22 3M133 70l-44 0 -12 -3M105 51l-13 -4 6 6z"/><path d="M144 59L119 25l32 21 -5 -22 18 22 -9 13z" fill="currentColor"/></g></defs><use href="#wing"/><use href="#wing" transform="translate(340) scale(-1 1)"/><circle cx="170" cy="48" r="34"/><path d="M170 0l9 37 -9 20 -9 -20zM143 63h54v4h-54zM145 71h50l-25 8z" fill="currentColor"/><path d="M170 22l3 14 -3 8 -3 -8z" fill="#173339" stroke="none"/></svg>
 <h1>ВЕНЕЦ<span>ЭПОХ</span></h1><div class="divider">◆</div>
 <button class="primary">Новая игра</button><button>Загрузить игру</button><button>Настройки</button><button>Об игре</button>
-</main><footer>v0.13</footer>
+</main><footer>v0.14</footer>
 <dialog><h2></h2><section></section><button type="button" data-dismiss>Назад</button></dialog>
 <script>GAMECODE</script></html>

--- a/raiders.ts
+++ b/raiders.ts
@@ -0,0 +1,74 @@
+import type {Region} from './world'
+import {total} from './combat.ts'
+export const forts=['Лагерь','Форпост','Цитадель']
+export const tribes=['Дикие гоблины','Кобольды','Мятежный сброд (люди)']
+const titles=[
+ ['Кривой Клык','Топь Шипов','Лунный Оскал','Гнилая Коряга','Волчий Лог','Ржавая Чаша'],
+ ['Угольный Свод','Серый Провал','Гулкий Разлом','Медная Жила','Каменный Зев','Обсидиановый Лаз'],
+ ['Беззаконье','Вдовий Перевал','Сломанная Печать','Пепельный Брод','Сухая Виселица','Двор Изгнанников']
+]
+export const capacities=[4,7,10]
+const types=[[0,1,3,0,1,3,4,0,1,3],[0,1,4,0,2,4,1,0,2,4],[1,0,3,1,2,0,1,3,0,2]]
+export type Keep={r:Region,tier:number,tribe:number,guard:number[],next:number,raid?:{target:Region,force:number[],due:number}}
+export type Conflict={base:Keep,target?:Region,force:number[]}
+function delay(random:()=>number){return 4+Math.floor(random()*5)}
+export function camps(sites:Region[],home:Region,random=Math.random){
+ const bases:Keep[]=[]
+ const roll=(n:number)=>Math.floor(random()*n)
+ const offset=roll(3)
+ const pools=titles.map(v=>[...v])
+ for(let i=0;i<12;i++){
+  const candidates=sites.filter(r=>r.type!==5&&!r.owner&&(i?!home.adj.has(r)&&!bases.some(b=>b.r.adj.has(r)):home.adj.has(r)))
+  if(!candidates.length)continue
+  const r=candidates[roll(candidates.length)],tier=[0,1,2,0,1,0,2,0,1,0,2,0][i],tribe=(offset+i)%3
+  r.owner='raiders'
+  r.name=pools[tribe].splice(roll(pools[tribe].length),1)[0]
+  const guard=[0,0,0,0,0,0]
+  for(const t of types[tribe].slice(0,capacities[tier]))guard[t]++
+  bases.push({r,tier,tribe,guard,next:1+delay(random)})
+ }
+ return bases
+}
+export function tick(bases:Keep[],land:Region[],turn:number,random=Math.random){
+ const incoming:Conflict[]=[]
+ for(const b of bases){
+  if(b.r.owner!=='raiders')continue
+  if(b.raid){
+   if(turn>=b.raid.due)incoming.push({base:b,...b.raid})
+   continue
+  }
+  const n=total(b.guard)
+  if(turn%3===0&&n<capacities[b.tier])b.guard[types[b.tribe][n]]++
+  if(turn<b.next)continue
+  const targets=land.filter(r=>b.r.adj.has(r)&&r.owner&&r.owner!=='raiders')
+  if(!targets.length||total(b.guard)<3)continue
+  const target=targets[Math.floor(random()*targets.length)]
+  const force=b.guard.map(()=>0)
+  const size=Math.min([3,4,6][b.tier],total(b.guard)-1)
+  for(let j=0;j<size;j++){
+   const pool=b.guard.flatMap((v,i)=>Array(v).fill(i) as number[])
+   const kind=pool[Math.floor(random()*pool.length)]
+   force[kind]++;b.guard[kind]--
+  }
+  b.raid={target,force,due:turn+1};b.next=turn+delay(random)
+ }
+ return incoming
+}
+export function conclude(c:Conflict,s:{gold:number,food:number,stability:number},survivors:number[],win:boolean){
+ const b=c.base
+ if(!c.target){
+  if(!win){
+   b.guard=[...survivors]
+   if(!total(b.guard))b.guard[0]=1
+   return 'Обитель устояла.'
+  }
+  delete b.r.owner;delete b.raid
+  const loot=[30,55,90][b.tier];s.gold+=loot
+  return 'Обитель уничтожена. Добыча — '+loot+' золота. Провинция открыта для заселения.'
+ }
+ b.guard=b.guard.map((n,i)=>n+survivors[i]);delete b.raid
+ if(win)return 'Набег отражён. Запасы целы.'
+ const gold=Math.min(s.gold,10+10*b.tier),food=Math.min(s.food,5+5*b.tier),order=Math.min(s.stability,3+b.tier)
+ s.gold-=gold;s.food-=food;s.stability-=order
+ return c.target.name+' разграблена. Золото −'+gold+', пища −'+food+', стабильность −'+order+'.'
+}

--- a/scout.ts
+++ b/scout.ts
@@ -11,7 +11,7 @@
  const seen=new Map<Region,Region[]>([[start,[]]])
  for(const [a,path] of seen){
   if(a===target)return path
-  for(const b of a.adj.keys())if(b.type!==5&&!seen.has(b))seen.set(b,[...path,b])
+  for(const b of a.adj.keys())if(b.type!==5&&b.owner!=='raiders'&&!seen.has(b))seen.set(b,[...path,b])
  }
  return []
 }

--- a/verify-raiders.mjs
+++ b/verify-raiders.mjs
@@ -0,0 +1,36 @@
+import {generate,settle,rng} from './world.ts'
+import {camps,tick,conclude,capacities} from './raiders.ts'
+import {total} from './combat.ts'
+import assert from 'node:assert/strict'
+for(let i=1;i<=100;i++){
+ const {sites}=generate(10043*i),random=rng(i*3571)
+ const home=settle(sites,'fancesca',{terrain:0,preferSea:true,minNeighbours:2},random)
+ const bases=camps(sites,home,random)
+ assert.equal(bases.length,12)
+ assert.equal(new Set(bases.map(b=>b.r.name)).size,12)
+ assert(home.adj.has(bases[0].r))
+ assert.equal(bases.filter(b=>b.r.adj.has(home)).length,1)
+ for(const b of bases)assert.equal(total(b.guard),capacities[b.tier])
+ const land=[home],s={gold:200,food:100,stability:80}
+ for(let t=2;t<=20;t++){
+  const incoming=tick(bases,land,t,random)
+  for(const c of incoming){
+   assert.equal(c.target,home)
+   assert(c.base.r.adj.has(home))
+   assert.equal(total(c.base.guard)+total(c.force),4)
+   conclude(c,s,c.force,false)
+   assert.equal(total(c.base.guard),4)
+  }
+ }
+ assert(s.gold<200)
+ const b=bases[0]
+ conclude({base:b,force:b.guard},s,[],true)
+ assert(!b.r.owner&&!b.raid)
+ for(const r of sites)if(!r.owner&&r.type!==5){r.owner='fancesca';land.push(r)}
+ for(const k of bases)k.next=21
+ tick(bases,land,21,random)
+ const all=tick(bases,land,22,random)
+ assert(all.length>1)
+ for(const c of all)assert(c.base.r.adj.has(c.target)&&c.target.owner==='fancesca')
+}
+console.log('100 neutral worlds OK')

--- a/world.ts
+++ b/world.ts
@@ -97,7 +97,7 @@
  return {sites,rivers,seed}
 }
 
-export type StartRule={terrain:number,preferSea:boolean}
+export type StartRule={terrain:number,preferSea:boolean,minNeighbours?:number}
 export function settle(sites:Region[],owner:string,rule:StartRule,random=Math.random){
  // Only water connected to a map edge counts as open sea.
  const sea=new Set(sites.filter(a=>a.type===5&&a.poly.some(p=>
@@ -106,6 +106,8 @@
  for(const a of sites)a.coastal=a.type!==5&&[...a.adj.keys()].some(b=>sea.has(b))
  let pool=sites.filter(a=>a.type===rule.terrain&&!a.owner)
  if(!pool.length)throw Error('Нет подходящих провинций')
+ const connected=pool.filter(a=>[...a.adj.keys()].filter(b=>b.type!==5).length>=(rule.minNeighbours??0))
+ if(connected.length)pool=connected
  if(rule.preferSea&&sea.size){
   const distance=new Map<Region,number>()
   for(const a of sea)distance.set(a,0)


```
