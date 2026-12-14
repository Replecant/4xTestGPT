# Венец эпох · 0.2 · Генератор мира

Карта из провинций разных размеров. Луга, леса, горы, холмы, болота, водоёмы и реки.

## Основание записи

Запись восстановлена по истории разработки и сравнению исходников. Предыдущая версия — 0.1.

Архив — Crown-0.2-source.zip

SHA-256 — `b2e8dcee5c7048c8375aafbb985b526c3f516d96143d8e7ecb9a3763b0c66a40`

## Изменённые файлы

- atlas.css — добавлен
- atlas.ts — добавлен
- build.mjs — изменён
- main.ts — изменён
- menu.html — изменён
- verify.mjs — добавлен
- world.ts — добавлен

## Изменения кода

Сравнение файлов TypeScript, CSS, HTML, сборки и проверок. Изображения и зависимости исключены.

```diff
--- a/atlas.css
+++ b/atlas.css
@@ -0,0 +1,15 @@
+#atlas{position:fixed;inset:0;background:radial-gradient(#1c383b,#07161b);display:grid;grid-template-rows:auto minmax(0,1fr) auto;font-size:clamp(16px,1.4vw,23px)}
+#atlas header,#atlas nav{display:flex;align-items:center;gap:2vw;padding:9px 2vw;background:#0b2025;border-bottom:1px solid #ba945a}
+#atlas strong{font:1.5em Royal;color:#ecc88c;letter-spacing:.06em}
+#atlas output{margin:auto;text-align:center}
+#atlas button{margin:0;border:1px solid #ba945a;background:#133238;padding:5px 16px;color:#ffe5af}
+#atlas button:hover{background:#29504e}
+#atlas article{position:relative;min-height:0}
+#atlas canvas{position:static;pointer-events:auto;width:100%;height:100%;cursor:grab;touch-action:none;display:block}
+#atlas canvas:active{cursor:grabbing}
+#atlas aside{position:absolute;bottom:14px;right:12px;display:grid;gap:4px}
+#atlas aside button{font:23px Georgia;width:38px;height:38px;padding:0}
+#atlas nav{justify-content:center;flex-wrap:wrap;border-top:1px solid #ba945a;border-bottom:none;gap:6px 2vw}
+#atlas span{display:flex;gap:7px;align-items:center}
+#atlas span canvas{width:36px;height:26px;border:1px solid #bc9e69;cursor:auto}
+@media(max-width:820px){#atlas strong{display:none}#atlas header button{padding:5px 7px}#atlas span canvas{width:24px;height:19px}#atlas span{gap:3px}#atlas nav{font-size:14px}}

--- a/atlas.ts
+++ b/atlas.ts
@@ -0,0 +1,174 @@
+import {generate,W,H,colors,names,rng,type Point,type Region} from './world'
+type C=CanvasRenderingContext2D
+function icon(c:C,t:number,x:number,y:number,s:number){
+ c.save();c.translate(x,y);c.scale(s,s);c.lineJoin='round';c.lineCap='round'
+ function ink(d:string,f:string,stroke='',width=1.7){
+  const p=new Path2D(d)
+  if(f){c.fillStyle=f;c.fill(p)}
+  if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke(p)}
+ }
+ if(t===2){
+  ink('M-22 13L-11 -5L-6 0L2 -18L13 1L16 -3L24 13Z','#645e57','#453f37')
+  ink('M-20 12L-11 -4L-14 8L-9 4L-12 12M-12 13L2 -17L-1 2L3 -1L-5 12M11 12L16 -2L16 6Z','#d8c6a5')
+  ink('M-5 -3L2 -17L10 -3L4 -6L3 -3L0 -7Z','#fff7da')
+ }else if(t===1){
+  for(const [u,v] of [[-12,1],[12,0],[0,5]]){
+   c.save();c.translate(u,v)
+   ink('M-1 13V8H1V13Z','#483b24','#373823')
+   ink('M0 -19L-7 -6H-4L-9 2H-6L-11 10Q0 13 11 10L6 2H9L4 -6H7Z','#24513b','#173d30')
+   ink('M0 -17L-6 -7L-2 -9L-8 1L-2 -2L-9 9L0 6Z','#8cb762')
+   c.restore()
+  }
+ }else if(t===3){
+  ink('M-24 10Q-9 -25 8 9M-7 12Q10 -15 24 12','#b57b3f','#734829',2)
+  ink('M-22 9Q-12 -9 -5 -4Q-10 -3 -15 8M-4 11Q5 -1 12 1L3 11','#ffe19a')
+ }else if(t===4){
+  ink('M-21 6H-7M4 6H21M-14 12H14M-3 1L-7 -13M3 5L7 -9M-6 6Q-10 -2 -16 -3M6 7Q12 0 15 0','','#245550',2.5)
+  ink('M-6 -9L-8 -16M6 -6L8 -12','','#694829',4)
+ }else if(t===0){
+  ink('M-6 7Q-8 0 -13 -3Q-5 -2 -3 2L-4 -10Q1 -6 1 2Q6 -7 12 -7L5 7Z','#658439','#567836',1)
+  ink('M-17 5L-17 -3M14 8L17 1','','#6d8b37')
+  ink('M-20 -3l3 -4 4 4 -4 3M14 0l3 -4 4 4 -4 3','#fff6b6')
+ }else{
+  ink('M-18 -3q5 5 10 0t10 0t10 0M-12 5q5 5 10 0t10 0t10 0','','#b9e1db',2.4)
+ }
+ c.restore()
+}
+function outline(a:Region){
+ const p=new Path2D()
+ for(const b of a.poly)p.lineTo(b.x,b.y)
+ p.closePath();return p
+}
+function paint(world:ReturnType<typeof generate>){
+ const layer=document.createElement('canvas');layer.width=W*2;layer.height=H*2
+ const c=layer.getContext('2d')!,random=rng(world.seed)
+ c.scale(2,2);c.lineJoin='round';c.lineCap='round'
+ for(const a of world.sites){
+  const p=outline(a)
+  c.fillStyle=colors[a.type];c.strokeStyle=c.fillStyle;c.lineWidth=2;c.stroke(p);c.fill(p)
+  c.save();c.clip(p)
+  const g=c.createLinearGradient(a.x-30,a.y-60,a.x+25,a.y+55)
+  g.addColorStop(0,'#fff1ae44');g.addColorStop(1,'#172d351f')
+  c.fillStyle=g;c.fill(p)
+  for(let i=0;i<105;i++){
+   const x=a.x+random()*210-105,y=a.y+random()*210-105
+   c.fillStyle=random()<.5?'#fff5b349':'#293d3026'
+   c.fillRect(x,y,random()*4+1,1.6)
+  }
+  for(let i=0;i<20;i++){
+   const x=a.x+random()*200-100,y=a.y+random()*200-100
+   if(Math.hypot(x-a.x,y-a.y)<35)continue
+   c.globalAlpha=.37;icon(c,a.type,x,y,.23+random()*.19)
+  }
+  c.restore()
+ }
+ for(const a of world.sites){
+  const p=outline(a)
+  c.strokeStyle=a.type===5?'#193f5355':'#403b27a8';c.lineWidth=a.type===5?1:1.6;c.stroke(p)
+  if(a.type===5)continue
+  c.save();c.clip(p);c.strokeStyle='#fff2b264';c.lineWidth=4;c.stroke(p);c.restore()
+ }
+ const streams=new Path2D()
+ for(const river of world.rivers){
+  streams.moveTo(river[0].x,river[0].y)
+  for(let i=1;i<river.length;i++){
+   const a=river[i-1],b=river[i],dx=b.x-a.x,dy=b.y-a.y
+   const bend=(random()>.5?1:-1)*.24
+   streams.bezierCurveTo(a.x+dx*.4+dy*bend,a.y+dy*.4-dx*bend,b.x-dx*.4-dy*bend,b.y-dy*.4+dx*bend,b.x,b.y)
+  }
+ }
+ for(const [width,color] of [[9,'#29565f'],[6.5,'#61d5ed'],[2,'#c4f4ef']] as const){
+  c.lineWidth=width;c.strokeStyle=color;c.stroke(streams)
+ }
+ for(const a of world.sites){
+  c.save();c.clip(outline(a))
+  let pos:Point=a
+  if(a.river){
+   let best=-1
+   for(let i=0;i<16;i++){
+    const x=a.x+Math.cos(i*.393)*21,y=a.y+Math.sin(i*.393)*20
+    c.lineWidth=30
+    if(c.isPointInStroke(streams,x*2,y*2))continue
+    const r=Math.min(...a.poly.map(b=>Math.hypot(x-b.x,y-b.y)))
+    if(r>best){pos={x,y};best=r}
+   }
+  }
+  icon(c,a.type,pos.x,pos.y,a.river?.66:1)
+  c.restore()
+ }
+ return layer
+}
+export function openMap(close:()=>void){
+ const root=document.createElement('div');root.id='atlas'
+ root.innerHTML='<header><button id="back">‹ Меню</button><strong>Венец эпох</strong><output>Карта мира</output><button id="again">↻ Другая карта</button></header><article><canvas></canvas><aside><button aria-label="Приблизить">+</button><button aria-label="Отдалить">−</button><button aria-label="Вся карта">⌖</button></aside></article><nav></nav>'
+ document.body.append(root)
+ const canvas=root.querySelector('canvas')!,ctx=canvas.getContext('2d')!,out=root.querySelector('output')!
+ const legend=root.querySelector('nav')!
+ names.concat('Река').forEach((name,t)=>{
+  const label=document.createElement('span'),sw=document.createElement('canvas')
+  sw.width=72;sw.height=52
+  const c=sw.getContext('2d')!
+  c.fillStyle=colors[t]||colors[0];c.fillRect(0,0,72,52)
+  if(t<6)icon(c,t,36,26,1.35)
+  else{c.lineWidth=10;c.strokeStyle='#246586';const p=new Path2D('M-2 41C32 44 36 3 74 12');c.stroke(p);c.lineWidth=6;c.strokeStyle='#7ee5ff';c.stroke(p)}
+  label.append(sw,name);legend.append(label)
+ })
+ let world:ReturnType<typeof generate>,layer:HTMLCanvasElement
+ let zoom=1,x=0,y=0,scale=1,selected:Region|undefined,hover:Region|undefined
+ function draw(){
+  const w=canvas.clientWidth,h=canvas.clientHeight,d=Math.min(devicePixelRatio,2)
+  canvas.width=Math.round(w*d);canvas.height=Math.round(h*d)
+  scale=Math.min(w/W,h/H)*zoom
+  const clamp=(v:number,m:number)=>m>0?Math.min(m,Math.max(-m,v)):0
+  x=clamp(x,(W*scale-w)/2);y=clamp(y,(H*scale-h)/2)
+  ctx.scale(d,d);ctx.translate(w/2+x,h/2+y);ctx.scale(scale,scale);ctx.translate(-W/2,-H/2)
+  ctx.drawImage(layer,0,0,W,H)
+  for(const a of [selected,hover])if(a){
+   const p=outline(a)
+   ctx.fillStyle='#fff9af35';ctx.fill(p)
+   ctx.strokeStyle='#352b21';ctx.lineWidth=5/scale;ctx.stroke(p)
+   ctx.strokeStyle=a===selected?'#ffd267':'#fff4cf';ctx.lineWidth=2.6/scale;ctx.stroke(p)
+  }
+  const a=hover||selected
+  out.textContent=a?'№ '+a.id+' · '+names[a.type]+(a.river?' · Река':''):'Карта мира'
+ }
+ function reset(){zoom=1;x=y=0;draw()}
+ function fresh(){
+  world=generate(crypto.getRandomValues(new Uint32Array(1))[0])
+  layer=paint(world);selected=hover=undefined;reset()
+ }
+ function change(f:number,px=0,py=0){
+  const z=Math.min(6,Math.max(1,zoom*f))
+  x=px+(x-px)*z/zoom;y=py+(y-py)*z/zoom;zoom=z;hover=undefined;draw()
+ }
+ const controls=root.querySelectorAll('aside button')
+ controls[0].addEventListener('click',()=>change(1.4))
+ controls[1].addEventListener('click',()=>change(1/1.4))
+ controls[2].addEventListener('click',reset)
+ canvas.onwheel=e=>{e.preventDefault();change(e.deltaY<0?1.18:1/1.18,e.offsetX-canvas.clientWidth/2,e.offsetY-canvas.clientHeight/2)}
+ function hit(e:PointerEvent){
+  return world.sites.find(a=>ctx.isPointInPath(outline(a),e.offsetX*canvas.width/canvas.clientWidth,e.offsetY*canvas.height/canvas.clientHeight))
+ }
+ let drag:Point|undefined,moved=false
+ canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);drag={x:e.clientX-x,y:e.clientY-y};moved=false}
+ canvas.onpointermove=e=>{
+  if(drag){
+   if(Math.hypot(e.clientX-drag.x-x,e.clientY-drag.y-y)>4)moved=true
+   if(moved){x=e.clientX-drag.x;y=e.clientY-drag.y;hover=undefined;draw()}
+  }else{
+   const a=hit(e);if(a!==hover){hover=a;draw()}
+  }
+ }
+ canvas.onpointerup=e=>{if(!moved){selected=hit(e);hover=undefined;draw()}drag=undefined}
+ canvas.onpointercancel=()=>drag=undefined
+ canvas.onpointerleave=()=>{hover=undefined;draw()}
+ root.querySelector('#again')!.addEventListener('click',fresh)
+ const key=(e:KeyboardEvent)=>{if(e.key==='Escape')exit()}
+ function exit(){
+  window.removeEventListener('resize',draw);window.removeEventListener('keydown',key)
+  root.remove();close()
+ }
+ root.querySelector('#back')!.addEventListener('click',exit)
+ window.addEventListener('resize',draw);window.addEventListener('keydown',key)
+ fresh()
+}

--- a/build.mjs
+++ b/build.mjs
@@ -3,4 +3,4 @@
 const data=(p,type)=>'data:'+type+';base64,'+read(p).toString('base64')
 const font=(name,w)=>data('node_modules/@fontsource/'+name+'/files/'+name+'-cyrillic-'+w+'-normal.woff2','font/woff2')
 const js=(await build({entryPoints:['main.ts'],bundle:true,minify:true,write:false})).outputFiles[0].text
-writeFileSync('Crown.html',read('menu.html','utf8').replace('ART',data('valley.png','image/png')).replace('TITLEFONT',font('cormorant-garamond',600)).replace('BOOKFONT',font('alegreya',400)).replace('GAMECODE',()=>js))
+writeFileSync('Crown.html',read('menu.html','utf8').replace('ATLASCSS',read('atlas.css','utf8')).replace('ART',data('valley.png','image/png')).replace('TITLEFONT',font('cormorant-garamond',600)).replace('BOOKFONT',font('alegreya',400)).replace('GAMECODE',()=>js))

--- a/main.ts
+++ b/main.ts
@@ -1,3 +1,4 @@
+import {openMap} from './atlas'
 import {Application,Graphics} from 'pixi.js'
 const modal=document.querySelector('dialog')!
 const buttons=Array.from(document.querySelectorAll<HTMLButtonElement>('main button'))
@@ -17,6 +18,7 @@
 const app=new Application()
 function motion(){
  if(!app.renderer)return
+ if(document.getElementById('atlas')){app.stop();return}
  app.canvas.hidden=!options.motion
  if(options.motion)app.start()
  else app.stop()
@@ -43,9 +45,10 @@
 fireflies().catch(()=>{options.motion=false})
 document.addEventListener('click',e=>{if((e.target as Element).closest('button'))chime()})
 buttons.forEach((button,i)=>button.onclick=()=>{
+ if(i===0){document.querySelector('main')!.inert=true;openMap(()=>{document.querySelector('main')!.inert=false;motion();button.focus()});motion();return}
  modal.querySelector('h2')!.textContent=button.textContent
  const section=modal.querySelector('section')!
- section.textContent=['В этой версии доступно только главное меню.','Нет сохранённых партий.','','Венец эпох · 0.1\nПошаговая фэнтезийная 4X-стратегия.'][i]
+ section.textContent=['В этой версии доступно только главное меню.','Нет сохранённых партий.','','Венец эпох · 0.2\nПошаговая фэнтезийная 4X-стратегия.'][i]
  section.style.whiteSpace='pre-line'
  if(i===2)for(const key of ['motion','sound'] as const){
  const label=document.createElement('label'),input=document.createElement('input')
@@ -62,7 +65,7 @@
  modal.showModal()
 })
 document.addEventListener('keydown',e=>{
- if(modal.open||!['ArrowUp','ArrowDown'].includes(e.key))return
+ if(document.getElementById('atlas')||modal.open||!['ArrowUp','ArrowDown'].includes(e.key))return
  e.preventDefault()
  const i=buttons.indexOf(document.activeElement as HTMLButtonElement)
  buttons[i<0?0:(i+(e.key==='ArrowUp'?3:1))%4].focus()

--- a/menu.html
+++ b/menu.html
@@ -16,11 +16,12 @@
 dialog{color:inherit;background:#0c2026f7;border:1px solid #ceab6b;text-align:center;width:min(90vw,410px);padding:30px;box-shadow:0 15px 80px #0009}dialog::backdrop{background:#02090d9c}dialog button{padding:7px 42px;margin:26px auto 0}h2{font:36px Royal;margin:0 0 20px;color:#f9d698}label{display:flex;justify-content:space-between;margin:15px 0}input{accent-color:#dcaf68;width:20px}
 @media(max-aspect-ratio:1/1){body{background-position:70% center;background-color:#04111680;background-blend-mode:normal,normal,multiply}main{width:100%;font-size:min(2.3vw,1.55vh)}}
 @media(max-height:480px){main button{font-size:4vh}.divider{margin-bottom:1em}}
+ATLASCSS
 </style>
 <main>
 <svg viewBox="0 0 340 90" fill="none" stroke="currentColor"><defs><g id="wing"><path d="M130 64H20l-9 -3 9 -3 9 3 90 0 -13 -6 22 3M133 70l-44 0 -12 -3M105 51l-13 -4 6 6z"/><path d="M144 59L119 25l32 21 -5 -22 18 22 -9 13z" fill="currentColor"/></g></defs><use href="#wing"/><use href="#wing" transform="translate(340) scale(-1 1)"/><circle cx="170" cy="48" r="34"/><path d="M170 0l9 37 -9 20 -9 -20zM143 63h54v4h-54zM145 71h50l-25 8z" fill="currentColor"/><path d="M170 22l3 14 -3 8 -3 -8z" fill="#173339" stroke="none"/></svg>
 <h1>ВЕНЕЦ<span>ЭПОХ</span></h1><div class="divider">◆</div>
 <button class="primary">Новая игра</button><button>Загрузить игру</button><button>Настройки</button><button>Об игре</button>
-</main><footer>v0.1</footer>
+</main><footer>v0.2</footer>
 <dialog><h2></h2><section></section><form method="dialog"><button>Назад</button></form></dialog>
 <script>GAMECODE</script></html>

--- a/verify.mjs
+++ b/verify.mjs
@@ -0,0 +1,17 @@
+import {generate,names} from './world.ts'
+import assert from 'node:assert/strict'
+for(let i=1;i<=100;i++){
+ const {sites,rivers}=generate(10043*i)
+ assert.equal(sites.length,162)
+ assert.equal(new Set(sites.map(a=>a.type)).size,names.length)
+ assert(rivers.length>=3)
+ const visited=new Set()
+ for(const r of rivers){
+  assert.equal(r[0].type,2)
+  for(let j=2;j<r.length;j+=2)assert(r[j].depth<r[j-2].depth)
+  if(r.length%2)assert(visited.has(r.at(-1)))
+  else assert([...r.at(-2).adj].some(([b,p])=>p===r.at(-1)&&b.type===5))
+  r.forEach(x=>visited.add(x))
+ }
+}
+console.log('100 maps OK')

--- a/world.ts
+++ b/world.ts
@@ -0,0 +1,96 @@
+export type Point={x:number,y:number}
+export const W=1600,H=900
+export const names=['Луг','Лес','Горы','Холмы','Болото','Водоём']
+export const colors=['#c5cf79','#60965e','#adaba0','#d8ac60','#80af96','#498da3']
+export function rng(seed:number){
+ return ()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
+}
+export const dist=(a:Point,b:Point)=>Math.hypot(a.x-b.x,a.y-b.y)
+function mix(a:Point,b:Point,t:number){return {x:a.x+t*(b.x-a.x),y:a.y+t*(b.y-a.y)}}
+export type Region=Point & {id:number,poly:Point[],adj:Map<Region,Point>,type:number,depth:number,river:boolean}
+// Intersect perpendicular bisector half-planes to form a Voronoi cell.
+function cell(a:Region,sites:Region[]){
+ let p=[{x:0,y:0},{x:W,y:0},{x:W,y:H},{x:0,y:H}]
+ for(const b of sites){
+  if(b===a)continue
+  const m=mix(a,b,.5)
+  const side=(q:Point)=>(q.x-m.x)*(b.x-a.x)+(q.y-m.y)*(b.y-a.y)
+  const next:Point[]=[]
+  p.forEach((q,i)=>{
+   const r=p[(i+1)%p.length],u=side(q),v=side(r)
+   if(u<=0)next.push(q)
+   if((u<=0)!==(v<=0))next.push(mix(q,r,u/(u-v)))
+  })
+  p=next
+ }
+ return p
+}
+export function generate(seed:number){
+ const rand=rng(seed),sites:Region[]=[]
+ while(sites.length<162){
+  const p={x:30+rand()*(W-60),y:30+rand()*(H-60)}
+  if(sites.every(a=>dist(p,a)>59))sites.push({...p,id:sites.length+1,poly:[],adj:new Map(),type:0,depth:Infinity,river:false})
+ }
+ // Cache shared coastlines in both directions to keep borders watertight.
+ const edges=new Map<string,Point[]>()
+ for(const a of sites){
+  const p=cell(a,sites)
+  p.forEach((q,i)=>{
+   const b=p[(i+1)%p.length],m=mix(q,b,.5),len=dist(q,b)
+   const other=sites.find(c=>c!==a&&Math.abs(dist(c,m)-dist(a,m))<1e-6)
+   if(!other){a.poly.push(q);return}
+   const key=[a.id,other.id].sort().join('/')
+   let edge=edges.get(key)
+   if(!edge){
+    edge=[q]
+    const n=Math.max(2,Math.round(len/14)*2)
+    for(let j=1;j<n;j++){
+     const t=j/n,v=mix(q,b,t),d=(rand()-.5)*Math.min(11,len*.14)*Math.sin(t*Math.PI)/len
+     edge.push({x:v.x+(q.y-b.y)*d,y:v.y+(b.x-q.x)*d})
+    }
+    edge.push(b);edges.set(key,edge)
+   }else edge=edge.slice().reverse()
+   a.poly.push(...edge.slice(0,-1))
+   if(len>14)a.adj.set(other,edge[(edge.length-1)/2])
+  })
+ }
+ const phase=()=>rand()*6.28
+ const [u,v,w,k,l]=Array.from({length:5},phase)
+ const queue:Region[]=[]
+ for(const a of sites){
+  const x=a.x/W,y=a.y/H
+  const sea=Math.hypot((x-.5)*1.78,(y-.5)*1.72)+.16*Math.sin(x*12+y*6+u)+.12*Math.cos(y*12+v)+rand()*.12
+  if(sea> .96){a.type=5;a.depth=0;queue.push(a)}
+ }
+ // Distance to open water provides a downhill drainage field.
+ for(const a of queue)for(const b of a.adj.keys())if(b.depth>a.depth+1){
+  b.depth=a.depth+1;queue.push(b)
+ }
+ if(queue.length!==sites.length)return generate(seed+1)
+ for(const a of sites)if(a.depth){
+  const wet=Math.sin(a.x/155+w)+Math.cos(a.y/105+k)+rand()*.85
+  const ridge=Math.sin(a.x/125+a.y/180+l)+Math.cos(a.y/140+v)+.35*a.depth+rand()*.55
+  a.type=ridge>2.38?2:ridge>1.58?3:a.depth<=2&&wet>1.3?4:wet>.55?1:0
+ }
+ const rivers:Point[][]=[],sources:Region[]=[]
+ const score=(a:Region)=>a.depth+(a.type===2?2:a.type===3?1:0)
+ for(const a of [...sites].sort((a,b)=>score(b)-score(a))){
+  if(a.depth<3||sources.some(b=>dist(a,b)<280)||a.river)continue
+  sources.push(a);a.type=2
+  let q=a
+  const path:Point[]=[a]
+  while(q.depth&&!q.river){
+   q.river=true
+   const candidates=[...q.adj.keys()].filter(b=>b.depth<q.depth)
+   const cost=(b:Region)=>dist(q,b)+(b.type===2?200:b.type===3?60:0)
+   const b=candidates.sort((s,t)=>cost(s)-cost(t))[0]
+   path.push(q.adj.get(b)!)
+   if(b.depth)path.push(b)
+   q=b
+  }
+  rivers.push(path)
+  if(rivers.length===6)break
+ }
+ if(rivers.length<3||names.some((_,i)=>sites.filter(a=>a.type===i).length<4))return generate(seed+1)
+ return {sites,rivers,seed}
+}


```
