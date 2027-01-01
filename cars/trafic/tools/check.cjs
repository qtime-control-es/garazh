/* Проверка машины в гараже: node cars/trafic/tools/check.cjs [id] [папка снимков] [pc|phone] [1|2|3 — часть] — из корня репозитория. */
const fs=require('fs'),http=require('http'),path=require('path'),{chromium}=require('playwright');
const ID=process.argv[2]||'trafic',OUT=process.argv[3]||'/tmp',ONLY=process.argv[4],PART=process.argv[5],D=`cars/${ID}/`,ROOT=process.cwd();
const bad=[],ok=(n,c,x='')=>{console.log((c?'OK     ':'ОШИБКА ')+n,x===''?'':JSON.stringify(x));if(!c)bad.push(n)};
function glb(f){const b=fs.readFileSync(f),g=JSON.parse(b.subarray(20,20+b.readUInt32LE(12))),r=g.nodes[g.scenes[0].nodes[0]];let t=0,no=0;const ids=r.children.map(c=>g.nodes[c]);
 ids.forEach(n=>(n.children||[]).forEach(k=>{const m=g.nodes[k].mesh;if(m!=null)g.meshes[m].primitives.forEach(p=>{if(p.indices==null||p.attributes.NORMAL==null)no++;else t+=g.accessors[p.indices].count/3})}));
 return {mb:b.length/1e6,t,no,g,r,ids,names:ids.map(n=>n.name)}}
const F=glb(D+'full.glb'),L=glb(D+'lite.glb'),S=new Set(F.names),M=JSON.parse(fs.readFileSync(D+'menu.json')),nums=M.branches.flatMap(b=>b[1].flatMap(r=>r[2]));
ok('имя сцены не совпадает с корнем',F.g.scenes[0].name!==F.r.name);ok('имена деталей не повторяются',S.size===F.names.length,S.size);ok('узел kuzov есть',S.has('kuzov'));
{const s=new Set();let o=true;F.ids.forEach(n=>{const p=(n.extras||{}).parent;if(p&&!s.has(p))o=false;s.add(n.name)});ok('родитель детали есть и идёт раньше',o)}
{const V=new Set(nums.map(x=>M.map[x])),miss=F.names.filter(n=>!V.has(n));ok('каждая деталь модели есть в меню',!miss.length,miss.slice(0,5))}
ok('lite: те же детали',L.names.length===S.size&&L.names.every(n=>S.has(n)));ok('lite: до 40 МБ и 2 млн треугольников',L.mb<=40&&L.t<=2e6,[+L.mb.toFixed(1),L.t]);ok('нормали и индексы у всех',!F.no&&!L.no);
const srv=http.createServer((q,r)=>{let p=path.join(ROOT,decodeURIComponent(q.url.split('?')[0]));if(p.endsWith('/'))p+='index.html';fs.readFile(p,(e,b)=>{if(e){r.writeHead(404);return r.end()}
 r.writeHead(200,{'content-length':b.length,'content-type':({'.html':'text/html','.js':'text/javascript','.json':'application/json','.jpg':'image/jpeg','.png':'image/png'})[path.extname(p)]||'application/octet-stream'});r.end(b)})});
(async()=>{await new Promise(r=>srv.listen(0,r));const U=`http://localhost:${srv.address().port}/index.html`;
 const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
 for(const [tag,o] of [['pc',{viewport:{width:1280,height:800}}],['phone',{viewport:{width:390,height:844},hasTouch:true,isMobile:true}]]){if(ONLY&&ONLY!==tag)continue;
  const c=await b.newContext({...o,serviceWorkers:'block'}),p=await c.newPage(),err=[],glbs=[];p.setDefaultTimeout(90000);
  p.on('pageerror',e=>err.push(e.message));p.on('response',r=>{if(r.status()>=400)err.push(r.status()+' '+r.url());if(/\.glb/.test(r.url()))glbs.push(r.url().replace(/.*\/cars\//,''))});
  const shot=n=>p.screenshot({path:`${OUT}/${ID}_${tag}_${n}.png`,timeout:90000}),wait=ms=>p.waitForTimeout(ms);
  const open=async(id,x='')=>{await p.goto(`${U}?car=${id}${x}`);await p.waitForFunction(()=>window.__qt&&__qt.pl().length>0&&!document.getElementById('load'),null,{timeout:150000});await wait(3500)};
  await open(ID);const want=tag==='phone'&&await p.evaluate(()=>!!QCAR.phoneLite)?'lite.glb':'full.glb';ok(`${tag}: грузится ${want}`,glbs.length===1&&glbs[0].includes(want),glbs);await shot('1_sbor');
  /* ждать конца движения, а не фиксированное время: программная отрисовка медленная */
  const until=(f,ms=60000)=>p.waitForFunction(f,null,{timeout:ms,polling:250}).then(()=>true,()=>false),part=n=>!PART||PART===String(n);
  const r=await p.evaluate(()=>{const P=__qt.pl();return{n:P.length,nn:P.filter(k=>!(window.QCH&&QCH.t[k])&&!/[а-яё]/i.test(__qt.cr(k))),ns:P.filter(k=>!(__qt.ua(k)>=0&&__qt.ua(k)<__qt.oa().length))}});
  ok(`${tag}: загружены все детали`,r.n===S.size,r.n);ok(`${tag}: русские названия`,!r.nn.length,r.nn.slice(0,5));ok(`${tag}: у каждой есть система`,!r.ns.length,r.ns.slice(0,5));
  const clk=s=>p.evaluate(s=>document.querySelector(s).click(),s),act=async(id,n,ms=3000)=>{await clk('#'+id);await wait(ms);await shot(n);await clk('#'+id);await wait(2500)};
  if(part(1)){await act('xr','2_rentgen');ok(`${tag}: рентген выключается`,!await p.evaluate(()=>__qt.hx()));
  await clk('#go');ok(`${tag}: «Разобрать»`,await until(()=>__qt.et()>.95));await wait(1500);await shot('3_razobran');await clk('#go');ok(`${tag}: собирается обратно`,await until(()=>__qt.et()<.001))}
  if(part(2)){await act('kz','4_bez_kuzova');
  const dr=await p.evaluate(()=>Object.keys(QD._D));if(dr.length){await clk('#dr');ok(`${tag}: двери открываются`,await until(()=>Object.values(QD._D).every(d=>d.t>.99)),dr);await wait(1500);await shot('5_dveri');await clk('#dr');ok(`${tag}: двери закрываются`,await until(()=>Object.values(QD._D).every(d=>d.t<.01)))}}
  if(part(3)){await clk('#ls');await p.waitForSelector('#qnav .row');await wait(1000);await shot('6_menu');ok(`${tag}: меню открывается`,await p.locator('#qnav .list .row').count()>0);
  await open(ID,'&t=2');const k=S.has('kapot')?'kapot':F.names[0];await p.evaluate(k=>__qt.t0(k),k);await wait(1500);const q=p.locator('#info .qr button').nth(1);ok(`${tag}: «В заказ» в карточке`,await q.count()>0);
  if(await q.count()){await clk('#info .qr button:nth-child(2)');await wait(600);ok(`${tag}: деталь в заказе`,(await q.innerText()).includes('✓'));await shot('7_kartochka')}
  const other=JSON.parse(fs.readFileSync('cars.json')).cars.find(x=>x.id!==ID);
  if(other){await open(ID,'&t=3');await clk('#modelb');await wait(1500);await shot('8_vybor');await p.evaluate(m=>[...document.querySelectorAll('#carsel button')].find(x=>x.textContent.includes(m)).click(),other.model);
   await p.waitForURL('**car='+other.id+'*');await p.waitForFunction(()=>window.__qt&&__qt.pl().length>0,null,{timeout:150000});ok(`${tag}: переключение на ${other.id}`,await p.evaluate(()=>QCAR.id)===other.id)}
  }
  ok(`${tag}: нет ошибок и 404`,!err.length,err.slice(0,4));await c.close()}
 await b.close();srv.close();console.log('ИТОГ:',bad.length?'ошибок '+bad.length:'всё чисто');process.exit(bad.length?1:0)})().catch(e=>{console.error('СБОЙ',e.message);process.exit(2)});
