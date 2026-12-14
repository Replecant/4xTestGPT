# Венец эпох · 0.4 · Стартовая провинция

Фанческа получает случайный луг с предпочтением морского побережья.

## Основание записи

Запись восстановлена по истории разработки и сравнению исходников. Предыдущая версия — 0.3.

Архив — Crown-0.4-source.zip

SHA-256 — `2dafed129c5ac238cf7c9aceb514210bb960ce064627f55e699adcf97b67b886`

## Изменённые файлы

- atlas.css — изменён
- atlas.ts — изменён
- factions.ts — изменён
- main.ts — изменён
- menu.html — изменён
- verify.mjs — изменён
- world.ts — изменён

## Изменения кода

Сравнение файлов TypeScript, CSS, HTML, сборки и проверок. Изображения и зависимости исключены.

```diff
--- a/atlas.css
+++ b/atlas.css
@@ -13,3 +13,8 @@
 #atlas span{display:flex;gap:7px;align-items:center}
 #atlas span canvas{width:36px;height:26px;border:1px solid #bc9e69;cursor:auto}
 @media(max-width:820px){#atlas strong{display:none}#atlas header button{padding:5px 7px}#atlas span canvas{width:24px;height:19px}#atlas span{gap:3px}#atlas nav{font-size:14px}}
+#atlas article{overflow:hidden}
+#atlas .homeSeal{position:absolute;transform:translate(-50%,-50%);pointer-events:none;filter:drop-shadow(0 2px 2px #291611)}
+#atlas .homeSeal svg{width:100%}
+#atlas aside button svg{width:24px;margin:auto}
+@media(max-width:650px){#atlas header{display:grid;grid-template-columns:1fr 1fr}#atlas output{grid-area:2/1/3/3;font-size:14px;min-height:22px}}

--- a/atlas.ts
+++ b/atlas.ts
@@ -1,5 +1,5 @@
 import type {Faction} from './factions'
-import {generate,W,H,colors,names,rng,type Point,type Region} from './world'
+import {settle,generate,W,H,colors,names,rng,type Point,type Region} from './world'
 type C=CanvasRenderingContext2D
 function icon(c:C,t:number,x:number,y:number,s:number){
  c.save();c.translate(x,y);c.scale(s,s);c.lineJoin='round';c.lineCap='round'
@@ -83,6 +83,7 @@
  }
  for(const a of world.sites){
   c.save();c.clip(outline(a))
+  if(a.owner){c.restore();continue}
   let pos:Point=a
   if(a.river){
    let best=-1
@@ -105,6 +106,15 @@
  document.body.append(root)
  root.querySelector('strong')!.innerHTML=faction.seal+faction.name
  const canvas=root.querySelector('canvas')!,ctx=canvas.getContext('2d')!,out=root.querySelector('output')!
+ const marker=document.createElement('div')
+ marker.className='homeSeal';marker.innerHTML=faction.seal
+ root.querySelector('article')!.prepend(marker)
+ const locate=document.createElement('button')
+ locate.innerHTML=faction.seal
+ locate.title='Моя провинция'
+ locate.setAttribute('aria-label',locate.title)
+ root.querySelector('aside')!.prepend(locate)
+ let home:Region
  const legend=root.querySelector('nav')!
  names.concat('Река').forEach((name,t)=>{
   const label=document.createElement('span'),sw=document.createElement('canvas')
@@ -125,25 +135,39 @@
   x=clamp(x,(W*scale-w)/2);y=clamp(y,(H*scale-h)/2)
   ctx.scale(d,d);ctx.translate(w/2+x,h/2+y);ctx.scale(scale,scale);ctx.translate(-W/2,-H/2)
   ctx.drawImage(layer,0,0,W,H)
-  for(const a of [selected,hover])if(a){
+  const border=outline(home)
+  ctx.fillStyle='#efb3404d';ctx.fill(border)
+  ctx.strokeStyle='#6d1722';ctx.lineWidth=6/scale;ctx.stroke(border)
+  ctx.strokeStyle='#ffd675';ctx.lineWidth=2.5/scale;ctx.stroke(border)
+  marker.style.left=(w/2+x+(home.x-W/2)*scale)+'px'
+  marker.style.top=(h/2+y+(home.y-H/2)*scale)+'px'
+  marker.style.width=Math.min(54,Math.max(21,39*scale))+'px'
+  for(const a of [selected,hover])if(a&&a!==home){
    const p=outline(a)
    ctx.fillStyle='#fff9af35';ctx.fill(p)
    ctx.strokeStyle='#352b21';ctx.lineWidth=5/scale;ctx.stroke(p)
    ctx.strokeStyle=a===selected?'#ffd267':'#fff4cf';ctx.lineWidth=2.6/scale;ctx.stroke(p)
   }
   const a=hover||selected
-  out.textContent=a?'№ '+a.id+' · '+names[a.type]+(a.river?' · Река':''):'Карта мира'
+  out.textContent=a?(a.owner===faction.cultureId?'Моя провинция ':'')+'№ '+a.id+' · '+names[a.type]+(a.coastal?' · Побережье':'')+(a.river?' · Река':''):'Карта мира'
  }
  function reset(){zoom=1;x=y=0;draw()}
  function fresh(){
   world=generate(crypto.getRandomValues(new Uint32Array(1))[0])
-  layer=paint(world);selected=hover=undefined;reset()
+  home=settle(world.sites,faction.cultureId,faction.startRule)
+  layer=paint(world);selected=home;hover=undefined;reset()
  }
  function change(f:number,px=0,py=0){
   const z=Math.min(6,Math.max(1,zoom*f))
   x=px+(x-px)*z/zoom;y=py+(y-py)*z/zoom;zoom=z;hover=undefined;draw()
  }
- const controls=root.querySelectorAll('aside button')
+ locate.onclick=()=>{
+  selected=home;hover=undefined
+  zoom=Math.min(6,Math.max(2,1.6/Math.min(canvas.clientWidth/W,canvas.clientHeight/H)))
+  const unit=Math.min(canvas.clientWidth/W,canvas.clientHeight/H)*zoom
+  x=(W/2-home.x)*unit;y=(H/2-home.y)*unit;draw()
+ }
+ const controls=root.querySelectorAll('aside button:not(:first-child)')
  controls[0].addEventListener('click',()=>change(1.4))
  controls[1].addEventListener('click',()=>change(1/1.4))
  controls[2].addEventListener('click',reset)

--- a/factions.ts
+++ b/factions.ts
@@ -1,14 +1,15 @@
+import type {StartRule} from './world'
 const humanSeal='<svg aria-hidden="true" viewBox="0 0 48 54"><circle cx="24" cy="27" r="22" fill="#24484b" stroke="currentColor"/><path fill="currentColor" d="M10 17l9 7 5-12 5 12 9-7-4 15H14zm4 18h20v3H14z"/></svg>'
 const lily='<svg aria-hidden="true" viewBox="0 0 48 54"><path d="M3 4H45V25Q45 41 24 51Q3 41 3 25Z" fill="#8c2431" stroke="currentColor" stroke-width="2"/><path fill="currentColor" d="M24 8C14 21 24 20 23 30C19 12 5 21 13 29Q13 21 21 30H17V33H21L17 37Q22 37 23 34L24 42L26 34Q27 37 32 37L27 33H31V30H27Q35 21 35 29C43 21 29 12 25 30C24 20 34 21 24 8Z"/></svg>'
 export const races=[{
  id:'humans',name:'Люди',seal:humanSeal,
  description:'От горных коммун до приморских республик люди живут по разным законам. В одних городах власть передают по наследству, в других правителей избирают на площади.',
  cultures:[{
-  id:'fancesca',name:'Фанческа',seal:lily,government:'Торговая республика',
+  id:'fancesca',name:'Фанческа',seal:lily,startRule:{terrain:0,preferSea:true},government:'Торговая республика',
   description:'В Фанческе правят купеческие дома. За право украсить собор новой фреской они соперничают столь же яростно, как за морские пути. Пока послы торгуются в лоджиях, кондотьеры собирают войска под знамёнами золотой лилии.'
  }]
 }]
-export type Faction={raceId:string,cultureId:string,name:string,seal:string}
+export type Faction={raceId:string,cultureId:string,name:string,seal:string,startRule:StartRule}
 export function chooseFaction(cancel:()=>void,start:(f:Faction)=>void){
  const root=document.createElement('div')
  root.id='setup'
@@ -48,7 +49,7 @@
  next.onclick=()=>{
   if(!step){render(1);return}
   dispose()
-  start({raceId:race.id,cultureId:culture.id,name:culture.name,seal:culture.seal})
+  start({raceId:race.id,cultureId:culture.id,name:culture.name,seal:culture.seal,startRule:culture.startRule})
  }
  function key(e:KeyboardEvent){if(e.key==='Escape')back.click()}
  window.addEventListener('keydown',key)

--- a/main.ts
+++ b/main.ts
@@ -55,7 +55,7 @@
  }
  modal.querySelector('h2')!.textContent=button.textContent
  const section=modal.querySelector('section')!
- section.textContent=['В этой версии доступно только главное меню.','Нет сохранённых партий.','','Венец эпох · 0.3\nПошаговая фэнтезийная 4X-стратегия.'][i]
+ section.textContent=['В этой версии доступно только главное меню.','Нет сохранённых партий.','','Венец эпох · 0.4\nПошаговая фэнтезийная 4X-стратегия.'][i]
  section.style.whiteSpace='pre-line'
  if(i===2)for(const key of ['motion','sound'] as const){
  const label=document.createElement('label'),input=document.createElement('input')

--- a/menu.html
+++ b/menu.html
@@ -22,6 +22,6 @@
 <svg viewBox="0 0 340 90" fill="none" stroke="currentColor"><defs><g id="wing"><path d="M130 64H20l-9 -3 9 -3 9 3 90 0 -13 -6 22 3M133 70l-44 0 -12 -3M105 51l-13 -4 6 6z"/><path d="M144 59L119 25l32 21 -5 -22 18 22 -9 13z" fill="currentColor"/></g></defs><use href="#wing"/><use href="#wing" transform="translate(340) scale(-1 1)"/><circle cx="170" cy="48" r="34"/><path d="M170 0l9 37 -9 20 -9 -20zM143 63h54v4h-54zM145 71h50l-25 8z" fill="currentColor"/><path d="M170 22l3 14 -3 8 -3 -8z" fill="#173339" stroke="none"/></svg>
 <h1>ВЕНЕЦ<span>ЭПОХ</span></h1><div class="divider">◆</div>
 <button class="primary">Новая игра</button><button>Загрузить игру</button><button>Настройки</button><button>Об игре</button>
-</main><footer>v0.3</footer>
+</main><footer>v0.4</footer>
 <dialog><h2></h2><section></section><form method="dialog"><button>Назад</button></form></dialog>
 <script>GAMECODE</script></html>

--- a/verify.mjs
+++ b/verify.mjs
@@ -1,10 +1,14 @@
-import {generate,names} from './world.ts'
+import {generate,names,settle} from './world.ts'
 import assert from 'node:assert/strict'
 for(let i=1;i<=100;i++){
  const {sites,rivers}=generate(10043*i)
  assert.equal(sites.length,162)
  assert.equal(new Set(sites.map(a=>a.type)).size,names.length)
  assert(rivers.length>=3)
+ const home=settle(sites,"fancesca",{terrain:0,preferSea:true})
+ assert.equal(home.type,0)
+ assert.equal(sites.filter(a=>a.owner).length,1)
+ if(sites.some(a=>a.type===0&&a.coastal))assert(home.coastal)
  const visited=new Set()
  for(const r of rivers){
   assert.equal(r[0].type,2)
@@ -15,3 +19,10 @@
  }
 }
 console.log('100 maps OK')
+const rule={terrain:0,preferSea:true}
+for(const [water,roll,expected] of [[true,0,1],[true,.99,3],[false,.5,2]]){
+ const chain=[5,water?0:1,0,water?0:1,5].map((type,id)=>({type,id,adj:new Map(),poly:[{x:type===5?0:100,y:100}]}))
+ for(let i=1;i<chain.length;i++){chain[i].adj.set(chain[i-1],{});chain[i-1].adj.set(chain[i],{})}
+ assert.equal(settle(chain,'fancesca',rule,()=>roll).id,expected)
+}
+console.log('Coastal and inland starts OK')

--- a/world.ts
+++ b/world.ts
@@ -7,7 +7,7 @@
 }
 export const dist=(a:Point,b:Point)=>Math.hypot(a.x-b.x,a.y-b.y)
 function mix(a:Point,b:Point,t:number){return {x:a.x+t*(b.x-a.x),y:a.y+t*(b.y-a.y)}}
-export type Region=Point & {id:number,poly:Point[],adj:Map<Region,Point>,type:number,depth:number,river:boolean}
+export type Region=Point & {id:number,poly:Point[],adj:Map<Region,Point>,type:number,depth:number,river:boolean,owner?:string,coastal?:boolean}
 // Intersect perpendicular bisector half-planes to form a Voronoi cell.
 function cell(a:Region,sites:Region[]){
  let p=[{x:0,y:0},{x:W,y:0},{x:W,y:H},{x:0,y:H}]
@@ -94,3 +94,27 @@
  if(rivers.length<3||names.some((_,i)=>sites.filter(a=>a.type===i).length<4))return generate(seed+1)
  return {sites,rivers,seed}
 }
+
+export type StartRule={terrain:number,preferSea:boolean}
+export function settle(sites:Region[],owner:string,rule:StartRule,random=Math.random){
+ // Only water connected to a map edge counts as open sea.
+ const sea=new Set(sites.filter(a=>a.type===5&&a.poly.some(p=>
+  p.x<1e-6||p.y<1e-6||p.x>W-1e-6||p.y>H-1e-6)))
+ for(const a of sea)for(const b of a.adj.keys())if(b.type===5)sea.add(b)
+ for(const a of sites)a.coastal=a.type!==5&&[...a.adj.keys()].some(b=>sea.has(b))
+ let pool=sites.filter(a=>a.type===rule.terrain&&!a.owner)
+ if(!pool.length)throw Error('Нет подходящих провинций')
+ if(rule.preferSea&&sea.size){
+  const distance=new Map<Region,number>()
+  for(const a of sea)distance.set(a,0)
+  for(const [a,d] of distance)for(const b of a.adj.keys()){
+   if(!distance.has(b)&&b.type!==5)distance.set(b,d+1)
+  }
+  const steps=(a:Region)=>distance.get(a)??Infinity
+  const nearest=Math.min(...pool.map(steps))
+  pool=pool.filter(a=>steps(a)===nearest)
+ }
+ const home=pool[Math.floor(random()*pool.length)]
+ home.owner=owner
+ return home
+}


```
