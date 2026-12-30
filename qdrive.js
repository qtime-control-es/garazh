/* Работа коробки PF6: валы, шестерни, синхронизаторы, дифференциал и приводы вращаются по выбранной передаче.
   Передаточные числа и оси — из drive.js пакета PF6. Только на собранной машине; остальное на время скрыто. */
(function(){
var W={1:-11/43,2:-19/40,3:-31/43,4:-41/40,5:-41/31,6:-47/28,R:19/40*27/47,N:0},G=['1','2','3','4','5','6','R','N'];
function U(a){var m=Math.hypot(a[0],a[1],a[2]);return [a[0]/m,a[1]/m,a[2]/m]}
var z=[0,0,1],d=[2188.83764022,467.88758413,0],AX={input:[[2380,530,0],z],lower:[[2334.83506724,467.02080622,0],z],upper:[[2300.26608634,562.22581284,0],z],diff:[d,z]},B={};
function A(ax,sp,ns){ns.split(' ').forEach(function(k){B[k]=[ax,sp]})}
A('input','input','val_kpp_perv oboyma_kpp_vn_pered_perv oboyma_kpp_vn_zad_perv shesternya_perv_1 shesternya_perv_2 shesternya_perv_3 shesternya_perv_4 shesternya_perv_5 shesternya_perv_6 vtulka_kpp_perv_1 vtulka_kpp_perv_2 vtulka_kpp_perv_3 vtulka_kpp_perv_4 vtulka_kpp_perv_5 vtulka_kpp_perv_6');
A('lower','output','val_kpp_nizh shesternya_gp_nizh oboyma_kpp_vn_pered_nizh oboyma_kpp_vn_zad_nizh vtulka_kpp_nizh_1 vtulka_kpp_nizh_2 stupica_sinhr_12 mufta_sinhr_12 kolco_sinhr_1 kolco_sinhr_2 stupica_sinhr_56 mufta_sinhr_56 kolco_sinhr_5 kolco_sinhr_6');
A('upper','output','val_kpp_verh shesternya_gp_verh oboyma_kpp_vn_pered_verh oboyma_kpp_vn_zad_verh vtulka_kpp_verh_1 vtulka_kpp_verh_2 vtulka_kpp_verh_3 stupica_sinhr_34 mufta_sinhr_34 kolco_sinhr_3 kolco_sinhr_4 stupica_sinhr_r mufta_sinhr_r kolco_sinhr_r stopor_muften_r');
A('lower','1','shesternya_ved_1');A('lower','2','shesternya_ved_2 shesternya_perv_r');A('upper','3','shesternya_ved_3');A('upper','4','shesternya_ved_4');
A('lower','5','shesternya_ved_5');A('lower','6','shesternya_ved_6');A('upper','R','shesternya_ved_r');
A('input','release','vc_shariki');A('input','cageIn','separator_kpp_pered_perv separator_kpp_zad_perv');
A('upper','cageOut','separator_kpp_pered_verh separator_kpp_zad_verh');A('lower','cageOut','separator_kpp_pered_nizh separator_kpp_zad_nizh');
G.slice(0,7).forEach(function(i){A(/[34R]/.test(i)?'upper':'lower','needle'+i,'igolchatyy_kpp_'+i.toLowerCase())});A('lower','needle2','igolchatyy_kpp_r2');A('diff','drive','promezhutochny_val');
['lev','prav'].forEach(function(sd){var L=sd==='lev',sg=L?-1:1,b=[d[0],d[1],L?-448:293],g=[2243.5,349.45,780*sg],e=U(g.map(function(v,i){return (v-b[i])*sg}));
 AX[sd+'bar']=[b,e];AX[sd+'end']=[g,e];AX[sd+'cup']=[g,z];AX[sd+'mid']=[g,U([e[0],e[1],e[2]+1])];
 function S(ax,ns){A(ax,'drive',ns.split(' ').map(function(n){return n+'_'+sd}).join(' '))}
 S('diff','shrus_vnutrenniy homut_shrusa_1');S(sd+'bar','val_privoda tripod tripod_rolik_1 tripod_rolik_2 tripod_rolik_3 stopor_tripoda homut_shrusa_2');
 S(sd+'end','zvezda_shrusa homut_shrusa_3');S(sd+'cup','shrus_naruzhny homut_shrusa_4');S(sd+'mid','separator_shrusa sharik_shrusa_1 sharik_shrusa_2 sharik_shrusa_3 sharik_shrusa_4 sharik_shrusa_5 sharik_shrusa_6')});
function entry(k){if(/^(dm_(?!front_|reg_|sl_|rear_)|sd_|vc_podshipnik$)/.test(k))return ['input','input'];if(/^diff_(venec|korpus|os|dyubel|fl_bolt_\d+|poluos_\w+|satellit_\d+|podkladka_\d+|shayba_\w+)$/.test(k))return ['diff','drive'];return B[k]}
var on=false,raf=0,deg=0,last=0,gear='1',st=null,btn,gb,paused=false;
function L(){return (window.__qt&&__qt.lr())||[]}
function set(a){var th=a*Math.PI/180,r={input:1,release:.41,cageIn:.423};r.output=W[gear];r.drive=gear==='N'?0:-W[gear]*16/67;r.cageOut=r.output*.43;
 G.slice(0,7).forEach(function(i){r['needle'+i]=r.output*.453+W[i]*.547});
 st.ps.forEach(function(o){var x=th*r[o.sp],n=o.g;if(!x){n.position.copy(o.p);n.quaternion.copy(o.q);return}
  o.t.setFromAxisAngle(o.ax,x);n.position.copy(o.dl).applyQuaternion(o.t).add(o.or);n.quaternion.multiplyQuaternions(o.t,o.q)})}
function tick(ts){if(!on)return;if(last&&!paused)deg+=(ts-last)*0.36;last=ts;set(deg);raf=requestAnimationFrame(tick)}
function start(){if(on||!window.__qt||__qt.et()>0.001)return;if(window.QCR&&QCR.on())QCR.stop();var ps=[];
 L().forEach(function(e){var k=e.g.name,en=entry(k);if(!en)return;var p=e.g.position,c=AX[en[0]],or=p.clone().set(c[0][0]/6225,c[0][1]/6225,c[0][2]/6225);
  ps.push({g:e.g,sp:en[1],p:p.clone(),q:e.g.quaternion.clone(),or:or,dl:p.clone().sub(or),ax:p.clone().set(c[1][0],c[1][1],c[1][2]),t:e.g.quaternion.clone()})});
 if(ps.length<100)return;var vis=new Set(ps.map(function(o){return o.g}));
 st={all:L().map(function(e){return {g:e.g,v:e.g.visible}}),ps:ps};L().forEach(function(e){if(!vis.has(e.g))e.g.visible=false});
 try{__qt.fo(new Set(ps.filter(function(o){return !/privod|shrus|tripod|homut|promezh/.test(o.g.name)}).map(function(o){return o.g.name})))}catch(x){}
 on=true;paused=false;last=0;deg=0;raf=requestAnimationFrame(tick);upd()}
function stop(){if(!on)return;on=false;cancelAnimationFrame(raf);st.ps.forEach(function(o){o.g.position.copy(o.p);o.g.quaternion.copy(o.q)});st.all.forEach(function(o){o.g.visible=o.v});st=null;upd()}
function upd(){if(!btn)return;btn.textContent=on?"Стоп коробка":"Коробка";btn.classList.toggle("on",on);gb.style.display=on?"":"none";gb.textContent="Передача: "+gear}
function next(){gear=G[(G.indexOf(gear)+1)%G.length];deg=0;upd()}
window.QDR={start:start,stop:stop,on:function(){return on},n:function(){return st?st.ps.length:0},gear:function(g){if(g!=null&&W.hasOwnProperty(g)){gear=g;deg=0;upd()}return gear},set:function(a){if(on){paused=true;deg=a;set(a)}},play:function(){paused=false}};
addEventListener("DOMContentLoaded",function(){var bar=document.getElementById("bar");if(!bar)return;
 btn=document.createElement("button");btn.id="kpb";btn.textContent="Коробка";btn.style.display="none";btn.title="Работа коробки передач и приводов";btn.onclick=function(){on?stop():start()};
 gb=document.createElement("button");gb.id="kpg";gb.style.display="none";gb.onclick=next;
 var ref=document.getElementById("rem")||document.getElementById("rs");bar.insertBefore(btn,ref);bar.insertBefore(gb,ref);
 var t=setInterval(function(){if(L().some(function(e){return e.g.name==='val_kpp_perv'})){btn.style.display="";clearInterval(t)}},1000);
 var cb=document.getElementById("crk");if(cb)cb.addEventListener("click",function(){if(on)stop()},true)});
addEventListener("pointerdown",function(e){if(on&&e.target&&/^(go|k|dr|kz)$/.test(e.target.id))stop()},true);
})();
