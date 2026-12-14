# Венец эпох · 0.14.1 · Защита старта

Обители нейтралов исключены из соседних со стартом игрока провинций.

## Основание записи

Запись восстановлена по истории разработки и сравнению исходников. Предыдущая версия — 0.14.

Архив — Crown-0.14.1-source.zip

SHA-256 — `dc67b1c3c3ebe86b698818e1a73ef60a4b7bc8b824b49bb5b7fe102247215389`

## Изменённые файлы

- main.ts — изменён
- menu.html — изменён
- raiders.ts — изменён
- verify-raiders.mjs — изменён

## Изменения кода

Сравнение файлов TypeScript, CSS, HTML, сборки и проверок. Изображения и зависимости исключены.

```diff
--- a/main.ts
+++ b/main.ts
@@ -50,7 +50,7 @@
  }
  modal.querySelector('h2')!.textContent=button.textContent
  const section=modal.querySelector('section')!
- section.textContent=['В этой версии доступно только главное меню.','Нет сохранённых партий.','','Венец эпох · 0.14\nПошаговая фэнтезийная 4X-стратегия.'][i]
+ section.textContent=['В этой версии доступно только главное меню.','Нет сохранённых партий.','','Венец эпох · 0.14.1\nПошаговая фэнтезийная 4X-стратегия.'][i]
  section.style.whiteSpace='pre-line'
  if(i===2){
  const label=document.createElement('label'),input=document.createElement('input')

--- a/menu.html
+++ b/menu.html
@@ -22,6 +22,6 @@
 <svg viewBox="0 0 340 90" fill="none" stroke="currentColor"><defs><g id="wing"><path d="M130 64H20l-9 -3 9 -3 9 3 90 0 -13 -6 22 3M133 70l-44 0 -12 -3M105 51l-13 -4 6 6z"/><path d="M144 59L119 25l32 21 -5 -22 18 22 -9 13z" fill="currentColor"/></g></defs><use href="#wing"/><use href="#wing" transform="translate(340) scale(-1 1)"/><circle cx="170" cy="48" r="34"/><path d="M170 0l9 37 -9 20 -9 -20zM143 63h54v4h-54zM145 71h50l-25 8z" fill="currentColor"/><path d="M170 22l3 14 -3 8 -3 -8z" fill="#173339" stroke="none"/></svg>
 <h1>ВЕНЕЦ<span>ЭПОХ</span></h1><div class="divider">◆</div>
 <button class="primary">Новая игра</button><button>Загрузить игру</button><button>Настройки</button><button>Об игре</button>
-</main><footer>v0.14</footer>
+</main><footer>v0.14.1</footer>
 <dialog><h2></h2><section></section><button type="button" data-dismiss>Назад</button></dialog>
 <script>GAMECODE</script></html>

--- a/raiders.ts
+++ b/raiders.ts
@@ -18,7 +18,7 @@
  const offset=roll(3)
  const pools=titles.map(v=>[...v])
  for(let i=0;i<12;i++){
-  const candidates=sites.filter(r=>r.type!==5&&!r.owner&&(i?!home.adj.has(r)&&!bases.some(b=>b.r.adj.has(r)):home.adj.has(r)))
+  const candidates=sites.filter(r=>r.type!==5&&!r.owner&&r!==home&&!home.adj.has(r)&&!r.adj.has(home)&&!bases.some(b=>b.r.adj.has(r)))
   if(!candidates.length)continue
   const r=candidates[roll(candidates.length)],tier=[0,1,2,0,1,0,2,0,1,0,2,0][i],tribe=(offset+i)%3
   r.owner='raiders'

--- a/verify-raiders.mjs
+++ b/verify-raiders.mjs
@@ -8,21 +8,15 @@
  const bases=camps(sites,home,random)
  assert.equal(bases.length,12)
  assert.equal(new Set(bases.map(b=>b.r.name)).size,12)
- assert(home.adj.has(bases[0].r))
- assert.equal(bases.filter(b=>b.r.adj.has(home)).length,1)
+ assert(bases.every(b=>!home.adj.has(b.r)))
+ assert.equal(bases.filter(b=>b.r.adj.has(home)).length,0)
  for(const b of bases)assert.equal(total(b.guard),capacities[b.tier])
  const land=[home],s={gold:200,food:100,stability:80}
  for(let t=2;t<=20;t++){
   const incoming=tick(bases,land,t,random)
-  for(const c of incoming){
-   assert.equal(c.target,home)
-   assert(c.base.r.adj.has(home))
-   assert.equal(total(c.base.guard)+total(c.force),4)
-   conclude(c,s,c.force,false)
-   assert.equal(total(c.base.guard),4)
-  }
+  assert.equal(incoming.length,0)
+  assert(bases.every(b=>!b.raid))
  }
- assert(s.gold<200)
  const b=bases[0]
  conclude({base:b,force:b.guard},s,[],true)
  assert(!b.r.owner&&!b.raid)
@@ -31,6 +25,11 @@
  tick(bases,land,21,random)
  const all=tick(bases,land,22,random)
  assert(all.length>1)
- for(const c of all)assert(c.base.r.adj.has(c.target)&&c.target.owner==='fancesca')
+ for(const c of all){
+  assert(c.target!==home&&c.base.r.adj.has(c.target)&&c.target.owner==='fancesca')
+  conclude(c,s,c.force,false)
+  assert.equal(total(c.base.guard),capacities[c.base.tier])
+ }
+ assert(s.gold<200)
 }
 console.log('100 neutral worlds OK')


```
