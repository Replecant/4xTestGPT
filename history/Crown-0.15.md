# Венец эпох · 0.15 · Чёрный Трон

Вторая человеческая держава. Хашииты, бессмертный владыка, сильные маги и мечники, особый отряд Пазузу.

## Основание записи

Запись восстановлена по истории разработки и сравнению исходников. Предыдущая версия — 0.14.1.

Архив — Crown-0.15-source.zip

SHA-256 — `4a5dc03b068293e557aef6e7c1e18d790b5ce8f03bdb5b762afd21b236d55c16`

## Изменённые файлы

- academy.ts — изменён
- army.ts — изменён
- atlas.ts — изменён
- build.mjs — изменён
- combat.ts — изменён
- economy.ts — изменён
- expansion.ts — изменён
- factions.css — изменён
- factions.ts — изменён
- main.ts — изменён
- menu.html — изменён
- population.ts — изменён
- province.ts — изменён
- research.ts — изменён
- supplies.ts — изменён
- throne.ts — добавлен
- verify-research.mjs — изменён
- verify-throne.mjs — добавлен
- world.ts — изменён

## Изменения кода

Сравнение файлов TypeScript, CSS, HTML, сборки и проверок. Изображения и зависимости исключены.

```diff
--- a/academy.ts
+++ b/academy.ts
@@ -18,7 +18,7 @@
    '<div class="eras">'+ages.map((name,i)=>'<section><h3>'+name+'</h3><small>'+count(s,i)+' изучено'+(i<2?' · 4 для перехода':'')+'</small>'+
    catalogue.filter(t=>t.branch===branch&&t.era===i&&(!t.culture||t.culture===s.culture)).map(t=>{
     const why=lock(s,t),active=s.active===t.id
-    return '<button class="topic '+(active?'active':s.known.has(t.id)?'known':'')+'" data-tech="'+t.id+'" '+(why||active?'disabled':'')+'><b>'+t.title+'</b>'+(t.culture?'<small>◆ Фанческа</small>':'')+'<span>'+t.desc+'</span><em>'+(why||(active?'В работе · ':'Изучить · ')+remaining(s,t)+' х.')+'</em></button>'
+    return '<button class="topic '+(active?'active':s.known.has(t.id)?'known':'')+'" data-tech="'+t.id+'" '+(why||active?'disabled':'')+'><b>'+t.title+'</b>'+(t.culture?'<small>◆ '+(s.culture==='throne'?'Чёрный Трон':'Фанческа')+'</small>':'')+'<span>'+t.desc+'</span><em>'+(why||(active?'В работе · ':'Изучить · ')+remaining(s,t)+' х.')+'</em></button>'
    }).join('')+'</section>').join('')+'</div><p>Для перехода нужны 4 открытия из 6 в текущей эпохе. Учитываются обе действующие ветви.</p>')
   d.querySelectorAll<HTMLButtonElement>('[data-branch]').forEach(b=>b.onclick=()=>{branch=Number(b.dataset.branch);show()})
   d.querySelectorAll<HTMLButtonElement>('[data-tech]').forEach(b=>b.onclick=()=>{choose(s,b.dataset.tech!);update();show()})

--- a/army.ts
+++ b/army.ts
@@ -1,7 +1,7 @@
 import {conclude,tribes,type Conflict} from './raiders'
 import {byId,era} from './research'
 import {scoutPrice,scoutCost} from './scout'
-import {strength,duel,army,units,total,hire,encounter,resolve,finish,type Battle} from './combat'
+import {strength,duel,army,rosterFor,total,hire,encounter,resolve,finish,type Battle} from './combat'
 import type {State} from './economy'
 export function armyMenu(root:HTMLElement,get:()=>State,refresh:()=>void,hasScout:()=>boolean,recruit:()=>boolean,openScout:()=>void,origin:()=>import("./world").Region){
  const panel=document.createElement('dialog')
@@ -9,6 +9,9 @@
  const button=document.createElement('button')
  button.id='armyButton'
  root.querySelector('#endTurn')!.before(button)
+ let units=rosterFor(get().research.culture)
+ const throne=()=>get().research.culture==='throne'
+ const mission=()=>throne()?'Приказ Владыки':'Контракт республики'
  let a=army(),battle:Battle|undefined,conflict:Conflict|undefined,message=''
  root.addEventListener('conflict',e=>{
   const c:Conflict=(e as CustomEvent).detail
@@ -42,15 +45,15 @@
   const r=origin()
   const blocked=s.settlers>=3?'Лимит отрядов':s.food<40?'Мало пищи':(r.census?.total??0)<3000?'Мало жителей':''
   const settlers='<div class="unit"><i>⚑</i><div><b>Поселенцы</b><small>'+r.name+' · От 3 000 жителей</small></div><div class="price">40 пищи<small>1 000 жителей</small></div><button data-do="settlers" '+(blocked?'disabled':'')+'>'+(blocked||'Нанять')+'</button></div>'
-  panel.innerHTML=title(hiring?'Найм · '+r.name:'Армия Фанчески')+tabs+gold(s)+
-  '<div class="summary">Отряды '+n+' / 12 · Победы по контрактам '+a.wins+'</div>'+
+  panel.innerHTML=title(hiring?'Найм · '+r.name:throne()?'Армия Чёрного Трона':'Армия Фанчески')+tabs+gold(s)+
+  '<div class="summary">Отряды '+n+' / 12 · Победы по заданиям '+a.wins+'</div>'+
   (hiring?'<small>Пища '+s.food+' · Жители '+r.census?.total+' · Поселенцы '+s.settlers+' / 3</small>'+settlers+scoutRow+units.map((u,i)=>{
    const locked=u.need&&!s.research.known.has(u.need)
    const reason=locked?'Закрыто':n>=12?'Армия заполнена':s.gold<u.price?'Мало золота':s.reserve<u.cost?'Мало резерва':''
-   return '<div class="unit"><i>'+u.symbol+'</i><div><b>'+u.name+' × '+a.counts[i]+'</b><small>'+(i===5?'Особое · ':'')+'Сила '+strength(i,s.research)+' · '+(locked?'Нужно: '+byId(u.need).title:'+6 против: '+u.beats.map(j=>units[j].name).join(', '))+'</small></div><div class="price">'+u.price+' золота<small>'+u.cost+' резерва</small></div><button data-hire="'+i+'" '+(reason?'disabled':'')+'>'+(reason||'Нанять')+'</button></div>'
+   return '<div class="unit"><i>'+u.symbol+'</i><div><b>'+u.name+' × '+a.counts[i]+'</b><small>'+(i===5?(throne()?'Четырёхрукий демон с головой льва · ':'Особое · '):'')+'Сила '+strength(i,s.research)+' · '+(locked?'Нужно: '+byId(u.need).title:'+6 против: '+u.beats.map(j=>units[j].name).join(', '))+'</small></div><div class="price">'+u.price+' золота<small>'+u.cost+' резерва</small></div><button data-hire="'+i+'" '+(reason?'disabled':'')+'>'+(reason||'Нанять')+'</button></div>'
   }).join(''):'<div class="counts">'+units.map((u,i)=>'<div>'+u.symbol+' '+u.name+' × '+a.counts[i]+(n>=12&&a.counts[i]?'<button data-release="'+i+'">Распустить один</button>':'')+'</div>').join('')+'</div>'+
   '<div class="modes"><section><h3>Учебный бой</h3><p>Текущий состав армии. Без наград и потерь.</p><button data-do="practice" '+(!n?'disabled':'')+'>Тренировка</button></section>'+
-  '<section><h3>Контракт республики</h3><p>Победа приносит 45 золота. Потери сохраняются. Один бой за ход.</p><button data-do="contract" '+(!n||a.last===s.turn?'disabled':'')+'>'+(a.last===s.turn?'Доступно со следующего хода':'Принять контракт')+'</button></section></div>'+
+  '<section><h3>'+mission()+'</h3><p>Победа приносит 45 золота. Потери сохраняются. Один бой за ход.</p><button data-do="contract" '+(!n||a.last===s.turn?'disabled':'')+'>'+(a.last===s.turn?'Доступно со следующего хода':'Принять задание')+'</button></section></div>'+
   (!n?'<p>Для боя наймите хотя бы один отряд.</p>':'')+
   '<small>У противника 6 отрядов. Их состав и сила зависят от эпохи.</small>')
  }
@@ -58,10 +61,10 @@
  function field(b:Battle){
   const losses=total(b.initial)-total(b.own)
   const left=b.left
-  panel.innerHTML=title(conflict?(conflict.target?'Оборона · '+conflict.target.name:'Штурм · '+conflict.base.r.name):b.training?'Учебный бой':'Контракт республики')+
+  panel.innerHTML=title(conflict?(conflict.target?'Оборона · '+conflict.target.name:'Штурм · '+conflict.base.r.name):b.training?'Учебный бой':mission())+
    '<div class="summary">'+(conflict?tribes[conflict.base.tribe]+' · ':'')+'Раунд '+b.round+' / 5 · '+(b.training?'Без потерь для армии':'Потери сохраняются')+'</div>'+
-   '<div class="morale"><div>Фанческа · '+total(b.own)+' отр.<br>Дух '+b.morale[0]+' / 6</div><div>Соперник · '+total(b.enemy)+' отр.<br>Дух '+b.morale[1]+' / 6</div></div>'+
-   (b.result?'<div class="result"><h2>'+b.result+'</h2>Выбыло отрядов у Фанчески — '+losses+', у соперника — '+(b.startCount-total(b.enemy))+'.<p>'+(message||(b.training?'Учебные потери отменены.':b.result==='Победа'?'В казну поступило 45 золота.':'Контракт завершён без награды.'))+'</p><button data-do="return">К армии</button></div>':
+   '<div class="morale"><div>'+(throne()?'Чёрный Трон':'Фанческа')+' · '+total(b.own)+' отр.<br>Дух '+b.morale[0]+' / 6</div><div>Соперник · '+total(b.enemy)+' отр.<br>Дух '+b.morale[1]+' / 6</div></div>'+
+   (b.result?'<div class="result"><h2>'+b.result+'</h2>Наши потери — '+losses+', у соперника — '+(b.startCount-total(b.enemy))+'.<p>'+(message||(b.training?'Учебные потери отменены.':b.result==='Победа'?'В казну поступило 45 золота.':'Задание завершено без награды.'))+'</p><button data-do="return">К армии</button></div>':
    '<div class="lanes">'+['Левый фланг','Центр','Правый фланг'].map((name,i)=>
     '<div><small>'+name+' · '+(i===1?2:1)+'</small><div class="enemy">'+unit(b.right[i])+'</div><label>Ваш отряд<select aria-label="'+name+'" data-lane="'+i+'">'+[-1,...units.map((_,i)=>i)].filter(j=>j<0||b.own[j]).map(j=>'<option value="'+j+'" '+(left[i]===j?'selected':'')+'>'+(j<0?'Пусто':units[j].name)+'</option>').join('')+'</select></label><small>'+['Уступаем','Ничья','Побеждаем'][1+duel(left[i],b.right[i],b.science)]+'</small></div>').join('')+'</div>'+
    '<div class="summary">'+units.map((u,i)=>u.name+' × '+b.own[i]).join(' · ')+'</div>'+
@@ -114,5 +117,5 @@
   if(action==='round'){resolve(battle);result(battle);update()}
   field(battle)
  }
- return ()=>{a=army();battle=undefined;conflict=undefined;message="";update()}
+ return ()=>{units=rosterFor(get().research.culture);a=army(get().research.culture);battle=undefined;conflict=undefined;message="";update()}
 }

--- a/atlas.ts
+++ b/atlas.ts
@@ -111,7 +111,7 @@
  return layer
 }
 export function openMap(close:()=>void,faction:Faction){
- const root=document.createElement('div');root.id='atlas'
+ const root=document.createElement('div');root.id='atlas';root.dataset.culture=faction.cultureId
  root.innerHTML='<header><button id="back">‹ Меню</button><strong>Венец эпох</strong><output>Карта мира</output><button id="again">↻ Другая карта</button></header><div id="commands"><select aria-label="Провинция"></select><button id="hire">Найм</button></div><article><canvas></canvas><aside><button aria-label="Приблизить">+</button><button aria-label="Отдалить">−</button><button aria-label="Вся карта">⌖</button></aside></article><nav></nav>'
  document.body.append(root)
  let current:Region
@@ -175,11 +175,11 @@
   for(const r of bank.land()){
   const border=outline(r)
   ctx.fillStyle='#efb3404d';ctx.fill(border)
-  ctx.strokeStyle='#6d1722';ctx.lineWidth=6/scale;ctx.stroke(border)
+  ctx.strokeStyle=faction.style.accent;ctx.lineWidth=6/scale;ctx.stroke(border)
   ctx.strokeStyle='#ffd675';ctx.lineWidth=2.5/scale;ctx.stroke(border)
   if(r!==home){
    ctx.save();ctx.translate(r.x,r.y)
-   ctx.fillStyle='#842f31';ctx.strokeStyle='#ffe18d';ctx.lineWidth=2
+   ctx.fillStyle=faction.style.accent;ctx.strokeStyle='#ffe18d';ctx.lineWidth=2
    ctx.fillRect(-11,-10,22,20);ctx.strokeRect(-11,-10,22,20)
    ctx.textAlign='center';ctx.fillStyle='#ffedbb';ctx.font='16px Georgia';ctx.fillText('♜',0,6)
    if(zoom>=1.6){
@@ -213,7 +213,7 @@
   world=generate(crypto.getRandomValues(new Uint32Array(1))[0])
   home=settle(world.sites,faction.cultureId,faction.startRule)
   plaque.textContent=assignName(home,world.sites,faction.provinceNames)
-  home.census=populate()
+  home.census=populate(Math.random,faction.cultureId)
   plaque.title="Сведения о провинции · "+home.census.city
   locate.title='Моя провинция · '+home.name
   bank.reset(world.sites.filter(a=>a.owner===faction.cultureId))

--- a/build.mjs
+++ b/build.mjs
@@ -3,4 +3,4 @@
 const data=(p,type)=>'data:'+type+';base64,'+read(p).toString('base64')
 const font=(name,w)=>data('node_modules/@fontsource/'+name+'/files/'+name+'-cyrillic-'+w+'-normal.woff2','font/woff2')
 const js=(await build({entryPoints:['main.ts'],bundle:true,minify:true,write:false})).outputFiles[0].text
-writeFileSync('Crown.html',read('menu.html','utf8').replace('ATLASCSS',read('atlas.css','utf8')+read('factions.css','utf8').replace('CITYIMAGE',data('fancesca.png','image/png'))).replace('ART',data('valley.png','image/png')).replace('TITLEFONT',font('cormorant-garamond',600)).replace('BOOKFONT',font('alegreya',400)).replace('GAMECODE',()=>js))
+writeFileSync('Crown.html',read('menu.html','utf8').replace('ATLASCSS',read('atlas.css','utf8')+read('factions.css','utf8').replace('THRONEART',data('throne.png','image/png')).replace('CITYIMAGE',data('fancesca.png','image/png'))).replace('ART',data('valley.png','image/png')).replace('TITLEFONT',font('cormorant-garamond',600)).replace('BOOKFONT',font('alegreya',400)).replace('GAMECODE',()=>js))

--- a/combat.ts
+++ b/combat.ts
@@ -7,12 +7,21 @@
  {name:'Маги',symbol:'✦',price:35,cost:6,power:2,beats:[0,1,5],need:'runes'},
  {name:'Черепаший танк',symbol:'⬢',price:220,cost:45,power:10,beats:[3],need:'turtle'}
 ]
-export const strength=(i:number,s:Studies)=>units[i].power+Number(i===0&&s.known.has('pike')||i===1&&s.known.has('steel'))+(i===3&&s.known.has('stud')?2:0)
-export function army(){return {counts:[3,2,0,1,0,0],last:0,wins:0}}
+const hashUnits=[
+ {...units[0],power:4},
+ {...units[1],power:8},
+ {...units[2],power:4},
+ {...units[3],power:4},
+ {...units[4],power:8,price:50,cost:10,need:''},
+ {name:'Пазузу',symbol:'♌',price:240,cost:45,power:11,beats:[1,3],need:'pazuzu'}
+]
+export const rosterFor=(culture?:string)=>culture==='throne'?hashUnits:units
+export const strength=(i:number,s:Studies)=>rosterFor(s.culture)[i].power+Number(i===4&&s.known.has('tablet')||i===1&&s.known.has('bronze'))+Number(i===0&&s.known.has('pike')||i===1&&s.known.has('steel'))+(i===3&&s.known.has('stud')?2:0)
+export function army(culture='fancesca'){return {counts:culture==='throne'?[1,3,0,0,2,0]:[3,2,0,1,0,0],last:0,wins:0}}
 export type Army=ReturnType<typeof army>
 export const total=(arr:number[])=>arr.reduce((s,n)=>s+n,0)
 export function hire(a:Army,s:{gold:number,reserve:number,research?:Studies},i:number){
- const u=units[i]
+ const u=rosterFor(s.research?.culture)[i]
  if(!u||(u.need&&!s.research?.known.has(u.need))||total(a.counts)>=12||s.gold<u.price||s.reserve<u.cost)return false
  s.gold-=u.price;s.reserve-=u.cost;a.counts[i]++
  return true
@@ -29,7 +38,7 @@
 export type Battle=ReturnType<typeof encounter>
 export function duel(a:number,b:number,s=studies()){
  if(a<0||b<0)return Math.sign(a-b)
- const player=strength(a,s)+(units[a].beats.includes(b)?6:0)
+ const player=strength(a,s)+(rosterFor(s.culture)[a].beats.includes(b)?6:0)
  const rival=5+era(s)+(units[b].beats.includes(a)?6:0)
  return Math.sign(player-rival)
 }

--- a/economy.ts
+++ b/economy.ts
@@ -13,8 +13,8 @@
  const buildings=bonuses(land),n=land.length
  const sum=(fn:(r:Region)=>number)=>land.reduce((v,r)=>v+fn(r),0)
  const knows=(id:string)=>s.research.known.has(id)
- const innovation=(knows('coin')?3:0)+(knows('bank')?2*land.filter(r=>r.built?.includes('market')).length:0)+(knows('exchange')?5*land.filter(r=>r.built?.includes('harbour')).length:0)
- const crops=knows('crop')?n:0
+ const innovation=(knows('tribute')?4*land.filter(r=>r.built?.includes('hall')).length:0)+(knows('coin')?3:0)+(knows('bank')?2*land.filter(r=>r.built?.includes('market')).length:0)+(knows('exchange')?5*land.filter(r=>r.built?.includes('harbour')).length:0)
+ const crops=(knows('crop')?n:0)+(knows('canal')?2*land.filter(r=>r.river).length:0)
  const training=(knows('roll')?2:0)+(knows('levy')?3:0)
  const scale=sum(productive)
  const base=Math.round(10*scale),sea=Math.round(sum(r=>r.coastal?4*productive(r):0)),river=Math.round(sum(r=>r.river?2*productive(r):0))

--- a/expansion.ts
+++ b/expansion.ts
@@ -1,3 +1,4 @@
+import {throneCities} from './throne.ts'
 import type {Region} from './world'
 import {prepare,type State} from './economy.ts'
 import {cities} from './population.ts'
@@ -21,7 +22,7 @@
   if(!target)continue
   u.at=target
   if(u.path.length||target.owner||target.type===5)continue
-  const free=cities.filter(name=>!land.some(a=>a.census?.city===name))
+  const free=(land[0].owner==='throne'?throneCities:cities).filter(name=>!land.some(a=>a.census?.city===name))
   const city=free[Math.floor(Math.random()*free.length)]??'Новая колония № '+target.id
   target.owner=land[0].owner
   target.census={city,total:1000,groups:{[target.owner!]:1000}}

--- a/factions.css
+++ b/factions.css
@@ -44,3 +44,9 @@
 #province .provinceTop:before{background-position:center 39%}
 #province .provinceTop:after{background:linear-gradient(90deg,#07151beb,#0c20278c 55%,#06101b26)}
 #atlas #province .views button{transition:none}
+#setup[data-culture=throne] article:before,#atlas[data-culture=throne] .provinceTop:before{background-image:url(THRONEART);background-position:center top}
+#setup[data-culture=throne] .frame,#atlas[data-culture=throne] header,#atlas[data-culture=throne] #treasury{background:linear-gradient(120deg,#152f54,#090f1d)}
+#atlas[data-culture=throne] .provinceName,#atlas[data-culture=throne] #commands #build,#atlas[data-culture=throne] #army i,#atlas[data-culture=throne] #treasury #endTurn{background:#192f5c}
+#setup[data-culture=throne] article:after{background:linear-gradient(transparent 27%,#040c1a82 49%,#050e20fa 89%)}
+#setup .choices button{font-size:1.25em}
+@media(max-width:760px){#setup .choices{display:flex}#setup .choices button{font-size:1.07em;gap:.28em}}

--- a/factions.ts
+++ b/factions.ts
@@ -1,3 +1,4 @@
+import {throne} from './throne'
 import {renaissance,type Style} from './architecture'
 import {fancescaNames} from './provinceNames'
 import type {StartRule} from './world'
@@ -9,7 +10,7 @@
  cultures:[{
   id:'fancesca',name:'Фанческа',seal:lily,style:renaissance,provinceNames:fancescaNames,startRule:{terrain:0,preferSea:true,minNeighbours:2},government:'Торговая республика',
   description:'В Фанческе правят купеческие дома. За право украсить собор новой фреской они соперничают столь же яростно, как за морские пути. Пока послы торгуются в лоджиях, кондотьеры собирают войска под знамёнами золотой лилии.'
- }]
+ },throne]
 }]
 export type Faction={raceId:string,cultureId:string,name:string,style:Style,seal:string,provinceNames:readonly string[],startRule:StartRule}
 export function chooseFaction(cancel:()=>void,start:(f:Faction)=>void){
@@ -22,6 +23,7 @@
  let race=races[0],culture=race.cultures[0],step=0
  function render(stage:number){
   step=stage
+  root.dataset.culture=step?culture.id:""
   raceTab.setAttribute('aria-pressed',String(!step))
   cultureTab.disabled=!step
   cultureTab.setAttribute('aria-pressed',String(!!step))

--- a/main.ts
+++ b/main.ts
@@ -50,7 +50,7 @@
  }
  modal.querySelector('h2')!.textContent=button.textContent
  const section=modal.querySelector('section')!
- section.textContent=['В этой версии доступно только главное меню.','Нет сохранённых партий.','','Венец эпох · 0.14.1\nПошаговая фэнтезийная 4X-стратегия.'][i]
+ section.textContent=['В этой версии доступно только главное меню.','Нет сохранённых партий.','','Венец эпох · 0.15\nПошаговая фэнтезийная 4X-стратегия.'][i]
  section.style.whiteSpace='pre-line'
  if(i===2){
  const label=document.createElement('label'),input=document.createElement('input')

--- a/menu.html
+++ b/menu.html
@@ -22,6 +22,6 @@
 <svg viewBox="0 0 340 90" fill="none" stroke="currentColor"><defs><g id="wing"><path d="M130 64H20l-9 -3 9 -3 9 3 90 0 -13 -6 22 3M133 70l-44 0 -12 -3M105 51l-13 -4 6 6z"/><path d="M144 59L119 25l32 21 -5 -22 18 22 -9 13z" fill="currentColor"/></g></defs><use href="#wing"/><use href="#wing" transform="translate(340) scale(-1 1)"/><circle cx="170" cy="48" r="34"/><path d="M170 0l9 37 -9 20 -9 -20zM143 63h54v4h-54zM145 71h50l-25 8z" fill="currentColor"/><path d="M170 22l3 14 -3 8 -3 -8z" fill="#173339" stroke="none"/></svg>
 <h1>ВЕНЕЦ<span>ЭПОХ</span></h1><div class="divider">◆</div>
 <button class="primary">Новая игра</button><button>Загрузить игру</button><button>Настройки</button><button>Об игре</button>
-</main><footer>v0.14.1</footer>
+</main><footer>v0.15</footer>
 <dialog><h2></h2><section></section><button type="button" data-dismiss>Назад</button></dialog>
 <script>GAMECODE</script></html>

--- a/population.ts
+++ b/population.ts
@@ -1,22 +1,24 @@
+import {throneCities} from './throne.ts'
 export const cities=['Ауренцо','Сан-Веро','Вельтрино','Порто-Люче','Бельмонте','Равеллия','Фьорелло','Корделла','Сан-Ренато','Альберини','Монтеверо','Лукария','Виоланте','Орсинья','Серрависта','Сан-Лоренцо','Торре-Росса','Риванца','Белладжия','Грациано','Рокка-Бьянка','Сан-Марцио','Дораццо','Читта-Нова','Боргосанто','Ливарно','Кастель-Соле','Веррано','Альтамура','Вальтерра','Санта-Фьора','Сольвенца']
 const races:Record<string,string>={humans:'Люди'}
 const peoples:Record<string,[string,string]>={
- fancesca:['Фанческанцы','humans']
+ throne:['Хашииты','humans'],fancesca:['Фанческанцы','humans']
 }
 type Relations=Record<string,Record<string,number>>
 const raceRelations:Relations={humans:{humans:1}}
-const peopleRelations:Relations={fancesca:{fancesca:2}}
+const peopleRelations:Relations={fancesca:{fancesca:2},throne:{throne:2}}
 export const attitudes=['Враждебность','Неприязнь','Нейтралитет','Симпатия','Близость']
 export function attitude(race:string,culture:string,target:string,people:boolean){
  const base=raceRelations[race]?.[people?peoples[target][1]:target]??0
  return people?(peopleRelations[culture]?.[target]??base):base
 }
 export type Census={city:string,total:number,groups:Record<string,number>}
-export function populate(random=Math.random):Census{
+export function populate(random=Math.random,culture='fancesca'):Census{
  const roll=(n:number)=>Math.floor(random()*n)
- const city=cities[roll(cities.length)]
+ const pool=culture==='throne'?throneCities:cities
+ const city=pool[roll(pool.length)]
  const total=(120+roll(281))*100
- const groups:Record<string,number>={fancesca:total}
+ const groups:Record<string,number>={[culture]:total}
  return {city,total,groups}
 }
 export function breakdown(c:Census,people:boolean){

--- a/province.ts
+++ b/province.ts
@@ -30,7 +30,7 @@
    d.querySelector('.groups')!.innerHTML='<div class="groupTitles"><small>'+(byPeople?'Народ':'Раса')+'</small><small>Жители</small><small>Доля</small><small>Отношение</small></div>'+rows.map(({id,name,pct,count},i)=>{
     const v=attitude(f.raceId,f.cultureId,id,byPeople)
     return '<div><div><i style="background:'+colors[i]+'"></i>'+name+'</div><div>'+number(count)+'</div><b>'+pct+'%</b><small style="color:'+(v<0?'#ffad98':v>0?'#a8dcb7':'#ded3bf')+'">'+attitudes[v+2]+'</small></div>'
-   }).join('')+'<p>Отношение Фанчески к '+(byPeople?'народам':'расам')+'. Сейчас не влияет на доход и стабильность.</p>'
+   }).join('')+'<p>Отношение '+(f.cultureId==='throne'?'Чёрного Трона':'Фанчески')+' к '+(byPeople?'народам':'расам')+'. Сейчас не влияет на доход и стабильность.</p>'
   }
   race.onclick=()=>render(false);people.onclick=()=>render(true)
   render(false);d.showModal()

--- a/research.ts
+++ b/research.ts
@@ -13,7 +13,12 @@
  tech('estate','Землемерие','Открывает поместье II уровня.',1,0,'crop'),
  tech('bank','Банки Фанчески','+2 золота за каждую провинцию с рынком.',1,0,'guild','fancesca'),
  tech('foundry','Литейные дворы','Открывает артиллерию.',1,2,'steel'),
- tech('runes','Начертание рун','Открывает магов.',1,2,'roll'),
+ tech('runes','Начертание рун','Открывает магов.',1,2,'roll','fancesca'),
+ tech('tablet','Таблички заклинаний','+1 к силе магов.',0,2,'roll','throne'),
+ tech('canal','Царские каналы','+2 пищи в каждой речной провинции.',1,0,'crop','throne'),
+ tech('bronze','Стража зиккурата','+1 к силе мечников.',1,2,'steel','throne'),
+ tech('tribute','Храмовая дань','+4 золота с каждого зиккурата.',2,0,'canal','throne'),
+ tech('pazuzu','Печать Пазузу','Призыв Пазузу, львиноголового демона с двумя парами рук.',2,2,'tablet','throne'),
  tech('drill','Постоянные полки','+30 к пределу резерва. Открывает казармы II уровня.',1,2,'roll'),
  tech('ports','Морские консорциумы','Открывает порт II уровня.',2,0,'guild'),
  tech('palace','Городское зодчество','Открывает ратушу II уровня.',2,0,'estate'),

--- a/supplies.ts
+++ b/supplies.ts
@@ -3,7 +3,7 @@
 export const signed=(n:number)=>n>0?'+'+n:String(n)
 export function localInfo(s:State,land:Region[],r:Region){
  const f=forecast(s,land)
- return '<div class="localFood">За ход · Население '+signed(delta(r,f.growth))+' · Урожай +'+(harvest(r)+(r.built?.includes('mill')?8:0)+(r.upgraded?.includes('mill')?8:0)+(s.research.known.has('crop')?1:0))+' · Потребление '+consumption(r)+'</div>'
+ return '<div class="localFood">За ход · Население '+signed(delta(r,f.growth))+' · Урожай +'+(harvest(r)+(r.built?.includes('mill')?8:0)+(r.upgraded?.includes('mill')?8:0)+(s.research.known.has('crop')?1:0)+(s.research.known.has('canal')&&r.river?2:0))+' · Потребление '+consumption(r)+'</div>'
 }
 export function supplies(root:HTMLElement,d:HTMLDialogElement,s:State,land:Region[]){
  const f=forecast(s,land)

--- a/throne.ts
+++ b/throne.ts
@@ -0,0 +1,24 @@
+import type {Style} from './architecture'
+export const throneCities=['Эшшур','Набурам','Хаш-Иллу','Кадмаш','Энсиб','Дур-Намтар','Ишкаль','Нарамму','Бит-Эшар','Тилмун','Кар-Шум','Ашарет','Ламашту','Сиппур','Забанну','Аркал','Дур-Захар','Иштарум','Ур-Хасса','Мелукку','Шамрак','Рахаш','Кишмар','Тариб','Ашкалу','Эрешум','Иркалла','Кабру','Хальмар','Ашшету','Шурру','Нин-Кадар']
+const names=['Хашшар','Шумат','Иркал','Забур','Энкиш','Аммар','Тамуз','Нериб','Шаббат','Арман','Белат','Уршам','Кешар','Игиму','Синат','Мардук']
+const style:Style={
+ accent:'#234d82',
+ names:{mill:'Мельница на канале',market:'Базар Лазурных врат',farm:'Финиковые сады',barracks:'Двор бронзовой стражи',hall:'Зиккурат Владыки',depot:'Дом глиняных списков',harbour:'Пристань тростниковых судов'},
+ icons:{
+ mill:'M4 39H44V43H4ZM21 7H27V35H21ZM10 15H38V19H10ZM6 22H14V34H6ZM34 22H42V34H34ZM4 10H44V13H4Z',
+ market:'M3 39V9H9V13H13V9H19V18H29V9H35V13H39V9H45V39H30V31Q24 18 18 31V39Z',
+ farm:'M21 42L23 17Q14 13 4 28Q4 14 18 12Q9 9 4 14Q10 4 21 9L24 2L28 9Q39 4 44 14Q37 9 30 12Q44 14 44 28Q33 13 26 17L28 42Z',
+ barracks:'M4 40V17H12V22H18V17H30V22H36V17H44V40H29V33Q24 24 19 33V40ZM23 16V3L39 9L26 12V16Z',
+ hall:'M3 42V35H8V28H13V21H18V14H21V6H27V14H30V21H35V28H40V35H45V42H28L25 18H23L20 42Z',
+ depot:'M8 5H40V43H8ZM13 12L18 21L21 12ZM24 12V17H35V12ZM13 25L18 34L21 25ZM24 25V30H35V25Z',
+ harbour:'M2 24Q24 38 46 24L38 37H10ZM21 4H25V28H21ZM27 6L41 23H27ZM5 42Q10 38 16 42T28 42T40 42V45H5Z'
+ }
+}
+export const throne={
+ id:'throne',name:'Чёрный Трон',style,
+ seal:'<svg aria-hidden="true" viewBox="0 0 48 54"><path d="M3 4H45V37L24 51L3 37Z" fill="#102854" stroke="#eac178" stroke-width="2"/><path fill="#f7cf7a" d="M24 6L27 19L37 12L30 22L42 25L30 28L37 38L27 31L24 45L21 31L11 38L18 28L6 25L18 22L11 12L21 19Z"/><circle cx="24" cy="25" r="5" fill="#133056" stroke="#fff6c8"/></svg>',
+ provinceNames:['Дур','Бит','Кар','Тель'].flatMap(prefix=>names.map(n=>prefix+'-'+n)),
+ startRule:{terrain:0,preferSea:false,minNeighbours:2,preferRiver:true},
+ government:'Бессмертная деспотия',
+ description:'Хашииты ведут счёт векам правления одного мага. За неповиновение Владыка стирает имена целых родов с глиняных табличек. Его власть охраняют мечники и маги зиккуратов. В час великой войны они призывают Пазузу — четырёхрукого демона с головой льва.'
+}

--- a/verify-research.mjs
+++ b/verify-research.mjs
@@ -13,7 +13,7 @@
 assert(sc.known.has('crop'))
 for(let i=0;i<3;i++){
  assert.equal(era(sc),i)
- for(const t of catalogue.filter(t=>t.era===i&&!sc.known.has(t.id))){
+ for(const t of catalogue.filter(t=>t.era===i&&(!t.culture||t.culture===sc.culture)&&!sc.known.has(t.id))){
   assert(choose(sc,t.id))
   while(sc.active)advance(s,land)
  }

--- a/verify-throne.mjs
+++ b/verify-throne.mjs
@@ -0,0 +1,35 @@
+import assert from 'node:assert/strict'
+import {throne,throneCities} from './throne.ts'
+import {initial,forecast} from './economy.ts'
+import {choose,catalogue,study,era} from './research.ts'
+import {army,hire,strength,rosterFor} from './combat.ts'
+import {populate,breakdown} from './population.ts'
+import {recruit,destination,march} from './expansion.ts'
+const s=initial('throne'),a=army('throne'),r=s.research
+const first={owner:'throne',river:true,census:populate(Math.random,'throne'),built:['hall'],adj:new Map()},second={id:2,type:0,adj:new Map()}
+first.adj.set(second,{})
+const land=[first]
+s.food=70
+const u=recruit(s,first)
+u.path=destination(s,u,second)
+march(s,land,throne.provinceNames)
+assert.equal(land.length,2)
+for(const p of land){
+ assert(throneCities.includes(p.census.city))
+ assert.equal(breakdown(p.census,true)[0].name,'Хашииты')
+ assert.equal(breakdown(p.census,false)[0].name,'Люди')
+}
+assert(!hire(a,s,5));assert(hire(a,s,4))
+for(let i=0;i<3;i++){
+ assert.equal(era(r),i)
+ for(const t of catalogue.filter(t=>t.era===i&&t.culture!=='fancesca')){
+  assert(choose(r,t.id));while(r.active)study(r)
+ }
+}
+assert(!choose(r,'turtle'));assert.equal(r.known.size,18)
+assert.equal(strength(1,r),10);assert.equal(strength(4,r),9)
+assert.equal(forecast(s,land).innovation,7)
+assert.equal(forecast(s,land).crops,4)
+assert.equal(rosterFor(r.culture)[5].name,'Пазузу')
+s.gold=240;s.reserve=45;assert(hire(a,s,5));assert.equal(s.gold+s.reserve,0)
+console.log('Throne OK')

--- a/world.ts
+++ b/world.ts
@@ -97,7 +97,7 @@
  return {sites,rivers,seed}
 }
 
-export type StartRule={terrain:number,preferSea:boolean,minNeighbours?:number}
+export type StartRule={terrain:number,preferSea:boolean,minNeighbours?:number,preferRiver?:boolean}
 export function settle(sites:Region[],owner:string,rule:StartRule,random=Math.random){
  // Only water connected to a map edge counts as open sea.
  const sea=new Set(sites.filter(a=>a.type===5&&a.poly.some(p=>
@@ -108,6 +108,7 @@
  if(!pool.length)throw Error('Нет подходящих провинций')
  const connected=pool.filter(a=>[...a.adj.keys()].filter(b=>b.type!==5).length>=(rule.minNeighbours??0))
  if(connected.length)pool=connected
+ if(rule.preferRiver&&pool.some(a=>a.river))pool=pool.filter(a=>a.river)
  if(rule.preferSea&&sea.size){
   const distance=new Map<Region,number>()
   for(const a of sea)distance.set(a,0)


```
