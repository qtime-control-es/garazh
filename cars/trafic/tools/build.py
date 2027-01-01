#!/usr/bin/env python3
"""Собирает cars/trafic в формате Master. Кузов — одна деталь `kuzov` (решение владельца), один меш, один материал.
Запуск из корня репозитория: python3 cars/trafic/tools/build.py"""
import json,struct,re,sys,os,subprocess,tempfile,shutil,hashlib
import numpy as np
sys.path.insert(0,os.path.dirname(__file__));import meshopt_enc as E
R='cars/trafic/';SRC=R+'src/body02/'
t=tempfile.mkdtemp()+'/';subprocess.run(['node',R+'tools/dump.mjs',SRC+'QTime_Trafic_Body_meshopt.glb',t,t],check=True)
pos=np.fromfile(t+'pos.f32','<f4').reshape(-1,3);nor=np.fromfile(t+'nor.f32','<f4').reshape(-1,3);idx=np.fromfile(t+'idx.u32','<u4')

# ---------- геометрия: позиции int16, нормали int8 (как у Master) ---------------
c=(pos.min(0)+pos.max(0))/2;sc=float(np.abs(pos-c).max())
q=np.round((pos-c)/sc*32767).astype('<i2');nn=nor/np.maximum(np.linalg.norm(nor,axis=1,keepdims=True),1e-9);m8=np.round(nn*127).astype('i1')
key=np.hstack([q,m8.astype('<i2')]);u,first,inv=np.unique(key,axis=0,return_index=True,return_inverse=True)
o=np.argsort(first);rank=np.empty_like(o);rank[o]=np.arange(len(o));keep=first[o];idx=rank[inv.reshape(-1)][idx].astype('<u4')
tri=idx.reshape(-1,3);tri=tri[(tri[:,0]!=tri[:,1])&(tri[:,1]!=tri[:,2])&(tri[:,0]!=tri[:,2])];idx=tri.reshape(-1);q=q[keep];m8=m8[keep];nv=len(q)
P=np.zeros((nv,4),'<i2');P[:,:3]=q;M=np.zeros((nv,4),'i1');M[:,:3]=m8
raw=[(P.view('u1').reshape(nv,8),8,'ATTRIBUTES',34962),(M.view('u1').reshape(nv,4),4,'ATTRIBUTES',34962),(idx,4,'INDICES',34963)]
bin_=bytearray();views=[];off=0
for a,st,mode,tg in raw:
  e=E.indices(a) if mode=='INDICES' else E.vertices(a);n=len(a);bl=n*st
  while len(bin_)%4:bin_.append(0)
  v={'buffer':1,'byteOffset':off,'byteLength':bl,'target':tg,'extensions':{'EXT_meshopt_compression':{'buffer':0,'byteOffset':len(bin_),'byteLength':len(e),'byteStride':st,'count':n,'mode':mode}}}
  if mode!='INDICES':v['byteStride']=st
  views.append(v);bin_+=e;off+=bl
while len(bin_)%4:bin_.append(0)
X=['EXT_meshopt_compression','KHR_mesh_quantization']
GREY=[round(((x/255+.055)/1.055)**2.4,4) for x in (0x3d,0x3f,0x44)]
g={'asset':{'version':'2.0','generator':'QTime Trafic build.py'},'extensionsUsed':X+['KHR_materials_clearcoat'],'extensionsRequired':X,
 'buffers':[{'byteLength':len(bin_)},{'byteLength':off,'extensions':{'EXT_meshopt_compression':{'fallback':True}}}],'bufferViews':views,
 'accessors':[{'bufferView':0,'componentType':5122,'normalized':True,'count':nv,'type':'VEC3','min':[int(x) for x in q.min(0)],'max':[int(x) for x in q.max(0)]},
  {'bufferView':1,'componentType':5120,'normalized':True,'count':nv,'type':'VEC3'},{'bufferView':2,'componentType':5125,'count':len(idx),'type':'SCALAR'}],
 # серый металлик по фото-эталону QTime Control (trafic-grey-hero). Имя НЕ paint/biw_paint: такие app.js перекрашивает в белый
 'materials':[{'name':'paint_grey','pbrMetallicRoughness':{'baseColorFactor':GREY+[1],'metallicFactor':.35,'roughnessFactor':.38},'extensions':{'KHR_materials_clearcoat':{'clearcoatFactor':.8,'clearcoatRoughnessFactor':.12}}}],
 'meshes':[{'name':'kuzov','primitives':[{'attributes':{'POSITION':0,'NORMAL':1},'indices':2,'material':0}]}],
 'nodes':[{'name':'QTime_Trafic','children':[1],'extras':{'mm_per_unit':6225,'variant':'X82 Van L2H1 2018'}},{'name':'kuzov','children':[2]},
  {'name':'kuzov__0','mesh':0,'translation':[float(x) for x in c],'scale':[sc]*3}],
 'scenes':[{'name':'Scene','nodes':[0]}],'scene':0}   # имя сцены не должно совпадать с корнем
j=json.dumps(g,ensure_ascii=False,separators=(',',':')).encode();j+=b' '*(-len(j)%4);tail=struct.pack('<II',len(bin_),0x004E4942)+bin_
open(R+'full.glb','wb').write(struct.pack('<III',0x46546C67,2,20+len(j)+len(tail))+struct.pack('<II',len(j),0x4E4F534A)+j+tail)
shutil.copy(R+'full.glb',R+'lite.glb')  # пока модель лёгкая, телефон получает ту же
LEN=round(float(np.ptp(pos[:,0]))*6225)

# ---------- меню и коды: как у Master ---------------
def dump(f,o):json.dump(o,open(R+f,'w',encoding='utf8'),ensure_ascii=False,separators=(',',':'))
mm=json.load(open('cars/master/menu.json',encoding='utf8'));mp=json.load(open('cars/master/parts.json',encoding='utf8'))
dump('menu.json',{'note':'Дерево — как у Master; m — номер позиции → деталь 3D-модели','branches':[[['Кузов и защита','Кузов в сборе'],[['Кузов (каркас в сборе)',0,[20000]]]]],
 'order':mm['order'],'spec':{},'notes':{},'ext':{'20000':['Кузов',[]]},'oe':[],'map':{'20000':'kuzov'},'extra':[['kuzov','Кузов','Кузов и силовой каркас']]})
dump('catalog.json',{'updated':'2026-12-31','note':'Номера Renault для Trafic X82 ещё не подобраны (кузов — по VIN).','items':[]})
dump('parts.json',{'schema':'qtime-parts/1','updated':'2026-12-31','rules':mp['rules'],'models':{'trafic':'Renault Trafic III X82 2018, L2H1, фургон'},'nodes':[dict(x,ru='Двигатель R9M',es='Motor R9M') if x['code']=='dvigatel' else x for x in mp['nodes']],
 'parts':[dict(x,models=['trafic']) for x in mp['parts'] if x['code']=='kuzov']})
TT={'kuzov':'Кузов'}
s=lambda o:json.dumps(o,ensure_ascii=False,separators=(',',':'))
open(R+'chassis.js','w',encoding='utf8').write('/* Trafic: названия и подсказки деталей. Создано tools/build.py */\nwindow.QCH='+s({'t':TT,'s':{},'g':{},'h':{'kuzov':'Кузов в сборе. Форма показана для наглядности.'}})+';\n')

# ---------- системы: те же 16 ключей и порядок, что у Master ---------------
Y=[('kuzov','Кузов и силовой каркас','Сварной кузов L2H1: боковины, стойки, крыша, пол, пороги, передок и задний проём.',['Боковины','Стойки A, B, C, D','Крыша','Пол','Пороги','Лонжероны и поперечины','Передок и задний проём']),
('dveri','Двери, стёкла и обшивки','',[]),('naruzhnoe','Наружное навесное','',[]),('podveska','Передняя и задняя подвески','',[]),('rul_tormoza','Рулевое управление и тормоза','',[]),('kolesa','Колёса, диски, резина и запаска','',[]),('salon','Салон и грузовой отсек','',[]),('dvigatel','Двигатель','',[]),('kpp','Трансмиссия','',[]),('ohlazhdenie','Охлаждение','',[]),('toplivo','Топливная система','',[]),('vpusk','Впуск и выхлоп','',[]),('elektrika','Электрооборудование','',[]),('kondicioner','Кондиционер и отопление','',[]),('mehanizmy','Внутренние механизмы','',[]),('dnishe','Днище и защита','',[])]
open(R+'systems.js','w',encoding='utf8').write('/* Trafic: 16 систем (ключи и порядок как у Master). Создано tools/build.py */\nwindow.QSY='+s({'list':[{'k':a,'t':b,'d':c or 'Детали этой системы ещё не добавлены.','c':d,'r':None} for a,b,c,d in Y],'s':dict({k:0 for k in TT}),'u':{'kuzov':'Кузов'},'t':{},'h':{}})+';\n')

# ---------- версии файлов: меняются сами, чтобы телефон не показывал старое из памяти ---------------
h=lambda *f:hashlib.sha1(b''.join(open(R+x,'rb').read() for x in f)).hexdigest()[:8]
j=open(R+'car.js',encoding='utf8').read();D=h('menu.json','parts.json','catalog.json','chassis.js','systems.js')
j=re.sub(r'length:\d+',f'length:{LEN}',j);j=re.sub(r'v:"\w+"\}','v:"'+h('full.glb')+'"}',j);j=re.sub(r'\?v=\w+','?v='+D,j);open(R+'car.js','w',encoding='utf8').write(j)
b=open('boot.js',encoding='utf8').read();open('boot.js','w',encoding='utf8').write(re.sub(r'trafic:"\w+"','trafic:"'+h('car.js')+'"',b))
cj=open('cars.json',encoding='utf8').read();i=cj.index('"trafic"');cj=cj[:i]+re.sub(r'"parts": \d+','"parts": 1',cj[i:],count=1);open('cars.json','w',encoding='utf8').write(cj)
print(f'готово: кузов одной деталью, {len(idx)//3} треугольников, {nv} вершин, {os.path.getsize(R+"full.glb")/1e6:.2f} МБ, длина {LEN} мм')
