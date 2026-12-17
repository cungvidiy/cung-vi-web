(function(){
var SITE="https://doanngoctuongvi.goatcounter.com",d=document,ls=window.localStorage;
if(location.search.indexOf("khongdem=1")>-1){try{ls.setItem("kv_owner","1")}catch(e){}}
if(location.search.indexOf("khongdem=0")>-1){try{ls.removeItem("kv_owner")}catch(e){}}
var owner=false;try{owner=ls.getItem("kv_owner")==="1"}catch(e){}
var bot=navigator.webdriver||/bot|crawl|spider|headless|lighthouse/i.test(navigator.userAgent);
if(!owner&&!bot){var s=d.createElement("script");s.async=true;s.src="//gc.zgo.at/count.js";s.setAttribute("data-goatcounter",SITE+"/count");d.head.appendChild(s)}
function p(x){return(x<10?"0":"")+x}
function iso(t){return t.getUTCFullYear()+"-"+p(t.getUTCMonth()+1)+"-"+p(t.getUTCDate())}
var n=new Date(Date.now()+7*3600*1000),T=new Date(Date.UTC(n.getUTCFullYear(),n.getUTCMonth(),n.getUTCDate()));
var dow=T.getUTCDay()||7,wk=new Date(T.getTime()-(dow-1)*864e5);
var mo=new Date(Date.UTC(T.getUTCFullYear(),T.getUTCMonth(),1)),yr=new Date(Date.UTC(T.getUTCFullYear(),0,1));
var tm=new Date(T.getTime()+864e5);
var K=[["d",iso(T),"Hôm nay"],["w",iso(wk),"Tuần này"],["m",iso(mo),"Tháng này"],["y",iso(yr),"Năm nay"],["t",null,"Tổng"]];
function call(st){var u=SITE+"/counter/TOTAL.json"+(st?"?start="+st+"&end="+iso(tm):"");return fetch(u).then(function(r){return r.ok?r.json():null}).then(function(j){return j?parseInt(String(j.count).replace(/\D/g,""),10)||0:null}).catch(function(){return null})}
function run(){
var box=d.createElement("div");box.className="vcount";box.setAttribute("aria-label","Số lượt truy cập");
box.innerHTML='<b>Lượt truy cập</b><ul>'+K.map(function(k){return'<li><span>'+k[2]+'</span><em data-k="'+k[0]+'">…</em></li>'}).join("")+'</ul>';
var st=d.createElement("style");st.textContent=".vcount{max-width:1180px;margin:18px auto 0;padding:14px 22px 0;border-top:1.5px dashed color-mix(in srgb,currentColor 35%,transparent);font-size:14px;text-align:left}.vcount b{display:block;margin-bottom:8px;font-family:'Baloo 2',sans-serif;font-size:16px}.vcount ul{list-style:none;margin:0;padding:0;display:flex;flex-wrap:wrap;gap:8px}.vcount li{background:rgba(255,255,255,.55);border-radius:14px;padding:6px 12px;display:flex;flex-direction:column;align-items:center;min-width:84px}.vcount li span{font-size:12px;opacity:.8}.vcount li em{font-style:normal;font-weight:800;font-size:17px}";
d.head.appendChild(st);
var f=d.querySelector("footer")||d.body;f.appendChild(box);
function fill(){K.forEach(function(k){call(k[1]).then(function(v){var el=box.querySelector('[data-k="'+k[0]+'"]');if(el)el.textContent=v===null?"–":v.toLocaleString("vi-VN")})})}
setTimeout(fill,owner||bot?0:1500);
}
if(d.readyState==="loading")d.addEventListener("DOMContentLoaded",run);else run();
})();
