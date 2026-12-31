
// DOM, catalogue and shared controls
const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)],app=$('#app'),page=document.body.id,params=new URLSearchParams(location.search),dialog=$('dialog')
const [cars,variants,colours,trims,extras,examples,photos,staff,reviews]=await Promise.all('vehicles variants colours trims accessories finance-scenarios gallery staff testimonials'.split(' ').map(k=>fetch('assets/data/'+k+'.json').then(r=>r.json())))
const find=(a,id)=>a.find(v=>v.id===id),car=id=>find(cars,id),chosen=car(params.get('id'))||cars[0],name=v=>v.manufacturer+' '+v.model,money=n=>'₹'+n.toLocaleString('en-IN',{maximumFractionDigits:2}),map=(a,f)=>a.map(f).join(''),unique=a=>[...new Set(a)],cats=unique(cars.map(v=>v.category)),esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;')
const link=(p,t,c='',q='')=>`<a class="${c}" href="${p}.html${q}">${t}</a>`,btn=(key,t,c='')=>`<button type="button" class="${c}" data-act="${key}">${t}</button>`,pic=(id,alt)=>`<img loading="lazy" width="400" height="266" src="assets/images/${id}.webp" alt="${alt}">`,field=(id,t,attrs)=>`<label>${t}<input id="${id}" name="${id}" ${attrs}></label>`,num=(id,t,n,min=0,max=1e8,step=1)=>field(id,t,`type="number" value="${n}" required min="${min}" max="${max}" step="${step}"`),sel=(id,t,a,value='',any=false)=>`<label>${t}<select id="${id}" name="${id}">${any?'<option value="">Any</option>':''}${map(a,x=>{let k=x.id??x;return `<option value="${k}" ${k==value?'selected':''}>${x.name??x}</option>`})}</select></label>`,model=()=>sel('vehicle','Model',cars.map(v=>({id:v.id,name:name(v)})),chosen.id),val=k=>$('#'+k).value,n=k=>+val(k)
const heart='<svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M12 21 3 12C-3 4 7 0 12 6c5-6 15-2 9 6Z"/></svg>',scale='<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><path d="M3 7h17l-5-5M21 17H4l5 5"/></svg>'
const logo=link('index','<img src="assets/logo.svg" alt=""> <span>SAURABH<small>M O T O R S</small></span>','logo')
const nav=[['index','Home'],['vehicles','Vehicles'],['configurator','Configurator'],['vehicle-finder','Vehicle Finder'],['finance','Finance'],['gallery','Gallery'],['about','About']]
$('header').innerHTML=logo+'<nav aria-label="Primary">'+map(nav,([k,t])=>link(k,t,k==page?'active':''))+link('ownership-cost','Ownership','mobile')+link('test-drive','Book Test Drive','mobile')+'</nav><div class="actions">'+btn('saved',heart+'<b></b>')+btn('compare',scale+'<b></b>')+link('test-drive','Book Test Drive ↗','red')+btn('menu','☰','mobile')+'</div>'
$('footer').innerHTML=logo+'<p>Ravet, Pune · Maharashtra, India</p><div class="row">'+map([...nav,['ownership-cost','Ownership cost'],['test-drive','Enquiries'],...cats.map(t=>[t.toLowerCase(),t])],([k,t])=>link(k,t))+'</div><p>Illustrative demo only. All brands, inventory, imagery, specifications, prices, rates, staff and testimonials are fictional. No manufacturer affiliation or live bookings.</p>'
const handlers={},on=(k,f)=>handlers[k]=f
document.addEventListener('click',e=>{let b=e.target.closest('[data-act]');if(b){let [k,id]=b.dataset.act.split(':');handlers[k]?.(id,b)}})
on('menu',(_,b)=>b.setAttribute('aria-expanded',$('header').classList.toggle('open')))
let timer
function toast(s){$('#notice').textContent=s;clearTimeout(timer);timer=setTimeout(()=>$('#notice').textContent='',3200)}
function modal(title,s,c=''){dialog.className=c;dialog.innerHTML=btn('close','Close ×','close')+'<h2>'+title+'</h2>'+s;dialog.setAttribute('aria-label',title);if(!dialog.open)dialog.showModal();dialog.scrollTop=0;dialog.querySelector('button').focus()}
on('close',()=>dialog.close())
function parse(s){try{return JSON.parse(s)}catch{return null}}

// Persist only validated selections, never enquiry fields
function valid(x){
 let v=car(x?.id),t=find(variants,x?.variant)
 return v&&Object.keys(x).length===5&&t?.vehicle===v.id&&v.colours.includes(x.color)&&t.trims.includes(x.trim)&&Array.isArray(x.items)&&unique(x.items).length===x.items.length&&x.items.every(id=>t.accessories.includes(id))
}
function breakdown(x){let v=car(x.id);return [{name:name(v),price:v.price},find(variants,x.variant),find(colours,x.color),find(trims,x.trim),...x.items.map(id=>find(extras,id))]}
const total=x=>breakdown(x).reduce((a,b)=>a+b.price,0),summary=x=>breakdown(x).map(i=>i.name).join(' · ')+' — '+money(total(x)),query=x=>'?id='+x.id+'&build='+encodeURIComponent(JSON.stringify(x))
function read(k){let a;try{a=parse(localStorage.getItem('sm.'+k))}catch{}return Array.isArray(a)?unique(a.filter(x=>k==='build'?typeof x==='string'&&valid(parse(x)):car(x)||k==='fav'&&find(photos,x))).slice(0,k==='cmp'?3:200):[]}
function write(k,a){try{localStorage.setItem('sm.'+k,JSON.stringify(a))}catch{toast('Storage unavailable')}sync()}
const fav=id=>btn('fav:'+id,heart,'heart'),cmp=id=>btn('cmp:'+id,'Compare')
function sync(){
 let f=read('fav'),c=read('cmp'),b=read('build')
 for(let [k,t,count] of [['saved','Favourites',f.length+b.length],['compare','Compare',c.length],['menu','Menu','']]){
 let el=$('[data-act="'+k+'"]');el.setAttribute('aria-label',t+' '+count);if(el.firstElementChild)el.lastElementChild.textContent=count||''}
 all('.heart').forEach(el=>{let id=el.dataset.act.split(':')[1];el.setAttribute('aria-label','Favourite '+(car(id)?name(car(id)):find(photos,id).name));el.setAttribute('aria-pressed',f.includes(id))})
 all('[data-act^="cmp:"]').forEach(el=>el.textContent=c.includes(el.dataset.act.split(':')[1])?'✓ Compared':'Compare')
 if(dialog.open&&['drawer','comparison'].includes(dialog.className))handlers[dialog.className==='drawer'?'saved':'compare']()
 handlers.refresh?.()
}
window.addEventListener('storage',sync)
for(let k of ['fav','cmp'])on(k,id=>{let a=read(k);if(a.includes(id))a=a.filter(x=>x!==id);else if(k==='cmp'&&a.length===3)return toast('Compare up to three vehicles');else a.push(id);write(k,a)})
const vehicleLink=(p,t,v,c='')=>link(p,t,c,'?id='+v.id)
on('saved',()=>{let a=read('fav'),b=read('build')
 modal('Favourites · '+(a.length+b.length),map(a,id=>'<p>'+(car(id)?btn('detail:'+id,name(car(id))):link('gallery',find(photos,id).name,'','?id='+id))+btn('fav:'+id,'Remove')+'</p>')+savedBuilds()+ (a.length+b.length?btn('clear','Clear all'):'No favourites yet.'),'drawer')})
function savedBuilds(){return map(read('build'),(s,i)=>'<p>'+link('configurator',summary(parse(s)),'',query(parse(s)))+btn('delete:'+i,'Delete')+'</p>')}
on('delete',i=>write('build',read('build').filter((_,j)=>j!=i)))
on('clear',()=>{if(confirm('Clear favourites and saved configurations?')){write('fav',[]);write('build',[])}})


// Vehicle comparison and catalogue
const specs={price:'Ex-showroom ₹',year:'Year',category:'Collection',body:'Body',powertrain:'Powertrain',fuel:'Fuel',transmission:'Transmission',engine:'Engine cc',power:'Power PS',torque:'Torque Nm',seats:'Seats',boot:'Boot L',dimensions:'L × W × H mm',clearance:'Clearance mm',efficiency:'Efficiency',battery:'Battery kWh',range:'Range km',charging:'Charging',comfort:'Comfort',technology:'Technology',safety:'Safety equipment',warranty:'Warranty',quantity:'Demo stock'}
const efficiency=v=>v.efficiency+(v.battery?' km/kWh':' km/l')
function table(a){return '<div class="scroll" tabindex="0" role="region" aria-label="Specifications"><table><caption>Illustrative specifications · ≠ marks differences</caption><thead><tr><th>Specification</th>'+map(a,v=>'<th>'+name(v)+'</th>')+'</tr></thead><tbody>'+map(Object.keys(specs),k=>{let values=a.map(v=>k==='efficiency'?efficiency(v):v[k]??'N/A');return '<tr><th>'+(unique(values).length>1?'≠ ':'')+specs[k]+'</th>'+map(values,x=>'<td>'+x+'</td>')+'</tr>'})+'</tbody></table></div>'}
const actions=v=>vehicleLink('configurator','Configure',v,'button')+vehicleLink('finance','Finance',v,'button')+vehicleLink('test-drive','Enquire',v,'button')
on('detail',id=>{let v=car(id);modal(name(v),'<div class="grid">'+pic(v.exterior,name(v))+pic(v.interior,name(v)+' cabin')+'</div>'+actions(v)+table([v]))})
on('compare',()=>{let a=read('cmp').map(car);modal('Compare vehicles',a.length?map(a,v=>'<p>'+name(v)+' '+btn('cmp:'+v.id,'Remove')+actions(v)+'</p>')+table(a)+btn('resetCmp','Clear comparison')+btn('print','Print'):'Choose Compare on up to three vehicles. '+link('vehicles','Explore vehicles','red'),'comparison')})
on('resetCmp',()=>write('cmp',[]));on('print',()=>window.print())
function card(v,extra=''){return `<article>${pic(v.exterior,name(v)+' exterior')}${fav(v.id)}<div>${extra}<h3>${name(v)}</h3><p>From ${money(v.price)} · Illustrative</p><p>${v.fuel} · ${v.transmission} · ${v.seats} seats<br>${v.power} PS · ${efficiency(v)} ${v.range?' · '+v.range+' km':''}</p>${btn('detail:'+v.id,'View Details','red')}${vehicleLink('configurator','Configure',v,'button')}${cmp(v.id)}${vehicleLink('test-drive','Enquire',v,'button')}</div></article>`}
const collection=()=>map(cats,t=>link(t.toLowerCase(),t,'button'))
const filter=(k,t)=>sel(k,t,unique(cars.map(v=>v[k])),'',true)
function catalogue(){
 const category=cats.find(t=>t.toLowerCase()===page)
 app.innerHTML=collection()+'<form class="fields panel">'+field('q','Search','type="search" placeholder="Brand, model, feature…" maxlength="80"')+num('min','Minimum ₹',0)+num('max','Maximum ₹',10000000)+filter('body','Body style')+filter('fuel','Fuel')+filter('transmission','Transmission')+filter('seats','Seats')+filter('powertrain','Powertrain')+num('eff','Minimum km/l (liquid fuel)',0,0,100,.1)+num('electricEff','Minimum km/kWh (EV)',0,0,100,.1)+num('range','Minimum EV range km',0,0,2000)+sel('color','Colour',colours,'',true)+sel('sort','Sort by',['Featured','Lowest price','Highest price','Name','Power','Efficiency by fuel','EV range'])+btn('reset','Clear filters')+'</form><div id="results" aria-live="polite"></div>'
 let form=$('form'),p=Number(params.get('page'))
 for(let x of form.elements)if(x.name&&params.has(x.name)){let old=x.value;x.value=params.get(x.name).slice(0,80);if(!x.value||!x.checkValidity())x.value=old}
 function render(){
 if(!form.checkValidity()){$('#results').textContent='Please correct the highlighted filter values.';return}
 let sort=val('sort'),a=cars.filter(v=>(!category||v.category===category)&&['body','fuel','transmission','seats','powertrain'].every(k=>!val(k)||v[k]==val(k))&&v.price>=n('min')&&v.price<=n('max')&&(!n('eff')||!v.battery&&v.efficiency>=n('eff'))&&(!n('electricEff')||v.battery&&v.efficiency>=n('electricEff'))&&(v.range||0)>=n('range')&&(!val('color')||v.colours.includes(val('color')))&&[name(v),v.category,v.body,v.fuel,v.comfort,v.technology,v.safety,...v.variants.map(id=>find(variants,id).equipment)].join(' ').toLowerCase().includes(val('q').trim().toLowerCase()))
 a.sort((x,y)=>({'Featured':+y.featured-x.featured,'Lowest price':x.price-y.price,'Highest price':y.price-x.price,Name:name(x).localeCompare(name(y)),Power:y.power-x.power,'Efficiency by fuel':x.fuel.localeCompare(y.fuel)||y.efficiency-x.efficiency,'EV range':y.range-x.range})[sort])
 let pages=Math.ceil(a.length/9);if(!Number.isInteger(p)||p<1||p>pages)p=1
 let u=new URLSearchParams(new FormData(form));u.set('page',p);history.replaceState(null,'','?'+u)
 $('#results').innerHTML='<h2>'+a.length+' vehicles</h2>'+(a.length?'<div class="grid">'+map(a.slice(p*9-9,p*9),v=>card(v))+'</div><p>'+map(Array.from({length:pages},(_,i)=>i+1),j=>btn('page:'+j,j,p===j?'red':''))+'</p>':'No matches. Try clearing filters.')
 sync()}
 form.oninput=()=>{p=1;render()};form.onsubmit=e=>e.preventDefault();on('reset',()=>{form.reset();form.oninput()});on('page',i=>{p=+i;render();$('#results').scrollIntoView()});render()
}

// Showroom homepage
function home(){
 let tiles=['Hatchbacks','Sedans','SUVs','Electric','Luxury']
 app.innerHTML=`<section class="hero"><img src="assets/images/hero.webp" srcset="assets/images/mobile.webp 900w, assets/images/hero.webp 1902w" fetchpriority="high" alt="Illustrative red Vanta sports coupe in a dramatic concrete studio"><div><div class="kicker">Ravet, Pune</div><h1>Drive Your<br><em>Dreams.</em></h1><p>Discover your next car at Saurabh Motors.<br>Explore, compare and customise your drive.</p>${link('vehicles','Explore Vehicles &nbsp; →','red')}${link('configurator','Configure Your Car','button')}</div><aside>01 <i></i> 05 &nbsp; ${btn('hero:-1','←')}${btn('hero:1','→')}</aside></section>
 <section><div class="kicker">The collection</div><div class="row"><h2>Explore by Category</h2>${link('vehicles','View all vehicles &nbsp; →')}</div><div class="tiles">${map(tiles,(t,i)=>link(t.toLowerCase(),pic('e'+16*i,t)+'<strong>'+t+' ↗</strong>'))}</div></section>
 <section class="grid">${map([cars[48],cars[64]],v=>'<article>'+pic(v.exterior,name(v))+'<div><h2>'+(v.battery?'Electric mobility':'Luxury performance')+'</h2>'+link(v.category.toLowerCase(),'Explore '+name(v)+' →')+'</div></article>')}</section>
 <section class="grid">${map([['vehicle-finder','Find your match','Rank cars by budget, space and driving habits.'],['finance','Estimate your EMI','Illustrative ₹8 lakh at 9% over 60 months ≈ ₹16,607/month.'],['ownership-cost','Compare ownership','Plan for energy, insurance, upkeep and resale.']],([k,t,s])=>'<div class="panel"><h2>'+t+'</h2><p>'+s+'</p>'+link(k,'Get started →')+'</div>')}</section>
 <section><h2>Inside the showroom</h2><div class="grid">${map(photos.slice(0,3),g=>link('gallery',pic(g.image,g.name)))}</div></section>
 <section><h2>Fictional testimonials</h2><div class="grid">${map(reviews.slice(0,3),r=>'<blockquote>“'+r.quote+'” — '+r.name+'</blockquote>')}</div></section>
 <section><h2>Frequently asked questions</h2><details><summary>Are the vehicles real?</summary>All imagery, models and pricing are illustrative.</details><details><summary>Can I reserve a test drive?</summary>This demo creates an email draft only. No bookings are made.</details><p>${link('test-drive','Book Test Drive ↗','red')}</p></section>`
 let i=0;all('aside button').forEach((b,i)=>b.setAttribute('aria-label',i?'Next slide':'Previous slide'));on('hero',d=>{i=(i+5+Number(d))%5;let img=$('.hero img');img.removeAttribute('srcset');img.src='assets/images/'+['hero','e16','e32','e48','e0'][i]+'.webp';$('aside i').style.background='linear-gradient(90deg,#ed1236 '+20*(i+1)+'%,#777 0)';img.alt=['Red sports coupe','Sedan','SUV','Electric crossover','Hatchback'][i];$('aside').firstChild.nodeValue='0'+(i+1)+' '})
}

const raw=parse(params.get('build')),build=valid(raw)&&raw.id===chosen.id?raw:null

// Configuration and itemised pricing
function configurator(){
 app.innerHTML='<div class="grid"><div><div id="views"></div><div id="preview"></div></div><div class="panel">'+model()+'<div id="options"></div><div id="equipment"></div></div><div class="panel"><h2>Your configuration</h2><div id="bill" aria-live="polite"></div>'+btn('save','Save configuration','red')+btn('reset','Reset')+btn('print','Print')+'</div></div><h2>Saved builds · Compare prices</h2><div id="builds"></div>'
 let x
 function setup(v,s){
 $('#views').innerHTML=pic(v.exterior,name(v))+pic(v.interior,name(v)+' interior')+'<p>Illustrative photos. Finishes may vary.</p>'
 $('#options').innerHTML=sel('variant','Variant',variants.filter(t=>t.vehicle===v.id),s?.variant)+sel('color','Exterior',colours.filter(c=>v.colours.includes(c.id)),s?.color)
 function equipment(saved){
 let t=find(variants,val('variant')),items=extras.filter(a=>t.accessories.includes(a.id))
 $('#equipment').innerHTML=sel('trim','Interior trim',trims.filter(a=>t.trims.includes(a.id)),saved?.trim)+'<p>'+v.power+' PS · '+v.transmission+' · '+t.equipment+'</p>'+map(unique(items.map(a=>a.category)),k=>'<details><summary>'+k+'</summary>'+map(items.filter(a=>a.category===k),a=>'<label><input type="checkbox" value="'+a.id+'" '+(saved?.items.includes(a.id)?'checked':'')+'>'+a.name+' · '+money(a.price)+'</label>')+'</details>')
 }
 equipment(s);$('#variant').onchange=()=>equipment(x);update()
 }
 function update(){
 x={id:val('vehicle'),variant:val('variant'),color:val('color'),trim:val('trim'),items:all('#equipment :checked[type=checkbox]').map(a=>a.value)}
 if(!valid(x))return
 $('#preview').innerHTML='<h3>Schematic · '+find(colours,x.color).name+'</h3><svg viewBox="0 0 320 110" role="img" aria-label="Exterior paint schematic"><path fill="'+find(colours,x.color).hex+'" stroke="silver" d="M10 86V56L50 46 94 14H192L247 47 299 57 312 86Z"/><path fill="#252525" d="M69 45 99 20H137V45ZM145 20H190L230 45H145Z"/><g stroke="#888" stroke-width="6"><circle cx="66" cy="83" r="21"/><circle cx="253" cy="83" r="21"/></g></svg>'
 $('#bill').innerHTML=map(breakdown(x),a=>'<p class="row">'+a.name+'<strong>'+money(a.price)+'</strong></p>')+'<h2>'+money(total(x))+'</h2>'+link('finance','Finance','button',query(x))+link('test-drive','Purchase enquiry','button',query(x))
 }
 on('refresh',()=>$('#builds').innerHTML=savedBuilds()||'Save a configuration to compare it here.')
 on('save',()=>{if(valid(x)){let key=JSON.stringify(x);write('build',unique([...read('build'),key]));if(read('build').includes(key))toast('Configuration saved')}})
 on('reset',()=>setup(car(val('vehicle'))))
 $('#vehicle').onchange=handlers.reset;app.onchange=update;setup(chosen,build)
}

// Hard constraints followed by seven equal preferences
function finder(){
 app.innerHTML='<form class="fields panel">'+num('budget','Maximum budget ₹',2500000)+filter('body','Preferred body')+filter('fuel','Required fuel')+filter('powertrain','Required powertrain')+filter('transmission','Preferred transmission')+num('seats','Minimum seats',4,1,12)+sel('usage','Driving environment',['City commuting','Highway travel','Family travel','Mixed usage','Business travel'])+num('distance','Monthly km',1000,0,30000)+num('boot','Preferred luggage space L',300,0,2000)+sel('plug','Home charging',['Yes','No'])+field('features','Preferred features','placeholder="Comma separated" maxlength="150"')+'<button class="red">Find vehicles</button></form><p>Budget, seats, fuel and powertrain are mandatory. Each matching or unrestricted preference earns 1 of 7 points. Driving fit favours compact city cars, highway power ≥140 PS, family space ≥450 L, business sedans or any mixed-use car. Above 1,200 km/month we favour EVs or ≥18 km/l. Ties favour lower price. Catalogue estimates only.</p><p>Five-year cost assumes 50% depreciation, ₹40,000 annual upkeep and cover, ₹100/L or ₹9/kWh. Without home charging, check nearby public charging and tariffs.</p><div class="grid" id="matches" aria-live="polite"></div>'
 function rank(){
 let a=cars.filter(v=>v.price<=n('budget')&&v.seats>=n('seats')&&['fuel','powertrain'].every(k=>!val(k)||v[k]===val(k))).map(v=>{
 let reasons=[],ok=(test,label)=>test&&reasons.push(label)
 ok(!val('body')||v.body===val('body'),'Body');ok(!val('transmission')||v.transmission===val('transmission'),'Gearbox');ok(v.boot>=n('boot'),'Boot');ok([v.body==='Hatchback',v.power>=140,v.boot>=450,true,v.body==='Sedan'][$('#usage').selectedIndex],'Driving fit');ok(n('distance')<=1200||v.battery||v.efficiency>=18,'Distance');ok(!v.battery||val('plug')==='Yes','Charging fit');ok(val('features').toLowerCase().split(',').every(s=>(v.comfort+v.technology+v.safety).toLowerCase().includes(s.trim())),'Features')
 return {v,reasons}
 }).sort((a,b)=>b.reasons.length-a.reasons.length||a.v.price-b.v.price)
 $('#matches').innerHTML=map(a.slice(0,6),({v,reasons},i)=>card(v,'<strong>#'+(i+1)+' · '+Math.round(reasons.length/7*100)+'% compatibility</strong><p>'+reasons.join(' · ')+'</p>5 years '+money(v.price*.5+200000+n('distance')*60*(v.battery?9:100)/v.efficiency)))||'No matches within your requirements.';sync()}
 $('form').onsubmit=e=>{e.preventDefault();rank()};$('form').oninput=()=>$('#matches').replaceChildren();rank()
}

// Shared financial tables, charts and session comparisons
const rows=o=>map(Object.entries(o),([k,x])=>'<p class="row">'+k+'<strong>'+money(x)+'</strong></p>')
function chart(title,points){
 let max=Math.max(1,...points.map(x=>x[1]))
 return '<h3>'+title+'</h3><div class="bars" aria-hidden="true">'+map(points,([k,x])=>'<i title="'+k+' '+money(x)+'" style="height:'+100*x/max+'%"></i>')+'</div><details><summary>Chart data</summary><table><caption>'+title+'</caption>'+map(points,([k,x])=>'<tr><th>'+k+'</th><td>'+money(x)+'</td></tr>')+'</table></details>'
}
function scenarios(){
 let list=[]
 on('add',()=>{if(list.length===3)return toast('Maximum three scenarios');list.push($('#out').innerHTML.split('<!--charts-->')[0]);show()})
 function show(){$('#scenarios').innerHTML=map(list,(s,i)=>'<div class="panel">'+s+btn('drop:'+i,'Remove')+'</div>')}
 on('drop',i=>{list.splice(+i,1);show()})
}

// Round exact ratios once, with half ties away from zero.
function rounded(num, den) {
 const magnitude = num < 0n ? -num : num
 return (num < 0n ? -1 : 1) * Number((2n*magnitude + den)/(2n*den))
}

// Reducing balance ledger in integer paise
function loan(price,down,fee,charges,rate,months){
 let principal=(price+charges-down)*100,r=BigInt(Math.round(rate*100)),b=principal,interest=0,schedule=[]
 const base=120000n, growth=(base+r)**BigInt(months)
 const emi=r ? rounded(BigInt(principal)*r*growth,base*(growth-base**BigInt(months)))
             : rounded(BigInt(principal),BigInt(months))
 for(let i=1;i<=months;i++){
 let cost=rounded(BigInt(b)*r,base),paid=i===months?b:Math.min(b,Math.max(0,emi-cost))
 b-=paid;interest+=cost;schedule.push([i,(cost+paid)/100,paid/100,cost/100,b/100])
 }
 return {principal:principal/100,emi:emi/100,interest:interest/100,repayment:(principal+interest)/100,upfront:down+fee,cost:(principal+interest)/100+down+fee,schedule}
}
const calculators=(inputs,title)=>'<div class="calculator"><form class="panel">'+model()+inputs+'</form><div class="panel"><h2>'+title+'</h2><div id="out" aria-live="polite"></div>'+btn('add','Add to comparison','red')+btn('print','Print')+'</div></div><h2>Compare up to three scenarios</h2><div id="scenarios" class="grid"></div>'
function calculate(f){
 let form=$('form');form.onsubmit=e=>e.preventDefault()
 form.oninput=e=>{if(e?.target.id==='vehicle'){$('#price').value=car(val('vehicle')).price;if($('#example'))$('#example').value=''}
 let html=f();let error=form.querySelector(':invalid')
 $('#out').innerHTML=error?esc(error.labels[0].firstChild.textContent)+' — '+esc(error.validationMessage):html
 $('[data-act="add"]').disabled=!!error}
 scenarios();form.oninput()
}
function finance(){
 let price=build?total(build):/^(?:100000000|\d{1,8})$/.test(params.get("purchase"))?+params.get("purchase"):chosen.price
 app.innerHTML='<p>Illustrative examples only. No lender rates, approvals or financial advice. '+'<span id="buildLabel"></span>'+'</p>'+link('ownership-cost','Estimate ownership & exchange →')+calculators(sel('example','Fictional example',examples,'',true)+num('price','Vehicle price ₹',price)+num('down','Down payment ₹',params.has('credit')?Math.min(price,Math.max(0,Math.round(+params.get('credit')||0))):100000)+num('rate','Annual rate %',9,0,60,.01)+num('months','Months',60,1,240)+num('fee','Processing fee upfront ₹',0)+num('charges','Financed charges ₹',0),'Loan estimate')
 $('#example').oninput=()=>{let x=find(examples,val('example'));if(x)for(let k of ['price','down','rate','months'])$('#'+k).value=x[k]}
 calculate(()=>{
 $('#buildLabel').textContent=build&&val('vehicle')===chosen.id&&n('price')===total(build)?summary(build):''
 $('#down').setCustomValidity(n('down')>n('price')+n('charges')?'Down payment exceeds eligible cost':'')
 if(!$('form').checkValidity())return ''
 let a=loan(...['price','down','fee','charges','rate','months'].map(n)),v=car(val('vehicle'))
 return '<h3>'+name(v)+' · '+n('months')+' months at '+n('rate')+'%</h3>'+rows({'Loan principal':a.principal,'Monthly EMI':a.emi,'Interest':a.interest,'Total repayment':a.repayment,'Upfront':a.upfront,'Financing cost (interest & fees incl. charges)':a.interest+n('fee')+n('charges'),'All-in payment':a.cost})+'<!--charts-->'+link('test-drive','Finance enquiry','button',(build&&v===chosen&&total(build)===n('price')?query(build):'?id='+v.id)+'&emi='+a.emi+'&price='+n('price')+'&months='+n('months')+'&rate='+n('rate')+'&down='+n('down')+'&charges='+n('charges')+'&fee='+n('fee'))+chart('Principal vs interest',[['Principal',a.principal],['Interest',a.interest]])+chart('Outstanding by month',a.schedule.map(r=>[r[0],r[4]]))+'<details><summary>Monthly amortization</summary><div class="scroll" tabindex="0" role="region" aria-label="Loan schedule"><table><caption>Monthly instalments ₹</caption><tr><th>Month</th><th>Payment</th><th>Principal</th><th>Interest</th><th>Balance</th></tr>'+map(a.schedule,r=>'<tr>'+map(r,(x,i)=>'<td>'+(i?money(x):x)+'</td>')+'</tr>')+'</table></div></details>'
 })
}

// Ownership and exchange scenarios
function ownership(){
 let types=['Petrol','Diesel','Hybrid','Electric','Plug-in hybrid']
 app.innerHTML='<p>Editable fictional assumptions in rupees. No guaranteed resale or servicing costs.</p>'+calculators(sel('type','Energy scenario',types,chosen.fuel)+num('price','Purchase ₹',chosen.price)+num('km','Annual km',12000,1,300000)+num('years','Years',5,1,30)+num('litre','Fuel ₹/L',100,0,500,.01)+num('unit','Electricity ₹/kWh',9,0,500,.01)+num('fe','km/l',chosen.battery?16:chosen.efficiency,.1,100,.1)+num('ee','km/kWh',6,.1,100,.1)+num('fs','Plug-in fuel %',50,0,100)+num('es','Plug-in electric %',50,0,100)+num('maintenance','Annual maintenance ₹',15000)+num('insurance','Annual insurance ₹',25000)+num('other','Other annual ₹',0)+num('resale','Resale ₹',Math.round(chosen.price*.5))+num('interest','Total financing interest ₹',0),'Cost of ownership')+'<section id="exchange"></section>'
 $('#vehicle').oninput=()=>{let v=car(val('vehicle'));$('#type').value=v.fuel;$('#resale').value=v.price/2;$(v.battery?'#ee':'#fe').value=v.efficiency}
 calculate(()=>{
 let type=val('type'),plug=type===types[4],ev=type==='Electric'
 for(let k of ['fs','es','litre','fe','unit','ee'])$('#'+k).disabled=!plug&&(['fs','es'].includes(k)||(['litre','fe'].includes(k)===ev))
 $('#fs').setCustomValidity(plug&&n('fs')+n('es')!==100?'Shares must total 100%':'')
 $('#resale').max=n('price')
 if(!$('form').checkValidity())return ''
 const y=n('years'),km=n('km'),fuelShare=BigInt(plug?n('fs'):ev?0:100)
 // Tariffs in paise, efficiency in tenths. Ignore inactive inputs.
 const scaled=(k,f)=>BigInt(Math.round(n(k)*f))
 const fe=fuelShare?scaled('fe',10):1n, ee=fuelShare<100n?scaled('ee',10):1n
 const fuel=fuelShare?scaled('litre',100)*fuelShare*ee:0n
 const electricity=fuelShare<100n?scaled('unit',100)*(100n-fuelShare)*fe:0n
 const energy=rounded(BigInt(km)*(fuel+electricity),10n*fe*ee)/100
 let dep=n('price')-n('resale'),annual=energy+n('maintenance')+n('insurance')+n('other'),cost=dep+y*annual+n('interest'),years=Array.from({length:y},(_,i)=>i+1)
 return '<h3>'+name(car(val('vehicle')))+' · '+type+' · '+y+' years</h3>'+rows({'Annual energy':energy,'Monthly energy':energy/12,'Energy / km':energy/km,'Maintenance':y*n('maintenance'),'Insurance':y*n('insurance'),'Operating expenses':annual*y,'Depreciation':dep,'Interest':n('interest'),'Total ownership':cost,'Monthly average':cost/y/12,'Total / km':cost/y/km})+'<!--charts-->'+chart('Annual energy',years.map(i=>[i,energy]))+chart('Cumulative cost · linear depreciation and interest',years.map(i=>[i,cost*i/y]))+chart('Breakdown',[['Operating',annual*y],['Depreciation',dep],['Interest',n('interest')]])+chart('Cost per km',[['Energy',energy/km],['Overall',cost/y/km]])
 })
 exchange()
}
function exchange(){
 $('#exchange').innerHTML='<h2>Exchange estimate</h2><p>Illustrative only, no appraisal or offer. Retain 85% per year. Adjust remaining value for kilometres above or below 12,000/year (±20% cap), condition, owners and service records. Range ±10%.</p><form class="fields panel">'+num('original','Original price ₹',700000)+num('age','Age in years',4,0,60)+num('odo','Odometer km',45000,0,2000000)+sel('condition','Condition',['Good','Excellent','Fair','Poor'])+sel('owners','Ownership',['First','Second','Third or more'])+sel('history','Service records',['Complete','Partial','Missing'])+'</form><div id="valuation" aria-live="polite"></div>'
 let form=$('#exchange form');form.onsubmit=e=>e.preventDefault()
 form.oninput=()=>{
 if(!form.checkValidity()||!$('#price').checkValidity())return $('#valuation').textContent='Check exchange inputs.'
 const p=n('original'),age=BigInt(n('age')),b=rounded(BigInt(p)*85n**age,100n**age)
 const adjust=(factor,base=100)=>rounded(BigInt(b)*BigInt(factor),BigInt(base))
 const m=adjust(Math.max(-100000,Math.min(100000,12000*n('age')-n('odo'))),500000)
 const c=adjust([0,5,-10,-25][$('#condition').selectedIndex])
 const o=adjust(-5*$('#owners').selectedIndex),s=adjust(-5*$('#history').selectedIndex)
 const x=Math.max(0,Math.min(p,b+m+c+o+s))
 $('#valuation').innerHTML=rows({'Base depreciation':p-b,'Mileage':m,'Condition':c,'Ownership':o,'Service':s})+'<h3>'+money(rounded(BigInt(x)*9n,10n))+' – '+money(Math.min(p,rounded(BigInt(x)*11n,10n)))+'</h3>'+link('finance','Apply '+money(Math.min(x,n('price')))+' toward down payment','red','?id='+val('vehicle')+'&credit='+x+'&purchase='+n('price'))
 };form.oninput();$('form').addEventListener('input',()=>form.oninput())
}

// Gallery and lightbox
function gallery(){
 app.innerHTML='<p>Generated concepts. These scenes do not depict actual premises.</p>'+sel('category','Gallery category',unique(photos.map(g=>g.category)),'',true)+'<div class="masonry"></div>'
 let a,i,start
 function render(){a=photos.filter(g=>!val('category')||g.category===val('category'));$('.masonry').innerHTML=map(a,(g,j)=>'<article>'+btn('open:'+j,pic(g.image,g.name))+fav(g.id)+'</article>');sync()}
 $('#category').onchange=render;render()
 function show(j){i=(j+a.length)%a.length;let g=a[i];modal(g.category+' · '+(i+1)+' / '+a.length,pic(g.image,g.name)+btn('move:-1','← Previous')+btn('move:1','Next →')+fav(g.id),'light');sync()}
 on('open',j=>show(+j));on('move',d=>show(i+Number(d)))
 dialog.onkeydown=e=>{if(dialog.className==='light'&&['ArrowRight','ArrowLeft'].includes(e.key))show(i+(e.key==='ArrowRight'?1:-1))}
 dialog.addEventListener('touchstart',e=>start=e.touches[0].clientX,{passive:true})
 dialog.addEventListener('touchend',e=>{let d=start-e.changedTouches[0].clientX;if(dialog.className==='light'&&Math.abs(d)>45)show(i+Math.sign(d))})
 let idx=a.findIndex(g=>g.id===params.get('id'));if(idx>=0)show(idx)
}

// IST appointment validation and local email drafts
function ist(){
 let parts=Object.fromEntries(new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Kolkata',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).formatToParts(new Date()).map(x=>[x.type,x.value]))
 return parts.year+'-'+parts.month+'-'+parts.day+'T'+parts.hour+':'+parts.minute
}
function enquiry(){
 const kinds=['Test drive','New vehicle purchase','Configured vehicle purchase','Finance enquiry','Exchange enquiry','General showroom enquiry']
 const fields=['emi','price','months','rate','down','charges','fee']
 const estimate=fields.map(k=>params.get(k))
 const [emi,price,months,rate,down,charges,fee]=estimate.map(Number)
 const has=estimate.every(v=>/^\d{1,10}(\.\d{1,2})?$/.test(v))&&car(params.get('id'))&&
   [price,down,charges,fee].every(v=>Number.isInteger(v)&&v<=1e8)&&
   Number.isInteger(months)&&months>=1&&months<=240&&rate<=60&&down<=price+charges&&
   (!build||total(build)===price)&&loan(price,down,fee,charges,rate,months).emi===emi
 const financeText=has?'Illustrative EMI ₹'+emi+' on price ₹'+price+' · '+months+' months at '+rate+'% · Down ₹'+down+' · Financed charges ₹'+charges+' · Upfront fee ₹'+fee:''
 app.innerHTML='<p>Ravet, Pune · Demo consultations daily 10:00–18:00 IST. No reservations. Non-deliverable address showroom@example.invalid. Please omit sensitive information and documents.</p><form class="fields panel" autocomplete="off">'+sel('kind','Enquiry type',kinds,kinds[has?3:build?2:0])+field('customer','Full name','required minlength="2" maxlength="70" pattern=".*\\S.*"')+field('email','Email','type="email" required maxlength="100" pattern=".+@.+[.].+"')+field('phone','Indian mobile (10 digits)','type="tel" required pattern="[6-9][0-9]{9}" maxlength="10"')+model()+'<div id="versions"></div>'+field('date','Consultation date','type="date" required min="'+ist().slice(0,10)+'"')+field('time','Preferred time IST','type="time" min="10:00" max="18:00" required')+num('budget','Illustrative budget ₹',has?Number(estimate[1]):build?total(build):chosen.price)+'<label>Configuration & finance<textarea id="summary" name="summary" readonly></textarea></label><label>Additional requirements<textarea name="notes" maxlength="500"></textarea></label><button class="red">Prepare email draft</button></form><div id="draft" role="status"></div>'
 let form=$('form')
 function versions(){$('#versions').innerHTML=sel('variant','Selected variant',variants.filter(t=>t.vehicle===val('vehicle')),build?.variant)}
 function update(){
 let same=val('vehicle')===chosen.id,configured=same&&build?.variant===val('variant')
 $('#summary').value=[configured?summary(build):'',same&&(build?configured:val('variant')===chosen.variants[0])?financeText:''].filter(Boolean).join(' / ')
 $('#kind').setCustomValidity(val('kind')===kinds[2]&&!configured?'Start from the configurator for a configured purchase.':'')
 const now=ist();$('#date').min=now.slice(0,10)
 $('#time').setCustomValidity(val('date')&&val('time')&&val('date')+'T'+val('time')<=now?'Choose a future time in India.':'')
 $('#draft').replaceChildren()
 }
 versions();update();$('#vehicle').oninput=()=>{versions();$('#budget').value=car(val('vehicle')).price};form.oninput=update
 form.onsubmit=e=>{e.preventDefault();update();if(!form.reportValidity())return
 let body=[...new FormData(form)].map(([k,v])=>k+' — '+(k==='vehicle'?name(car(v)):k==='variant'?find(variants,v).name:v)).join('\r\n')
 let a=document.createElement('a');a.href='mailto:showroom@example.invalid?subject='+encodeURIComponent(val('kind'))+'&body='+encodeURIComponent(body);a.onclick=e=>{if(val('date')+'T'+val('time')<=ist()){e.preventDefault();update();form.reportValidity()}};a.textContent='Open draft in email app';a.className='button';$('#draft').append(a,' Nothing sent or confirmed.')}
}

// Page initialisation
if(page!=='index')app.insertAdjacentHTML('beforebegin','<p class="demo">Demonstration only · Fictional vehicles, prices, specifications, people and rates. Images are illustrative.</p>')
switch(page){
 case 'index':home();break
 case 'about':app.innerHTML='<div class="grid"><div><h2>Ravet, Pune</h2><p>Saurabh Motors is a concept multi-brand showroom built around one idea — give drivers space to explore. Start with how you travel, compare complete ownership costs and tailor a vehicle to your everyday life.</p>'+link('vehicle-finder','Find your car','red')+'</div>'+pic('g0','Concept showroom')+'</div><h2>Fictional showroom team</h2><div class="grid">'+map(staff,s=>'<div class="panel"><h3>'+s.name+'</h3>'+s.role+'</div>')+'</div><h2>Fictional customer stories</h2><div class="grid">'+map(reviews,r=>'<blockquote>'+r.quote+' — '+r.name+'</blockquote>')+'</div>';break
 case 'configurator':configurator();break
 case 'vehicle-finder':finder();break
 case 'finance':finance();break
 case 'ownership-cost':ownership();break
 case 'gallery':gallery();break
 case 'test-drive':enquiry();break
 default:catalogue()
}
sync()

