# Венец эпох · 0.11.1 · Навигация и звук

Исправлены действия закрытия и возврата. Звуки отключены, меню настроек сохранено.

## Основание записи

Запись восстановлена по истории разработки и сравнению исходников. Предыдущая версия — 0.11.

Архив — Crown-0.11.1-source.zip

SHA-256 — `20ce84abb0ff4ce7233ba8ab53a183537d893da089da25731af51da7122fdb3d`

## Изменённые файлы

- atlas.css — изменён
- atlas.ts — изменён
- main.ts — изменён
- menu.html — изменён
- supplies.ts — изменён
- treasury.ts — изменён

## Изменения кода

Сравнение файлов TypeScript, CSS, HTML, сборки и проверок. Изображения и зависимости исключены.

```diff
--- a/atlas.css
+++ b/atlas.css
@@ -38,7 +38,7 @@
 #rates{display:flex}
 #atlas #rates button{flex:1;padding:6px 0;font-size:16px}
 #atlas #rates button[aria-pressed=true]{background:#dfbe7e;color:#14262b}
-#atlas #finances form button{margin:15px auto 0;padding:6px 30px}
+#atlas #finances button[data-dismiss]{margin:15px auto 0;padding:6px 30px}
 @media(max-width:730px){
 #treasury{grid-template-columns:1fr 1fr;gap:4px}
 #atlas #treasury button{font-size:13px;gap:.4em;border:0}

--- a/atlas.ts
+++ b/atlas.ts
@@ -135,7 +135,7 @@
   const s=bank.state(),land=bank.land()
   if(!frontier(land).includes(r))return
   const next=forecast({...s,settlers:Math.max(0,s.settlers-1)},[...land,{...r,census:{city:'',groups:{},total:1000}}])
-  offer.innerHTML='<h2>Провинция № '+r.id+'</h2><b>'+names[r.type]+(r.coastal?' · Побережье':'')+(r.river?' · Река':'')+'</b><p>Урожай +'+harvest(r)+' · Жители 1 000</p><p>После заселения при текущих налогах</p><div>Баланс пищи за ход <b>'+signed(next.foodBalance)+'</b></div><div>Цель стабильности <b>'+next.target+'%</b></div><p>Готовых групп — '+s.settlers+'</p><button id="found">'+(s.settlers?'Заселить · 1 группа':'Подготовить поселенцев')+'</button><form method="dialog"><button>Закрыть</button></form>'
+  offer.innerHTML='<h2>Провинция № '+r.id+'</h2><b>'+names[r.type]+(r.coastal?' · Побережье':'')+(r.river?' · Река':'')+'</b><p>Урожай +'+harvest(r)+' · Жители 1 000</p><p>После заселения при текущих налогах</p><div>Баланс пищи за ход <b>'+signed(next.foodBalance)+'</b></div><div>Цель стабильности <b>'+next.target+'%</b></div><p>Готовых групп — '+s.settlers+'</p><button id="found">'+(s.settlers?'Заселить · 1 группа':'Подготовить поселенцев')+'</button><button type="button" data-dismiss>Закрыть</button>'
   offer.querySelector('#found')!.addEventListener('click',()=>{
    offer.close()
    if(!s.settlers){root.querySelector<HTMLButtonElement>('#treasury button:nth-child(5)')!.click();return}

--- a/main.ts
+++ b/main.ts
@@ -3,19 +3,14 @@
 import {Application,Graphics} from 'pixi.js'
 const modal=document.querySelector('dialog')!
 const buttons=Array.from(document.querySelectorAll<HTMLButtonElement>('main button'))
-const options={motion:!matchMedia('(prefers-reduced-motion: reduce)').matches,sound:true}
-try{Object.assign(options,JSON.parse(localStorage.crownMenu||'{}'))}catch{}
-let audio:AudioContext|undefined
-function chime(){
- if(!options.sound||!window.AudioContext)return
- audio??=new AudioContext()
- const osc=audio.createOscillator(), gain=audio.createGain()
- osc.frequency.value=523.25
- gain.gain.value=.045
- gain.gain.exponentialRampToValueAtTime(.0001,audio.currentTime+.35)
- osc.connect(gain).connect(audio.destination)
- osc.start();osc.stop(audio.currentTime+.36)
-}
+const options={motion:!matchMedia('(prefers-reduced-motion: reduce)').matches}
+try{
+ const saved=JSON.parse(localStorage.crownMenu||'{}')
+ if(typeof saved.motion==='boolean')options.motion=saved.motion
+}catch{}
+document.addEventListener('click',e=>{
+ if(e.target instanceof Element)e.target.closest('button[data-dismiss]')?.closest('dialog')?.close()
+})
 const app=new Application()
 function motion(){
  if(!app.renderer)return
@@ -44,7 +39,7 @@
  motion()
 }
 fireflies().catch(()=>{options.motion=false})
-document.addEventListener('click',e=>{if((e.target as Element).closest('button'))chime()})
+
 buttons.forEach((button,i)=>button.onclick=()=>{
  if(i===0){
   const menu=document.querySelector('main')!
@@ -55,16 +50,16 @@
  }
  modal.querySelector('h2')!.textContent=button.textContent
  const section=modal.querySelector('section')!
- section.textContent=['В этой версии доступно только главное меню.','Нет сохранённых партий.','','Венец эпох · 0.11\nПошаговая фэнтезийная 4X-стратегия.'][i]
+ section.textContent=['В этой версии доступно только главное меню.','Нет сохранённых партий.','','Венец эпох · 0.11.1\nПошаговая фэнтезийная 4X-стратегия.'][i]
  section.style.whiteSpace='pre-line'
- if(i===2)for(const key of ['motion','sound'] as const){
+ if(i===2){
  const label=document.createElement('label'),input=document.createElement('input')
- label.textContent=key==='motion'?'Светлячки':'Звуки меню'
- input.type='checkbox';input.checked=options[key]
- input.disabled=key==='motion'&&!app.renderer
+ label.textContent='Светлячки'
+ input.type='checkbox';input.checked=options.motion
+ input.disabled=!app.renderer
  input.onchange=()=>{
- options[key]=input.checked
- if(key==='motion')motion();else chime()
+ options.motion=input.checked
+ motion()
  try{localStorage.crownMenu=JSON.stringify(options)}catch{}
  }
  label.append(input);section.append(label)

--- a/menu.html
+++ b/menu.html
@@ -22,6 +22,6 @@
 <svg viewBox="0 0 340 90" fill="none" stroke="currentColor"><defs><g id="wing"><path d="M130 64H20l-9 -3 9 -3 9 3 90 0 -13 -6 22 3M133 70l-44 0 -12 -3M105 51l-13 -4 6 6z"/><path d="M144 59L119 25l32 21 -5 -22 18 22 -9 13z" fill="currentColor"/></g></defs><use href="#wing"/><use href="#wing" transform="translate(340) scale(-1 1)"/><circle cx="170" cy="48" r="34"/><path d="M170 0l9 37 -9 20 -9 -20zM143 63h54v4h-54zM145 71h50l-25 8z" fill="currentColor"/><path d="M170 22l3 14 -3 8 -3 -8z" fill="#173339" stroke="none"/></svg>
 <h1>ВЕНЕЦ<span>ЭПОХ</span></h1><div class="divider">◆</div>
 <button class="primary">Новая игра</button><button>Загрузить игру</button><button>Настройки</button><button>Об игре</button>
-</main><footer>v0.11</footer>
-<dialog><h2></h2><section></section><form method="dialog"><button>Назад</button></form></dialog>
+</main><footer>v0.11.1</footer>
+<dialog><h2></h2><section></section><button type="button" data-dismiss>Назад</button></dialog>
 <script>GAMECODE</script></html>

--- a/supplies.ts
+++ b/supplies.ts
@@ -20,7 +20,7 @@
  rows([['Запас',s.food+' / '+f.storage],['Снабжение столицы','+8'],['Урожай провинций',signed(f.fields)],['Мельницы',signed(f.buildings.food)],['Питание жителей',-f.eaten],['Доставка по стране',-f.delivery],['Поселенцы',-s.settlers],['Баланс за ход',signed(f.foodBalance)],['Запас на следующий ход',f.nextFood],['Изменение населения',signed(growth)]])+
  '<p>'+(f.shortage?'Голод! Не хватает '+f.shortage+' ед. пищи. Население сокращается, цель стабильности снижена на 20 пунктов.':f.foodBalance<0?'Недостающее продовольствие берётся из запасов. Рост замедлен.':f.nextFood===f.storage?'Склады заполнены. Излишки не накапливаются.':'Пища поступает в общий запас.')+'</p>'+
  '<p>Каждые 4 000 жителей или их часть потребляют 1 пищу. При нулевом балансе рост останавливается. Доставка стоит 4 за каждую новую провинцию, с пятой — 5. Мельница даёт 8 пищи за ход.</p><button id="toSettlers">Поселенцы ›</button>')+
- '<form method="dialog"><button>Закрыть</button></form>'
+ '<button type="button" data-dismiss>Закрыть</button>'
  d.querySelector('#prepare')?.addEventListener('click',()=>{if(prepare(s,land)){refresh();supplies(root,d,s,land,refresh,true)}})
  d.querySelector('#toSettlers')?.addEventListener('click',()=>supplies(root,d,s,land,refresh,true))
  if(!settlers)return

--- a/treasury.ts
+++ b/treasury.ts
@@ -54,7 +54,7 @@
   info.innerHTML='<h2>'+labels[tab]+'</h2>'+rows[tab].map(([k,v])=>'<div class="ledger">'+k+'<b>'+v+'</b></div>').join('')+
    (tab===2?'<p>При 12 000 жителей провинция даёт 100 мест и полное пополнение. При меньшем населении оба показателя уменьшаются пропорционально. При стабильности ниже 60% она даёт 3 новобранца за ход, от 60% — 5, от 80% — 6.</p>':
    '<h3>Налоги</h3><div id="rates"></div><p>Минимальный доход государства — 1 монета. При 12 000 жителей провинция даёт полный доход. Высокие налоги добавляют до 4 монет, низкие отнимают до 4. Стабильность меняется максимум на 4 пункта за ход до цели в '+f.target+'%.</p><p>Каждая дополнительная провинция снижает цель стабильности на 6 пунктов, максимум на 55. Стабильность выше 30% позволяет населению расти при достаточном питании.</p>')+
-   '<form method="dialog"><button>Закрыть</button></form>'
+   '<button type="button" data-dismiss>Закрыть</button>'
   const box=info.querySelector('#rates')
   if(box)rates.forEach((rate,i)=>{
    const b=document.createElement('button');b.textContent=rate


```
