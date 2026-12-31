/* СТО: ремонты, расходы, напоминания в формате QTime Control + коды деталей.
   Данные хранятся только в этом браузере. Ничего никуда не отправляется.
   Данные клиентов не нужны: в поле «Машина» — внутреннее имя, не госномер. */
(function(){
function qkey(base){var id=(window.QCAR&&QCAR.id)||"master",k=base+"_"+id;try{if(id==="master"&&localStorage.getItem(k)==null&&localStorage.getItem(base)!=null)localStorage.setItem(k,localStorage.getItem(base))}catch(e){}return k}
/* ремонты хранятся отдельно по каждой машине: qt_sto_v1_<машина>; старые ремонты Master переносятся под ключ master (старый ключ остаётся как запасная копия) */
var KEY=qkey("qt_sto_v1"),DB={repairs:[],expenses:[],reminders:[]},PARTS=null;
try{var o=JSON.parse(localStorage.getItem(KEY)||"null");if(o)DB={repairs:o.repairs||[],expenses:o.expenses||[],reminders:o.reminders||[]}}catch(e){}
fetch((window.QCAR&&QCAR.parts)||"cars/master/parts.json?v=44",{cache:"no-cache"}).then(function(r){return r.ok?r.json():null}).then(function(j){PARTS=j}).catch(function(){});
function save(){try{localStorage.setItem(KEY,JSON.stringify(DB))}catch(e){alert("Не удалось сохранить: мало места в браузере")}}
function el(t,c,x){var e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e}
function uid(p){return p+"_"+Date.now().toString(36)+Math.random().toString(36).slice(2,6)}
function pname(code){if(!PARTS)return code;var p=PARTS.parts.find(function(x){return x.code===code});return p?p.ru:code}
function num(v){var n=parseFloat(String(v==null?"":v).replace(",","."));return isNaN(n)?null:n}
function money(v){var n=num(v);return n==null?"":n.toLocaleString("ru-RU")+" €"}
function rdate(r){return r.workDate||r.end||r.start||r.costDate||""}

/* ---- импорт / экспорт в формате QTime Control ---- */
function merge(list,items){var n=0;(items||[]).forEach(function(it){if(!it||typeof it!=="object")return;if(!it.id)it.id=uid("x");
 var i=list.findIndex(function(x){return x.id===it.id});if(i>=0)list[i]=Object.assign({},list[i],it);else list.push(it);n++});return n}
function importJSON(txt){
 var j=JSON.parse(txt),src=j.data&&typeof j.data==="object"?j.data:j;
 if(Array.isArray(src))src={repairs:src};
 var a=merge(DB.repairs,src.repairs),b=merge(DB.expenses,src.expenses),c=merge(DB.reminders,src.reminders);
 save();return "Загружено: ремонтов "+a+", расходов "+b+", напоминаний "+c;
}
function exportJSON(){
 var out={schema:"qtime-sto/1",exported:new Date().toISOString(),repairs:DB.repairs,expenses:DB.expenses,reminders:DB.reminders};
 var b=new Blob([JSON.stringify(out,null,1)],{type:"application/json"}),a=el("a");
 a.href=URL.createObjectURL(b);a.download="sto_remonty_"+new Date().toISOString().slice(0,10)+".json";document.body.append(a);a.click();
 setTimeout(function(){URL.revokeObjectURL(a.href);a.remove()},1000);
}

/* ---- история детали ---- */
function history(code){
 var h=[];DB.repairs.forEach(function(r){(r.parts||[]).forEach(function(p){if(p.code===code)h.push({r:r,p:p})})});
 h.sort(function(a,b){return rdate(b.r).localeCompare(rdate(a.r))});return h;
}
function nextFor(code){
 var rm=DB.reminders.filter(function(m){return !m.done&&(m.part===code||(m.parts||[]).indexOf(code)>=0)});
 if(rm.length)return rm.map(function(m){return [m.dueMileage?("на "+num(m.dueMileage).toLocaleString("ru-RU")+" км"):"",m.date?("к "+m.date):""].filter(Boolean).join(", ")}).join("; ");
 var h=history(code)[0];
 if(h&&h.p.intervalKm&&h.r.mileage)return "на "+(num(h.r.mileage)+num(h.p.intervalKm)).toLocaleString("ru-RU")+" км (по интервалу)";
 return "";
}

/* ---- карточка детали (п.4) ---- */
/* новые детали модели, у которых код в программе прежний (код постоянный) */
var ALIAS=(window.QCAR&&QCAR.alias)||{};
function card(box,code){
 code=ALIAS[code]||code;
 box.append(el("div","g","История замен"));
 var h=history(code),c=el("div","cat");
 if(!h.length)c.append(el("div","cm","Пока нет записей."));
 h.forEach(function(x){var r=el("div","ci");
  r.append(el("div","cn",[rdate(x.r),x.r.mileage?num(x.r.mileage).toLocaleString("ru-RU")+" км":"",x.r.station].filter(Boolean).join(" · ")));
  r.append(el("div","cm",[(x.p.qty||1)+" шт.",x.p.price!=null&&x.p.price!==""?money(x.p.price):"",x.p.partNo?"№ "+x.p.partNo:""].filter(Boolean).join(" · ")));box.append&&c.append(r)});
 box.append(c);
 var nx=nextFor(code);box.append(el("div","g","Следующая замена"));box.append(el("div","cm",nx||"Нет данных."));
 var row=el("div","row");
 var a=el("button",null,"+ Ремонт с этой деталью");a.onclick=function(){open();form(null,code)};row.append(a);
 if(window.QO){var o=el("button",null,QO.hasPart(code)?"✓ Деталь в заказе":"Деталь в заказ");o.onclick=function(){QO.addPart(code,pname(code));o.textContent="✓ Деталь в заказе"};row.append(o)}
 box.append(row);
}

/* ---- панель ремонтов ---- */
var pan;
function open(){pan.style.display="block";list()}
function head(t){pan.innerHTML="";var x=el("button","x","×");x.setAttribute("aria-label","Закрыть");x.onclick=function(){pan.style.display="none"};pan.append(x,el("b",null,t))}
function list(){
 head("Ремонты");
 pan.append(el("div","g","Хранится только в этом браузере. Формат QTime Control. Госномер и данные клиентов не вписывать."));
 var row=el("div","row");
 var add=el("button",null,"+ Ремонт");add.onclick=function(){form(null,null)};
 var fi=el("input");fi.type="file";fi.accept=".json,application/json";fi.style.display="none";
 fi.onchange=function(){var f=fi.files[0];if(!f)return;f.text().then(function(t){try{alert(importJSON(t))}catch(e){alert("Файл не прочитан: "+e.message)}list()})};
 var im=el("button",null,"Импорт JSON");im.onclick=function(){fi.click()};
 var ex=el("button",null,"Экспорт JSON");ex.onclick=exportJSON;
 row.append(add,im,ex,fi);pan.append(row);
 var rs=DB.repairs.slice().sort(function(a,b){return rdate(b).localeCompare(rdate(a))});
 pan.append(el("div","g","Ремонтов: "+rs.length+" · расходов: "+DB.expenses.length+" · напоминаний: "+DB.reminders.length));
 var c=el("div","cat");
 rs.forEach(function(r){var d=el("div","ci");
  d.append(el("div","cn",[rdate(r),r.vehicle,r.mileage?num(r.mileage).toLocaleString("ru-RU")+" км":""].filter(Boolean).join(" · ")));
  if(r.works)d.append(el("div","cm",String(r.works).slice(0,160)));
  d.append(el("div","cm",[r.station,r.cost!=null&&r.cost!==""?money(r.cost):"",r.payer,r.completed?"завершён":"открыт",(r.parts||[]).length?"деталей: "+r.parts.length:""].filter(Boolean).join(" · ")));
  var b=el("button","num","Открыть");b.onclick=function(){form(r,null)};d.append(b);c.append(d)});
 pan.append(c);
}
function inp(lbl,val,type){var w=el("label","fl");w.append(el("span",null,lbl));var i=el(type==="area"?"textarea":"input");if(type&&type!=="area")i.type=type;i.value=val==null?"":val;w.append(i);return [w,i]}
function form(r,code){
 var isNew=!r;r=r?JSON.parse(JSON.stringify(r)):{id:uid("rep"),vehicle:localStorage.getItem(qkey("qt_sto_vehicle"))||(window.QCAR&&QCAR.vehicle)||"",workDate:new Date().toISOString().slice(0,10),payer:"qtime",completed:false,parts:[]};
 if(code)r.parts=(r.parts||[]).concat([{code:code,qty:1,price:"",partNo:""}]);
 head(isNew?"Новый ремонт":"Ремонт");
 var F={};[["vehicle","Машина (внутреннее имя)"],["workDate","Дата работ","date"],["mileage","Пробег, км","number"],["station","Сервис"],["works","Работы","area"],["cost","Сумма","number"],["costDate","Дата оплаты","date"]].forEach(function(f){var x=inp(f[1],r[f[0]],f[2]);F[f[0]]=x[1];pan.append(x[0])});
 var pw=el("label","fl");pw.append(el("span",null,"Кто платит"));var ps=el("select");["qtime","partner"].forEach(function(v){var o=el("option",null,v==="qtime"?"QTime":"Партнёр");o.value=v;ps.append(o)});ps.value=r.payer||"qtime";pw.append(ps);pan.append(pw);
 var cw=el("label","fl ck");var cb=el("input");cb.type="checkbox";cb.checked=!!r.completed;cw.append(cb,el("span",null,"Завершён"));pan.append(cw);
 var ow=el("label","fl ck");var ob=el("input");ob.type="checkbox";ob.checked=!!r.oilService;ow.append(ob,el("span",null,"Замена масла (ТО)"));pan.append(ow);
 var iv=inp("Интервал, км",r.intervalKm,"number");pan.append(iv[0]);
 pan.append(el("div","g","Детали в ремонте"));
 var pl=el("div","cat");pan.append(pl);
 function drawParts(){pl.innerHTML="";(r.parts||[]).forEach(function(p,i){var d=el("div","ci");d.append(el("div","cn",pname(p.code)+" · "+p.code));
  var rw=el("div","oe");
  [["qty","кол-во",44],["price","цена",70],["partNo","номер запчасти",130]].forEach(function(f){var x=el("input");x.placeholder=f[1];x.value=p[f[0]]==null?"":p[f[0]];x.style.width=f[2]+"px";x.oninput=function(){p[f[0]]=f[0]==="partNo"?x.value:(num(x.value)==null?"":num(x.value))};rw.append(x)});
  var del=el("button","num","×");del.onclick=function(){r.parts.splice(i,1);drawParts()};rw.append(del);d.append(rw);pl.append(d)})}
 drawParts();
 var aw=el("div","oe");var sel=el("select");var o0=el("option",null,"+ добавить деталь…");o0.value="";sel.append(o0);
 if(PARTS)PARTS.nodes.forEach(function(n){var g=el("optgroup");g.label=n.ru;PARTS.parts.filter(function(p){return p.node===n.code&&!p.tech}).forEach(function(p){var o=el("option",null,p.ru);o.value=p.code;g.append(o)});sel.append(g)});
 sel.onchange=function(){if(sel.value){r.parts=(r.parts||[]).concat([{code:sel.value,qty:1,price:"",partNo:""}]);sel.value="";drawParts()}};aw.append(sel);pan.append(aw);
 var row=el("div","row");
 var sv=el("button",null,"Сохранить");sv.onclick=function(){
  ["vehicle","workDate","station","works","costDate"].forEach(function(k){r[k]=F[k].value});["mileage","cost"].forEach(function(k){r[k]=num(F[k].value)});
  r.payer=ps.value;r.completed=cb.checked;r.oilService=ob.checked;r.intervalKm=num(iv[1].value);
  r.parts=(r.parts||[]).map(function(p){return {code:p.code,qty:num(p.qty)||1,price:num(p.price),partNo:p.partNo||""}});
  if(r.vehicle)localStorage.setItem(qkey("qt_sto_vehicle"),r.vehicle);
  var i=DB.repairs.findIndex(function(x){return x.id===r.id});if(i>=0)DB.repairs[i]=Object.assign(DB.repairs[i],r);else DB.repairs.push(r);save();list()};
 var cn=el("button",null,"Назад");cn.onclick=list;row.append(sv,cn);
 if(!isNew){var dl=el("button",null,"Удалить");dl.onclick=function(){if(confirm("Удалить ремонт?")){DB.repairs=DB.repairs.filter(function(x){return x.id!==r.id});save();list()}};row.append(dl)}
 pan.append(row);
}
window.QS={card:card,open:open,importJSON:importJSON,data:function(){return DB},history:history};
addEventListener("DOMContentLoaded",function(){
 pan=el("div");pan.id="stop";document.body.append(pan);
 var bar=document.getElementById("bar");if(bar){var b=el("button",null,"Ремонты");b.id="rem";b.onclick=function(){pan.style.display==="block"?pan.style.display="none":open()};var rs=document.getElementById("rs");bar.insertBefore(b,rs)}
});
})();
