# Венец эпох · 0.7 · Армия

Добавлены управление армией и расчёт сражений. Состав войск позднее изменён в 0.13.

## Основание записи

Запись восстановлена по истории разработки и сравнению исходников. Предыдущая версия — 0.6.

Архив — Crown-0.7-source.zip

SHA-256 — `78f2c9ac2c7af07e79392fe27ae14ab39207fc619435509162bb8ac41280e4b2`

## Изменённые файлы

- army.ts — добавлен
- atlas.css — изменён
- combat.ts — добавлен
- main.ts — изменён
- menu.html — изменён
- treasury.ts — изменён
- verify-combat.mjs — добавлен

## Изменения кода

Сравнение файлов TypeScript, CSS, HTML, сборки и проверок. Изображения и зависимости исключены.

```diff
--- a/army.ts
+++ b/army.ts
@@ -0,0 +1,78 @@
+import {army,units,total,hire,encounter,resolve,finish,type Battle} from './combat'
+import type {State} from './economy'
+export function armyMenu(root:HTMLElement,get:()=>State,refresh:()=>void){
+ const panel=document.createElement('dialog')
+ panel.id='army';root.append(panel)
+ const button=document.createElement('button')
+ button.id='armyButton'
+ root.querySelector('#endTurn')!.before(button)
+ let a=army(),battle:Battle|undefined
+ function update(){
+  root.querySelector<HTMLButtonElement>('#endTurn')!.disabled=!!battle&&!battle.training&&!battle.result
+  button.innerHTML='<span aria-hidden="true">♞</span><div>Армия<br><b>'+total(a.counts)+'</b> отр.</div>'
+  refresh()
+ }
+ const title=(text:string)=>'<div class="armyTitle"><h2>'+text+'</h2><button aria-label="Закрыть" data-do="close">×</button></div>'
+ const gold=(s:State)=>'<div class="funds">Казна <b>'+s.gold+'</b> · Военный ресурс <b>'+s.reserve+'</b></div>'
+ function roster(){
+  const s=get(),n=total(a.counts)
+  panel.innerHTML=title('Армия Фанчески')+gold(s)+
+  '<div class="summary">Отряды '+n+' / 12 · Победы по контрактам '+a.wins+'</div>'+
+  units.map((u,i)=>{
+   const reason=n>=12?'Армия заполнена':s.gold<u.price?'Мало золота':s.reserve<u.cost?'Мало резерва':''
+   return '<div class="unit"><i>'+u.symbol+'</i><div><b>'+u.name+' × '+a.counts[i]+'</b><small>'+['Побеждают кавалерию','Побеждают копейщиков','Побеждает аркебузиров'][i]+'</small></div><div class="price">'+u.price+' золота<small>'+u.cost+' резерва</small></div><button data-hire="'+i+'" '+(reason?'disabled':'')+'>'+(reason||'Нанять')+'</button></div>'
+  }).join('')+
+  '<div class="modes"><section><h3>Учебный бой</h3><p>Текущий состав армии. Без наград и потерь.</p><button data-do="practice" '+(!n?'disabled':'')+'>Тренировка</button></section>'+
+  '<section><h3>Контракт республики</h3><p>Победа приносит 45 золота. Потери сохраняются. Один бой за ход.</p><button data-do="contract" '+(!n||a.last===s.turn?'disabled':'')+'>'+(a.last===s.turn?'Доступно со следующего хода':'Принять контракт')+'</button></section></div>'+
+  (!n?'<p>Для боя наймите хотя бы один отряд.</p>':'')+
+  '<small>Противник выставляет по два отряда каждого типа. Расстановка открыта.</small>'
+ }
+ const unit=(i:number)=>i<0?'Пусто':units[i].symbol+' '+units[i].name
+ function field(b:Battle){
+  const losses=total(b.initial)-total(b.own)
+  const left=b.left
+  panel.innerHTML=title(b.training?'Учебный бой':'Контракт республики')+
+   '<div class="summary">Раунд '+b.round+' / 5 · '+(b.training?'Без потерь для армии':'Потери сохраняются')+'</div>'+
+   '<div class="morale"><div>Фанческа · '+total(b.own)+' отр.<br>Дух '+b.morale[0]+' / 6</div><div>Соперник · '+total(b.enemy)+' отр.<br>Дух '+b.morale[1]+' / 6</div></div>'+
+   (b.result?'<div class="result"><h2>'+b.result+'</h2>Выбыло отрядов у Фанчески — '+losses+', у соперника — '+(6-total(b.enemy))+'.<p>'+(b.training?'Учебные потери отменены.':b.result==='Победа'?'В казну поступило 45 золота.':'Контракт завершён без награды.')+'</p><button data-do="return">К армии</button></div>':
+   '<div class="lanes">'+['Левый фланг','Центр','Правый фланг'].map((name,i)=>
+    '<div><small>'+name+' · '+(i===1?2:1)+'</small><div class="enemy">'+unit(b.right[i])+'</div><label>Ваш отряд<select aria-label="'+name+'" data-lane="'+i+'">'+[-1,0,1,2].filter(j=>j<0||b.own[j]).map(j=>'<option value="'+j+'" '+(left[i]===j?'selected':'')+'>'+(j<0?'Пусто':units[j].name)+'</option>').join('')+'</select></label></div>').join('')+'</div>'+
+   '<div class="summary">'+units.map((u,i)=>u.name+' × '+b.own[i]).join(' · ')+'</div>'+
+   '<button data-do="round">Разыграть раунд</button>')+
+   '<div class="history" aria-live="polite">'+b.history.map(t=>'<div>'+t+'</div>').join('')+'</div>'+
+   '<details><summary>Правила боя</summary><p>Копейщики побеждают кавалерию, кавалерия — аркебузиров, аркебузиры — копейщиков. Одинаковые отряды играют вничью.</p><p>Выберите отряды в списках. Если все отряды выбранного типа заняты, они поменяются местами. Противник меняет расстановку каждый раунд.</p><p>Проигравший теряет отряд и 1 пункт духа на фланге или 2 в центре. Пустой участок против занятого теряет только дух. При нулевом духе или отсутствии отрядов армия проигрывает. После пяти раундов побеждает сторона с большим духом. При равенстве — ничья.</p></details>'
+ }
+ function close(){
+  if(battle&&!battle.result&&!battle.training){
+   update();button.innerHTML='Продолжить бой'
+   panel.close();return
+  }
+  battle=undefined;panel.close()
+ }
+ panel.oncancel=e=>{e.preventDefault();close()}
+ button.onclick=()=>{if(battle)field(battle);else roster();panel.showModal()}
+ panel.onchange=e=>{
+  const sel=e.target as HTMLSelectElement,b=battle
+  if(!b||b.result||sel.dataset.lane===undefined)return
+  const i=Number(sel.dataset.lane),j=Number(sel.value)
+  if(j>=0&&b.left.filter(v=>v===j).length>=b.own[j])b.left[b.left.indexOf(j)]=b.left[i]
+  b.left[i]=j
+  field(b)
+  panel.querySelectorAll('select')[i].focus()
+ }
+ panel.onclick=e=>{
+  const el=(e.target as HTMLElement).closest('button')
+  if(!el||el.disabled)return
+  const action=el.dataset.do
+  if(action==='close'){close();return}
+  if(action==='return'){battle=undefined;roster();return}
+  if(el.dataset.hire!==undefined){
+   hire(a,get(),Number(el.dataset.hire));update();roster();return
+  }
+  if(action==='practice'||action==='contract')battle=encounter(a,action==='practice')
+  if(!battle)return
+  if(action==='round'){resolve(battle);finish(battle,a,get());update()}
+  field(battle)
+ }
+ return ()=>{a=army();battle=undefined;update()}
+}

--- a/atlas.css
+++ b/atlas.css
@@ -47,3 +47,65 @@
 #atlas #finances{padding:14px}
 }
 #atlas .provinceName{position:absolute;pointer-events:none;transform:translate(-50%,-50%);white-space:nowrap;color:#ffe8b3;background:#391e21f2;border:1px solid #e7bc73;padding:1px 10px 2px;font:clamp(14px,1.2vw,21px) Book,serif;line-height:1.15;box-shadow:0 2px 4px #0006}
+#treasury{grid-template-columns:1fr 1.05fr 1.2fr .85fr 1fr}
+#atlas #armyButton span{font:2.2em Georgia;color:#f1c478}
+#atlas #army{width:min(740px,96vw);max-height:94dvh;background:linear-gradient(130deg,#143238,#08181e);padding:22px 28px;font-size:18px;color:#f9edd0}
+#army .armyTitle{display:grid;grid-template-columns:1fr auto;align-items:center;border-bottom:1px solid #ba945a66;padding-bottom:10px}
+#army .armyTitle h2{margin:0;text-align:left}
+#atlas #army .armyTitle button{border:none;background:none;font:28px Georgia;padding:0 6px}
+#army .funds{margin:12px 0 4px}
+#army b,#army h3{color:#ffda96}
+#army .summary,#army small{display:block;color:#cfcebb;font-size:16px}
+#army .summary{margin:6px 0 14px}
+#army .unit{display:grid;grid-template-columns:44px 1fr 108px 146px;align-items:center;text-align:left;gap:10px;border-top:1px solid #ab976744;padding:12px 0}
+#army i{font:29px Georgia;color:#f5c97f;background:#622c32;border:1px solid #be995c;text-align:center;line-height:42px}
+#atlas #army button{padding:7px 10px;margin:auto}
+#atlas #army .unit button{width:100%}
+#atlas #army button:disabled,#atlas #endTurn:disabled{opacity:.56;cursor:default}
+#army .modes,#army .morale,#army .lanes{display:grid;grid-template-columns:1fr 1fr;gap:12px;margin:12px 0}
+#army .modes section,#army .lanes>div{display:flex;flex-direction:column;padding:14px;border:1px solid #b692565e;background:#05141866}
+#army h3{font:24px Royal;margin:0}
+#army p{font-size:16px;line-height:1.25;margin:8px 0 12px}
+#atlas #army .modes button{margin:auto auto 0}
+#atlas #army button[data-do=contract],#atlas #army button[data-do=round]{background:#743035}
+#atlas #army button:enabled:hover{filter:brightness(1.35)}
+#army .lanes{grid-template-columns:repeat(3,1fr)}
+#army .lanes>div{padding:10px;min-width:0}
+#army .enemy{padding:9px 0;margin:8px 0;background:#5e2b31;color:#ffe3b9}
+#army label{display:block;font-size:15px;margin:0}
+#army select{width:100%;padding:8px 0;background:#19454a;border:1px solid #bc995e;color:#fff2cf;font:17px Book,Georgia}
+#army .morale>div{border-left:3px solid #72b4a8}
+#army .morale>div+div{border-color:#c16160}
+#army .history,#army details{font-size:16px;text-align:left;margin-top:12px}
+#army summary{cursor:pointer;color:#f7d292}
+#army .result{padding:15px;background:#091e23}
+@media(max-width:860px){
+#treasury{grid-template-columns:repeat(6,1fr)}
+#atlas #treasury button{grid-column:span 2;font-size:13px;gap:.3em}
+#atlas #treasury #armyButton,#atlas #treasury #endTurn{grid-column:span 3}
+#atlas #treasury svg{width:1.5em}
+}
+@media(max-width:580px){
+#atlas #army{padding:12px;font-size:16px}
+#army .unit{grid-template-columns:1fr auto;gap:5px}
+#army .unit i{display:none}
+#army .price{grid-column:1;grid-row:2;font-size:14px}
+#army .price small{display:inline;margin-left:6px}
+#army .unit button{grid-area:1/2/3/3;max-width:108px}
+#army .modes,#army .lanes{gap:4px}
+#army .lanes>div,#army .modes section{padding:5px 2px}
+#army .lanes small{min-height:38px}
+#army .lanes .enemy,#army select{font-size:13px}
+#army .summary,#army small{font-size:14px}
+#army h3{font-size:20px}
+#atlas #army button{padding:6px}
+}
+@media(min-width:581px) and (max-height:700px){
+#atlas #army{padding:12px 20px}
+#army .unit{padding:6px 0}
+#army .modes section{padding:9px}
+#army .summary{margin-bottom:8px}
+}
+@media(max-width:580px){
+#army .lanes select{font-size:14px}
+}

--- a/combat.ts
+++ b/combat.ts
@@ -0,0 +1,57 @@
+export const units=[
+ {name:'Копейщики',symbol:'♜',price:20,cost:8,beats:2},
+ {name:'Аркебузиры',symbol:'✦',price:30,cost:7,beats:0},
+ {name:'Кавалерия',symbol:'♞',price:40,cost:10,beats:1}
+]
+export function army(){return {counts:[3,2,1],last:0,wins:0}}
+export type Army=ReturnType<typeof army>
+export const total=(arr:number[])=>arr.reduce((s,n)=>s+n,0)
+export function hire(a:Army,s:{gold:number,reserve:number},i:number){
+ const u=units[i]
+ if(total(a.counts)>=12||s.gold<u.price||s.reserve<u.cost)return false
+ s.gold-=u.price;s.reserve-=u.cost;a.counts[i]++
+ return true
+}
+export function deploy(counts:number[],random=Math.random){
+ const pool=counts.flatMap((n,i)=>Array(n).fill(i) as number[])
+ return Array.from({length:3},()=>pool.length?pool.splice(Math.floor(random()*pool.length),1)[0]:-1)
+}
+export function encounter(a:Army,training:boolean){
+ const enemy=[2,2,2]
+ return {training,round:1,morale:[6,6],initial:[...a.counts],own:[...a.counts],enemy,
+  left:deploy(a.counts),right:deploy(enemy),result:'',history:[] as string[]}
+}
+export type Battle=ReturnType<typeof encounter>
+export function duel(a:number,b:number){
+ if(a===b)return 0
+ if(a===-1)return -1
+ if(b===-1)return 1
+ return units[a].beats===b?1:-1
+}
+export function resolve(b:Battle){
+ if(b.result)return
+ const delta=[0,0]
+ const lanes=b.left.map((a,i)=>{
+  const e=b.right[i],v=duel(a,e)
+  if(v===0)return 'ничья'
+  const loser=v>0?1:0
+  delta[loser]+=i===1?2:1
+  if(v>0&&e>=0)b.enemy[e]--
+  if(v<0&&a>=0)b.own[a]--
+  return v>0?'выиграно':'уступлено'
+ })
+ b.morale=b.morale.map((n,i)=>Math.max(0,n-delta[i]))
+ b.history.unshift('Раунд '+b.round+' · '+lanes.join(' / ')+' · Дух '+b.morale.join(' : '))
+ const lost=!total(b.own)||!b.morale[0],won=!total(b.enemy)||!b.morale[1]
+ if(lost||won||b.round===5){
+  const score=Number(won)-Number(lost)||(won?0:b.morale[0]-b.morale[1])
+  b.result=score>0?'Победа':score<0?'Поражение':'Ничья'
+ }else{
+  b.round++;b.left=deploy(b.own);b.right=deploy(b.enemy)
+ }
+}
+export function finish(b:Battle,a:Army,s:{gold:number,turn:number}){
+ if(b.training||!b.result||a.last===s.turn)return
+ a.last=s.turn;a.counts=[...b.own]
+ if(b.result==='Победа'){a.wins++;s.gold+=45}
+}

--- a/main.ts
+++ b/main.ts
@@ -55,7 +55,7 @@
  }
  modal.querySelector('h2')!.textContent=button.textContent
  const section=modal.querySelector('section')!
- section.textContent=['В этой версии доступно только главное меню.','Нет сохранённых партий.','','Венец эпох · 0.6\nПошаговая фэнтезийная 4X-стратегия.'][i]
+ section.textContent=['В этой версии доступно только главное меню.','Нет сохранённых партий.','','Венец эпох · 0.7\nПошаговая фэнтезийная 4X-стратегия.'][i]
  section.style.whiteSpace='pre-line'
  if(i===2)for(const key of ['motion','sound'] as const){
  const label=document.createElement('label'),input=document.createElement('input')

--- a/menu.html
+++ b/menu.html
@@ -22,6 +22,6 @@
 <svg viewBox="0 0 340 90" fill="none" stroke="currentColor"><defs><g id="wing"><path d="M130 64H20l-9 -3 9 -3 9 3 90 0 -13 -6 22 3M133 70l-44 0 -12 -3M105 51l-13 -4 6 6z"/><path d="M144 59L119 25l32 21 -5 -22 18 22 -9 13z" fill="currentColor"/></g></defs><use href="#wing"/><use href="#wing" transform="translate(340) scale(-1 1)"/><circle cx="170" cy="48" r="34"/><path d="M170 0l9 37 -9 20 -9 -20zM143 63h54v4h-54zM145 71h50l-25 8z" fill="currentColor"/><path d="M170 22l3 14 -3 8 -3 -8z" fill="#173339" stroke="none"/></svg>
 <h1>ВЕНЕЦ<span>ЭПОХ</span></h1><div class="divider">◆</div>
 <button class="primary">Новая игра</button><button>Загрузить игру</button><button>Настройки</button><button>Об игре</button>
-</main><footer>v0.6</footer>
+</main><footer>v0.7</footer>
 <dialog><h2></h2><section></section><form method="dialog"><button>Назад</button></form></dialog>
 <script>GAMECODE</script></html>

--- a/treasury.ts
+++ b/treasury.ts
@@ -1,3 +1,4 @@
+import {armyMenu} from './army'
 import {initial,forecast,advance,rates} from './economy'
 import type {Region} from './world'
 const icons=[
@@ -22,6 +23,7 @@
  })
  const end=document.createElement('button')
  end.id='endTurn';bar.append(end)
+ const resetArmy=armyMenu(root,()=>s,render)
  end.onclick=()=>{advance(s,land);render()}
  function render(){
   const f=forecast(s,land)
@@ -55,5 +57,5 @@
    box.append(b)
   })
  }
- return (regions:Region[])=>{land=regions;s=initial();render()}
+ return (regions:Region[])=>{land=regions;s=initial();resetArmy()}
 }

--- a/verify-combat.mjs
+++ b/verify-combat.mjs
@@ -0,0 +1,15 @@
+import assert from 'node:assert/strict'
+import {army,hire,duel,encounter,total,resolve,finish} from './combat.ts'
+for(const [x,y] of [[0,2],[1,0],[2,1],[0,-1]]){
+ assert.equal(duel(x,y),1);assert.equal(duel(y,x),-1);assert.equal(duel(x,x),0)
+}
+for(let i=0;i<1000;i++){
+ const a=army(),s={gold:100,reserve:30,turn:1}
+ assert(hire(a,s,1));assert.equal(s.gold,70);assert.equal(s.reserve,23)
+ const b=encounter(a,i%2===0)
+ while(!b.result){resolve(b);assert(b.round<=5);assert([...b.own,...b.enemy].every(n=>n>=0))}
+ finish(b,a,s);finish(b,a,s)
+ assert.equal(s.gold,70+(!b.training&&b.result==='Победа'?45:0))
+ assert.deepEqual(a.counts,b.training?[3,3,1]:b.own)
+}
+console.log('1000 battles OK')


```
