# Венец эпох · 0.8 · Строительство

Общие типы зданий получили культурные названия и оформление. Стройка в провинции требует денег и времени.

## Основание записи

Запись восстановлена по истории разработки и сравнению исходников. Предыдущая версия — 0.7.

Архив — Crown-0.8-source.zip

SHA-256 — `d87334e199253356ba19d99f174f31cf7df640b492173f489bea0005f91ed345`

## Изменённые файлы

- architecture.ts — добавлен
- atlas.css — изменён
- atlas.ts — изменён
- buildings.ts — добавлен
- construction.ts — добавлен
- economy.ts — изменён
- factions.ts — изменён
- main.ts — изменён
- menu.html — изменён
- treasury.ts — изменён
- verify-buildings.mjs — добавлен
- world.ts — изменён

## Изменения кода

Сравнение файлов TypeScript, CSS, HTML, сборки и проверок. Изображения и зависимости исключены.

```diff
--- a/architecture.ts
+++ b/architecture.ts
@@ -0,0 +1,14 @@
+import type {Kind} from './buildings'
+export type Style={accent:string,names:Record<Kind,string>,icons:Record<Kind,string>}
+export const renaissance:Style={
+ accent:'#873932',
+ names:{market:'Лоджия купцов',farm:'Вилла с виноградником',barracks:'Казармы кондотьеров',hall:'Палаццо Совета',depot:'Двор ополчения',harbour:'Купеческая гавань'},
+ icons:{
+ market:'M3 15L24 5L45 15ZM5 18H43V21H5ZM8 23H12V38H8ZM22 23H26V38H22ZM36 23H40V38H36ZM4 40H44V43H4Z',
+ farm:'M3 26L18 15L33 26ZM7 28H29V41H22V32H15V41H7ZM38 5Q26 32 37 34V42H40V34Q49 31 38 5ZM20 17V9H26V21Z',
+ barracks:'M4 10H9V15H13V10H18V22H30V10H35V15H39V10H44V41H30V33Q24 24 18 33V41H4ZM22 20V3L34 8L24 12V20Z',
+ hall:'M4 24H27V41H22V32Q17 24 12 32V41H4ZM4 21V17H8V20H13V17H18V20H23V17H27V21ZM30 13H42V41H30ZM27 11L36 2L45 11ZM34 17V23H38V17Z',
+ depot:'M3 17L24 6L45 17ZM6 20H42V41H37V30Q32 21 27 30V41H21V30Q16 21 11 30V41H6Z',
+ harbour:'M3 30H45L36 38H12ZM22 4V27H6ZM25 7Q40 14 41 27H25ZM3 42Q9 38 15 42T27 42T39 42L45 42V45H3Z'
+ }
+}

--- a/atlas.css
+++ b/atlas.css
@@ -109,3 +109,47 @@
 @media(max-width:580px){
 #army .lanes select{font-size:14px}
 }
+#atlas .provinceName{pointer-events:auto;cursor:pointer}
+#atlas .provinceName:hover{border-color:white}
+#atlas #build{background:#66342b}
+#atlas #construction{padding:0;width:min(780px,96vw);max-height:94dvh;font-size:17px;background:linear-gradient(130deg,#163339,#091b20)}
+#construction .cityHead{display:flex;align-items:center;justify-content:space-between;text-align:left;padding:13px 22px;border-bottom:1px solid #cbac70;background:linear-gradient(95deg,var(--accent),#141e24)}
+#construction h2{margin:0;line-height:1.1}
+#atlas #leaveCity{font-size:26px;background:transparent;border:none}
+#construction .cityStats{margin:12px 0 6px}
+#construction p{margin:5px 0 10px;line-height:1.15}
+#construction .project{color:#ffda8c;margin:10px}
+#construction progress{display:block;accent-color:#ce9959;margin:4px auto}
+#construction .catalogue{display:grid;grid-template-columns:1fr 1fr;gap:9px;padding:0 15px}
+#construction section{padding:10px 12px;background:#07181db0;border:1px solid #a787516b;text-align:left;display:flex;flex-direction:column}
+#construction .buildingTitle,#construction .buy{display:flex;align-items:center;gap:10px}
+#atlas #construction svg{width:44px;background:var(--accent);padding:5px;border:1px solid #be9d65}
+#construction b{display:block;color:#ffda99;font-weight:400;font-size:19px}
+#construction .cityStats b{display:inline}
+#construction section p{color:#add8be;font-size:16px;margin:8px 0}
+#construction small{color:#decca9;font-size:15px}
+#construction .buy{margin-top:auto;justify-content:space-between}
+#atlas #construction .buy button{font-size:16px;padding:4px 10px}
+#atlas #construction button:disabled{border-color:transparent;background:none;color:#adbbb3;cursor:default}
+#atlas #toAtlas{margin:12px auto;padding-inline:36px}
+#completion{position:absolute;top:26%;left:50%;transform:translateX(-50%);background:#112a2f;color:#ffdf99;border:1px solid #ddae64;padding:10px 20px;pointer-events:none;text-align:center}
+@media(max-width:900px){#atlas header{gap:5px}#atlas header strong{display:none}}
+@media(max-width:700px){
+#atlas #construction .catalogue{grid-template-columns:1fr;padding:0 8px}
+#atlas header{display:grid;grid-template-columns:auto 1fr auto}
+#atlas output{grid-area:2/1/3/4}
+#atlas header button{font-size:14px;padding:5px 3px}
+#atlas #construction p{padding:0 6px}
+}
+@media(min-width:701px) and (max-height:720px){
+#atlas #construction .cityHead{padding:6px 16px}
+#construction .cityHead h2{font-size:27px}
+#construction .catalogue{gap:6px}
+#construction section{padding:5px 9px}
+#construction section p{margin:4px 0}
+#construction .cityStats{margin:4px 0}
+#atlas #construction svg{width:36px}
+#atlas #toAtlas{margin:5px auto;padding-block:3px}
+#construction p{margin:3px 0 5px}
+#construction .project{margin:4px}
+}

--- a/atlas.ts
+++ b/atlas.ts
@@ -1,3 +1,4 @@
+import {construction} from './construction'
 import {assignName} from './provinceNames'
 import {treasury} from './treasury'
 import type {Faction} from './factions'
@@ -106,7 +107,7 @@
  const root=document.createElement('div');root.id='atlas'
  root.innerHTML='<header><button id="back">‹ Меню</button><strong>Венец эпох</strong><output>Карта мира</output><button id="again">↻ Другая карта</button></header><article><canvas></canvas><aside><button aria-label="Приблизить">+</button><button aria-label="Отдалить">−</button><button aria-label="Вся карта">⌖</button></aside></article><nav></nav>'
  document.body.append(root)
- const resetTreasury=treasury(root)
+ const bank=treasury(root)
  root.querySelector('strong')!.innerHTML=faction.seal+faction.name
  const canvas=root.querySelector('canvas')!,ctx=canvas.getContext('2d')!,out=root.querySelector('output')!
  const marker=document.createElement('div')
@@ -120,6 +121,8 @@
  locate.setAttribute('aria-label',locate.title)
  root.querySelector('aside')!.prepend(locate)
  let home:Region
+ const city=construction(root,faction.style,bank,()=>home)
+ plaque.onclick=()=>city.show(home)
  const legend=root.querySelector('nav')!
  names.concat('Река').forEach((name,t)=>{
   const label=document.createElement('span'),sw=document.createElement('canvas')
@@ -168,7 +171,8 @@
   home=settle(world.sites,faction.cultureId,faction.startRule)
   plaque.textContent=assignName(home,world.sites,faction.provinceNames)
   locate.title='Моя провинция · '+home.name
-  resetTreasury(world.sites.filter(a=>a.owner===faction.cultureId))
+  bank.reset(world.sites.filter(a=>a.owner===faction.cultureId))
+  city.update()
   layer=paint(world);selected=home;hover=undefined;reset()
  }
  function change(f:number,px=0,py=0){
@@ -199,7 +203,7 @@
    const a=hit(e);if(a!==hover){hover=a;draw()}
   }
  }
- canvas.onpointerup=e=>{if(!moved){selected=hit(e);hover=undefined;draw()}drag=undefined}
+ canvas.onpointerup=e=>{if(!moved){selected=hit(e);hover=undefined;draw();if(selected===home)city.show(home)}drag=undefined}
  canvas.onpointercancel=()=>drag=undefined
  canvas.onpointerleave=()=>{hover=undefined;draw()}
  root.querySelector('#again')!.addEventListener('click',fresh)

--- a/buildings.ts
+++ b/buildings.ts
@@ -0,0 +1,42 @@
+import type {Region} from './world'
+export const plans={
+ market:{title:'Рынок',price:45,time:2,effect:{gold:4}},
+ farm:{title:'Поместье',price:35,time:1,effect:{gold:2,capacity:15}},
+ barracks:{title:'Казармы',price:60,time:2,effect:{recruits:3}},
+ hall:{title:'Ратуша',price:70,time:3,effect:{stability:10}},
+ depot:{title:'Сборный двор',price:45,time:2,effect:{capacity:50}},
+ harbour:{title:'Порт',price:85,time:3,effect:{gold:7}}
+}
+export type Kind=keyof typeof plans
+export const kinds=Object.keys(plans) as Kind[]
+export type Construction={built?:Kind[],project?:{kind:Kind,remaining:number}}
+export function reason(r:Region,k:Kind,gold:number){
+ if(!r.owner||r.type===5)return 'Недоступно'
+ if(r.built?.includes(k))return 'Построено'
+ if(r.project?.kind===k)return 'Строится'
+ if(k==='harbour'&&!r.coastal)return 'Только на побережье'
+ if(r.project)return 'Стройка занята'
+ if(gold<plans[k].price)return 'Мало золота'
+ return ''
+}
+export function begin(r:Region,k:Kind,s:{gold:number}){
+ if(reason(r,k,s.gold))return false
+ s.gold-=plans[k].price
+ r.project={kind:k,remaining:plans[k].time}
+ return true
+}
+export function buildTurn(r:Construction){
+ const p=r.project
+ if(!p||--p.remaining>0)return
+ ;(r.built??=[]).push(p.kind)
+ delete r.project
+ return p.kind
+}
+export function bonuses(land:Construction[]){
+ const sum={gold:0,stability:0,recruits:0,capacity:0}
+ for(const r of land)for(const k of r.built??[]){
+  const effect:Partial<typeof sum>=plans[k].effect
+  for(const key of Object.keys(sum) as (keyof typeof sum)[])sum[key]+=effect[key]??0
+ }
+ return sum
+}

--- a/construction.ts
+++ b/construction.ts
@@ -0,0 +1,45 @@
+import {plans,kinds,reason,begin,type Kind} from './buildings'
+import type {Region} from './world'
+import type {Style} from './architecture'
+import type {treasury} from './treasury'
+export function construction(root:HTMLElement,style:Style,bank:ReturnType<typeof treasury>,home:()=>Region){
+ const menu=document.createElement('dialog')
+ menu.id='construction';menu.style.setProperty('--accent',style.accent)
+ root.append(menu)
+ const button=document.createElement('button')
+ button.id='build'
+ root.querySelector('#again')!.before(button)
+ const note=document.createElement('div')
+ note.id='completion';note.role='status';root.append(note)
+ let timer=0
+ function update(done?:Kind){
+  const p=home().project
+  button.textContent=p?style.names[p.kind]+' · '+p.remaining:'Строительство'
+  note.hidden=!done
+  clearTimeout(timer)
+  if(done){
+   note.textContent=home().name+' · Завершено строительство «'+style.names[done]+'»'
+   timer=window.setTimeout(()=>note.hidden=true,4500)
+  }
+ }
+ bank.watch(update)
+ function show(r:Region){
+  if(!r.owner)return
+  const s=bank.state(),p=r.project
+  menu.innerHTML='<div class="cityHead"><div><small>Строительство · Ход '+s.turn+'</small><h2>'+r.name+'</h2></div><button aria-label="Закрыть" id="leaveCity">×</button></div>'+
+   '<div class="cityStats">Казна <b>'+s.gold+'</b> · Построено <b>'+(r.built?.length??0)+' / '+(r.coastal?6:5)+'</b></div>'+
+   (p?'<div class="project">'+style.names[p.kind]+' · Осталось ходов — '+p.remaining+'<progress max="'+plans[p.kind].time+'" value="'+(plans[p.kind].time-p.remaining)+'"></progress></div>':'<p>Можно строить одно здание за раз. Золото списывается сразу.</p>')+
+   '<div class="catalogue">'+kinds.map(k=>{
+    const plan=plans[k],disabled=reason(r,k,s.gold)
+    const effects=Object.entries(plan.effect).map(([id,n])=>'+'+n+' '+({gold:'золота за ход',stability:'п. к цели стабильности',recruits:'к пополнению за ход',capacity:'к пределу резерва'}[id])).join(' · ')
+    return '<section><div class="buildingTitle"><svg viewBox="0 0 48 48" aria-hidden="true"><path fill="currentColor" fill-rule="evenodd" d="'+style.icons[k]+'"/></svg><div><small>'+plan.title+'</small><b>'+style.names[k]+'</b></div></div><p>'+effects+'</p><div class="buy"><small>'+plan.price+' зол. · '+plan.time+' х.</small><button data-build="'+k+'" '+(disabled?'disabled':'')+'>'+(disabled||'Построить')+'</button></div></section>'
+   }).join('')+'</div><button id="toAtlas">К карте</button>'
+  menu.querySelectorAll<HTMLButtonElement>('[data-build]').forEach(b=>b.onclick=()=>{
+   if(begin(r,b.dataset.build as Kind,s)){bank.render();update();show(r)}
+  })
+  menu.querySelectorAll('button:not([data-build])').forEach(b=>b.addEventListener('click',()=>menu.close()))
+  if(!menu.open)menu.showModal()
+ }
+ button.onclick=()=>show(home())
+ return {show,update}
+}

--- a/economy.ts
+++ b/economy.ts
@@ -1,19 +1,22 @@
+import {bonuses,buildTurn} from './buildings.ts'
 import type {Region} from './world'
 export const rates=['Низкие','Обычные','Высокие']
 export function initial(){return {turn:1,gold:100,stability:70,reserve:30,tax:1}}
 export type State=ReturnType<typeof initial>
 export function forecast(s:State,land:Region[]){
+ const buildings=bonuses(land)
  const base=land.length*10, sea=land.filter(a=>a.coastal).length*4,river=land.filter(a=>a.river).length*2
  const taxes=(s.tax-1)*4*land.length
  const adjustment=Math.floor((s.stability-60)/10)*land.length
- const income=base+sea+river+taxes+adjustment
- const target=[100,80,40][s.tax]
+ const income=base+sea+river+taxes+adjustment+buildings.gold
+ const target=Math.min(100,[100,80,40][s.tax]+buildings.stability)
  const change=Math.max(-4,Math.min(4,target-s.stability))
- const cap=100*land.length
- const recruits=land.length*(s.stability>=80?6:s.stability>=60?5:3)
- return {base,sea,river,taxes,adjustment,income,target,change,cap,recruits,gain:Math.min(recruits,Math.max(0,cap-s.reserve))}
+ const cap=100*land.length+buildings.capacity
+ const recruits=land.length*(s.stability>=80?6:s.stability>=60?5:3)+buildings.recruits
+ return {buildings,base,sea,river,taxes,adjustment,income,target,change,cap,recruits,gain:Math.min(recruits,Math.max(0,cap-s.reserve))}
 }
 export function advance(s:State,land:Region[]){
  const f=forecast(s,land)
  s.gold+=f.income;s.reserve+=f.gain;s.stability+=f.change;s.turn++
+ return land.map(r=>buildTurn(r))
 }

--- a/factions.ts
+++ b/factions.ts
@@ -1,3 +1,4 @@
+import {renaissance,type Style} from './architecture'
 import {fancescaNames} from './provinceNames'
 import type {StartRule} from './world'
 const humanSeal='<svg aria-hidden="true" viewBox="0 0 48 54"><circle cx="24" cy="27" r="22" fill="#24484b" stroke="currentColor"/><path fill="currentColor" d="M10 17l9 7 5-12 5 12 9-7-4 15H14zm4 18h20v3H14z"/></svg>'
@@ -6,11 +7,11 @@
  id:'humans',name:'Люди',seal:humanSeal,
  description:'От горных коммун до приморских республик люди живут по разным законам. В одних городах власть передают по наследству, в других правителей избирают на площади.',
  cultures:[{
-  id:'fancesca',name:'Фанческа',seal:lily,provinceNames:fancescaNames,startRule:{terrain:0,preferSea:true},government:'Торговая республика',
+  id:'fancesca',name:'Фанческа',seal:lily,style:renaissance,provinceNames:fancescaNames,startRule:{terrain:0,preferSea:true},government:'Торговая республика',
   description:'В Фанческе правят купеческие дома. За право украсить собор новой фреской они соперничают столь же яростно, как за морские пути. Пока послы торгуются в лоджиях, кондотьеры собирают войска под знамёнами золотой лилии.'
  }]
 }]
-export type Faction={raceId:string,cultureId:string,name:string,seal:string,provinceNames:readonly string[],startRule:StartRule}
+export type Faction={raceId:string,cultureId:string,name:string,style:Style,seal:string,provinceNames:readonly string[],startRule:StartRule}
 export function chooseFaction(cancel:()=>void,start:(f:Faction)=>void){
  const root=document.createElement('div')
  root.id='setup'
@@ -50,7 +51,7 @@
  next.onclick=()=>{
   if(!step){render(1);return}
   dispose()
-  start({raceId:race.id,cultureId:culture.id,name:culture.name,seal:culture.seal,provinceNames:culture.provinceNames,startRule:culture.startRule})
+  start({raceId:race.id,cultureId:culture.id,name:culture.name,seal:culture.seal,style:culture.style,provinceNames:culture.provinceNames,startRule:culture.startRule})
  }
  function key(e:KeyboardEvent){if(e.key==='Escape')back.click()}
  window.addEventListener('keydown',key)

--- a/main.ts
+++ b/main.ts
@@ -55,7 +55,7 @@
  }
  modal.querySelector('h2')!.textContent=button.textContent
  const section=modal.querySelector('section')!
- section.textContent=['В этой версии доступно только главное меню.','Нет сохранённых партий.','','Венец эпох · 0.7\nПошаговая фэнтезийная 4X-стратегия.'][i]
+ section.textContent=['В этой версии доступно только главное меню.','Нет сохранённых партий.','','Венец эпох · 0.8\nПошаговая фэнтезийная 4X-стратегия.'][i]
  section.style.whiteSpace='pre-line'
  if(i===2)for(const key of ['motion','sound'] as const){
  const label=document.createElement('label'),input=document.createElement('input')

--- a/menu.html
+++ b/menu.html
@@ -22,6 +22,6 @@
 <svg viewBox="0 0 340 90" fill="none" stroke="currentColor"><defs><g id="wing"><path d="M130 64H20l-9 -3 9 -3 9 3 90 0 -13 -6 22 3M133 70l-44 0 -12 -3M105 51l-13 -4 6 6z"/><path d="M144 59L119 25l32 21 -5 -22 18 22 -9 13z" fill="currentColor"/></g></defs><use href="#wing"/><use href="#wing" transform="translate(340) scale(-1 1)"/><circle cx="170" cy="48" r="34"/><path d="M170 0l9 37 -9 20 -9 -20zM143 63h54v4h-54zM145 71h50l-25 8z" fill="currentColor"/><path d="M170 22l3 14 -3 8 -3 -8z" fill="#173339" stroke="none"/></svg>
 <h1>ВЕНЕЦ<span>ЭПОХ</span></h1><div class="divider">◆</div>
 <button class="primary">Новая игра</button><button>Загрузить игру</button><button>Настройки</button><button>Об игре</button>
-</main><footer>v0.7</footer>
+</main><footer>v0.8</footer>
 <dialog><h2></h2><section></section><form method="dialog"><button>Назад</button></form></dialog>
 <script>GAMECODE</script></html>

--- a/treasury.ts
+++ b/treasury.ts
@@ -24,7 +24,7 @@
  const end=document.createElement('button')
  end.id='endTurn';bar.append(end)
  const resetArmy=armyMenu(root,()=>s,render)
- end.onclick=()=>{advance(s,land);render()}
+ end.onclick=()=>{const done=advance(s,land);render();onTurn(done[0])}
  function render(){
   const f=forecast(s,land)
   const stock=[s.gold,s.stability+'%',s.reserve+' / '+f.cap]
@@ -41,9 +41,9 @@
  function details(){
   const f=forecast(s,land)
   const rows=[
-   [['В казне',s.gold],['Провинции',signed(f.base)],['Морская торговля',signed(f.sea)],['Речная торговля',signed(f.river)],['Налоговая ставка',signed(f.taxes)],['Стабильность',signed(f.adjustment)],['Доход за ход',signed(f.income)]],
-   [['Сейчас',s.stability+'%'],['Целевой уровень',f.target+'%'],['В следующем ходу',(s.stability+f.change)+'%']],
-   [['В резерве',s.reserve],['Предел резерва',f.cap],['Пополнение за ход',signed(f.gain)]]
+   [['В казне',s.gold],['Провинции',signed(f.base)],['Здания',signed(f.buildings.gold)],['Морская торговля',signed(f.sea)],['Речная торговля',signed(f.river)],['Налоговая ставка',signed(f.taxes)],['Стабильность',signed(f.adjustment)],['Доход за ход',signed(f.income)]],
+   [['Сейчас',s.stability+'%'],['Бонус зданий',signed(f.buildings.stability)],['Целевой уровень',f.target+'%'],['В следующем ходу',(s.stability+f.change)+'%']],
+   [['В резерве',s.reserve],['Места от зданий',signed(f.buildings.capacity)],['Прирост от зданий',signed(f.buildings.recruits)],['Предел резерва',f.cap],['Пополнение за ход',signed(f.gain)]]
   ]
   info.innerHTML='<h2>'+labels[tab]+'</h2>'+rows[tab].map(([k,v])=>'<div class="ledger">'+k+'<b>'+v+'</b></div>').join('')+
    (tab===2?'<p>Каждая провинция даёт 100 мест в резерве. При стабильности ниже 60% она даёт 3 новобранца за ход, от 60% — 5, от 80% — 6.</p>':
@@ -57,5 +57,6 @@
    box.append(b)
   })
  }
- return (regions:Region[])=>{land=regions;s=initial();resetArmy()}
+ let onTurn:(done?:import("./buildings").Kind)=>void=()=>{}
+ return {reset(regions:Region[]){land=regions;s=initial();resetArmy()},state:()=>s,render,watch(fn:typeof onTurn){onTurn=fn}}
 }

--- a/verify-buildings.mjs
+++ b/verify-buildings.mjs
@@ -0,0 +1,23 @@
+import assert from 'node:assert/strict'
+import {begin,kinds,plans} from './buildings.ts'
+import {advance,initial,forecast} from './economy.ts'
+const r={owner:'fancesca',type:0},s=initial()
+assert(!begin(r,'harbour',s))
+assert(!begin(r,'farm',{gold:0}))
+r.coastal=true;s.gold=1000
+for(const k of kinds){
+ const gold=s.gold
+ assert(begin(r,k,s))
+ assert.equal(s.gold,gold-plans[k].price)
+ assert(!begin(r,'market',s))
+ for(let i=0;i<plans[k].time;i++){
+  assert(!r.built?.includes(k))
+  advance(s,[r])
+ }
+ assert(r.built.includes(k))
+ assert(!begin(r,k,s))
+}
+const f=forecast(s,[r])
+assert.deepEqual(f.buildings,{gold:13,capacity:65,recruits:3,stability:10})
+assert.equal(f.target,90);assert.equal(f.cap,165)
+console.log('Construction OK')

--- a/world.ts
+++ b/world.ts
@@ -1,3 +1,4 @@
+import type {Construction} from './buildings'
 export type Point={x:number,y:number}
 export const W=1600,H=900
 export const names=['Луг','Лес','Горы','Холмы','Болото','Водоём']
@@ -7,7 +8,7 @@
 }
 export const dist=(a:Point,b:Point)=>Math.hypot(a.x-b.x,a.y-b.y)
 function mix(a:Point,b:Point,t:number){return {x:a.x+t*(b.x-a.x),y:a.y+t*(b.y-a.y)}}
-export type Region=Point & {id:number,poly:Point[],adj:Map<Region,Point>,type:number,depth:number,river:boolean,owner?:string,name?:string,coastal?:boolean}
+export type Region=Point & Construction & {id:number,poly:Point[],adj:Map<Region,Point>,type:number,depth:number,river:boolean,owner?:string,name?:string,coastal?:boolean}
 // Intersect perpendicular bisector half-planes to form a Voronoi cell.
 function cell(a:Region,sites:Region[]){
  let p=[{x:0,y:0},{x:W,y:0},{x:W,y:H},{x:0,y:H}]


```
