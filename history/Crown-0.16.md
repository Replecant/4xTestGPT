# Венец эпох · 0.16 · Совет домов

У Фанчески четыре дома. Покровительство меняется через 3 хода. Торги каждые 5 ходов. Право на 2 золота в ход даёт дому 12 очков силы. При 50% влияния цель стабильности падает на 10.

## Основание записи

Запись восстановлена по истории разработки и сравнению исходников. Предыдущая версия — 0.15.

Архив — Crown-0.16-source.zip

SHA-256 — `af5de72620b28a0361aaec1911a9a6189ee5e11458b13e37b2577f4ce0bfc692`

## Изменённые файлы

- atlas.css — изменён
- economy.ts — изменён
- housePanel.ts — добавлен
- houses.ts — добавлен
- main.ts — изменён
- menu.html — изменён
- supplies.ts — изменён
- treasury.ts — изменён
- verify-houses.mjs — добавлен

## Изменения кода

Сравнение файлов TypeScript, CSS, HTML, сборки и проверок. Изображения и зависимости исключены.

```diff
--- a/atlas.css
+++ b/atlas.css
@@ -299,3 +299,25 @@
 #atlas #commands>*{grid-column:span 2;min-width:0;width:100%;max-width:100%;padding:4px;font-size:14px}
 #atlas #commands #build,#atlas #commands #threats{grid-column:span 3}
 }
+#atlas #council{padding:0 22px 16px;width:min(810px,96vw);max-height:94dvh;text-align:left;font-size:17px;background:linear-gradient(130deg,#1c3839,#07181f)}
+#council h2{margin:0}
+#council h3{font:25px Royal;color:#efd093;margin:8px 0}
+#council .branches button{flex:1}
+#atlas #council [aria-pressed=true],#atlas #houses.auction{background:#853d31}
+#council .balance{display:flex;margin:14px 0;color:#101c21;text-align:center;line-height:28px;font-weight:bold}
+#council .dynasties{display:grid;grid-template-columns:1fr 1fr;gap:10px}
+#council section{background:#07161cb0;border:1px solid #ae955060;padding:12px}
+#council .favored{border-color:var(--herald);background:#234340}
+#council .family{display:flex;align-items:center;gap:12px;color:var(--herald);font:26px Royal}
+#council i{font:30px Georgia;display:grid;place-items:center;color:#132125;background:var(--herald);height:46px;width:40px;clip-path:polygon(0 0,100% 0,100% 74%,50% 100%,0 74%)}
+#council .family strong{margin-left:auto}
+#council small{display:block;font:15px Book;color:#cfc8ae}
+#council p{margin:9px 0;line-height:1.2}
+#atlas #council section button{display:inline-block;margin:7px 6px 0 0;padding:4px 10px}
+#atlas #council button:disabled{cursor:default;opacity:.7}
+#council .estate{display:flex;justify-content:space-between;gap:14px;border-bottom:1px solid #dcbe7b42;padding:8px 0}
+#council .estate b{min-width:110px}
+#council summary{cursor:pointer;color:#dfba74}
+#council .danger{color:#ffa690}
+@media(max-width:1050px){#atlas[data-culture=fancesca] #commands{display:grid;grid-template-columns:repeat(3,1fr);gap:3px}#atlas[data-culture=fancesca] #commands>*{grid-column:auto;width:100%;max-width:100%;padding:4px;min-width:0}}
+@media(max-width:680px){#council .dynasties{grid-template-columns:1fr}#atlas #council{padding:0 9px 12px;font-size:15px}#atlas #council .branches button{padding:6px 1px}#council .balance{font-size:12px}}

--- a/economy.ts
+++ b/economy.ts
@@ -1,15 +1,17 @@
+import {council,councilTurn,influence} from './houses.ts'
 import {studies,study} from './research.ts'
 import type {Caravan} from './expansion'
 import {bonuses,buildTurn} from './buildings.ts'
 import type {Region} from './world'
 export const rates=['Низкие','Обычные','Высокие']
-export function initial(culture="fancesca"){return {research:studies(culture),turn:1,gold:100,stability:70,reserve:30,tax:1,food:30,serial:0,units:[] as Caravan[],get settlers(){return this.units.length}}}
+export function initial(culture="fancesca"){return {council:culture==="fancesca"?council():null,research:studies(culture),turn:1,gold:100,stability:70,reserve:30,tax:1,food:30,serial:0,units:[] as Caravan[],get settlers(){return this.units.length}}}
 export type State=ReturnType<typeof initial>
 export const citizens=(r:Region)=>r.census?.total??20000
 export const harvest=(r:Region)=>([5,3,1,3,2,0][r.type]??5)+(r.river?1:0)
 export const consumption=(r:Region)=>Math.ceil(citizens(r)/4000)
 const productive=(r:Region)=>Math.min(1,citizens(r)/12000)
 export function forecast(s:State,land:Region[]){
+ const politics=influence(s)
  const buildings=bonuses(land),n=land.length
  const sum=(fn:(r:Region)=>number)=>land.reduce((v,r)=>v+fn(r),0)
  const knows=(id:string)=>s.research.known.has(id)
@@ -20,20 +22,20 @@
  const base=Math.round(10*scale),sea=Math.round(sum(r=>r.coastal?4*productive(r):0)),river=Math.round(sum(r=>r.river?2*productive(r):0))
  const taxes=Math.round((s.tax-1)*4*scale)
  const adjustment=Math.round(Math.floor((s.stability-60)/10)*scale)
- const income=Math.max(1,base+sea+river+taxes+adjustment+buildings.gold+innovation)
+ const income=Math.max(1,base+sea+river+taxes+adjustment+buildings.gold+innovation+politics.gold-politics.rent)
  const fields=sum(harvest),eaten=sum(consumption),delivery=4*(n-1)+Math.max(0,n-4)
- const foodBalance=8+fields+crops+buildings.food-eaten-delivery-s.settlers
+ const foodBalance=8+politics.food+fields+crops+buildings.food-eaten-delivery-s.settlers
  const storage=80+20*(n-1),shortage=Math.max(0,-s.food-foodBalance)
  const nextFood=Math.min(storage,Math.max(0,s.food+foodBalance))
  const sprawl=Math.min(55,6*(n-1)),civic=Math.round(buildings.stability/n)
  const famine=shortage?20:0
- const target=Math.min(100,Math.max(0,[100,80,40][s.tax]+civic-sprawl-famine))
+ const target=Math.min(100,Math.max(0,[100,80,40][s.tax]+civic-sprawl-famine+politics.order-politics.penalty))
  const change=Math.max(-4,Math.min(4,target-s.stability))
  const cap=Math.round(100*scale)+buildings.capacity+(knows('drill')?30:0)
- const recruits=Math.round(scale*(s.stability>=80?6:s.stability>=60?5:3))+buildings.recruits+training
+ const recruits=Math.round(scale*(s.stability>=80?6:s.stability>=60?5:3))+buildings.recruits+training+politics.army
  const growth=shortage?-Math.min(.03,.005+shortage/(eaten+delivery+1)*.04):
   Math.max(0,(s.stability-30)/5000)*(foodBalance>0?1:foodBalance===0?0:.25)
- return {innovation,crops,training,buildings,base,sea,river,taxes,adjustment,income,target,change,cap,recruits,gain:Math.min(recruits,Math.max(0,cap-s.reserve)),fields,eaten,delivery,foodBalance,storage,shortage,nextFood,sprawl,civic,famine,growth}
+ return {politics,innovation,crops,training,buildings,base,sea,river,taxes,adjustment,income,target,change,cap,recruits,gain:Math.min(recruits,Math.max(0,cap-s.reserve)),fields,eaten,delivery,foodBalance,storage,shortage,nextFood,sprawl,civic,famine,growth}
 }
 export function delta(r:Region,growth:number){
  return Math.max(100-citizens(r),Math.round(citizens(r)*growth))
@@ -62,5 +64,6 @@
  for(const r of land)if(r.census)resize(r,citizens(r)+delta(r,f.growth))
  study(s.research)
  s.food=f.nextFood;s.gold+=f.income;s.reserve+=f.gain;s.stability+=f.change;s.turn++
+ councilTurn(s,land)
  return land.map(r=>buildTurn(r))
 }

--- a/housePanel.ts
+++ b/housePanel.ts
@@ -0,0 +1,45 @@
+import type {State} from './economy'
+import type {Region} from './world'
+import {houses,influence,patronize,award} from './houses'
+export function housePanel(root:HTMLElement,get:()=>State,land:()=>Region[],refresh:()=>void){
+ const d=document.createElement('dialog'),btn=document.createElement('button')
+ root.append(d);d.id='council';btn.id='houses'
+ root.querySelector('#commands')!.append(btn)
+ let tab=0
+ function update(){
+  const c=get().council!
+  btn.textContent=c.offer?'Дома · Торги':influence(get()).penalty?'Дома · !':'Дома'
+  btn.classList.toggle('auction',!!c.offer)
+ }
+ function show(){
+  const s=get(),c=s.council!,f=influence(s),o=c.offer
+  const holdings=(id:number)=>land().filter(r=>c.titles.get(r)===id)
+  const crown=land().filter(r=>!c.titles.has(r))
+  const locked=c.unlock>s.turn
+  d.innerHTML='<div class="academyTop"><div><small>Фанческа · Ход '+s.turn+' · Казна '+s.gold+'</small><h2>Совет домов</h2></div><button data-dismiss aria-label="Закрыть">×</button></div>'+
+   '<div class="branches">'+['Влияние','Владения'+(o?' ◆':''),'Хроника'].map((t,i)=>'<button data-house-tab="'+i+'" aria-pressed="'+(tab===i)+'">'+t+'</button>').join('')+'</div>'+
+   '<div class="balance">'+houses.map((h,i)=>'<div style="width:'+f.shares[i]+'%;background:'+h.color+'">'+h.mark+' '+f.shares[i]+'%</div>').join('')+'</div>'+
+   (f.penalty?'<p class="danger">Дом '+houses[f.shares.indexOf(Math.max(...f.shares))].name+' контролирует половину совета или больше. Цель стабильности −10.</p>':'')+
+   (tab===0?'<div class="dynasties">'+houses.map((h,i)=>{
+    const selected=i===c.patron
+    return '<section style="--herald:'+h.color+'" class="'+(selected?'favored':'')+'"><div class="family"><i>'+h.mark+'</i><div><b>'+h.name+'</b><small>'+h.role+'</small></div><strong>'+f.shares[i]+'%</strong></div><p>'+(selected?'Действует':'При поддержке')+' · +'+f.benefits[i]+' '+h.label+'</p><small>Владения '+holdings(i).length+' · Капитал '+c.wealth[i]+' · Поддержка '+c.favor[i]+'/30</small><button data-patron="'+(selected?-1:i)+'" '+(locked?'disabled':'')+'>'+(selected?(locked?'Под вашим покровительством':'Снять поддержку'):'Поддержать')+'</button></section>'
+   }).join('')+'</div><p>'+(locked?'Смена покровительства доступна с хода '+c.unlock+'. ':'Можно поддержать один дом. Сменить выбор можно через 3 хода. ')+'При 35% влияния бонус удваивается, при 45% утраивается. От 50% совет теряет 10 пунктов целевой стабильности.</p><details><summary>Как распределяется влияние</summary><p>У каждого дома 20 очков. Каждая провинция добавляет 12. Покровительство даёт 2 очка за ход до 30. Без поддержки накопленные очки убывают на 1 за ход. Доля дома равна его доле в общей сумме очков.</p></details>':
+   tab===1?'<p>Дома покупают права на 2 золота за ход с провинции. Вы получаете плату сразу и сохраняете управление, строительство и найм. Сделка постоянная.</p>'+
+   (o?'<section class="bidding"><h3>'+o.region.name+' · торги до хода '+o.until+' включительно</h3>'+o.bids.map(b=>'<button data-bid="'+b.buyer+'">'+houses[b.buyer].name+' · '+b.price+' зол.</button>').join('')+'<button data-bid="-1">Отклонить все</button></section>':'<p>'+(crown.length?'Следующие торги на ходу '+(s.turn+5-s.turn%5)+'.':'Все права распределены.')+'</p>')+
+   '<h3>Доля домов · '+f.rent+' золота за ход</h3>'+houses.map((h,i)=>'<div class="estate"><b style="color:'+h.color+'">'+h.mark+' '+h.name+'</b><div>'+(holdings(i).map(r=>r.name).join(', ')||'—')+'</div></div>').join('')+'<div class="estate"><b>Республика</b><div>'+crown.map(r=>r.name).join(', ')+'</div></div><p>Капитал каждого дома растёт на 4 за ход, ещё на 2 при поддержке и на 2 за каждое владение.</p>':
+   '<h3>Решения совета</h3>'+(c.history.map(line=>'<p>'+line+'</p>').join('')||'<p>Решений пока нет.</p>'))
+  d.querySelectorAll<HTMLButtonElement>('[data-house-tab]').forEach(b=>b.onclick=()=>{tab=Number(b.dataset.houseTab);show()})
+  d.querySelectorAll<HTMLButtonElement>('[data-patron]').forEach(b=>b.onclick=()=>{patronize(s,Number(b.dataset.patron));refresh();show()})
+  d.querySelectorAll<HTMLButtonElement>('[data-bid]').forEach(b=>b.onclick=()=>{
+   const id=Number(b.dataset.bid)
+   if(id<0){award(s,id);refresh();show();return}
+   const bid=o!.bids.find(v=>v.buyer===id)!
+   const box=d.querySelector('.bidding')!
+   box.innerHTML='<p>'+o!.region.name+' · Дом '+houses[id].name+' заплатит '+bid.price+' золота за постоянное право получать 2 золота за ход и 12 очков влияния.</p><button>Подтвердить сделку</button><button>Назад</button>'
+   const [ok,back]=box.querySelectorAll('button')
+   ok.onclick=()=>{award(s,id);refresh();show()};back.onclick=show
+  })
+ }
+ btn.onclick=()=>{tab=get().council!.offer?1:0;show();d.showModal()}
+ return update
+}

--- a/houses.ts
+++ b/houses.ts
@@ -0,0 +1,62 @@
+import type {Region} from './world'
+export const houses=[
+ {name:'Валери',role:'Банкиры',mark:'⚜',color:'#d27c6f',base:4,label:'золота за ход'},
+ {name:'Оливетти',role:'Землевладельцы',mark:'♣',color:'#84c1a1',base:4,label:'пищи за ход'},
+ {name:'Ферранте',role:'Кондотьеры',mark:'♞',color:'#87b8e0',base:2,label:'к пополнению резерва'},
+ {name:'Белланди',role:'Судьи',mark:'⚖',color:'#d7abeb',base:6,label:'к цели стабильности'}
+]
+type Offer={region:Region,bids:{buyer:number,price:number}[],until:number}
+export function council(){
+ return {patron:-1,unlock:1,favor:[0,0,0,0],wealth:[55,55,55,55],titles:new Map<Region,number>(),offer:null as Offer|null,history:[] as string[]}
+}
+type Realm={council:ReturnType<typeof council>|null,turn:number,gold:number}
+export function influence(s:Realm){
+ const c=s.council
+ const power=houses.map((_,i)=>20+(c?.favor[i]??0)+12*[...(c?.titles.values()??[])].filter(n=>n===i).length)
+ const raw=power.map(n=>100*n/power.reduce((a,b)=>a+b))
+ const shares=raw.map(Math.floor)
+ const order=raw.map((n,i)=>({i,frac:n-shares[i]})).sort((a,b)=>b.frac-a.frac)
+ const missing=100-shares.reduce((a,b)=>a+b,0)
+ for(let j=0;j<missing;j++)shares[order[j].i]++
+ const benefits=houses.map((h,i)=>h.base*(shares[i]>=45?3:shares[i]>=35?2:1))
+ const active=benefits.map((v,i)=>c?.patron===i?v:0)
+ return {shares,benefits,gold:active[0],food:active[1],army:active[2],order:active[3],rent:2*(c?.titles.size??0),penalty:c&&Math.max(...shares)>=50?10:0}
+}
+function log(s:Realm,text:string){
+ const c=s.council!
+ c.history.unshift('Ход '+s.turn+' · '+text);c.history.length=Math.min(8,c.history.length)
+}
+export function patronize(s:Realm,i:number){
+ const c=s.council
+ if(!c||s.turn<c.unlock||c.patron===i||!(i===-1||houses[i]))return false
+ c.patron=i;c.unlock=s.turn+3
+ log(s,i<0?'Покровительство прекращено':'Поддержан дом '+houses[i].name)
+ return true
+}
+export function councilTurn(s:Realm,land:Region[],random=Math.random){
+ const c=s.council
+ if(!c)return
+ for(let i=0;i<houses.length;i++){
+  c.favor[i]=Math.min(30,Math.max(0,c.favor[i]+(c.patron===i?2:-1)))
+  c.wealth[i]+=4+(c.patron===i?2:0)
+ }
+ for(const owner of c.titles.values())c.wealth[owner]+=2
+ if(c.offer&&c.offer.until<s.turn){log(s,'Торги завершились без сделки');c.offer=null}
+ if(s.turn%5)return
+ const pool=land.filter(r=>r.owner==='fancesca'&&!c.titles.has(r))
+ if(!pool.length)return
+ const region=pool[Math.floor(random()*pool.length)]
+ const price=25+Math.min(35,Math.floor((region.census?.total??0)/1500))+3*(region.built?.length??0)
+ const bids=houses.map((_,buyer)=>({buyer,price:Math.min(c.wealth[buyer],price+Math.floor(random()*16)+(buyer===c.patron?6:0))})).filter(b=>b.price>=25).sort((a,b)=>b.price-a.price)
+ if(bids.length)c.offer={region,bids,until:s.turn+4}
+}
+export function award(s:Realm,i:number){
+ const c=s.council,o=c?.offer
+ if(!c||!o||s.turn>o.until||c.titles.has(o.region)||o.region.owner!=='fancesca')return false
+ if(i===-1){log(s,'Отклонены заявки на '+o.region.name);c.offer=null;return true}
+ const bid=o.bids.find(b=>b.buyer===i)
+ if(!bid||c.wealth[i]<bid.price)return false
+ c.titles.set(o.region,i);c.wealth[i]-=bid.price;s.gold+=bid.price;c.offer=null
+ log(s,o.region.name+' · '+houses[i].name+' купили права за '+bid.price+' золота')
+ return true
+}

--- a/main.ts
+++ b/main.ts
@@ -50,7 +50,7 @@
  }
  modal.querySelector('h2')!.textContent=button.textContent
  const section=modal.querySelector('section')!
- section.textContent=['В этой версии доступно только главное меню.','Нет сохранённых партий.','','Венец эпох · 0.15\nПошаговая фэнтезийная 4X-стратегия.'][i]
+ section.textContent=['В этой версии доступно только главное меню.','Нет сохранённых партий.','','Венец эпох · 0.16\nПошаговая фэнтезийная 4X-стратегия.'][i]
  section.style.whiteSpace='pre-line'
  if(i===2){
  const label=document.createElement('label'),input=document.createElement('input')

--- a/menu.html
+++ b/menu.html
@@ -22,6 +22,6 @@
 <svg viewBox="0 0 340 90" fill="none" stroke="currentColor"><defs><g id="wing"><path d="M130 64H20l-9 -3 9 -3 9 3 90 0 -13 -6 22 3M133 70l-44 0 -12 -3M105 51l-13 -4 6 6z"/><path d="M144 59L119 25l32 21 -5 -22 18 22 -9 13z" fill="currentColor"/></g></defs><use href="#wing"/><use href="#wing" transform="translate(340) scale(-1 1)"/><circle cx="170" cy="48" r="34"/><path d="M170 0l9 37 -9 20 -9 -20zM143 63h54v4h-54zM145 71h50l-25 8z" fill="currentColor"/><path d="M170 22l3 14 -3 8 -3 -8z" fill="#173339" stroke="none"/></svg>
 <h1>ВЕНЕЦ<span>ЭПОХ</span></h1><div class="divider">◆</div>
 <button class="primary">Новая игра</button><button>Загрузить игру</button><button>Настройки</button><button>Об игре</button>
-</main><footer>v0.15</footer>
+</main><footer>v0.16</footer>
 <dialog><h2></h2><section></section><button type="button" data-dismiss>Назад</button></dialog>
 <script>GAMECODE</script></html>

--- a/supplies.ts
+++ b/supplies.ts
@@ -1,9 +1,12 @@
+import {houses} from './houses'
 import {forecast,harvest,consumption,delta,type State} from './economy'
 import {names,type Region} from './world'
 export const signed=(n:number)=>n>0?'+'+n:String(n)
 export function localInfo(s:State,land:Region[],r:Region){
  const f=forecast(s,land)
- return '<div class="localFood">За ход · Население '+signed(delta(r,f.growth))+' · Урожай +'+(harvest(r)+(r.built?.includes('mill')?8:0)+(r.upgraded?.includes('mill')?8:0)+(s.research.known.has('crop')?1:0)+(s.research.known.has('canal')&&r.river?2:0))+' · Потребление '+consumption(r)+'</div>'
+ const owner=s.council?.titles.get(r)
+ const title=s.council?'<div class="localFood">'+(owner===undefined?'Владение республики':'Дом '+houses[owner].name+' · Доля дохода 2 золота за ход')+'</div>':''
+ return title+'<div class="localFood">За ход · Население '+signed(delta(r,f.growth))+' · Урожай +'+(harvest(r)+(r.built?.includes('mill')?8:0)+(r.upgraded?.includes('mill')?8:0)+(s.research.known.has('crop')?1:0)+(s.research.known.has('canal')&&r.river?2:0))+' · Потребление '+consumption(r)+'</div>'
 }
 export function supplies(root:HTMLElement,d:HTMLDialogElement,s:State,land:Region[]){
  const f=forecast(s,land)
@@ -11,7 +14,7 @@
  const growth=land.reduce((sum,r)=>sum+delta(r,f.growth),0)
 
  d.innerHTML='<h2>'+ 'Пища' +'</h2>'+
- rows([['Запас',s.food+' / '+f.storage],['Снабжение столицы','+8'],['Урожай провинций',signed(f.fields)],['Технологии',signed(f.crops)],['Мельницы',signed(f.buildings.food)],['Питание жителей',-f.eaten],['Доставка по стране',-f.delivery],['Поселенцы',-s.settlers],['Баланс за ход',signed(f.foodBalance)],['Запас на следующий ход',f.nextFood],['Изменение населения',signed(growth)]])+
+ rows([['Запас',s.food+' / '+f.storage],['Снабжение столицы','+8'],['Урожай провинций',signed(f.fields)],['Технологии',signed(f.crops)],...(s.council?[[ 'Землевладельцы',signed(f.politics.food)] as [string,string]]:[]),['Мельницы',signed(f.buildings.food)],['Питание жителей',-f.eaten],['Доставка по стране',-f.delivery],['Поселенцы',-s.settlers],['Баланс за ход',signed(f.foodBalance)],['Запас на следующий ход',f.nextFood],['Изменение населения',signed(growth)]])+
  '<p>'+(f.shortage?'Голод! Не хватает '+f.shortage+' ед. пищи. Население сокращается, цель стабильности снижена на 20 пунктов.':f.foodBalance<0?'Недостающее продовольствие берётся из запасов. Рост замедлен.':f.nextFood===f.storage?'Склады заполнены. Излишки не накапливаются.':'Пища поступает в общий запас.')+'</p>'+
  '<p>Каждые 4 000 жителей или их часть потребляют 1 пищу. При нулевом балансе рост останавливается. Доставка стоит 4 за каждую новую провинцию, с пятой — 5. Мельница даёт 8 пищи за ход.</p><button id="toSettlers">Поселенцы ›</button>'+
  '<button type="button" data-dismiss>Закрыть</button>'

--- a/treasury.ts
+++ b/treasury.ts
@@ -1,3 +1,4 @@
+import {housePanel} from './housePanel'
 import {academy} from './academy'
 import {supplies} from './supplies'
 import {createScout,recruitScout,step} from './scout'
@@ -20,6 +21,7 @@
  icons.push('<path fill="#e6c96d" d="M15 31V21Q2 22 3 11Q12 11 15 18V12Q8 6 16 0Q24 6 17 12V18Q20 11 29 11Q28 22 17 21V31ZM13 12Q4 12 5 3Q12 3 13 12M19 12Q20 3 27 3Q28 12 19 12"/>','<g fill="#eab895"><circle cx="11" cy="9" r="6"/><circle cx="24" cy="12" r="4"/><path d="M1 29V25Q1 16 11 16Q21 16 21 25V29ZM22 19Q31 17 31 26V29H23Z"/></g>')
  const labels=['Казна','Стабильность','Военный ресурс','Пища','Поселенцы']
  let s=initial(),land:Region[]=[],tab=0
+ const updateCouncil=culture==='fancesca'?housePanel(root,()=>s,()=>land,render):()=>{}
  const updateScience=academy(root,()=>s.research)
  const stats=labels.map((label,i)=>{
   const b=document.createElement('button')
@@ -33,7 +35,7 @@
  const resetArmy=armyMenu(root,()=>s,render,()=>!!scout.at,()=>recruitScout(scout,origin(),s),()=>root.dispatchEvent(new Event('scoutOpen')),origin)
  end.onclick=()=>{const done=advance(s,land);render();onTurn(done);const arrived=step(scout,s.turn);root.dispatchEvent(new CustomEvent("scoutTurn",{detail:arrived}))}
  function render(){
-  updateScience()
+  updateScience();updateCouncil()
   const f=forecast(s,land)
   const stock=[s.gold,s.stability+'%',s.reserve+' / '+f.cap,s.food,s.settlers+' / 3']
   const changes=[f.income,f.change,f.gain,f.foodBalance,0]
@@ -50,9 +52,9 @@
   const f=forecast(s,land)
   if(tab>=3){supplies(root,info,s,land);return}
   const rows=[
-   [['В казне',s.gold],['Провинции',signed(f.base)],['Технологии',signed(f.innovation)],['Здания',signed(f.buildings.gold)],['Морская торговля',signed(f.sea)],['Речная торговля',signed(f.river)],['Налоговая ставка',signed(f.taxes)],['Стабильность',signed(f.adjustment)],['Доход за ход',signed(f.income)]],
-   [['Сейчас',s.stability+'%'],['Ратуши в среднем',signed(f.civic)],['Размер государства',-f.sprawl],['Голод',-f.famine],['Целевой уровень',f.target+'%'],['В следующем ходу',(s.stability+f.change)+'%']],
-   [['В резерве',s.reserve],['Места от зданий',signed(f.buildings.capacity)],['Прирост от зданий',signed(f.buildings.recruits)],['Прирост от технологий',signed(f.training)],['Предел резерва',f.cap],['Пополнение за ход',signed(f.gain)]]
+   [['В казне',s.gold],['Провинции',signed(f.base)],['Технологии',signed(f.innovation)],['Здания',signed(f.buildings.gold)],['Морская торговля',signed(f.sea)],['Речная торговля',signed(f.river)],['Налоговая ставка',signed(f.taxes)],['Стабильность',signed(f.adjustment)],...(s.council?[['Банкиры',signed(f.politics.gold)],['Доля домов',-f.politics.rent]]:[]),['Доход за ход',signed(f.income)]],
+   [['Сейчас',s.stability+'%'],['Ратуши в среднем',signed(f.civic)],['Размер государства',-f.sprawl],['Голод',-f.famine],...(s.council?[['Судьи',signed(f.politics.order)],['Господство дома',-f.politics.penalty]]:[]),['Целевой уровень',f.target+'%'],['В следующем ходу',(s.stability+f.change)+'%']],
+   [['В резерве',s.reserve],['Места от зданий',signed(f.buildings.capacity)],['Прирост от зданий',signed(f.buildings.recruits)],['Прирост от технологий',signed(f.training)],...(s.council?[['Кондотьеры',signed(f.politics.army)]]:[]),['Предел резерва',f.cap],['Пополнение за ход',signed(f.gain)]]
   ]
   info.innerHTML='<h2>'+labels[tab]+'</h2>'+rows[tab].map(([k,v])=>'<div class="ledger">'+k+'<b>'+v+'</b></div>').join('')+
    (tab===2?'<p>При 12 000 жителей провинция даёт 100 мест и полное пополнение. При меньшем населении оба показателя уменьшаются пропорционально. При стабильности ниже 60% она даёт 3 новобранца за ход, от 60% — 5, от 80% — 6.</p>':

--- a/verify-houses.mjs
+++ b/verify-houses.mjs
@@ -0,0 +1,24 @@
+import assert from 'node:assert/strict'
+import {advance,forecast,initial} from './economy.ts'
+import {influence,patronize,award} from './houses.ts'
+for(const i of [0,1,2,3]){
+ const s=initial(),r={name:'А',owner:'fancesca',type:0},land=[r]
+ const f=forecast(s,land)
+ assert(patronize(s,i));assert(!patronize(s,(i+1)%4))
+ const g=forecast(s,land)
+ assert.equal([g.income-f.income,g.foodBalance-f.foodBalance,g.recruits-f.recruits,g.target-f.target][i],[4,4,2,6][i])
+ while(s.turn<5)advance(s,land)
+ const gold=s.gold,bid=s.council.offer.bids.find(b=>b.buyer===i)
+ assert(award(s,i));assert(!award(s,i))
+ assert.equal(s.gold,gold+bid.price);assert.equal(r.owner,'fancesca')
+ assert.equal(s.council.titles.get(r),i)
+ assert.equal(influence(s).rent,2)
+ for(let n=0;n<14;n++){advance(s,land);assert.equal(influence(s).shares.reduce((a,b)=>a+b),100)}
+ assert.equal(influence(s).penalty,10)
+ assert(patronize(s,-1))
+ for(let n=0;n<8;n++)advance(s,land)
+ assert.equal(influence(s).penalty,0)
+}
+const t=initial('throne')
+assert(!patronize(t,1));assert(!award(t,0));assert.equal(t.council,null)
+console.log('Houses OK')


```
