#!/usr/bin/env python3
"""Страница просмотра: настоящий гараж, но сразу с этой машиной и только с её файлами. python3 cars/trafic/tools/preview.py <папка>"""
import sys,re,os,shutil,json
O=sys.argv[1].rstrip('/')+'/';C='cars/trafic/';shutil.rmtree(O,ignore_errors=True);os.makedirs(O+C)
b=open('boot.js',encoding='utf8').read();core=re.findall(r'"([\w]+\.js)\?v=\d+"',b)
v=re.search(r'trafic:"(\w+)"',b)[1]
b=re.sub(r'var CARS=\{[^}]*\}','var CARS={trafic:"'+v+'"}',b).replace('id="master"','id="trafic"')
b=b[:b.index('/* Открыли с иконки')]           # самообновление нужно только сайту
open(O+'boot.js','w',encoding='utf8').write(b)
for f in core:
  s=open(f,encoding='utf8').read()
  if f=='loader.js':s=s.replace('if("serviceWorker" in navigator)','if(false)')
  open(O+f,'w',encoding='utf8').write(s)
h=open('index.html',encoding='utf8').read()
h=re.sub(r'<title>.*?</title>','<title>Трафик: сборка</title>\n<meta name="claude:search" content="Гараж QTime с Renault Trafic в работе: 3D-модель вращается пальцем, есть меню деталей, рентген, разборка, снятие кузова и заказ. Тёмно-синий экран со стеклянными кнопками. Рабочая страница, обновляется после каждого изменения.">',h,count=1)
h=re.sub(r'<link[^>]*(manifest|icon)[^>]*>','',h);h=re.sub(r'boot\.js\?v=\w+','boot.js?v='+v,h);open(O+'index.html','w',encoding='utf8').write(h)
c=json.load(open('cars.json',encoding='utf8'));c['cars']=[x for x in c['cars'] if x['id']=='trafic'];json.dump(c,open(O+'cars.json','w',encoding='utf8'),ensure_ascii=False)
for f in ['car.js','chassis.js','systems.js','menu.json','parts.json','catalog.json','full.glb','preview.jpg']:shutil.copy(C+f,O+C+f)
print('\n'.join(os.path.relpath(os.path.join(d,f),O) for d,_,fs in os.walk(O) for f in fs))

# --- вариант для сайта: preview.py <папка> site → страница /garazh/trafic/ ---
# sw.js гаража кладёт в память файлы с «?v=» под коротким именем (boot.js, cars.json) и мог бы подменить файлы Master.
# Поэтому здесь адреса без «?v=», а версия — в имени подпапки.
if len(sys.argv)>2 and sys.argv[2]=='site':
  import hashlib
  H=hashlib.sha1(b''.join(open(os.path.join(d,f),'rb').read() for d,_,fs in sorted(os.walk(O)) for f in sorted(fs))).hexdigest()[:8];P='v-'+H+'/'
  os.makedirs(O+P)
  for x in os.listdir(O):
    if x not in('index.html',P[:-1]):shutil.move(O+x,O+P+x)
  def ed(f,fn):
    t=open(O+f,encoding='utf8').read();open(O+f,'w',encoding='utf8').write(fn(t))
  ed(P+'boot.js',lambda t:re.sub(r'\?v=\w+','',t).replace('"cars/"+id+"/car.js?v="+CARS[id]','"'+P+'cars/"+id+"/car.js"').replace('"/car.js"+CARS[id]','"/car.js"'))
  ed(P+'boot.js',lambda t:re.sub(r'"(\w+\.js)"',lambda m:'"'+P+m[1]+'"',t).replace('S("cars/"+id+"/car.js?v="+CARS[id])','S("'+P+'cars/"+id+"/car.js")'))
  ed(P+'cars/trafic/car.js',lambda t:re.sub(r'\?v=\w+','',t).replace('cars/trafic/',P+'cars/trafic/').replace(P+'cars/trafic/lite.glb',P+'cars/trafic/full.glb'))
  ed(P+'ui.js',lambda t:t.replace('"cars.json?v=3"','"'+P+'cars.json"'))
  ed('index.html',lambda t:re.sub(r'src="boot\.js\?v=\w+"','src="'+P+'boot.js"',t).replace('<title>','<meta name="robots" content="noindex"><title>',1))
  assert 'preview.jpg' in os.listdir(O+P+'cars/trafic')
