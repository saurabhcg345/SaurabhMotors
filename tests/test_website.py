"""Run from the checkout with python tests/test_website.py."""
from pathlib import Path
import json, sys, threading, os, subprocess, shutil, re, traceback, hashlib
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from urllib.parse import unquote, urlsplit
from datetime import datetime, timedelta, timezone
from decimal import Decimal as D, ROUND_HALF_UP
root=Path(__file__).resolve().parents[1]
os.chdir(root)
sys.path.insert(0,str(root/'.qa'))
from playwright.sync_api import sync_playwright
pages='index about vehicles hatchbacks sedans suvs electric luxury configurator vehicle-finder finance ownership-cost gallery test-drive'.split()
widths=[320,375,425,768,1024,1440,1920]
results=[]
def test(label,func):
 try:
  func()
  results.append(('PASS',label))
 except Exception:
  traceback.print_exc()
  results.append(('FAIL',label))
 print(*results[-1],flush=True)
def skip(label):
 results.append(('SKIP',label))
 print(*results[-1])
def dataset(name):
 return json.loads(Path('assets/data/'+name+'.json').read_text())
cars=dataset('vehicles')
def integrity():
 assert set(pages)=={p.stem for p in root.glob('*.html')}
 for k,size in zip('vehicles variants colours trims accessories finance-scenarios gallery staff testimonials'.split(),[80,240,12,12,40,12,20,6,12]):
  a=dataset(k)
  assert len(a)==len({x['id'] for x in a})==size
 assert all(len(set(x['accessories']))==len(x['accessories']) for x in dataset('variants'))
 assert len({v['manufacturer'] for v in cars})==6
 assert len({v['model'] for v in cars})==80
 for cat in pages[3:8]:assert sum(v['category'].lower()==cat for v in cars)==16
 def ids(k):return {x['id'] for x in dataset(k)}
 for v in cars:
  a=[x for x in dataset('variants') if x['vehicle']==v['id']]
  assert len(a)==3 and [x['id'] for x in a]==v['variants']
  assert set(v['colours'])<=ids('colours') and set(v['trims'])<=ids('trims')
  for x in a:
   assert set(x['trims'])<=set(v['trims']) and set(x['accessories'])<=ids('accessories')
  assert (v['engine'] is None)==bool(v['battery'])
  if v['battery']: assert v['range']==v['battery']*v['efficiency']
  assert v['powertrain']=={'Hybrid':'Full hybrid','Petrol':'Combustion','Diesel':'Combustion','Electric':'BEV'}[v['fuel']]
  assert v['body']=={'Hatchbacks':'Hatchback','Sedans':'Sedan','SUVs':'SUV','Electric':'SUV','Luxury':'Coupe'}[v['category']]
  assert all(v[k]>0 for k in ('power','torque','clearance','boot','efficiency','price','seats'))
  assert (v['battery'] and v['charging'] and v['fuel']=='Electric' and v['transmission']=='Automatic') or (v['engine'] and v['fuel']!='Electric' and all(v[k] is None for k in ('charging','battery','range')))
  assert len({t['equipment'] for t in a})==3
  assert set().union(*(set(t['trims']) for t in a))==set(v['trims'])
  assert all(t['price']>=0 and t['accessories'] and t['trims'] for t in a)
  length,width,height=map(int,v['dimensions'].split(' × '))
  assert length>width>height>v['clearance']
 images=list(Path('assets/images').glob('*.webp'))
 assert {x.stem for x in images}=={'hero','mobile'}|{v[k] for v in cars for k in ('exterior','interior')}|{x['image'] for x in dataset('gallery')}
 assert len({hashlib.sha256(x.read_bytes()).digest() for x in images})==182
 assert {x.stem:hashlib.sha256(x.read_bytes()).hexdigest() for x in images}==json.loads(Path('docs/image-hashes.json').read_text())
 print('image bytes',sum(x.stat().st_size for x in images))
 for path in [*root.glob('*.html'),*Path('assets').rglob('*')]:
  if path.suffix in ['.js','.json','.css','.html']:
   assert not re.search(r'https?://|AKIA[A-Z0-9]{16}|BEGIN .*PRIVATE KEY|sk-[a-zA-Z0-9]{24}',path.read_text(encoding='utf-8-sig'))
 if shutil.which('node'):
  for path in Path('assets/js').glob('*.js'):subprocess.run(['node','--input-type=module','--check'],input=path.read_bytes(),check=True)
test('project integrity',integrity)
class Server(SimpleHTTPRequestHandler):
 def log_message(self,*args):pass
 def translate_path(self,path):
  return super().translate_path(path.removeprefix('/SaurabhMotors'))
server=ThreadingHTTPServer(('127.0.0.1',0),Server)
threading.Thread(target=server.serve_forever,daemon=True).start()
url='http://127.0.0.1:%s/SaurabhMotors/'%server.server_port
axe=Path('.qa/node_modules/axe-core/axe.min.js')
def suite(browser,engine):
 print(engine,browser.version,flush=True)
 context=browser.new_context()
 p=context.new_page()
 errors=[]
 p.on('pageerror',lambda e:errors.append(str(e)))
 p.on('console',lambda e:errors.append(e.text) if e.type=='error' else None)
 p.on('response',lambda r:errors.append(r.url) if r.status>=400 or not r.url.startswith(url) else None)
 p.set_default_timeout(4500)
 def go(k,q=''):
  p.goto(url+k+'.html'+q)
  p.wait_for_selector('#app > *')
 def act(k):p.locator('[data-act="'+k+'"]').first.click()
 def setval(k,x):p.fill('#'+k,str(x))
 def select(k,x):p.select_option('#'+k,str(x))
 def txt(s):return p.locator(s).first.inner_text()
 def check():assert not errors,errors[:4]
 def layout():
  problems=[];scans=[]
  for k in pages:
   go(k)
   if k in pages[3:8]:assert '16 vehicles' in txt('#results')
   for href in p.eval_on_selector_all('a[href]','els=>els.map(e=>e.href)'):
    assert href.startswith(url) and Path(urlsplit(href).path.split('/')[-1]).is_file(),href
   for w in widths:
    p.set_viewport_size(dict(width=w,height=900))
    if w==320 and k=='index':
     act('menu');assert p.locator('header nav').is_visible();act('menu')
    if p.evaluate('document.documentElement.scrollWidth>innerWidth || document.querySelector("header").scrollWidth>innerWidth'):problems.append((k,w))
   if axe.exists():
    p.add_script_tag(path=str(axe.resolve()))
    violations=p.evaluate("async()=> (await axe.run({runOnly:['wcag2a','wcag2aa','wcag21a','wcag21aa']})).violations.map(v=>[v.id,v.nodes[0].target])")
    if violations:scans.append((k,violations))
  print('layout issues',problems,'axe',scans[:6],flush=True)
  assert not problems and not scans
  check()
 def catalog():
  go('vehicles','?page=-1&fuel=invalid&max=-99')
  assert '80 vehicles' in txt('#results')
  act('page:2');assert 'page=2' in p.url
  setval('q','zzz');assert 'No matches' in txt('#results')
  act('reset')
  for key,value in [('q','navigation'),('min',2000000),('max',1000000),('eff',18),('electricEff',5),('range',350),('fuel','Electric'),('powertrain','BEV'),('color','c3'),('body','SUV'),('seats',7),('transmission','Manual')]:
   (setval if key in ['q','min','max','eff','electricEff','range'] else select)(key,value)
   assert 0<int(txt('#results h2').split()[0])<80,key
   act('reset')
  for i in range(7):p.select_option('#sort',index=i)
  assert 'Electric' in txt('article')
  select('sort','Highest price');assert 'Vanta 25' in txt('article')
  select('sort','Lowest price');assert 'Lyra 10' in txt('article')
  act('reset');p.locator('article button.red').first.click();assert 'N/A' in txt('dialog');p.keyboard.press('Escape')
  for i in range(4):p.locator('article [data-act^="cmp:"]').nth(i).click()
  go('suvs');assert '16 vehicles' in txt('#results')
  act('compare');assert p.locator('dialog thead th').count()==4
  act('resetCmp');p.keyboard.press('Escape')
  act('fav:v32');p.reload();act('saved');assert 'Ridge' in txt('dialog')
 def config():
  go('configurator','?build=%7Bbad')
  select('variant','v0-1');select('color','c1');select('trim','t2')
  p.locator('details').first.locator('summary').click()
  box=p.locator('#equipment input').first
  box.check();box.uncheck();box.check()
  assert '6,76,070' in txt('#bill'),txt('#bill')
  act('save');act('save')
  assert p.locator('#builds p').count()==1
  other=context.new_page();other.goto(url+'configurator.html');other.wait_for_selector('#builds a')
  act('delete:0');other.wait_for_selector('#builds a',state='detached');other.close()
  act('save');p.reload();p.click('#builds a');p.wait_for_selector('#bill strong')
  assert p.input_value('#variant')=='v0-1'
  p.click('#bill a:last-child');p.wait_for_selector('#summary')
  assert 'Plus' in p.input_value('#summary')
  for patch in [{'items':['a0','a0']},{'variant':'v2-1'},{'color':'c11'},{'trim':'t11'},{'items':['a0']}]:
   data=dict(id='v0',variant='v0-0',color='c0',trim='t0',items=[]);data.update(patch)
   p.evaluate("s=>localStorage.setItem('sm.build',JSON.stringify([s]))",json.dumps(data))
   go('configurator');assert not p.locator('#builds a').count()
  p.evaluate("localStorage.setItem('sm.fav','{')");p.reload();act('saved');assert 'No favourites' in txt('dialog')
 def finder():
  go('vehicle-finder')
  def search():p.click('form button')
  initial=txt('#matches');search();assert initial==txt('#matches')
  setval('budget',0);search();assert 'No matches' in txt('#matches')
  setval('budget',2000000);setval('seats',7);select('powertrain','BEV');search();assert 'No matches' in txt('#matches')
  setval('seats',5);select('plug','No');setval('features','navigation');search()
  ids=p.eval_on_selector_all('article .heart','els=>els.map(e=>+e.dataset.act.slice(5))')
  assert ids and all(cars[i]['price']<=2000000 and cars[i]['seats']>=5 and cars[i]['battery'] for i in ids)
  assert 'Features' in txt('article')
  setval('budget',-1);assert not p.evaluate("document.querySelector('form').checkValidity()")
 def amounts(s='#out'):
  return [D(re.sub('[^0-9.-]','',x)) for x in p.locator(s+' .row strong').all_text_contents()]
 def finance():
  go('finance')
  for k,v in dict(price=900000,down=100000,charges=10000,fee=2000,rate=9,months=60).items():setval(k,v)
  r=D('0.0075');b=D(810000);round2=lambda x:x.quantize(D('.01'),rounding=ROUND_HALF_UP)
  emi=round2(b*r*(1+r)**60/((1+r)**60-1));interest=0
  expected=[]
  for i in range(60):
   cost=round2(b*r);interest+=cost;paid=emi-cost if i<59 else b;b-=paid
   expected.append([cost+paid,paid,cost,b])
  assert amounts()==[810000,emi,interest,810000+interest,102000,interest+12000,912000+interest],amounts()
  schedule=p.eval_on_selector_all('#out .scroll td',"els=>els.map(e=>e.textContent)")
  assert [[D(x[1:].replace(',','')) for x in schedule[i+1:i+5]] for i in range(0,300,5)]==expected
  act('add');setval('rate',0);assert amounts()[1:3]==[13500,0];act('add')
  setval('down',910000);assert amounts()[:3]==[0]*3;act('add');act('add');assert p.locator('#scenarios .panel').count()==3
  setval('down',910001);assert not amounts()
  setval('down',0);setval('months',0);assert not amounts()
  setval('months',60);p.click('#out a');p.wait_for_selector('#summary');assert 'EMI' in p.input_value('#summary')
 def ownership():
  go('ownership-cost')
  for k,v in dict(price=1000000,resale=450000,interest=50000,fe=15).items():setval(k,v)
  for kind,annual in zip(['Petrol','Diesel','Hybrid','Electric','Plug-in hybrid'],[80000,80000,80000,18000,49000]):
   select('type',kind);a=amounts();total=600000+5*(40000+annual)
   assert a[0]==annual and a[6:9]==[550000,50000,total] and abs(float(a[-1])-total/60000)<.006,a
   act('add')
  assert p.locator('#scenarios .panel').count()==3
  setval('fs',49);assert not amounts();setval('fs',50);setval('resale',1000001);assert not amounts()
  setval('resale',450000)
  b=round(700000*.85**4)
  assert amounts('#valuation')[:2]==[700000-b,round(b*.006)]
  setval('odo',300000);select('condition','Poor');a=amounts('#valuation');assert a[1]<0 and a[2]<0
  low,high=[int(x.strip().replace(',','').replace('₹','')) for x in txt('#valuation h3').split('–')]
  p.click('#valuation a');p.wait_for_selector('#down');assert 0<=low<=int(p.input_value('#down'))<=high
 # Batch field entry, then exercise the actual input handler and rendered results.
 def batch(values,target):
  p.evaluate("""([values,target])=>{
   for(const [key,value] of Object.entries(values)) document.getElementById(key).value=value
   document.getElementById(target).dispatchEvent(new Event('input',{bubbles:true}))
  }""",[values,target])
 def cases(label,inputs,verify):
  failures=[]
  for data in inputs:
   try:verify(*data)
   except Exception:
    failures.append((data,traceback.format_exc()[-600:]))
  print(engine,label,'combinations',len(inputs)-len(failures),'passed',len(failures),'failed',flush=True)
  assert not failures,failures[:3]
 def cents(x):return D(x).quantize(D('.01'),rounding=ROUND_HALF_UP)
 def loans():
  from decimal import localcontext
  go('finance')
  def verify(price,down,rate,months,fee,charges):
   batch(dict(price=price,down=down,rate=rate,months=months,fee=fee,charges=charges),'price')
   principal=D(price+charges-down)
   rate=D(str(rate))/1200
   # Present value of the unit payment stream, independent of the JS growth formula.
   annuity=sum((1+rate)**(-i) for i in range(1,months+1))
   payment=cents(principal/annuity) if months>1 else cents(principal*(1+rate))
   actual=p.eval_on_selector_all('#out .scroll tr','els=>els.slice(1).map(r=>Array.from(r.cells,c=>c.textContent))')
   assert len(actual)==months
   balance=principal
   interest=paid=0
   for i,row in enumerate(actual,1):
    charge=cents(balance*rate)
    debt=balance if i==months else min(balance,max(0,payment-charge))
    balance-=debt
    expected=[i,charge+debt,debt,charge,balance]
    observed=[D(re.sub('[^0-9.-]','',v)) for v in row]
    assert observed==expected,(observed,expected)
    paid+=observed[1];interest+=observed[3]
   upfront=down+fee
   assert balance==0 and paid-interest==principal
   assert amounts()==[principal,payment,interest,paid,upfront,interest+fee+charges,price+fee+charges+interest],amounts()
  with localcontext() as ctx:
   ctx.prec=70
   inputs=[(825001,125000,r,m,1299,2401) for r in (0,.01,8.75,60) for m in (1,7,60,240)]
   inputs.extend([(0,0,0,1,0,0),(1000,1500,12,24,200,500),(1,0,6,1,0,0),
                  (1,0,0,240,0,0),(100000000,0,60,240,100000000,100000000),
                  (600000,0,7.25,36,0,0),(600000,0,7.25,36,5000,0),(600000,0,7.25,36,0,5000)])
   cases('loan',inputs,verify)
  for key,bad in [('rate',-1),('rate',60.01),('months',241),('months',1.5),('fee',-1),('charges',-1),('price',100000001)]:
   old=p.input_value('#'+key);setval(key,bad);assert not amounts();setval(key,old)
  select('example','f3');assert p.input_value('#price')=='1200000'
  p.click('#out a');p.wait_for_selector('#summary');assert 'Financed charges' in p.input_value('#summary')
  select('variant','v0-1');assert 'EMI' not in p.input_value('#summary')
  go('test-drive','?id=v0&emi=999&price=100&months=1&rate=0&down=0&fee=0&charges=0')
  assert not p.input_value('#summary')
 def costs():
  go('ownership-cost')
  def verify(kind,share,km,years,resale,interest,litre,fe,unit,ee):
   batch(dict(type=kind,fs=share,es=100-share,km=km,years=years,price=900000,resale=resale,
              interest=interest,litre=litre,fe=fe,unit=unit,ee=ee,other=127),'type')
   fuel_km=D(km)*share/100
   annual=cents(fuel_km/D(str(fe))*D(str(litre))+(km-fuel_km)/D(str(ee))*D(str(unit)))
   op=(annual+40127)*years
   dep=900000-resale
   total=op+dep+interest
   expected=[annual,cents(annual/12),cents(annual/km),15000*years,25000*years,
             op,dep,interest,total,cents(total/(12*years)),cents(total/(years*km))]
   assert amounts()==expected,(amounts(),expected)
  kinds=[('Petrol',100),('Diesel',100),('Hybrid',100),('Electric',0)]+[('Plug-in hybrid',f) for f in (0,1,33,50,99,100)]
  inputs=[(k,f,*params) for k,f in kinds for params in [
    (1,1,900000,0,1.13,2,1.13,2),(13791,7,400001,12345,103.27,17.3,8.63,6.7),
    (300000,30,0,90000,500,.1,500,.1)]]
  cases('ownership',inputs,verify)
  for fs,es in [(20,79),(80,21),(-1,101),('',100)]:
   batch(dict(fs=fs,es=es),'fs');assert not amounts()
 def exchanges():
  go('ownership-cost')
  def whole(x):return int(D(x).quantize(D('1'),rounding=ROUND_HALF_UP))
  def verify(price,age,km,condition,owners,history):
   batch(dict(original=price,age=age,odo=km,condition=condition,owners=owners,history=history),'odo')
   b=whole(price*D('0.85')**age)
   mileage=max(-100000,min(100000,age*12000-km))
   adjustments=[whole(D(b)*mileage/500000),whole(D(b)*dict(Good=0,Excellent=5,Fair=-10,Poor=-25)[condition]/100),
                -whole(D(b)*['First','Second','Third or more'].index(owners)/20),
                -whole(D(b)*['Complete','Partial','Missing'].index(history)/20)]
   assert amounts('#valuation')==[price-b,*adjustments],amounts('#valuation')
   value=max(0,min(price,b+sum(adjustments)))
   low,high=[int(x.strip().replace(',','').replace('₹','')) for x in txt('#valuation h3').split('–')]
   assert (low,high)==(whole(D(value)*9/10),min(price,whole(D(value)*11/10)))
   assert 0<=low<=value<=high<=price
   from urllib.parse import parse_qs
   query=parse_qs(urlsplit(p.get_attribute('#valuation a','href')).query)
   assert int(query['credit'][0])==value
  inputs=[(*base,*profile) for base in [(0,0,0),(100010,0,0),(800000,4,48000),(600000,12,0),(100000000,60,2000000)]
          for profile in [('Good','First','Complete'),('Excellent','First','Complete'),('Fair','Second','Partial'),('Poor','Third or more','Missing')]]
  cases('exchange',inputs,verify)
 def relationships():
  # Exercise a fully populated build for every compatible model / variant pair.
  go('configurator')
  data={k:{x['id']:x for x in dataset(k)} for k in ['vehicles','colours','trims','accessories']}
  builds=[];expected=[]
  for t in dataset('variants'):
   v=data['vehicles'][t['vehicle']]
   c=v['colours'][-1];trim=t['trims'][-1]
   builds.append(json.dumps(dict(id=v['id'],variant=t['id'],color=c,trim=trim,items=t['accessories'])))
   expected.append(v['price']+t['price']+data['colours'][c]['price']+data['trims'][trim]['price']+
                   sum(data['accessories'][a]['price'] for a in t['accessories']))
  for start in range(0,len(builds),80):
   p.evaluate("items=>localStorage.setItem('sm.build',JSON.stringify(items))",builds[start:start+80])
   p.reload();p.wait_for_selector('#builds a')
   prices=[int(s.split('₹')[-1].replace(',','')) for s in p.locator('#builds a').all_text_contents()]
   assert prices==expected[start:start+80]
  p.evaluate("localStorage.removeItem('sm.build')")
  for ids in [['v0','v48','v64'],['v1','v18','v33']]:
   p.evaluate("a=>localStorage.setItem('sm.cmp',JSON.stringify(a))",ids)
   act('compare')
   rows=p.eval_on_selector_all('dialog tbody tr','rs=>rs.map(r=>Array.from(r.cells,c=>c.textContent))')
   keys='price year category body powertrain fuel transmission engine power torque seats boot dimensions clearance efficiency battery range charging comfort technology safety warranty quantity'.split()
   assert len(rows)==len(keys)
   for row,key in zip(rows,keys):
    values=[]
    for vid in ids:
     v=data['vehicles'][vid];value=v[key]
     values.append('N/A' if value is None else str(value)+((' km/kWh' if v['battery'] else ' km/l') if key=='efficiency' else ''))
    assert row[1:]==values and row[0].startswith('≠')==(len(set(values))>1),(key,row,values)
   act('resetCmp');p.keyboard.press('Escape')
  go('vehicle-finder')
  for limit in [0,594999,595000,595001,995000,1550000,100000000]:
   setval('budget',limit);p.click('form button')
   matches=p.eval_on_selector_all('#matches .heart','els=>els.map(e=>e.dataset.act.slice(4))')
   assert bool(matches)==(limit>=595000)
   assert all(data['vehicles'][vid]['price']<=limit for vid in matches)


 def gallery():
  go('gallery');assert p.locator('article').count()==20
  select('category','Electric mobility');assert p.locator('article').count()==4
  act('open:0');p.keyboard.press('ArrowRight');assert '2 / 4' in txt('dialog')
  p.evaluate("""()=>{let d=document.querySelector('dialog');for(let [type,clientX] of [['touchstart',190],['touchend',20]])d.dispatchEvent(new TouchEvent(type,{touches:[new Touch({identifier:1,target:d,clientX})],changedTouches:[new Touch({identifier:1,target:d,clientX})]}))}""")
  assert '3 / 4' in txt('dialog'),txt('dialog');p.locator('dialog .heart').click();assert p.locator('dialog .heart').get_attribute('aria-pressed')=='true';p.keyboard.press('Escape');assert not p.locator('dialog').is_visible()
  assert p.evaluate('document.activeElement.dataset.act')=='open:0'
 def enquiry():
  go('test-drive')
  valid=lambda:p.evaluate("document.querySelector('form').checkValidity()")
  assert not valid()
  p.clock.set_fixed_time(datetime(2027,2,1,7,30,tzinfo=timezone.utc))
  for k,v in dict(customer='QA & Guest',email='qa@example.com',phone='9876543210',date='2027-02-01',time='12:59').items():setval(k,v)
  assert not valid();setval('time','13:01');assert valid()
  for k,v in [('time','18:01'),('time','09:59'),('date','2027-01-31'),('email','bad'),('phone','1234567890')]:
   old=p.input_value('#'+k);setval(k,v);assert not valid();setval(k,old)
  p.click('form button');assert 'QA%20%26%20Guest' in p.get_attribute('#draft a','href')
  assert not any(token in p.evaluate('JSON.stringify([localStorage,sessionStorage])') for token in ['Guest','qa@example.com','9876543210'])
  p.clock.set_fixed_time(datetime(2027,2,1,7,31,tzinfo=timezone.utc))
  p.click('#draft a');assert not p.locator('#draft a').count()
  setval('date','2027-02-02')
  for time in ['10:00','18:00']:
   setval('time',time);assert valid()
  p.clock.set_fixed_time(datetime(2027,2,2,18,30,tzinfo=timezone.utc))
  setval('time','10:01');assert not valid()
 if not axe.exists():skip(engine+' axe dependency missing')
 for f in [layout,catalog,config,finder,finance,ownership,loans,costs,exchanges,relationships,gallery,enquiry,check]:
  test(engine+' '+f.__name__,f)
 context.close()
with sync_playwright() as pw:
 for k in ['chrome','msedge','chromium','firefox','webkit']:
  driver=pw.chromium if k in ['chrome','msedge'] else getattr(pw,k)
  if k not in ['chrome','msedge'] and not Path(driver.executable_path).exists():
   skip(k+' unavailable');continue
  try:b=driver.launch(**({'channel':k} if k in ['chrome','msedge'] else {}))
  except Exception as ex:
   if 'not found' in str(ex) or "doesn't exist" in str(ex):skip(k+' unavailable');continue
   raise
  suite(b,k);b.close()
server.shutdown()
print({s:sum(x==s for x,_ in results) for s in ['PASS','FAIL','SKIP']})
sys.exit(int(any(s=='FAIL' for s,_ in results)))

