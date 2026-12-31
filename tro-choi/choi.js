"use strict";
/* Trò chơi Ấn vải vào khe. Dữ liệu tranh ở tranh.js (tạo bằng ma-nguon/chuan-bi.py). */
const $=i=>document.getElementById(i),MUC={de:["Dễ","cho bé"],vua:["Vừa","cho cả nhà"],kho:["Khó","cho người lớn"]};
const EM=matchMedia("(prefers-reduced-motion:reduce)").matches;
const luu={doc(k,d){try{return JSON.parse(localStorage.getItem("anvai_"+k))??d}catch(e){return d}},ghi(k,v){try{localStorage.setItem("anvai_"+k,JSON.stringify(v))}catch(e){}}};
const DS=window.TRANH||[],cv=$("cv"),g=cv.getContext("2d");
let G=null;            // ván đang chơi
let V={s:1,x:0,y:0,s0:1}; // khung nhìn: tỉ lệ và vị trí tranh trên màn hình
let dpr=1,cw=0,ch=0,ban=true,lo=0;

/* ---------- Tiếng và nhạc (tự tạo bằng Web Audio, không dùng tệp ngoài) ---------- */
let ac=null,ra=null,kenhTieng=null,kenhNhac=null,nz=null,soat=null,soatG=null,soatF=null,cam=null,coTieng=luu.doc("tieng",true),coNhac=luu.doc("nhac",true),sotCuoi=0,mietCuoi=0;
/* iPhone đang gạt nút im lặng thì tắt Web Audio. Báo là phát nhạc, và cho một thẻ audio rỗng chạy kèm, thì tiếng vẫn ra loa. */
function wavRong(){const n=800,b=new Uint8Array(44+n).fill(128),v=new DataView(b.buffer),t=(o,x)=>[...x].forEach((c,i)=>b[o+i]=c.charCodeAt(0));t(0,"RIFF");v.setUint32(4,36+n,true);t(8,"WAVEfmt ");v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,1,true);v.setUint32(24,8000,true);v.setUint32(28,8000,true);v.setUint16(32,1,true);v.setUint16(34,8,true);t(36,"data");v.setUint32(40,n,true);return"data:audio/wav;base64,"+btoa(String.fromCharCode(...b))}
function am(){if(!coTieng&&!coNhac)return null;try{
  if(!ac){try{if(navigator.audioSession)navigator.audioSession.type="playback"}catch(e){}
    ac=new(window.AudioContext||window.webkitAudioContext)();const sr=ac.sampleRate;
    ra=ac.createDynamicsCompressor();ra.threshold.value=-14;ra.ratio.value=6;ra.attack.value=.003;ra.release.value=.15;const to=ac.createGain(),em=ac.createWaveShaper(),cg=new Float32Array(2049);to.gain.value=1.1;for(let i=0;i<2049;i++)cg[i]=Math.tanh((i/1024-1)*1.5)*.95;em.curve=cg;ra.connect(to).connect(em).connect(ac.destination); // em: chặn đỉnh cho khỏi rè
    ac.ra=em;
    kenhTieng=ac.createGain();kenhNhac=ac.createGain();kenhTieng.gain.value=coTieng?1:0;kenhNhac.gain.value=coNhac?.55:0;kenhTieng.connect(ra);kenhNhac.connect(ra);
    nz=ac.createBuffer(1,sr,sr);let d=nz.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
    // tiếng sột soạt: hàng trăm tiếng cọ sợi vải rất ngắn chồng lên nền xào xạc, lên xuống từng nhịp sột, soạt
    soat=ac.createBuffer(1,sr*2,sr);d=soat.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=(Math.random()*2-1)*.16;
    for(let k=0;k<230;k++){const o=Math.random()*d.length|0,n=sr*(.004+Math.random()*.022)|0,a=.25+Math.random()**2*.9;for(let i=0;i<n;i++)d[(o+i)%d.length]+=(Math.random()*2-1)*a*Math.min(1,i/40)*(1-i/n)**2}
    for(let i=0,p=0;i<d.length;i++){const u=(i/d.length*14)%1,le=(i/d.length*14|0)%2;p=Math.min(1,u*7)*Math.exp(-u*(le?1.6:2.6));d[i]*=.18+1.15*p*(le?.8:1)}
    const s=ac.createBufferSource(),h=ac.createBiquadFilter();s.buffer=soat;s.loop=true;h.type="highpass";h.frequency.value=650;soatF=ac.createBiquadFilter();soatF.type="peaking";soatF.frequency.value=2600;soatF.Q.value=.8;soatF.gain.value=6;soatG=ac.createGain();soatG.gain.value=0;s.connect(h).connect(soatF).connect(soatG).connect(kenhTieng);s.start();
    cam=new Audio(wavRong());cam.loop=true;cam.setAttribute("playsinline","")}
  if(ac.state!=="running"){const p=ac.resume();p&&p.catch(()=>{})}
  if(cam&&cam.paused&&!document.hidden){const p=cam.play();p&&p.catch(()=>{})}
  return ac}catch(e){return null}}
/* Trên điện thoại, trình duyệt chỉ cho phát tiếng khi ngón tay nhấc lên hoặc bấm nút, nên thử mở lại ở mọi lần chạm */
for(const t of["pointerup","touchend","click","keydown"])addEventListener(t,()=>{if(G||ac)am()},{capture:true,passive:true});
document.addEventListener("visibilitychange",()=>{if(!ac)return;if(document.hidden){cam&&cam.pause();ac.suspend().catch(()=>{})}else am()});
function xao(f,q,dai,to,tre=0,f2=f){const a=am();if(!a)return;const t=a.currentTime+tre,s=a.createBufferSource(),b=a.createBiquadFilter(),v=a.createGain();s.buffer=nz;b.type="bandpass";b.Q.value=q;b.frequency.setValueAtTime(f,t);b.frequency.exponentialRampToValueAtTime(f2,t+dai);v.gain.setValueAtTime(0,t);v.gain.linearRampToValueAtTime(to,t+dai*.15);v.gain.exponentialRampToValueAtTime(.001,t+dai);s.connect(b).connect(v).connect(kenhTieng);s.start(t,Math.random()*.7,dai+.02)}
/* dây đàn gảy (Karplus-Strong), dùng cho cả nhạc nền và tiếng xong mảng */
const day={};
function gay(f,to,t,kenh){const a=ac;if(!a)return;const sr=a.sampleRate,n=Math.round(sr/f);if(!day[n]){const L=sr*2.4|0,b=a.createBuffer(1,L,sr),d=b.getChannelData(0);let p=0;for(let i=0;i<n;i++){p=p*.45+(Math.random()*2-1)*.55;d[i]=p}const g=Math.min(.4985,.4995-n*.000002);for(let i=n+1;i<L;i++)d[i]=(d[i-n]+d[i-n-1])*g;let m=0;for(let i=0;i<L;i++)m=Math.max(m,Math.abs(d[i]));for(let i=0;i<L;i++)d[i]*=Math.min(1,(L-i)/(sr*.3))/m;day[n]=b}
  const s=a.createBufferSource(),v=a.createGain();s.buffer=day[n];s.playbackRate.value=f*(n+.5)/sr;v.gain.value=to;s.connect(v).connect(kenh);s.start(t)}
function not(f,to,dai,tre=0){const a=am();if(a)gay(f,to*2.6,a.currentTime+tre,kenhTieng)}
const CAO=[293.7,329.6,392,440,493.9,587.3,659.3,784,880,987.8]; // năm cung vui
function sot(n){const t=performance.now();if(t-sotCuoi<55)return;sotCuoi=t;xao(1500+Math.random()*1500,.8,.09+Math.random()*.05,Math.min(1,.6+n*.08),0,900)}
/* ngón tay đang miết: tiếng sột soạt kéo dài, nhanh thì to và sắc hơn */
function mietTieng(px){if(!ac||!coTieng||!soatG)return;const v=Math.min(1,px/14),t=ac.currentTime;mietCuoi=performance.now();soatG.gain.setTargetAtTime(.3+v*.45,t,.025);soatF.frequency.setTargetAtTime(1900+v*1700,t,.05)}
function nghiTieng(){if(ac&&soatG&&mietCuoi&&performance.now()-mietCuoi>70){mietCuoi=0;soatG.gain.setTargetAtTime(0,ac.currentTime,.045)}}
function phup(i){xao(2600,.6,.24,1.3,0,500);xao(240,.8,.13,1.1,.02,110);const k=[0,2,3,5,4,6,5,7][i%8];not(CAO[k],.2,1,.07);not(CAO[Math.min(9,k+2)],.15,1,.16)}
/* mừng xong tranh: khúc nhạc thắng, tiếng "ting" cho từng ngôi sao, rồi vỗ tay */
let voTay=null;
function hoanTat(n=3){const a=am();if(!a)return;[0,2,3,5,7].forEach((k,i)=>not(CAO[k],.2,2,i*.11));[0,3,5].forEach(k=>not(CAO[k],.18,2,.62));
  for(let i=0;i<n;i++){const t=TSAO(i)/1000;not(CAO[5+i*2],.3,2,t);not(CAO[Math.min(9,7+i)]*2,.14,1.5,t+.05);xao(5200,1.2,.28,.35,t,7800)}
  const sr=a.sampleRate;if(!voTay){voTay=a.createBuffer(1,sr*3.4|0,sr);const d=voTay.getChannelData(0),L=d.length;for(let k=0;k<420;k++){const u=Math.random(),o=u*L*.94|0,m=sr*.022|0,v=(.25+Math.random()*.6)*Math.min(1,u*5)*(1-u)**.8;for(let i=0;i<m&&o+i<L;i++)d[o+i]+=(Math.random()*2-1)*v*Math.exp(-i/(sr*.0045))}}
  const s=a.createBufferSource(),b=a.createBiquadFilter(),v=a.createGain(),t=a.currentTime+TSAO(n-1)/1000+.25;s.buffer=voTay;b.type="bandpass";b.frequency.value=1500;b.Q.value=.45;v.gain.value=1.1;s.connect(b).connect(v).connect(kenhTieng);s.start(t);
  if(coNhac){const k=kenhNhac.gain,t0=a.currentTime;k.setTargetAtTime(.12,t0,.1);k.setTargetAtTime(.55,t+3,.6)}}
const TSAO=i=>650+i*430; // lúc ngôi sao thứ i bật ra, tính bằng mili giây
/* Nhạc nền: giai điệu đàn dây năm cung, tự lặp, chỉ chạy lúc đang chơi */
const DIEU=["3.5.653.4.32..0.","2.3.5.432.......","5.6.7.656.53..2.","3.202.3.2.......","5.7.8.756.5.3.5.","6.532.3.5.......","3.5.6.532.0.2.3.","2...0...2......."],TRAM=[[196,146.8],[164.8,146.8],[196,220],[146.8,196],[196,146.8],[220,146.8],[164.8,220],[146.8,196]];
let nhip=0,luc=0;
setInterval(()=>{if(!ac||!coNhac||!G||document.hidden||ac.state!=="running"){luc=0;return}const t=ac.currentTime;if(!luc||luc<t-.3)luc=t+.15;
  while(luc<t+.6){const o=nhip>>4&7,i=nhip&15,c=DIEU[o][i],e=(i%2?.012:0)+Math.random()*.008;if(c!==".")gay(CAO[+c],.5+(i%8?0:.12)+Math.random()*.08,luc+e,kenhNhac);if(i%8===0)gay(TRAM[o][i>>3],.55,luc,kenhNhac);if(i%8===4)gay(TRAM[o][i>>3]*2,.2,luc+.01,kenhNhac);nhip++;luc+=.27}},150);

/* ---------- Mức sao theo thời gian: đổi số ở đây ----------
   TB = thời gian trung bình của một người bình thường, tính bằng giây, cho từng bức.
   Trong mức trung bình 3 sao, tới 1,5 lần mức đó 2 sao, lâu hơn 1 sao. Bấm nhầm không bị tính.
   Vi chơi gs19 hết 5:32 (31/12/2026, trên máy tính, đã quen tay), mm05 hết 5:07; mốc đã nới thêm;
   dv11 ước lượng từ số mảng và
   tổng chiều dài đường phải miết (ma-nguon/uoc-luong-gio.py); be04 cộng thêm giờ cho bé. */
const TB={be04:150,gs19:390,mm05:360,dv11:750};
const moc=(m,n)=>n===3?TB[m.id]:Math.round(TB[m.id]*1.5);
const giay=v=>Math.floor(v.t/1000),sao=(m,v)=>giay(v)<=moc(m,3)?3:giay(v)<=moc(m,2)?2:1;
const SAO=n=>`<span class="sao" role="img" aria-label="${n} sao">${"★".repeat(n)}<i>${"★".repeat(3-n)}</i></span>`;
/* Ngôi sao vải vàng có đường khâu */
const SAOVAI=(co,i=0)=>`<svg viewBox="0 0 100 100" class="${co?"co":"trong"}" style="animation-delay:${TSAO(i)}ms" aria-hidden="true"><path d="M50 8 61.5 35.5 91 38 68.5 57.5 75.5 87 50 71 24.5 87 31.5 57.5 9 38 38.5 35.5Z"/>${co?'<path class="chi" d="M50 21 58 41 79 43 63 57 68 77 50 66 32 77 37 57 21 43 42 41Z"/>':""}</svg>`;
const HANGSAO=n=>`<span class="hangsao" role="img" aria-label="${n} trên 3 sao">${[0,1,2].map(i=>SAOVAI(i<n,i)).join("")}</span>`;
const KHEN={3:["Xuất sắc!","Tuyệt vời!","Đôi tay vàng!"],2:["Giỏi quá!","Khéo tay lắm!"],1:["Làm được rồi!","Giỏi lắm!"]},GIUA=["Đẹp lắm!","Khéo tay quá!","Sắp xong rồi, cố lên!"];
const chonLoi=a=>a[Math.random()*a.length|0];
const gio=x=>Math.floor(x/60)+":"+String(Math.floor(x%60)).padStart(2,"0");
const esc=t=>String(t).replace(/[&<>"']/g,c=>"&#"+c.charCodeAt(0)+";");

/* ---------- Chọn tranh ---------- */
let kieu=luu.doc("kieu","tha"),soNg=luu.doc("songuoi",1),tenNg=luu.doc("ten",["","","",""]);
let THI=luu.doc("luotthi",null); // cuộc thi đang dở: {id, ten:[...], kq:[{t}...]}
if(THI&&!DS.some(m=>m.id===THI.id))THI=null;
const ghiThi=v=>{THI=v;luu.ghi("luotthi",v)};
const khoa=m=>m.id+(kieu==="thi"?"_thi":"");  // ván dở của hai chế độ giữ riêng
const docVan=m=>{const v=luu.doc(khoa(m),null);return Array.isArray(v)?{x:v,t:0}:v||{x:[],t:0}};
const kyLuc=m=>luu.doc("kyluc_"+m.id,null);
const ten=i=>tenNg[i].trim()||"Người "+(i+1);
function veDs(){
  const thi=kieu==="thi",nhieu=thi&&soNg>1;
  for(const b of $("che").children)b.setAttribute("aria-pressed",b.dataset.k===kieu);
  for(const b of $("so").children)b.setAttribute("aria-pressed",+b.dataset.n===soNg);
  $("soNg").hidden=!thi;$("oTen").hidden=!nhieu;
  if(nhieu&&$("tenNg").children.length!==soNg)$("tenNg").innerHTML=tenNg.slice(0,soNg).map((t,i)=>`<label for="ten${i}">Lượt ${i+1}<input id="ten${i}" data-i="${i}" maxlength="14" autocomplete="off" placeholder="Người ${i+1}" value="${esc(t)}"></label>`).join("");
  loiKieu();
  $("dangThi").hidden=!THI;if(THI){$("dangThi").firstElementChild.textContent=`Đang thi dở bức ${DS.find(m=>m.id===THI.id).ten}, xong ${THI.kq.length} trong ${THI.ten.length} người.`;$("tiepThi").textContent="Tới lượt "+THI.ten[THI.kq.length]}
  $("ds").innerHTML=DS.map((m,i)=>{const d=nhieu?0:docVan(m).x.length,x=d>=m.n,k=kyLuc(m);const st=luu.doc("sao_"+m.id,0);return`<div class="the"><button class="khung" data-i="${i}" aria-label="Chơi bức ${m.ten}"><img src="${m.nho}" width="${m.W/2}" height="${m.H/2}" alt=""></button><div><h2>${m.ten}</h2><p>${MUC[m.muc][0]}, ${m.n} mảng, ${MUC[m.muc][1]}</p>${st?`<p class="dat">${HANGSAO(st)} đã đạt</p>`:""}${thi?`<ul class="moc"><li>${SAO(3)} trong ${gio(moc(m,3))}</li><li>${SAO(2)} trong ${gio(moc(m,2))}</li><li>${SAO(1)} làm xong là có</li></ul>${k?`<p>Kỷ lục: ${gio(giay(k))}</p>`:""}`:""}</div><div class="hang">${x?`<button class="chinh" data-i="${i}" data-lai="1">Chơi lại</button><button data-i="${i}">Xem tranh</button>`:`<button class="chinh" data-i="${i}">${d?`Chơi tiếp (${d}/${m.n})`:nhieu?"Bắt đầu thi":"Bắt đầu"}</button>${d?`<button data-i="${i}" data-lai="1">Làm lại</button>`:""}`}</div></div>`}).join("")||"<p>Chưa tải được tranh. Bạn mở lại trang giúp Vi nhé.</p>"}
function loiKieu(){$("kx").textContent=kieu!=="thi"?"Không có đồng hồ, chơi bao lâu cũng được.":soNg<2?"Có đồng hồ. Làm càng nhanh càng được nhiều sao.":`Cả nhóm dùng chung một máy. ${ten(0)} làm xong bức tranh thì đưa máy cho ${ten(1)} làm lại đúng bức đó từ đầu${soNg>2?", cứ thế tới người cuối":""}. Ai làm nhanh nhất thì thắng.`}
$("che").onclick=e=>{const b=e.target.closest("button");if(b){kieu=b.dataset.k;luu.ghi("kieu",kieu);veDs()}};
$("so").onclick=e=>{const b=e.target.closest("button");if(b){soNg=+b.dataset.n;luu.ghi("songuoi",soNg);veDs()}};
$("tenNg").oninput=e=>{tenNg[e.target.dataset.i]=e.target.value;luu.ghi("ten",tenNg);loiKieu()};
$("ds").onclick=e=>{const b=e.target.closest("button");if(!b)return;const m=DS[b.dataset.i];am();
  if(kieu==="thi"&&soNg>1){ghiThi({id:m.id,ten:Array.from({length:soNg},(_,i)=>ten(i)),kq:[]});mo(m,true);return}
  if(b.dataset.lai)luu.ghi(khoa(m),null);mo(m)};
$("tiepThi").onclick=()=>{am();mo(DS.find(m=>m.id===THI.id),true)};
$("boThi").onclick=()=>{ghiThi(null);veDs()};
function veChon(){$("dua").hidden=$("mung").hidden=true;if(G)ghiVan();G=null;$("choi").hidden=true;$("chon").hidden=false;veDs()}
$("ve").onclick=$("xk").onclick=veChon;
function ghiVan(){if(G&&!G.nhieu)luu.ghi(G.khoa,{x:[...G.xong],t:Math.round(G.ti)})}
addEventListener("pagehide",ghiVan);

/* ---------- Mở tranh ---------- */
const anh=s=>new Promise((r,j)=>{const i=new Image();i.onload=()=>r(i);i.onerror=j;i.src=s});
const tam=(w,h)=>{const c=document.createElement("canvas");c.width=w;c.height=h;return c};
const cho=ms=>new Promise(r=>setTimeout(r,ms));
let luot=0;
async function mo(m,nhieu=false){
  $("dua").hidden=$("mung").hidden=true;
  const l=++luot;$("chon").hidden=true;$("choi").hidden=false;G=null;$("ten").textContent=nhieu?"Lượt của "+THI.ten[THI.kq.length]:m.ten;$("dem").textContent="";$("hop").innerHTML="";$("hop").hidden=$("cu").hidden=false;$("xong").hidden=true;noi("Đang trải khung tranh…",1);
  g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,cv.width,cv.height);
  const[a,b]=await Promise.all([anh(m.map),anh(m.anh)]);await cho(30);if(l!==luot)return;
  const{W,H,n}=m,N=W*H,be=m.muc==="de";
  const doc=i=>{const c=tam(W,H),x=c.getContext("2d",{willReadFrequently:true});x.imageSmoothingEnabled=false;x.drawImage(i,0,0);return x.getImageData(0,0,W,H).data};
  const la=doc(a),P=doc(b),L=new Uint8Array(N);for(let p=0;p<N;p++)L[p]=la[p*4];
  // khoảng cách tới viền gần nhất và các điểm cần miết của từng mảng
  const D=new Uint8Array(N).fill(250),bb=[],pts=[],o=[];
  for(let k=0;k<=n;k++){bb.push([W,H,0,0]);pts.push([]);o.push(new Set)}
  const them=(k,x,y)=>{const c=(y>>3)*999+(x>>3);if(!o[k].has(c)){o[k].add(c);pts[k].push(x,y)}};
  for(let y=0,p=0;y<H;y++)for(let x=0;x<W;x++,p++){const k=L[p],q=bb[k];if(x<q[0])q[0]=x;if(y<q[1])q[1]=y;if(x>q[2])q[2]=x;if(y>q[3])q[3]=y;
    if(x<W-1&&L[p+1]!==k){D[p]=D[p+1]=0;them(k,x,y);them(L[p+1],x+1,y)}
    if(y<H-1&&L[p+W]!==k){D[p]=D[p+W]=0;them(k,x,y);them(L[p+W],x,y+1)}}
  for(let y=0,p=0;y<H;y++)for(let x=0;x<W;x++,p++){let v=D[p];if(x&&D[p-1]+1<v)v=D[p-1]+1;if(y&&D[p-W]+1<v)v=D[p-W]+1;D[p]=v}
  for(let p=N-1;p>=0;p--){let v=D[p];if(p%W<W-1&&D[p+1]+1<v)v=D[p+1]+1;if(p<N-W&&D[p+W]+1<v)v=D[p+W]+1;D[p]=v}
  // tấm xốp trắng có khe
  const nen=tam(W,H),nx=nen.getContext("2d"),im=nx.createImageData(W,H),q=im.data;
  for(let y=0,p=0;y<H;y++)for(let x=0;x<W;x++,p++){const d=D[p],e=(Math.random()-.5)*5,i=p*4;let s=1;if(d<2)s=.66;else if(d<8)s=.9+.1*(d-2)/6;if(d>=2&&d<4&&p>W*4&&D[p-W*3]<2)s=1.02;q[i]=250*s+e;q[i+1]=246*s+e;q[i+2]=238*s+e;q[i+3]=255}
  nx.putImageData(im,0,0);
  const F=[0].concat(m.R.map(r=>r[3])),nf=Math.max(...F);
  const van=nhieu?{x:[],t:0}:docVan(m);
  G={nhieu,khoa:khoa(m),dongHo:nhieu||kieu==="thi",ti:van.t,chay:false,giay:-1,m,W,H,n,be,L,P,D,bb,pts,F,nf,nen,anh:b,lam:tam(W,H),xong:new Set,dang:new Map,phong:[],sel:0,vien:null,goiY:0,mau:1,thu:0,het:false,tile:[]};
  G.lx=G.lam.getContext("2d");
  for(const k of van.x)if(k>=1&&k<=n)G.xong.add(k);
  dung([...G.xong]);
  coNao(true);veHop();demLai();
  if(G.xong.size>=n){ket(false);return}
  if(nhieu){const i=THI.kq.length,t=THI.ten,s=t[i+1];$("dl").textContent=`Lượt ${i+1} trong ${t.length}`;$("dt").textContent=(i?"Đưa máy cho ":"Bắt đầu từ ")+t[i];
    $("dx").textContent=`${t[i]} làm bức ${m.ten} một mình. ${s?`Xong thì đưa máy cho ${s}.`:"Đây là lượt cuối, xong là biết ai thắng."}`;$("dk").textContent=t[i]+" sẵn sàng";$("dua").hidden=false;$("dk").focus({preventScroll:true})}
  // cho xem tranh hoàn chỉnh một chút rồi tranh mờ dần, còn lại khe
  G.mauT=performance.now()+(EM?0:900);nhac();ban=true}
$("dk").onclick=()=>{am();$("dua").hidden=true;if(G){G.mau=1;G.mauT=performance.now()+(EM?0:900);ban=true}};
function dung(ks){ // đưa các mảng đã xong lên lớp tranh
  const s=new Uint8Array(G.n+1);ks.forEach(k=>s[k]=1);if(!ks.length)return;const{W,H,L,P}=G,im=G.lx.getImageData(0,0,W,H),d=im.data;for(let p=0;p<W*H;p++)if(s[L[p]]){const i=p*4;d[i]=P[i];d[i+1]=P[i+1];d[i+2]=P[i+2];d[i+3]=255}G.lx.putImageData(im,0,0)}

/* ---------- Miếng vải ---------- */
function mieng(k){ // ô vải phẳng cắt ở giữa mảng k
  if(G.tile[k])return G.tile[k];let[x,y,r]=G.m.R[k-1];if(G.F[k]===G.m.mat){ // vải đen của mắt: lấy chỗ đen đều nhất, tránh đốm sáng
    if(!G.den){let t=1e9;const P=G.P,W=G.W,l=q=>P[q*4]+P[q*4+1]+P[q*4+2];for(let j=12;j<G.H-12;j+=3)for(let i=12;i<W-12;i+=3){const q=j*W+i;if(G.F[G.L[q]]!==G.m.mat)continue;const v=Math.max(l(q),l(q-6*W-6),l(q-6*W+6),l(q+6*W-6),l(q+6*W+6),l(q-6),l(q+6));if(v<t){t=v;G.den=[i,j]}}}[x,y]=G.den;r=12}
  const m=G.m.o[G.F[k]];if(m)[x,y,r]=m; // chỗ lấy vải chọn tay
  const h=Math.max(5,Math.min(70,Math.floor(r*.52))),x0=Math.max(0,Math.min(G.W-2*h,x-h)),y0=Math.max(0,Math.min(G.H-2*h,y-h));return G.tile[k]={x0,y0,z:2*h}}
function mauVai(t,x,y){const z=t.z;let a=((x%(2*z))+2*z)%(2*z),b=((y%(2*z))+2*z)%(2*z);if(a>=z)a=2*z-1-a;if(b>=z)b=2*z-1-b;return((t.y0+b)*G.W+t.x0+a)*4}
function dat(k){ // trải vải phẳng lên mảng k, mép còn dư ra ngoài
  const{W,H,L,P}=G,du=G.be?15:11,[a,b,c,d]=G.bb[k],x0=Math.max(0,a-du-3),y0=Math.max(0,b-du-3),x1=Math.min(W-1,c+du+3),y1=Math.min(H-1,d+du+3),w=x1-x0+1,h=y1-y0+1,pt=G.pts[k],n=pt.length/2;
  const nr=new Int32Array(w*h).fill(-1);for(let i=0;i<n;i++)nr[(pt[i*2+1]-y0)*w+pt[i*2]-x0]=i;
  const kc=(i,x,y)=>{const u=pt[i*2]-x0-x,v=pt[i*2+1]-y0-y;return u*u+v*v},ds=new Float32Array(w*h).fill(1e9);for(let p=0;p<w*h;p++)if(nr[p]>=0)ds[p]=0;
  const thu=(p,q,x,y)=>{const i=nr[q];if(i>=0){const e=kc(i,x,y);if(e<ds[p]){ds[p]=e;nr[p]=i}}};
  for(let y=0,p=0;y<h;y++){for(let x=0;x<w;x++,p++){if(x)thu(p,p-1,x,y);if(y){thu(p,p-w,x,y);if(x)thu(p,p-w-1,x,y);if(x<w-1)thu(p,p-w+1,x,y)}}}
  for(let y=h-1,p=w*h-1;y>=0;y--){for(let x=w-1;x>=0;x--,p--){if(x<w-1)thu(p,p+1,x,y);if(y<h-1){thu(p,p+w,x,y);if(x)thu(p,p+w-1,x,y);if(x<w-1)thu(p,p+w+1,x,y)}}}
  const cs=tam(w,h),x=cs.getContext("2d"),im=x.createImageData(w,h),t=mieng(k),idx=[],fl=[];
  for(let y=0,p=0;y<h;y++)for(let xx=0;xx<w;xx++,p++){const trong=L[(y+y0)*W+xx+x0]===k,e=Math.sqrt(ds[p]);if(!trong&&e>du-2+((xx*7+y*3)%5))continue;
    idx.push(p);const f=mauVai(t,xx,y),s=trong?1.03:.97;fl.push(P[f]*s,P[f+1]*s,P[f+2]*s)}
  const o={k,x0,y0,w,h,cs,x,im,nr,ds,n,idx:Int32Array.from(idx),fl:Uint8ClampedArray.from(fl),T:new Float32Array(n),dich:new Uint8Array(n),da:0,ban:true,cu:0};
  G.dang.set(k,o);if(G.goiY===k)G.goiY=0;toVai(o);xao(1200,.7,.16,.3,0,600);G.vien=null;ban=true;return o}
function toVai(o){const{W,P,L}=G,d=o.im.data,k=o.k,pr=o.xg?1:o.da/Math.max(1,o.n);o.cu+=(pr-o.cu)*(EM||o.xg?.45:.25);
  for(let j=0;j<o.idx.length;j++){const p=o.idx[j],i=p*4,q=((p/o.w|0)+o.y0)*W+p%o.w+o.x0,t=o.nr[p]>=0?o.T[o.nr[p]]:o.cu;
    if(L[q]===k){const e=Math.min(1,Math.sqrt(o.ds[p])/55),w=t+(o.cu-t)*e,f=q*4;d[i]=o.fl[j*3]*(1-w)+P[f]*w;d[i+1]=o.fl[j*3+1]*(1-w)+P[f+1]*w;d[i+2]=o.fl[j*3+2]*(1-w)+P[f+2]*w;d[i+3]=255}
    else{d[i]=o.fl[j*3];d[i+1]=o.fl[j*3+1];d[i+2]=o.fl[j*3+2];d[i+3]=t>.6?0:255*(1-t/.6)}}
  o.x.putImageData(o.im,0,0)}
function miet(x,y,r){ // ngón tay ở (x,y) trên tranh
  let c=0;for(const o of G.dang.values()){if(o.xg)continue;const pt=G.pts[o.k];for(let i=0;i<o.n;i++)if(!o.dich[i]){const u=pt[i*2]-x,v=pt[i*2+1]-y;if(u*u+v*v<r*r){o.dich[i]=1;o.da++;c++;o.ban=true}}
    if(o.da>=o.n*(G.be?.72:.82))xongMang(o)}
  if(c){sot(c);ban=true}return c}
function xongMang(o){o.xg=true;o.dich.fill(1);o.ban=true;o.tx=performance.now();G.xong.add(o.k);phup(G.xong.size);try{navigator.vibrate&&navigator.vibrate(12)}catch(e){}
  ghiVan();G.thu=0;capNhatHop();demLai();nhac();{const x=G.xong.size,i=[.25,.5,.75].findIndex(p=>Math.round(G.n*p)===x);if(i>=0)khenGiua(GIUA[i])}if(G.xong.size>=G.n)setTimeout(()=>G&&G.xong.size>=G.n&&ket(true),750)}

/* ---------- Hộp vải ---------- */
const con=f=>{let c=0;for(let k=1;k<=G.n;k++)if(G.F[k]===f&&!G.xong.has(k)&&!G.dang.has(k))c++;return c};
function hinh(k,to){const{W,L,P}=G,[a,b,c,d]=G.bb[k],w=c-a+1,h=d-b+1,s=tam(w,h),x=s.getContext("2d"),im=x.createImageData(w,h);
  for(let y=0,p=0;y<h;y++)for(let i=0;i<w;i++,p++){const q=(y+b)*W+i+a;if(L[q]===k)for(let e=0;e<4;e++)im.data[p*4+e]=P[q*4+e]}x.putImageData(im,0,0);
  const r=Math.min(1,to/Math.max(w,h)),z=tam(Math.max(1,w*r),Math.max(1,h*r)),y=z.getContext("2d");y.imageSmoothingQuality="high";y.drawImage(s,0,0,z.width,z.height);return z}
function oVai(f,to){let k=0;for(let i=1;i<=G.n;i++)if(G.F[i]===f&&(!k||G.m.R[i-1][2]>G.m.R[k-1][2]))k=i;
  const t=mieng(k),c=tam(to,to),x=c.getContext("2d"),z=Math.min(t.z,to);x.beginPath();const b=18; // mép vải cắt răng cưa
  for(let i=0;i<4*b;i++){const m=i/b|0,u=(i%b)/b*to,e=i%2?3:0,p=[[u,e],[to-e,u],[to-u,to-e],[e,to-u]][m];x.lineTo(p[0],p[1])}x.closePath();x.clip();
  for(let i=0;i*z<to;i++)for(let j=0;j*z<to;j++){x.save();x.translate(i*z+(i%2?z:0),j*z+(j%2?z:0));x.scale(i%2?-1:1,j%2?-1:1);x.drawImage(G.anh,t.x0,t.y0,t.z,t.z,0,0,z,z);x.restore()}return c}
function veHop(){const h=$("hop");h.className=G.be?"be":"";h.innerHTML="";let ds=Array.from({length:G.nf},(_,i)=>i+1);
  if(G.be){let s=7;ds=ds.map(v=>[(s=s*73%101)+v/99,v]).sort((a,b)=>a[0]-b[0]).map(v=>v[1])}
  for(const f of ds){const b=document.createElement("button");b.dataset.f=f;b.append(G.be?hinh(f,170):oVai(f,110));if(!G.be){const s=document.createElement("b"),i=document.createElement("i");s.textContent=f;b.append(s,i)}h.append(b)}capNhatHop()}
function capNhatHop(){for(const b of $("hop").children){const f=+b.dataset.f,c=con(f);b.classList.toggle("het",!c);b.setAttribute("aria-pressed",G.sel===f);b.setAttribute("aria-label",G.be?"Miếng vải "+f:`Vải số ${f}, còn ${c} mảng`);if(!G.be)b.lastChild.textContent="×"+c}
  if(G.sel&&!con(G.sel)){G.sel=0;G.vien=null}}
function chonVai(f){G.sel=f;G.vien=null;G.goiY=0;G.thu=0;capNhatHop();nhac();ban=true}
let kd=null;
$("hop").onpointerdown=e=>{const b=e.target.closest("button");if(!b||!G||kd)return;am();G.chay=true;chonVai(+b.dataset.f);kd={id:e.pointerId,x:e.clientX,y:e.clientY,b,t:e.pointerType};try{b.setPointerCapture(e.pointerId)}catch(_){}};
$("hop").onclick=e=>{const b=e.target.closest("button");if(b&&G&&e.detail===0)G.chay=true,chonVai(+b.dataset.f)};
$("hop").onpointermove=e=>{if(!kd||e.pointerId!==kd.id||!G)return;if(!kd.c&&Math.hypot(e.clientX-kd.x,e.clientY-kd.y)>8){const f=+kd.b.dataset.f;let c;
    if(G.be){const q=G.bb[f];c=hinh(f,Math.max(q[2]-q[0],q[3]-q[1])*V.s*dpr);c.style.width=c.width/dpr+"px"}else{c=oVai(f,120);c.style.width="60px"}c.id="keo";document.body.append(c);kd.c=c}
  if(kd.c)kd.c.style.transform=`translate(${e.clientX}px,${e.clientY}px) translate(-50%,-50%)`};
$("hop").onpointerup=$("hop").onpointercancel=e=>{if(!kd||e.pointerId!==kd.id)return;const c=kd.c;kd=null;if(!c)return;c.remove();if(!G||e.type==="pointercancel")return;
  const r=cv.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)return;
  const x=(e.clientX-r.left-V.x)/V.s,y=(e.clientY-r.top-V.y)/V.s,k=tim(x,y,(G.be?46:16)/V.s);if(k)dat(k),sauDat();else sai(x,y)};
const mang=(x,y)=>{x|=0;y|=0;return x<0||y<0||x>=G.W||y>=G.H?0:G.L[y*G.W+x]};
const trong=k=>k&&!G.xong.has(k)&&!G.dang.has(k);
function tim(x,y,r){ // mảng trống hợp với vải đang cầm, gần điểm (x,y) nhất
  if(!G.sel)return 0;
  if(!G.be){let k=0,m=10/V.s;for(const[i,a,b,nho]of nhanSo())if(nho&&G.F[i]===G.sel){const d=Math.hypot(a-x,b-y);if(d<m){m=d;k=i}}if(k)return k} // chạm vào nhãn số thì lấy đúng mảng của nhãn
  for(let d=0;d<=r;d+=Math.max(2,r/6))for(let a=0;a<(d?12:1);a++){const k=mang(x+Math.cos(a*.5236)*d,y+Math.sin(a*.5236)*d);if(trong(k)&&G.F[k]===G.sel)return k}return 0}
function sauDat(){capNhatHop();nhac()}
function sai(x,y){const k=mang(x,y);if(!k)return;not(196,.1,.25);
  if(G.dang.has(k)||G.xong.has(k)){if(!G.dang.size)noi(G.xong.has(k)?"Mảng này xong rồi.":"");return}
  if(G.be){if(!G.sel)noi("Chọn một miếng vải ở dưới trước nhé.");else if(++G.thu>1){G.goiY=G.sel;noi("Miếng này vào chỗ có viền xanh nhé.")}else noi("Chưa đúng chỗ, thử mảng khác nhé.")}
  else{noi(`Mảng này cần vải số ${G.F[k]}.`);const b=[...$("hop").children].find(b=>+b.dataset.f===G.F[k]);if(b){b.classList.remove("rung");void b.offsetWidth;b.classList.add("rung")}}ban=true}

/* ---------- Chạm trên bảng tranh ---------- */
const tay=new Map;let che=null,chup=null,bam=null;const que={x:0,y:0,h:false};
const toa=e=>{const r=cv.getBoundingClientRect();return{x:e.clientX-r.left,y:e.clientY-r.top}};
const tr=p=>({x:(p.x-V.x)/V.s,y:(p.y-V.y)/V.s});
const banKinh=()=>(G.be?30:19)/V.s;
const ganDang=(x,y)=>{const r=banKinh()*1.6;for(const o of G.dang.values()){if(o.xg)continue;if(mang(x,y)===o.k)return true;const pt=G.pts[o.k];for(let i=0;i<o.n;i++)if((pt[i*2]-x)**2+(pt[i*2+1]-y)**2<r*r)return true}return false};
function batDau(p){const q=tr(p);clearTimeout(bam);bam=null;
  if(ganDang(q.x,q.y)){che="miet";chup.gan=true;miet(q.x,q.y,banKinh());return}
  const k=tim(q.x,q.y,(G.be?20:8)/V.s);if(k){dat(k);sauDat();che="miet";miet(q.x,q.y,banKinh());return}che="keo"}
cv.onpointerdown=e=>{if(!G||G.het)return;am();G.chay=true;try{cv.setPointerCapture(e.pointerId)}catch(_){}const p=toa(e);tay.set(e.pointerId,p);Object.assign(que,p,{h:true,nhan:true});ban=true;
  if(tay.size===2){clearTimeout(bam);bam=null;che="chum";const[a,b]=[...tay.values()];chup={d:Math.hypot(a.x-b.x,a.y-b.y),mx:(a.x+b.x)/2,my:(a.y+b.y)/2};return}
  if(tay.size===1){che=null;chup={x:p.x,y:p.y,di:0};bam=setTimeout(()=>{if(G&&tay.size===1&&!che)batDau(chup)},80)}};
cv.onpointermove=e=>{if(!G)return;const p=toa(e),c=tay.get(e.pointerId);Object.assign(que,p,{h:true});ban=true;if(!c)return;tay.set(e.pointerId,p);
  if(che==="chum"&&tay.size>=2){const[a,b]=[...tay.values()],d=Math.hypot(a.x-b.x,a.y-b.y),mx=(a.x+b.x)/2,my=(a.y+b.y)/2;V.x+=mx-chup.mx;V.y+=my-chup.my;phong(d/chup.d,mx,my);chup={d,mx,my};return}
  if(!che&&bam&&Math.hypot(p.x-chup.x,p.y-chup.y)>5)batDau(chup);
  if(che==="miet"){if(Math.hypot(p.x-chup.x,p.y-chup.y)>6)chup.xa=true;const a=tr(c),b=tr(p),r=banKinh(),s=Math.max(1,Math.ceil(Math.hypot(b.x-a.x,b.y-a.y)/(r*.6)));for(let i=1;i<=s;i++)miet(a.x+(b.x-a.x)*i/s,a.y+(b.y-a.y)*i/s,r);if([...G.dang.values()].some(o=>!o.xg)&&ganDang(b.x,b.y))mietTieng(Math.hypot(p.x-c.x,p.y-c.y))}
  else if(che==="keo"){chup.di+=Math.hypot(p.x-c.x,p.y-c.y);if(V.s>V.s0*1.02){V.x+=p.x-c.x;V.y+=p.y-c.y;giu()}}};
cv.onpointerup=cv.onpointercancel=e=>{if(!tay.has(e.pointerId))return;tay.delete(e.pointerId);if(!G)return;if(bam&&e.type==="pointerup")batDau(chup);clearTimeout(bam);bam=null;
  if(che==="miet"&&chup.gan&&!chup.xa&&e.type==="pointerup"){const q=tr(chup),k=tim(q.x,q.y,0);if(k&&!G.xong.has(mang(q.x,q.y))){dat(k);sauDat()}} // chạm nhẹ sát miếng đang làm dở: vẫn đặt được miếng kế bên
  if(che==="keo"&&chup.di<8&&e.type==="pointerup"){const q=tr(chup);sai(q.x,q.y)}
  if(!tay.size)che=null;else if(che==="chum")che="nghi";que.nhan=false;if(e.pointerType!=="mouse")que.h=false;ban=true};
cv.onpointerleave=()=>{que.h=false;ban=true};
cv.addEventListener("wheel",e=>{if(!G)return;e.preventDefault();const p=toa(e);phong(Math.exp(-e.deltaY*.0015),p.x,p.y)},{passive:false});
function phong(r,x,y){const s=Math.max(V.s0,Math.min(V.s0*6,V.s*r)),q=s/V.s;V.x=x-(x-V.x)*q;V.y=y-(y-V.y)*q;V.s=s;giu()}
function giu(){const w=G.W*V.s,h=G.H*V.s,m=22;V.x=w+2*m<=cw?(cw-w)/2:Math.min(m,Math.max(cw-w-m,V.x));V.y=h+2*m<=ch?(ch-h)/2:Math.min(m,Math.max(ch-h-m,V.y));ban=true}
function coNao(moi){const r=$("san").getBoundingClientRect();dpr=Math.min(3,devicePixelRatio||1);cw=r.width;ch=r.height;cv.width=Math.round(cw*dpr);cv.height=Math.round(ch*dpr);ban=true;if(!G||!cw)return;
  const s=Math.max(.05,Math.min((cw-36)/G.W,(ch-36)/G.H)),t=moi?1:V.s/V.s0;V.s0=s;V.s=s*t;if(moi){V.x=V.y=0}giu()}
const ro=new ResizeObserver(()=>coNao(false));ro.observe($("san"));
$("to").onclick=()=>G&&phong(1.5,cw/2,ch/2);$("nho").onclick=()=>G&&phong(1/1.5,cw/2,ch/2);
$("mau").onclick=()=>{if(G){G.mau=1;G.mauT=performance.now()+1600;ban=true}};
$("goi").onclick=()=>{if(!G)return;if(G.dang.size){noi("Miết theo các chấm trắng quanh miếng vải.");return}
  if(!G.sel)for(let f=1;f<=G.nf;f++)if(con(f)){chonVai(f);break}
  let k=0;for(let i=1;i<=G.n;i++)if(G.F[i]===G.sel&&trong(i)&&(!k||G.m.R[i-1][2]>G.m.R[k-1][2]))k=i;if(!k)return;G.goiY=k;
  const[x,y,r]=G.m.R[k-1];const X=V.x+x*V.s,Y=V.y+y*V.s;if(r*V.s<12||X<20||Y<20||X>cw-20||Y>ch-20){if(r*V.s<12)phong(14/(r*V.s),cw/2,ch/2);V.x=cw/2-x*V.s;V.y=ch/2-y*V.s;giu()}noi("Chỗ có viền xanh dày là của miếng vải này.");ban=true};
const nutTieng=()=>{for(const[i,t,v]of[["tieng","Tiếng",coTieng],["nhac","Nhạc",coNhac]]){$(i).setAttribute("aria-pressed",v);$(i).setAttribute("aria-label",t+(v?" đang bật":" đang tắt"))}};
const moKenh=(k,v)=>{if(ac&&k)k.gain.setTargetAtTime(v,ac.currentTime,.05)};
$("tieng").onclick=()=>{coTieng=!coTieng;luu.ghi("tieng",coTieng);nutTieng();am();moKenh(kenhTieng,coTieng?1:0);if(coTieng)phup(3)};
$("nhac").onclick=()=>{coNhac=!coNhac;luu.ghi("nhac",coNhac);nutTieng();am();moKenh(kenhNhac,coNhac?.55:0)};nutTieng();

/* ---------- Lời nhắc ---------- */
let hen=0;
function noi(t,giuLai){const l=$("loi");l.textContent=t;clearTimeout(hen);if(t&&!giuLai)hen=setTimeout(nhac,2600)}
function nhac(){if(!G||G.het)return noi("",1);const x=G.xong.size;
  if([...G.dang.values()].some(o=>!o.xg))return noi(x<3?"Miết ngón tay theo các chấm trắng quanh viền.":"",1);
  if(x>=3)return noi(x<6&&!G.be&&cw<600&&V.s<V.s0*1.1?"Chụm hai ngón hoặc bấm + để phóng to mảng nhỏ.":"",1);
  noi(G.sel?(G.be?"Kéo miếng vải vào đúng chỗ trên tranh.":`Chạm vào mảng số ${G.sel}, rồi miết theo viền.`):"Chọn một miếng vải trong hộp.",1)}
function khenGiua(t){const e=$("khenNho");e.textContent=t;e.classList.remove("bay");void e.offsetWidth;e.classList.add("bay");[4,5,7].forEach((k,i)=>not(CAO[k],.2,1.2,.3+i*.09))}
function demLai(){$("dem").innerHTML=`${G.xong.size} / ${G.n} mảng`+(G.dongHo?`<br>${gio(G.ti/1000)} ${SAO(sao(G.m,{t:G.ti}))}`:"")}

/* ---------- Xong tranh ---------- */
function ket(moi){G.het=true;G.chay=false;G.dang.clear();G.lx.drawImage(G.anh,0,0);G.ketT=performance.now();G.vun=[];$("hop").hidden=$("cu").hidden=true;$("xong").hidden=false;noi("",1);
  /* Thư giãn không có đồng hồ: làm xong là đủ 3 sao. Thi đua: sao theo thời gian. */
  const v={t:Math.round(G.ti)},m=G.m,cu=luu.doc("sao_"+m.id,0);let cuoi=true,n=G.dongHo?sao(m,v):3,g1="",g2="",phu=G.nhieu?"":`${G.be?"Bé":"Bạn"} đã làm xong bức ${m.ten}!`;
  let tieu=chonLoi(KHEN[n]);if(moi&&n>cu)luu.ghi("sao_"+m.id,n);
  if(G.dongHo){g1=gio(giay(v));if(n<3)g2=`Làm trong ${gio(moc(m,n+1))} thì được ${n+1} sao`;
    const k=kyLuc(m);if(moi&&(!k||giay(v)<giay(k))){luu.ghi("kyluc_"+m.id,v);if(k){tieu="Kỷ lục mới!";g2=`Kỷ lục cũ là ${gio(giay(k))}`}}}
  $("bang").hidden=true;$("xl").textContent="Chơi lại";$("xl").onclick=()=>{luu.ghi(G.khoa,null);mo(m)};
  if(G.nhieu){const c={...THI,kq:[...THI.kq,v]};cuoi=c.kq.length>=c.ten.length;
    const h=c.kq.map((q,i)=>({t:c.ten[i],d:giay(q),s:sao(m,q)})).sort((a,b)=>a.d-b.d);
    $("bang").hidden=false;$("bang").innerHTML=h.map(q=>{const hang=1+h.filter(o=>o.d<q.d).length;return`<li>${hang}. <span>${esc(q.t)}</span>${SAO(q.s)}<b>${gio(q.d)}</b></li>`}).join("");
    if(cuoi){const t=h.filter(q=>q.d===h[0].d);n=h[0].s;tieu=t.length>1?"Hòa nhau rồi!":h[0].t+" thắng!";phu="Cả nhóm ai cũng giỏi!";g1=g2="";ghiThi(null);$("xl").textContent="Thi lại bức này";$("xl").onclick=()=>{ghiThi({id:m.id,ten:c.ten,kq:[]});mo(m,true)}}
    else{ghiThi(c);phu=c.ten[c.kq.length-1]+" xong rồi!";g2="";$("xl").textContent="Tới lượt "+c.ten[c.kq.length];$("xl").onclick=()=>mo(m,true)}}
  $("sao").innerHTML=HANGSAO(n);$("xt").textContent=tieu;$("xg").innerHTML=(g1||"")+(phu||g2?`<small>${[esc(phu),g2].filter(Boolean).join("<br>")}</small>`:"");
  $("xp").hidden=$("xm").hidden=$("xt2").hidden=!cuoi;$("xm").href=m.trang;$("xl0").textContent=G.be?"Ba mẹ muốn cùng bé làm bức này bằng vải thật? Nhắn Zalo cho Vi: ":"Muốn làm bức này bằng vải thật? Nhắn Zalo cho Vi: ";demLai();
  coNao(true);
  if(moi){hoanTat(n);if(!EM){mung(n,tieu,phu);
    const mau=()=>{const p=(Math.random()*G.W*G.H|0)*4;return Math.random()<.25?"#E8B93C":`rgb(${G.P[p]},${G.P[p+1]},${G.P[p+2]})`};
    for(let i=0;i<80;i++)G.vun.push({x:Math.random(),y:-Math.random()*.9,v:.25+Math.random()*.3,r:Math.random()*6,w:7+Math.random()*9,c:mau()});
    for(let k=0;k<n;k++)for(let i=0;i<34;i++){const a=-Math.PI/2+(Math.random()-.5)*1.5+(k%2?-.45:.45)*(k<2?1:0),q=.55+Math.random()*.75;G.vun.push({no:TSAO(k)/1000,x:k===0?.05:k===1?.95:.5,y:k===2?.75:1,vx:Math.cos(a)*q,vy:Math.sin(a)*q*1.25,r:Math.random()*6,w:7+Math.random()*9,sao:Math.random()<.3,c:mau()})}}}ban=true}
/* màn mừng phủ lên cả trò chơi: sao bật ra từng ngôi, chạm hoặc chờ là tắt */
let henMung=0;
function mung(n,tieu,phu){$("mSao").innerHTML=HANGSAO(n);$("mKhen").textContent=tieu;$("mPhu").textContent=phu;const e=$("mung");e.classList.remove("tan");e.hidden=false;clearTimeout(henMung);henMung=setTimeout(tatMung,TSAO(n-1)+3000)}
function tatMung(){const e=$("mung");if(e.hidden)return;clearTimeout(henMung);e.classList.add("tan");henMung=setTimeout(()=>e.hidden=true,350)}
$("mung").onclick=tatMung;
/* Đồng hồ chạy từ lần chạm đầu tiên vào vải hoặc tranh, nghỉ khi trang bị che */
let tTruoc=0;
function dem(t){const d=Math.min(1000,t-tTruoc);tTruoc=t;if(!G.dongHo||!G.chay||G.het||G.xong.size>=G.n||document.hidden)return;G.ti+=d;const s=Math.floor(G.ti/1000);if(s!==G.giay){G.giay=s;demLai()}}

/* ---------- Vẽ ---------- */
function lopVien(){ // viền chàm quanh các mảng hợp với vải đang cầm
  const{W,H,L,D,F}=G,c=tam(W,H),x=c.getContext("2d"),im=x.createImageData(W,H),d=new Uint32Array(im.data.buffer),ok=new Uint8Array(G.n+1),r=Math.max(1,Math.min(9,2.2/V.s));
  for(let k=1;k<=G.n;k++)if(trong(k))ok[k]=G.goiY===k?2:F[k]===G.sel&&!G.be?1:0;
  for(let p=0;p<W*H;p++){const o=ok[L[p]];if(o&&D[p]<r*(o===2?2:1))d[p]=0xFFBE5427}
  x.putImageData(im,0,0);c.y=G.goiY;c.s=V.s;return c}
function veQue(){const x=que.x,y=que.y;g.save();g.translate(x,y);g.rotate(.62);if(que.nhan)g.translate(0,1);
  g.fillStyle="#0003";g.fillRect(3,-92,9,90);
  let q=g.createLinearGradient(-5,0,6,0);q.addColorStop(0,"#F2F4F6");q.addColorStop(.5,"#B9C0C8");q.addColorStop(1,"#7F8893");g.fillStyle=q;g.beginPath();g.moveTo(-1.5,0);g.quadraticCurveTo(-6,-14,-3.5,-36);g.lineTo(3.5,-36);g.quadraticCurveTo(6,-14,1.5,0);g.closePath();g.fill();
  q=g.createLinearGradient(-7,0,8,0);q.addColorStop(0,"#D9A56C");q.addColorStop(.45,"#B67B45");q.addColorStop(1,"#7A4B26");g.fillStyle=q;g.beginPath();g.roundRect(-6.5,-104,13,72,6);g.fill();g.fillStyle="#27406B";g.fillRect(-6.5,-42,13,5);g.restore()}
/* Chỗ đặt số của mọi mảng còn trống. Mảng hẹp thì số nằm trên nhãn tròn chứ không ẩn; nhãn chạm nhau thì đẩy ra, không vượt khung */
function nhanSo(){const s=V.s,l=[];for(let k=1;k<=G.n;k++)if(trong(k)){const[a,b,r]=G.m.R[k-1];l.push([k,a,b,r*s*1.15<8.5])}
  for(let v=0;v<4;v++)for(let i=0;i<l.length;i++){const p=l[i];for(let j=0;j<i;j++){const q=l[j];if(!p[3]&&!q[3])continue;const can=((G.F[p[0]]>9?8.5:6.5)+(G.F[q[0]]>9?8.5:6.5)+.5)/s,x=p[1]-q[1],y=p[2]-q[2],d=Math.hypot(x,y)||1;
      if(d<can){const e=(can-d)/d/(p[3]&&q[3]?2:1);if(p[3]){p[1]+=x*e;p[2]+=y*e}if(q[3]){q[1]-=x*e;q[2]-=y*e}}}
    if(p[3]){const w=(G.F[p[0]]>9?9:7)/s;p[1]=Math.max(w,Math.min(G.W-w,p[1]));p[2]=Math.max(w,Math.min(G.H-w,p[2]))}}
  return l}
function veVun(g,cw,ch,t){let chay=false;const u=(t-G.ketT)/1000;for(const v of G.vun){if(v.no!==undefined&&u<v.no){chay=true;continue}const w=u-v.no,Y=v.no===undefined?(v.y+v.v*u)*ch:(v.y+v.vy*w+.55*w*w)*ch;if(Y>ch+20)continue;chay=true;g.save();g.translate(v.no===undefined?v.x*cw+Math.sin(u*2+v.r)*14:v.x*cw+v.vx*Math.min(cw,ch)*(1-Math.exp(-w*1.8))/1.2,Y);g.rotate(v.r+u*1.6);g.scale(1,Math.cos(u*3+v.r));if(v.sao){g.fillStyle="#E8B93C";g.beginPath();for(let i=0;i<10;i++){const q=i%2?v.w*.42:v.w,a=i*Math.PI/5;g.lineTo(Math.sin(a)*q,-Math.cos(a)*q)}g.fill()}else{g.fillStyle=v.c;g.fillRect(-v.w/2,-v.w/2,v.w,v.w)}g.restore()}return chay}
function ve(t){const{W,H}=G,s=V.s;g.setTransform(dpr,0,0,dpr,0,0);g.clearRect(0,0,cw,ch);
  // khung gỗ
  const f=13,x=V.x,y=V.y,w=W*s,h=H*s;g.save();g.shadowColor="#1f2f4d66";g.shadowBlur=18;g.shadowOffsetY=8;g.fillStyle="#8A6240";g.fillRect(x-f,y-f,w+2*f,h+2*f);g.restore();
  g.strokeStyle="#B58A5E";g.lineWidth=2;g.strokeRect(x-f+1,y-f+1,w+2*f-2,h+2*f-2);g.strokeStyle="#5D3F27";g.strokeRect(x-1,y-1,w+2,h+2);
  g.save();g.translate(x,y);g.scale(s,s);g.imageSmoothingQuality="high";g.drawImage(G.nen,0,0);g.drawImage(G.lam,0,0);
  let chay=false;
  if(G.het){const u=(t-G.ketT)/1500;if(u<1&&!EM){chay=true;const X=(u*2.2-.6)*W,q=g.createLinearGradient(X,0,X+W*.45,H*.25);q.addColorStop(0,"#fff0");q.addColorStop(.5,"#fff8");q.addColorStop(1,"#fff0");g.fillStyle=q;g.fillRect(0,0,W,H)}}
  else{
    if(!G.be){g.textAlign="center";g.textBaseline="middle";for(const[k,a,b,nho]of nhanSo()){const co=G.F[k]===G.sel;
      if(nho){g.beginPath();g.ellipse(a,b,(G.F[k]>9?8.5:6.5)/s,6.5/s,0,0,7);g.fillStyle="#FFFDF7";g.fill();g.strokeStyle=co?"#2754BE":"#A39A86";g.lineWidth=.8/s;g.stroke()}
      g.font=`600 ${Math.min(17,Math.max(9.5,G.m.R[k-1][2]*s*1.15))/s}px "Be Vietnam Pro",sans-serif`;g.fillStyle=co?"#2754BE":"#6B6455";g.fillText(G.F[k],a,b+.5/s)}}
    if(G.sel||G.goiY){if(!G.vien||G.vien.y!==G.goiY||(!tay.size&&Math.abs(Math.log(V.s/G.vien.s))>.2))G.vien=lopVien();g.drawImage(G.vien,0,0)}
    for(const o of G.dang.values()){let q=1;if(o.xg){const u=Math.min(1,(t-o.tx)/320);q=EM?1:1+Math.sin(u*Math.PI)*.035}
      g.save();const X=o.x0+o.w/2,Y=o.y0+o.h/2;g.translate(X,Y);g.scale(q,q);if(!o.xg||q>1.001){g.shadowColor="#1f2f4d77";g.shadowBlur=7*dpr;g.shadowOffsetY=3*dpr}g.drawImage(o.cs,-o.w/2,-o.h/2);g.restore();
      if(!o.xg){const pt=G.pts[o.k],r=(G.be?2.6:1.9)/s,b=Math.max(1,Math.round(9/s/8));g.fillStyle="#fff";g.strokeStyle="#1F2F4D";g.lineWidth=1/s;g.beginPath();for(let i=0;i<o.n;i+=b)if(!o.dich[i]){g.moveTo(pt[i*2]+r,pt[i*2+1]);g.arc(pt[i*2],pt[i*2+1],r,0,7)}g.stroke();g.fill()}}}
  if(G.mau){const u=G.mauT-t,a=EM?(u>0?1:0):Math.max(0,Math.min(1,1+u/600));if(a>0){g.globalAlpha=a;g.drawImage(G.anh,0,0);g.globalAlpha=1;chay=true}else G.mau=0}
  g.restore();
  if(G.het&&G.vun.length){const e=$("mung");if(e.hidden){if(veVun(g,cw,ch,t))chay=true}else{ // đang mừng: pháo giấy bay trên màn mừng
      const c=$("mGiay"),w=e.clientWidth,h=e.clientHeight,x=c.getContext("2d");if(c.width!==Math.round(w*dpr)||c.height!==Math.round(h*dpr)){c.width=Math.round(w*dpr);c.height=Math.round(h*dpr)}
      x.setTransform(dpr,0,0,dpr,0,0);x.clearRect(0,0,w,h);veVun(x,w,h,t);chay=true}}
  if(que.h&&!G.het&&che!=="chum")veQue();
  return chay}
function vong(t){requestAnimationFrame(vong);nghiTieng();if(!G){tTruoc=t;return}dem(t);
  for(const o of G.dang.values()){if(o.ban){let c=false;for(let i=0;i<o.n;i++){const e=o.dich[i]-o.T[i];if(e>.01){o.T[i]+=e*(o.xg?.4:.32);c=true}else o.T[i]=o.dich[i]}toVai(o);if(!c&&Math.abs((o.xg?1:o.da/o.n)-o.cu)<.01)o.ban=false;ban=true}
    if(o.xg){ban=true;if(t-o.tx>340){dung1(o);G.dang.delete(o.k);G.vien=null}}}
  if(ban){ban=false;if(ve(t))ban=true}}
function dung1(o){const{W,L,P}=G,[a,b,c,d]=G.bb[o.k],w=c-a+1,h=d-b+1,im=G.lx.getImageData(a,b,w,h),z=im.data;for(let y=0,p=0;y<h;y++)for(let x=0;x<w;x++,p+=4){const q=(y+b)*W+x+a;if(L[q]===o.k){const i=q*4;z[p]=P[i];z[p+1]=P[i+1];z[p+2]=P[i+2];z[p+3]=255}}G.lx.putImageData(im,a,b)}

/* Trang được cập nhật khi đang chơi: mở lại đúng bức đang dở */
const hot=window.claude&&window.claude.hot;
if(hot&&hot.snapshot)hot.snapshot(()=>(ghiVan(),{id:G&&!G.nhieu?G.m.id:""}));
function batDauTrang(d){veDs();const m=d&&DS.find(x=>x.id===d.id);if(m)mo(m)}
if(hot&&hot.ready)hot.ready(batDauTrang);else batDauTrang(hot&&hot.data);
requestAnimationFrame(vong);
