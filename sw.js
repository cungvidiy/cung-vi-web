/* Giữ app Cùng Vi mở được khi mất mạng.
   Có mạng thì luôn lấy bản mới nhất; mất mạng mới dùng bản đã lưu, nên sửa trang web không cần đổi gì ở đây. */
const KHUNG='cv-khung-1',ANH='cv-anh-1',TOIDA=400;
const SAN=['app.html','app.css','app.js','manifest.webmanifest','phoi-vai.html','phoi-vai-data.js','vai-data.js','shell.js','guard.js','site.css','thuvien.css','kinusaiga-la-gi.html','cap-do-kit.html','tro-choi/index.html','tro-choi/choi.js','tro-choi/tranh.js','img/logo-ngang.svg','img/logo-ngang-toi.svg','img/anh-that/vi-chon-vai.webp','img/vi-cute.webp','img/phong-canh/mau/pc02-ho-tinh-duoi-nui-tuyet.webp','img/phong-canh/net-lien/pc02-netlien.webp','icons/icon-192.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(KHUNG).then(c=>Promise.all(SAN.map(u=>c.add(u).catch(()=>{})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('cv-')&&x!==KHUNG&&x!==ANH).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
const cat=async(ten,rq,rs)=>{if(rs.status!==200)return;const c=await caches.open(ten);await c.put(rq,rs);if(ten===ANH){const k=await c.keys();for(const x of k.slice(0,Math.max(0,k.length-TOIDA)))await c.delete(x)}};
self.addEventListener('fetch',e=>{
 const r=e.request,u=new URL(r.url);if(r.method!=='GET'||r.headers.has('range'))return;
 const phong=/^fonts\.(googleapis|gstatic)\.com$/.test(u.hostname);
 if(u.origin!==location.origin&&!phong)return;
 const anh=r.destination==='image'||/\.(webp|png|jpe?g|svg)$/.test(u.pathname),ten=anh?ANH:KHUNG;
 /* phoi-vai.html?mau=... đều là một trang */
 const khoa=r.mode==='navigate'?u.origin+u.pathname:r;
 e.respondWith((async()=>{
  const cu=()=>caches.match(khoa);
  if(phong&&u.hostname.includes('gstatic')){const c=await cu();if(c)return c}
  try{const m=await fetch(r);if(m.ok)e.waitUntil(cat(ten,khoa,m.clone()).catch(()=>{}));return m}
  catch(x){return await cu()||(r.mode==='navigate'&&await caches.match('app.html'))||Response.error()}
 })())});
