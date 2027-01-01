/* Список для заказа: хранится только в этом браузере. VIN, госномер и данные клиента не хранятся. */
(function(){
function qkey(base){var id=(window.QCAR&&QCAR.id)||"master",k=base+"_"+id;try{if(id==="master"&&localStorage.getItem(k)==null&&localStorage.getItem(base)!=null)localStorage.setItem(k,localStorage.getItem(base))}catch(e){}return k}
var KEY=qkey("qt_order_v1"),L=[];
try{L=JSON.parse(localStorage.getItem(KEY)||"[]")||[]}catch(e){L=[]}
function save(){try{localStorage.setItem(KEY,JSON.stringify(L))}catch(e){}upd()}
function has(n){return L.some(function(x){return x.n===n})}
function el(t,c,x){var e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e}
var fab,pan;
function text(){
 var t="Запрос запчастей: "+((window.QCAR&&QCAR.order.head)||"")+".\nVIN сообщу отдельно — прошу проверить номера по VIN.\n";
 L.forEach(function(x,i){
  t+="\n"+(i+1)+". "+x.name+" — "+(x.q||1)+" шт.";
  if(x.code)t+="\n   Код детали: "+x.code;
  if(x.oe&&x.oe.length)t+="\n   Номер Renault: "+x.oe.join(" / ");
  if(x.alt)t+="\n   Аналог: "+x.alt;
 });
 return t+"\n";
}
function upd(){
 if(!fab)return;
 fab.textContent="Заказ: "+L.length;fab.style.display=L.length?"block":"none";
 document.querySelectorAll("button.ord").forEach(function(b){var n=b.dataset.n;var on=has(/^p:/.test(n)?n:+n);b.textContent=on?"✓ В заказе":"+ В заказ";b.classList.toggle("on",on)});
 if(pan&&pan.style.display==="block")draw();
}
function draw(){
 pan.innerHTML="";
 var x=el("button","x","×");x.setAttribute("aria-label","Закрыть");x.onclick=function(){pan.style.display="none"};pan.append(x);
 pan.append(el("b",null,"Список для заказа"));
 pan.append(el("div","g","Номера из открытых каталогов. Перед заказом поставщик сверяет по VIN. Ничего не отправляется само: копируете или сохраняете PDF и отправляете сами."));
 if(!L.length){pan.append(el("p",null,"Пусто. Нажмите на деталь и «+ В заказ»."));return}
 var ul=el("div","cat");
 L.forEach(function(it,i){
  var r=el("div","ci");r.append(el("div","cn",(i+1)+". "+it.name));
  if(it.code)r.append(el("div","cm","Код: "+it.code));
  if(it.oe&&it.oe.length)r.append(el("div","cm","Renault: "+it.oe.join(" / ")));else r.append(el("div","cm","Номер запчасти: уточнить"));
  if(it.alt)r.append(el("div","cm","Аналог: "+it.alt));
  var row=el("div","oe");
  var m=el("button","num","−"),q=el("span","cm",(it.q||1)+" шт."),p=el("button","num","+"),d=el("button","num","Убрать");
  m.onclick=function(){it.q=Math.max(1,(it.q||1)-1);save()};p.onclick=function(){it.q=(it.q||1)+1;save()};
  d.onclick=function(){L.splice(i,1);save()};
  q.style.alignSelf="center";row.append(m,q,p,d);r.append(row);ul.append(r);
 });
 pan.append(ul);
 var rw=el("div","row");
 var c=el("button",null,"Скопировать список");c.onclick=function(){var t=text();(navigator.clipboard?navigator.clipboard.writeText(t):Promise.reject()).then(function(){c.textContent="Скопировано";setTimeout(function(){c.textContent="Скопировать список"},1500)}).catch(function(){prompt("Скопируйте:",t)})};
 rw.append(c);
 if(navigator.share){var s=el("button",null,"Отправить");s.onclick=function(){navigator.share({title:(window.QCAR&&QCAR.order.share)||"Запчасти",text:text()}).catch(function(){})};rw.append(s)}
 var pd=el("button",null,"PDF / печать");pd.onclick=pdf;rw.append(pd);
 var z=el("button",null,"Очистить");z.onclick=function(){if(confirm("Очистить список?")){L=[];save()}};rw.append(z);
 pan.append(rw);
}
function pdf(){
 var w=window.open("","_blank");if(!w){alert("Разрешите всплывающие окна для печати");return}
 var e=function(x){return String(x==null?"":x).replace(/[&<>]/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;"}[c]})};
 var rows=L.map(function(x,i){return "<tr><td>"+(i+1)+"</td><td>"+e(x.name)+"</td><td>"+e(x.code||"")+"</td><td>"+e((x.oe||[]).join(" / ")||"уточнить")+"</td><td>"+e(x.alt||"")+"</td><td>"+(x.q||1)+"</td></tr>"}).join("");
 w.document.write("<!DOCTYPE html><html lang=ru><head><meta charset=utf-8><title>Заказ запчастей</title><style>body{font:14px system-ui,sans-serif;margin:24px;color:#111}h1{font-size:18px}table{border-collapse:collapse;width:100%}td,th{border:1px solid #999;padding:6px;text-align:left;vertical-align:top}th{background:#eee}p{color:#444}</style></head><body><h1>Запрос запчастей</h1><p>"+((window.QCAR&&QCAR.order.head)||"")+". VIN сообщу отдельно — прошу проверить номера по VIN.</p><table><tr><th>№</th><th>Деталь</th><th>Код</th><th>Номер Renault</th><th>Аналог</th><th>Кол-во</th></tr>"+rows+"</table><p>Дата: "+new Date().toLocaleDateString("ru-RU")+"</p></body></html>");
 w.document.close();setTimeout(function(){w.focus();w.print()},300);
}
function addItem(o){if(!L.some(function(x){return x.n===o.n}))L.push(o);save()}
window.QO={
 addPart:function(code,name){addItem({n:"p:"+code,name:name,code:code,oe:[],alt:"",q:1})},
 /* позиция из меню-каталога: свой ключ, артикулы OE; повторное нажатие — убрать */
 add:function(it){if(has(it.n)){L=L.filter(function(x){return x.n!==it.n});save();return false}addItem(it);return true},
 has:function(n){return has(n)},
 hasPart:function(code){return has("p:"+code)},
 btn:function(s,code){
  var b=el("button","ord");b.dataset.n=s.n;
  b.onclick=function(){
   if(has(s.n))L=L.filter(function(x){return x.n!==s.n});
   else{var a=s.alt?Object.keys(s.alt).map(function(k){return k+" "+s.alt[k]}).join(", "):"";L.push({n:s.n,name:s.name,code:code||(s.parts&&s.parts[0])||"",oe:s.oe||[],alt:a,q:1})}
   save();
  };
  var on=has(s.n);b.textContent=on?"✓ В заказе":"+ В заказ";b.classList.toggle("on",on);return b;
 },
 text:text,list:function(){return L}
};
addEventListener("DOMContentLoaded",function(){
 fab=el("button",null,"");fab.id="ordfab";fab.onclick=function(){pan.style.display=pan.style.display==="block"?"none":"block";if(pan.style.display==="block")draw()};
 pan=el("div");pan.id="ordp";
 document.body.append(fab,pan);upd();
});
})();
