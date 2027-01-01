#!/usr/bin/env python3
"""Проверка машины в настоящем гараже: ключи, меню, клики, рентген, разборка. python3 cars/trafic/tools/check.py [id] [папка_снимков]"""
import json,struct,sys,subprocess,time,os
from playwright.sync_api import sync_playwright
ID=sys.argv[1] if len(sys.argv)>1 else 'trafic';OUT=sys.argv[2] if len(sys.argv)>2 else '/tmp';D=f'cars/{ID}/';bad=[]
def ok(n,c,x=''):
  print(('OK   ' if c else 'ОШИБКА ')+n,x,flush=True)
  if not c:bad.append(n)
b=open(D+'full.glb','rb').read();n=struct.unpack('<I',b[12:16])[0];g=json.loads(b[20:20+n]);r=g['nodes'][g['scenes'][0]['nodes'][0]]
names=[g['nodes'][c]['name'] for c in r['children']];S=set(names);tech={g['nodes'][c]['name'] for c in r['children'] if g['nodes'][c].get('extras',{}).get('anchor')}
m=json.load(open(D+'menu.json'));nums=[x for br in m['branches'] for row in br[1] for x in row[2]]
real=S-tech
ok('имя сцены не совпадает с корнем',g['scenes'][0].get('name')!=r['name'])
ok('имена деталей в модели не повторяются',len(S)==len(names),len(names))
ok('узел kuzov есть и стоит первым',names[0]=='kuzov')
seen=set();o=True
for c in r['children']:
  p=g['nodes'][c].get('extras',{}).get('parent');o&=(not p or p in seen);seen.add(g['nodes'][c]['name'])
ok('родитель каждой детали существует и идёт раньше',o)
ok('номера позиций в меню не повторяются',len(nums)==len(set(nums)),len(nums))
V={m['map'].get(str(x)) for x in nums}
ok('каждая строка меню ведёт на деталь',None not in V and V<=S,sorted(map(str,V-S))[:5])
ok('каждая деталь модели есть в меню',real<=V,sorted(real-V)[:5])
srv=subprocess.Popen([sys.executable,'-m','http.server','8124'],stdout=-3,stderr=-3);time.sleep(1)
try:
 with sync_playwright() as p:
  br=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--no-sandbox'])
  for tag,vp in (('pc',(1000,640)),('phone',(390,780))):
   pg=br.new_page(viewport={'width':vp[0],'height':vp[1]});errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
   pg.goto(f'http://localhost:8124/index.html?car={ID}');pg.wait_for_function('window.__qt&&__qt.pl().length>0&&!document.getElementById("load")',timeout=240000);pg.wait_for_timeout(4000)
   pg.screenshot(path=f'{OUT}/{ID}_{tag}_1.png')
   if tag=='pc':
    res=pg.evaluate('''()=>{const P=__qt.pl();return {n:P.length,noname:P.filter(k=>!(window.QCH&&QCH.t[k])&&!/[а-яё]/i.test(__qt.cr(k))),badsys:P.filter(k=>!(__qt.ua(k)>=0&&__qt.ua(k)<__qt.oa().length))}}''')
    ok('гараж загрузил все детали',res['n']==len(S),res['n']);ok('у каждой детали русское название',not res['noname'],res['noname'][:5]);ok('у каждой детали есть система',not res['badsys'],res['badsys'][:5])
   pg.click('#ls');pg.wait_for_selector('#qnav .row');pg.wait_for_timeout(800);pg.screenshot(path=f'{OUT}/{ID}_{tag}_2.png')
   if tag=='pc' and ID!='master':
    T=[row[0] for x in m['branches'] for row in x[1]]
    # поиск в самом меню, без перерисовки 3D на каждый запрос
    miss=pg.evaluate("""async T=>{const q=__qt,k={iso:q.iso,fo:q.fo,ba:q.ba};q.iso=q.fo=q.ba=()=>{};const i=document.querySelector('#qnav input'),miss=[];
     const set=async v=>{i.value=v;i.dispatchEvent(new Event('input',{bubbles:true}));for(let n=0;n<40;n++){await new Promise(r=>setTimeout(r,25));if(!v||document.querySelector('#qnav .list [data-result]'))return true}return false};
     for(const t of T){await set('');if(!await set(t))miss.push(t)}
     await set('');Object.assign(q,k);return miss}""",T)
    ok('поиск находит каждую деталь',not miss,f'{len(T)-len(miss)} из {len(T)} {miss[:4]}')
    pg.fill('#qnav input','')
   pg.wait_for_timeout(500)
   for _ in range(2):pg.query_selector_all('#qnav .list .row')[0].click();pg.wait_for_timeout(900)
   pg.screenshot(path=f'{OUT}/{ID}_{tag}_3.png')
   pg.query_selector_all('#qnav .list .row')[0].click();pg.wait_for_timeout(1500);pg.screenshot(path=f'{OUT}/{ID}_{tag}_4.png')
   pg.goto(f'http://localhost:8124/index.html?car={ID}&t=2');pg.wait_for_function('window.__qt&&__qt.pl().length>0&&!document.getElementById("load")',timeout=240000);pg.wait_for_timeout(2500)
   for i,bt in enumerate(('xr','go'),5):
    e=pg.query_selector('#'+bt)
    if e and e.is_visible():
      e.click();pg.wait_for_timeout(3500);pg.screenshot(path=f'{OUT}/{ID}_{tag}_{i}.png')
      if bt=='xr':e.click();pg.wait_for_timeout(800)
    else:print('     кнопка',bt,'не на виду')
   ok(f'нет ошибок страницы ({tag})',not errs,errs[:3]);pg.close()
  br.close()
finally:srv.terminate()
print('ИТОГ:',('ошибок '+str(len(bad))) if bad else 'всё чисто');sys.exit(bool(bad))
