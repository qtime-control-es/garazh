#!/usr/bin/env python3
"""Собирает cars/trafic из src/body02 в формате Master (одна деталь = один узел под корнем, имя узла = ключ).
Запуск из корня репозитория: python3 cars/trafic/tools/build.py"""
import json,struct,re,collections,sys
R='cars/trafic/';SRC=R+'src/body02/'
cat=json.load(open(SRC+'catalog.json',encoding='utf8'))
def glb(f):
  b=open(f,'rb').read();n=struct.unpack('<I',b[12:16])[0]
  return json.loads(b[20:20+n]),b[20+n:]
g,tail=glb(SRC+'QTime_Trafic_Body_meshopt.glb')
N=g['nodes'];byname={x['name']:x for x in N}

# ---------- названия: сторона всегда в конце, как у Master ---------------
def title(t):
  for a,b in (('лев','слева'),('прав','справа')):
    t=re.sub(r'\s*[,·]\s*'+a+r'(\.|ый|ая|ое)(?=\s|$)',' · '+b,t)
  t=re.sub(r',\s*(слева|справа)$',r' · \1',t)
  m=re.search(r' · (слева|справа) (№ \d+)$',t)
  if m:t=t[:m.start()]+' '+m[2]+' · '+m[1]
  return t.replace('борта · слева','борта · слева').strip()
T={k:title(v['title']) for k,v in cat.items()}
T['styk_boka_lev']='Стык наружных панелей борта · слева'
T['ramka_sd']='Обвязка сдвижного проёма · справа'
for s,w in (('lev','слева'),('prav','справа')):   # одинаковые названия разных диафрагм — различаем номером по ходу назад→вперёд
  for i,p in enumerate(['m2457','m2161','m1302','m987','m420','325','544','1130','1339'],1):
    k=f'porog_diafragma_{p}_{s}'; T[k]=T[k].replace(' · '+w,f' № {i} · {w}')

# ---------- меню: ветки те же, что у Master ---------------
K='Кузов и защита'
def branch(k):
  L=k.endswith('_lev') or '_lev_' in k; P=k.endswith('_prav') or '_prav_' in k
  side='Левый борт и стойки' if L else 'Правый борт и стойки'
  def m(r):return re.match(r,k)
  if m('(bok_portala|opora_petli|zadniy_portal)'):return [K,'Боковины и стойки','Задний проём и усилители']
  if m('(porog_zad$)'):return [K,'Пороги и проёмы','Задние двери']
  if m('(ramka_sd|porog_sdvizhnoy|styk_sd_zad)'):return [K,'Пороги и проёмы','Сдвижная дверь']
  if m('(ramka_pered|porog_kabiny|stupen_|torec_poroga|perehod_poroga|porog_diafragma_(325|544|1130|1339))'):return [K,'Пороги и проёмы','Дверь водителя' if L else 'Пассажирская дверь']
  if m('(porog_|polka_poroga|zakat_poroga|hvost_poroga)'):return [K,'Пороги и проёмы','Грузовой порог слева' if L else 'Грузовой порог справа']
  if m('(krysha|duga_kr|verh_stekla|riel_kr|kant_kr|ugolok_kr|opora_(lev|prav)_)'):return [K,'Крыша','Панель, стыки и усилители']
  if m('(bokovina|styk_boka|karkas_vnutr|stoika_|usil_b)'):return [K,'Боковины и стойки',side]
  if m('(arka_zad|kozhuh_kolesa)'):return [K,'Боковины и стойки','Задние колёсные арки']
  if m('(pol_kab|pol_tonnel)'):return [K,'Пол и силовая конструкция','Пол кабины и тоннель']
  if m('pol_'):return [K,'Пол и силовая конструкция','Пол грузового отсека']
  if m('lonzheron'):return [K,'Пол и силовая конструкция','Лонжероны']
  if m('poperechina_dna'):return [K,'Пол и силовая конструкция','Поперечины и консоли']
  if m('(shit_pod_faroy|balka_opory_fary|krepl_fary)'):return [K,'Передняя часть','Панель и опоры '+('левой' if L else 'правой')+' фары']
  if m('(arka_|chashka_|panel_kryla|opora_kryla)'):return [K,'Передняя часть','Крылья и передние арки']
  if m('krepl_zamka'):return [K,'Передняя часть','Замок капота и трос']
  if m('(shit_|poperechina_|opora_ramki|bok_schita)'):return [K,'Передняя часть','Щит передка и рамка']
  sys.exit('нет ветки меню для '+k)
order=[tuple(b[0]) for b in json.load(open('cars/master/menu.json',encoding='utf8'))['branches']]
B=collections.OrderedDict()
for k in cat:B.setdefault(tuple(branch(k)),[]).append(k)
def rank(p):return order.index(p) if p in order else order.index((K,'Пороги и проёмы','Сдвижная дверь'))+.5
num={k:v['num'] for k,v in cat.items()}
menu={'note':'Дерево — как у Master; m — номер позиции → деталь 3D-модели',
 'branches':[[list(p),[[T[k],0,[num[k]]] for k in B[p]]] for p in sorted(B,key=rank)],
 'order':json.load(open('cars/master/menu.json',encoding='utf8'))['order'],'spec':{},'notes':{},
 'ext':{str(num[k]):['',[]] for k in cat},'oe':[],'map':{str(num[k]):k for k in cat},
 'extra':[[k,T[k],'Кузов и силовой каркас'] for k in cat]}

# ---------- модель: QTime_Trafic → kuzov (якорь) + детали ---------------
new=[{'name':'QTime_Trafic','children':[],'extras':{'mm_per_unit':6225,'variant':'X82 Van L2H1 2018'}}]
def add(n):new.append(n);return len(new)-1
def part(k,mesh,ex,tr=None,sc=None):
  c={'name':k+'__0','mesh':mesh}
  if sc:c['scale']=sc
  p={'name':k,'children':[add(c)],'extras':ex}
  if tr:p['translation']=tr
  new[0]['children'].append(add(p))
# «kuzov» обязателен для общего кода (двери, рентген, «Снять кузов»). Это крошечная точка внутри поперечины пола, на глаз не видна.
part('kuzov',byname['krepl_zamka_kapota_a']['mesh'],{'key':'kuzov','category':'Кузов','anchor':1},byname['poperechina_dna_06_a'].get('translation'),[.001]*3)
for k,v in cat.items():
  n=byname[k+'_a']
  assert 'mesh' in n and not n.get('children') and not n.get('rotation') and not n.get('scale'),k
  part(k,n['mesh'],{'key':k,'category':v['category'],'parent':'kuzov'},n.get('translation'))
g['nodes']=new;g['scenes']=[{'name':'Scene','nodes':[0]}]  # имя сцены не должно совпадать с корнем: загрузчик переименует корень в QTime_Trafic_1;g['scene']=0
j=json.dumps(g,ensure_ascii=False,separators=(',',':')).encode();j+=b' '*(-len(j)%4)
open(R+'full.glb','wb').write(struct.pack('<III',0x46546C67,2,20+len(j)+len(tail))+struct.pack('<II',len(j),0x4E4F534A)+j+tail)

import shutil;shutil.copy(R+'full.glb',R+'lite.glb')  # пока модель лёгкая (338 тыс. треугольников), телефон получает ту же

def dump(f,o):json.dump(o,open(R+f,'w',encoding='utf8'),ensure_ascii=False,separators=(',',':'))
dump('menu.json',menu)
dump('catalog.json',{'updated':'2026-12-31','note':'Номера Renault для Trafic X82 ещё не подобраны (кузов — по VIN).','items':[]})
mp=json.load(open('cars/master/parts.json',encoding='utf8'))
dump('parts.json',{'schema':'qtime-parts/1','updated':'2026-12-31','rules':mp['rules'],'models':{'trafic':'Renault Trafic III X82 2018, L2H1, фургон'},'nodes':mp['nodes'],
 'parts':[{'code':k,'ru':T[k],'es':'','node':'kuzov','models':['trafic'],'catalog':[]} for k in cat]})
TT=dict(T,kuzov='Кузов')
s=lambda o:json.dumps(o,ensure_ascii=False,separators=(',',':'))
open(R+'chassis.js','w',encoding='utf8').write('/* Trafic: названия и подсказки деталей. Создано tools/build.py */\nwindow.QCH='+s({'t':TT,'s':{},'g':{},'h':{k:'Кузов · '+(cat[k]['category'] if k in cat else 'в сборе')+'. Форма показана для наглядности.' for k in TT}})+';\n')

# ---------- системы: те же 16 ключей и порядок, что у Master ---------------
Y=[('kuzov','Кузов и силовой каркас','Сварной кузов L2H1: боковины, стойки, крыша, пол, пороги, передок и задний проём.',['Боковины','Стойки A, B, C, D','Крыша','Пол','Пороги','Лонжероны и поперечины','Передок и задний проём']),
('dveri','Двери, стёкла и обшивки','',[]),('naruzhnoe','Наружное навесное','',[]),('podveska','Передняя и задняя подвески','',[]),('rul_tormoza','Рулевое управление и тормоза','',[]),('kolesa','Колёса, диски, резина и запаска','',[]),('salon','Салон и грузовой отсек','',[]),('dvigatel','Двигатель','',[]),('kpp','Трансмиссия','',[]),('ohlazhdenie','Охлаждение','',[]),('toplivo','Топливная система','',[]),('vpusk','Впуск и выхлоп','',[]),('elektrika','Электрооборудование','',[]),('kondicioner','Кондиционер и отопление','',[]),('mehanizmy','Внутренние механизмы','',[]),('dnishe','Днище и защита','',[])]
open(R+'systems.js','w',encoding='utf8').write('/* Trafic: 16 систем (ключи и порядок как у Master). Создано tools/build.py */\nwindow.QSY='+s({'list':[{'k':a,'t':b,'d':c or 'Детали этой системы ещё не добавлены.','c':d,'r':None} for a,b,c,d in Y],'s':dict({k:0 for k in TT}),'u':{'kuzov':'Кузов'},'t':{},'h':{}})+';\n')
print('готово: деталей',len(cat),'веток',len(menu['branches']))
