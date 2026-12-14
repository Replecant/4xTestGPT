# Венец эпох · 0.5 · Экономика

Казна, доход, стабильность, налоги, военный резерв и переход хода.

## Основание записи

Запись восстановлена по истории разработки и сравнению исходников. Предыдущая версия — 0.4.

Архив — Crown-0.5-source.zip

SHA-256 — `0ce89c80f6f5c4789266af3b17197bd9e801e2c279d9bbcb1f8ffb8d796c3121`

## Изменённые файлы

- atlas.css — изменён
- atlas.ts — изменён
- economy.ts — добавлен
- main.ts — изменён
- menu.html — изменён
- treasury.ts — добавлен
- verify-economy.mjs — добавлен

## Изменения кода

Сравнение файлов TypeScript, CSS, HTML, сборки и проверок. Изображения и зависимости исключены.

```diff
--- a/atlas.css
+++ b/atlas.css
@@ -18,3 +18,31 @@
 #atlas .homeSeal svg{width:100%}
 #atlas aside button svg{width:24px;margin:auto}
 @media(max-width:650px){#atlas header{display:grid;grid-template-columns:1fr 1fr}#atlas output{grid-area:2/1/3/3;font-size:14px;min-height:22px}}
+#atlas{grid-template-rows:auto auto minmax(0,1fr) auto}
+#treasury{display:grid;grid-template-columns:repeat(4,1fr);background:linear-gradient(#18363b,#0d242b);border-bottom:1px solid #977746;padding:5px 2vw}
+#atlas #treasury button{font-size:.9em;display:flex;justify-content:center;align-items:center;gap:.85em;padding:3px 0;border:0;border-right:1px solid #d7b97644;background:transparent;text-align:left;line-height:1.15;color:#dfceae}
+#atlas #treasury button:hover{background:#ffdb8c10}
+#atlas #treasury svg{width:2em}
+#treasury b{font:1.16em Georgia;color:#fff1cd}
+#treasury em{font:normal .94em Georgia;margin-left:.25em}
+#atlas #treasury #endTurn{display:block;text-align:center;background:linear-gradient(#85402f,#582429);border:1px solid #d5ab63;justify-self:end;width:80%;color:#fff2d3;font-size:1.08em}
+#atlas #treasury #endTurn:hover{filter:brightness(1.25)}
+#endTurn small{display:block;font-size:.75em;color:#ffe3a5}
+#atlas header{padding-block:4px;font-size:.9em}
+#atlas #finances{padding:22px;width:min(95vw,450px);font-size:18px}
+#atlas #finances h2{margin-bottom:12px}
+#finances h3{font:25px Royal;margin:14px 0 6px}
+#finances p{font-size:16px;text-align:left;line-height:1.22;color:#ddcfb2;margin:10px 0}
+#finances .ledger{display:flex;justify-content:space-between;border-bottom:1px solid #ffffff21;padding:4px 0}
+#finances .ledger b{color:#ebc788}
+#rates{display:flex}
+#atlas #rates button{flex:1;padding:6px 0;font-size:16px}
+#atlas #rates button[aria-pressed=true]{background:#dfbe7e;color:#14262b}
+#atlas #finances form button{margin:15px auto 0;padding:6px 30px}
+@media(max-width:730px){
+#treasury{grid-template-columns:1fr 1fr;gap:4px}
+#atlas #treasury button{font-size:13px;gap:.4em;border:0}
+#atlas #treasury #endTurn{width:100%;font-size:15px}
+#atlas #treasury svg{width:1.6em}
+#atlas #finances{padding:14px}
+}

--- a/atlas.ts
+++ b/atlas.ts
@@ -1,3 +1,4 @@
+import {treasury} from './treasury'
 import type {Faction} from './factions'
 import {settle,generate,W,H,colors,names,rng,type Point,type Region} from './world'
 type C=CanvasRenderingContext2D
@@ -104,6 +105,7 @@
  const root=document.createElement('div');root.id='atlas'
  root.innerHTML='<header><button id="back">‹ Меню</button><strong>Венец эпох</strong><output>Карта мира</output><button id="again">↻ Другая карта</button></header><article><canvas></canvas><aside><button aria-label="Приблизить">+</button><button aria-label="Отдалить">−</button><button aria-label="Вся карта">⌖</button></aside></article><nav></nav>'
  document.body.append(root)
+ const resetTreasury=treasury(root)
  root.querySelector('strong')!.innerHTML=faction.seal+faction.name
  const canvas=root.querySelector('canvas')!,ctx=canvas.getContext('2d')!,out=root.querySelector('output')!
  const marker=document.createElement('div')
@@ -155,6 +157,7 @@
  function fresh(){
   world=generate(crypto.getRandomValues(new Uint32Array(1))[0])
   home=settle(world.sites,faction.cultureId,faction.startRule)
+  resetTreasury(world.sites.filter(a=>a.owner===faction.cultureId))
   layer=paint(world);selected=home;hover=undefined;reset()
  }
  function change(f:number,px=0,py=0){
@@ -189,7 +192,7 @@
  canvas.onpointercancel=()=>drag=undefined
  canvas.onpointerleave=()=>{hover=undefined;draw()}
  root.querySelector('#again')!.addEventListener('click',fresh)
- const key=(e:KeyboardEvent)=>{if(e.key==='Escape')exit()}
+ const key=(e:KeyboardEvent)=>{if(e.key==='Escape'&&!root.querySelector('dialog[open]'))exit()}
  function exit(){
   window.removeEventListener('resize',draw);window.removeEventListener('keydown',key)
   root.remove();close()

--- a/economy.ts
+++ b/economy.ts
@@ -0,0 +1,19 @@
+import type {Region} from './world'
+export const rates=['Низкие','Обычные','Высокие']
+export function initial(){return {turn:1,gold:100,stability:70,reserve:30,tax:1}}
+export type State=ReturnType<typeof initial>
+export function forecast(s:State,land:Region[]){
+ const base=land.length*10, sea=land.filter(a=>a.coastal).length*4,river=land.filter(a=>a.river).length*2
+ const taxes=(s.tax-1)*4*land.length
+ const adjustment=Math.floor((s.stability-60)/10)*land.length
+ const income=base+sea+river+taxes+adjustment
+ const target=[100,80,40][s.tax]
+ const change=Math.max(-4,Math.min(4,target-s.stability))
+ const cap=100*land.length
+ const recruits=land.length*(s.stability>=80?6:s.stability>=60?5:3)
+ return {base,sea,river,taxes,adjustment,income,target,change,cap,recruits,gain:Math.min(recruits,Math.max(0,cap-s.reserve))}
+}
+export function advance(s:State,land:Region[]){
+ const f=forecast(s,land)
+ s.gold+=f.income;s.reserve+=f.gain;s.stability+=f.change;s.turn++
+}

--- a/main.ts
+++ b/main.ts
@@ -55,7 +55,7 @@
  }
  modal.querySelector('h2')!.textContent=button.textContent
  const section=modal.querySelector('section')!
- section.textContent=['В этой версии доступно только главное меню.','Нет сохранённых партий.','','Венец эпох · 0.4\nПошаговая фэнтезийная 4X-стратегия.'][i]
+ section.textContent=['В этой версии доступно только главное меню.','Нет сохранённых партий.','','Венец эпох · 0.5\nПошаговая фэнтезийная 4X-стратегия.'][i]
  section.style.whiteSpace='pre-line'
  if(i===2)for(const key of ['motion','sound'] as const){
  const label=document.createElement('label'),input=document.createElement('input')

--- a/menu.html
+++ b/menu.html
@@ -22,6 +22,6 @@
 <svg viewBox="0 0 340 90" fill="none" stroke="currentColor"><defs><g id="wing"><path d="M130 64H20l-9 -3 9 -3 9 3 90 0 -13 -6 22 3M133 70l-44 0 -12 -3M105 51l-13 -4 6 6z"/><path d="M144 59L119 25l32 21 -5 -22 18 22 -9 13z" fill="currentColor"/></g></defs><use href="#wing"/><use href="#wing" transform="translate(340) scale(-1 1)"/><circle cx="170" cy="48" r="34"/><path d="M170 0l9 37 -9 20 -9 -20zM143 63h54v4h-54zM145 71h50l-25 8z" fill="currentColor"/><path d="M170 22l3 14 -3 8 -3 -8z" fill="#173339" stroke="none"/></svg>
 <h1>ВЕНЕЦ<span>ЭПОХ</span></h1><div class="divider">◆</div>
 <button class="primary">Новая игра</button><button>Загрузить игру</button><button>Настройки</button><button>Об игре</button>
-</main><footer>v0.4</footer>
+</main><footer>v0.5</footer>
 <dialog><h2></h2><section></section><form method="dialog"><button>Назад</button></form></dialog>
 <script>GAMECODE</script></html>

--- a/treasury.ts
+++ b/treasury.ts
@@ -0,0 +1,59 @@
+import {initial,forecast,advance,rates} from './economy'
+import type {Region} from './world'
+const icons=[
+ '<circle cx="16" cy="16" r="13" fill="#ad671d" stroke="#ffe197" stroke-width="2"/><circle cx="16" cy="16" r="10" fill="#efbb53" stroke="#824617"/><path fill="#965615" d="M16 7l6 9-6 9-6-9z"/>',
+ '<path stroke="#9de0bd" stroke-width="2" fill="none" d="M16 4v23M9 28h14M4 10l24 -3M7 10L2 20h10L7 10M25 8l-5 10h10L25 8"/><path fill="#9de0bd" d="M1 20q6 9 12 0M19 18q6 9 12 0"/><circle cx="16" cy="8" r="3" fill="#ffe5ac"/>',
+ '<path fill="#566d88" stroke="#c4dcf1" stroke-width="2" d="M4 6L16 2l12 4v9q-1 9-12 15Q5 24 4 15Z"/><path fill="#c4dcf1" d="M16 5v21Q7 21 7 15V8Z"/>'
+]
+const signed=(x:number)=>x>0?'+'+x:String(x)
+export function treasury(root:HTMLElement){
+ const bar=document.createElement('div')
+ bar.id='treasury'
+ const info=document.createElement('dialog')
+ info.id='finances'
+ root.prepend(bar);root.append(info)
+ const labels=['Казна','Стабильность','Военный ресурс']
+ let s=initial(),land:Region[]=[],tab=0
+ const stats=labels.map((label,i)=>{
+  const b=document.createElement('button')
+  b.innerHTML='<svg aria-hidden="true" viewBox="0 0 32 32">'+icons[i]+'</svg><div>'+(i===0?'Казна · Доход':label)+'<div><b></b> <em></em></div></div>'
+  b.onclick=()=>{tab=i;details();info.showModal()}
+  bar.append(b);return b
+ })
+ const end=document.createElement('button')
+ end.id='endTurn';bar.append(end)
+ end.onclick=()=>{advance(s,land);render()}
+ function render(){
+  const f=forecast(s,land)
+  const stock=[s.gold,s.stability+'%',s.reserve+' / '+f.cap]
+  const changes=[f.income,f.change,f.gain]
+  stats.forEach((b,i)=>{
+   b.querySelector('b')!.textContent=String(stock[i])
+   const delta=b.querySelector('em')!
+   delta.textContent=signed(changes[i])
+   delta.style.color=changes[i]<0?'#ff9980':'#a6dfb4'
+   b.title=labels[i]+' · '+(i===0?'Доход за ход':'Изменение за ход')+' '+signed(changes[i])+' · Подробнее'
+  })
+  end.innerHTML='Ход '+s.turn+' <small>Завершить ход ›</small>'
+ }
+ function details(){
+  const f=forecast(s,land)
+  const rows=[
+   [['В казне',s.gold],['Провинции',signed(f.base)],['Морская торговля',signed(f.sea)],['Речная торговля',signed(f.river)],['Налоговая ставка',signed(f.taxes)],['Стабильность',signed(f.adjustment)],['Доход за ход',signed(f.income)]],
+   [['Сейчас',s.stability+'%'],['Целевой уровень',f.target+'%'],['В следующем ходу',(s.stability+f.change)+'%']],
+   [['В резерве',s.reserve],['Предел резерва',f.cap],['Пополнение за ход',signed(f.gain)]]
+  ]
+  info.innerHTML='<h2>'+labels[tab]+'</h2>'+rows[tab].map(([k,v])=>'<div class="ledger">'+k+'<b>'+v+'</b></div>').join('')+
+   (tab===2?'<p>Каждая провинция даёт 100 мест в резерве. При стабильности ниже 60% она даёт 3 новобранца за ход, от 60% — 5, от 80% — 6.</p>':
+   '<h3>Налоги</h3><div id="rates"></div><p>Высокие налоги приносят на 4 монеты больше с провинции, низкие — на 4 меньше. Стабильность меняется максимум на 4 пункта за ход до цели в '+f.target+'%.</p><p>Каждые 10 пунктов стабильности сверх 60% дают по монете с провинции. Ниже 60% каждые начатые 10 пунктов снижают доход на монету.</p>')+
+   '<form method="dialog"><button>Закрыть</button></form>'
+  const box=info.querySelector('#rates')
+  if(box)rates.forEach((rate,i)=>{
+   const b=document.createElement('button');b.textContent=rate
+   b.setAttribute('aria-pressed',String(i===s.tax))
+   b.onclick=()=>{s.tax=i;render();details();info.querySelector<HTMLButtonElement>('[aria-pressed=true]')!.focus()}
+   box.append(b)
+  })
+ }
+ return (regions:Region[])=>{land=regions;s=initial();render()}
+}

--- a/verify-economy.mjs
+++ b/verify-economy.mjs
@@ -0,0 +1,18 @@
+import {advance,forecast,initial} from './economy.ts'
+import assert from 'node:assert/strict'
+const land=[{coastal:true,river:true}]
+for(const tax of [0,1,2]){
+ const s=initial();s.tax=tax
+ assert.equal(forecast(s,land).income,[13,17,21][tax])
+ for(let i=0;i<50;i++){
+  const f=forecast(s,land),old={...s}
+  advance(s,land)
+  assert.equal(s.gold,old.gold+f.income)
+  assert.equal(s.reserve,Math.min(100,old.reserve+f.recruits))
+  assert.equal(s.turn,old.turn+1)
+ }
+ assert.equal(s.reserve,100)
+ assert.equal(s.stability,[100,80,40][tax])
+ assert.equal(forecast(s,land).gain,0)
+}
+console.log('Economy OK')


```
