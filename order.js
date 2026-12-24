/* Список для заказа: хранится только в этом браузере. VIN, госномер и данные клиента не хранятся. */
(function(){
var KEY="qt_order_v1",L=[];
try{L=JSON.parse(localStorage.getItem(KEY)||"[]")||[]}catch(e){L=[]}
function save(){try{localStorage.setItem(KEY,JSON.stringify(L))}catch(e){}upd()}
function has(n){return L.some(function(x){return x.n===n})}
function el(t,c,x){var e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e}
var fab,pan;
function text(){
 var t="Запрос запчастей: Renault Master III (2019–2022), 2.3 dCi M9T, передний привод, L3H2.\nVIN сообщу отдельно — прошу проверить номера по VIN.\n";
 L.forEach(function(x,i){
  t+="\n"+(i+1)+". "+x.name+(x.q>1?" — "+x.q+" шт.":"");
  if(x.oe&&x.oe.length)t+="\n   Номер Renault: "+x.oe.join(" / ");
  if(x.alt)t+="\n   Аналог: "+x.alt;
 });
 return t+"\n";
}
function upd(){
 if(!fab)return;
 fab.textContent="Заказ: "+L.length;fab.style.display=L.length?"block":"none";
 document.querySelectorAll("button.ord").forEach(function(b){var on=has(+b.dataset.n);b.textContent=on?"✓ В заказе":"+ В заказ";b.classList.toggle("on",on)});
 if(pan&&pan.style.display==="block")draw();
}
function draw(){
 pan.innerHTML="";
 var x=el("button","x","×");x.setAttribute("aria-label","Закрыть");x.onclick=function(){pan.style.display="none"};pan.append(x);
 pan.append(el("b",null,"Список для заказа"));
 pan.append(el("div","g","Номера из открытых каталогов. Перед заказом поставщик сверяет по VIN. VIN здесь не хранится."));
 if(!L.length){pan.append(el("p",null,"Пусто. Нажмите на деталь и «+ В заказ»."));return}
 var ul=el("div","cat");
 L.forEach(function(it,i){
  var r=el("div","ci");r.append(el("div","cn",(i+1)+". "+it.name));
  if(it.oe&&it.oe.length)r.append(el("div","cm","Renault: "+it.oe.join(" / ")));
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
 if(navigator.share){var s=el("button",null,"Отправить");s.onclick=function(){navigator.share({title:"Запчасти Master",text:text()}).catch(function(){})};rw.append(s)}
 var z=el("button",null,"Очистить");z.onclick=function(){if(confirm("Очистить список?")){L=[];save()}};rw.append(z);
 pan.append(rw);
}
window.QO={
 btn:function(s){
  var b=el("button","ord");b.dataset.n=s.n;
  b.onclick=function(){
   if(has(s.n))L=L.filter(function(x){return x.n!==s.n});
   else{var a=s.alt?Object.keys(s.alt).map(function(k){return k+" "+s.alt[k]}).join(", "):"";L.push({n:s.n,name:s.name,oe:s.oe||[],alt:a,q:1})}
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
