(function(){
var NS="kinusaiga-vn-8f3a",API="https://abacus.jasoncameron.dev/",d=document,ls=window.localStorage;
if(location.search.indexOf("khongdem=1")>-1){try{ls.setItem("kv_owner","1")}catch(e){}}
if(location.search.indexOf("khongdem=0")>-1){try{ls.removeItem("kv_owner")}catch(e){}}
var owner=false;try{owner=ls.getItem("kv_owner")==="1"}catch(e){}
var bot=navigator.webdriver||/bot|crawl|spider|headless|lighthouse/i.test(navigator.userAgent);
var n=new Date(Date.now()+7*3600*1000),y=n.getUTCFullYear(),m=n.getUTCMonth()+1,dd=n.getUTCDate();
function p(x){return(x<10?"0":"")+x}
var t=new Date(Date.UTC(y,m-1,dd)),dow=t.getUTCDay()||7;t.setUTCDate(t.getUTCDate()+4-dow);
var wy=t.getUTCFullYear(),wn=Math.ceil(((t-new Date(Date.UTC(wy,0,1)))/864e5+1)/7);
var K=[["d","d-"+y+p(m)+p(dd),"Hôm nay"],["w","w-"+wy+"W"+p(wn),"Tuần này"],["m","m-"+y+p(m),"Tháng này"],["y","y-"+y,"Năm nay"],["t","tong","Tổng"]];
var seen={};try{seen=JSON.parse(ls.getItem("kv_seen")||"{}")}catch(e){}
function call(kind,key){return fetch(API+kind+"/"+NS+"/"+key).then(function(r){return r.ok?r.json():{value:0}}).then(function(j){return j.value}).catch(function(){return null})}
function run(){
var box=d.createElement("div");box.className="vcount";box.setAttribute("aria-label","Số lượt truy cập");
box.innerHTML='<b>Lượt truy cập</b><ul>'+K.map(function(k){return'<li><span>'+k[2]+'</span><em data-k="'+k[0]+'">…</em></li>'}).join("")+'</ul>';
var st=d.createElement("style");st.textContent=".vcount{max-width:1180px;margin:18px auto 0;padding:14px 22px 0;border-top:1.5px dashed color-mix(in srgb,currentColor 35%,transparent);font-size:14px;text-align:left}.vcount b{display:block;margin-bottom:8px;font-family:'Baloo 2',sans-serif;font-size:16px}.vcount ul{list-style:none;margin:0;padding:0;display:flex;flex-wrap:wrap;gap:8px}.vcount li{background:rgba(255,255,255,.55);border-radius:14px;padding:6px 12px;display:flex;flex-direction:column;align-items:center;min-width:84px}.vcount li span{font-size:12px;opacity:.8}.vcount li em{font-style:normal;font-weight:800;font-size:17px}";
d.head.appendChild(st);
var f=d.querySelector("footer")||d.body;f.appendChild(box);
K.forEach(function(k){
var hit=!owner&&!bot&&seen[k[0]]!==k[1];
call(hit?"hit":"get",k[1]).then(function(v){
if(hit&&v!==null){seen[k[0]]=k[1];try{ls.setItem("kv_seen",JSON.stringify(seen))}catch(e){}}
var el=box.querySelector('[data-k="'+k[0]+'"]');if(el)el.textContent=v===null?"–":v.toLocaleString("vi-VN");
if(v===null&&!hit)return;
});});
}
if(d.readyState==="loading")d.addEventListener("DOMContentLoaded",run);else run();
})();
