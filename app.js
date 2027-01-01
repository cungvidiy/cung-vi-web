/* App Cùng Vi trên điện thoại.
   Danh mục tranh lấy từ phoi-vai-data.js, nội dung từng tranh đọc thẳng từ mau/<mã>.html,
   nên thêm hay sửa mẫu trên trang web là app có theo, không phải sửa ở đây. */
{
const $=(s,g=document)=>g.querySelector(s),$$=(s,g=document)=>[...g.querySelectorAll(s)];
const LV=['','Học việc','Thợ phụ','Thợ chính','Nghệ nhân','Tông sư','Trẻ em'];
const LVT=['','Tối đa 10 mảng, khoảng 30 đến 60 phút','11 đến 30 mảng, khoảng 1,5 đến 3 giờ','31 đến 60 mảng, khoảng 4 đến 8 giờ','61 đến 100 mảng, 1 đến 2 ngày, tự khắc khe','Trên 100 mảng, 1 đến 3 tuần, sắp có','8 đến 23 mảng, cho bé 5–7 tuổi làm cùng người lớn'];
const LVH=['',...['cap1-hoc-viec','cap2-tho-phu','cap3-tho-chinh','cap4-nghe-nhan','cap5-tong-su'].map(t=>'img/cap-do/'+t+'-be-gai.svg'),'img/vi-cute.webp'];
const ZALO='https://zalo.me/0976976804';
const PDF=['hv01','be04','be05','be21','be24']; /* mẫu tải miễn phí, khớp thư mục tai-mien-phi/ */
const CHOI=['be04','gs19','mm05','dv11']; /* tranh có trong trò chơi, khớp tro-choi/tranh.js */
const bo=u=>u.replace(/^\//,'');
const MAU=window.KV_MAU.map(m=>({id:m[0],ten:m[1],nhom:m[2],lv:m[2]==='be'?6:m[3],anh:bo(m[5]),trang:bo(m[6]),n:m[7]}));
const CHUNG=MAU.filter(m=>m.nhom!=='yc'); /* yc là tranh vẽ riêng theo yêu cầu, không tính vào số mẫu của thư viện */
const THEO=Object.fromEntries(MAU.map(m=>[m.id,m]));
const NHOM=window.KV_NHOM.filter(n=>MAU.some(m=>m.nhom===n[0])),TEN=Object.fromEntries(NHOM);
const BIA={tet:'tet35',vn:'vn13',nb:'nb14',ma:'ma08',vt:'vt08',pt:'pt04',thu:'tc03',be:'be08'};
const bia=k=>THEO[BIA[k]]||MAU.find(m=>m.nhom===k);
const goc=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/đ/gi,'d').toLowerCase();
const ho=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const kho={doc(k,d){try{return JSON.parse(localStorage.getItem(k))??d}catch(e){return d}},ghi(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};

/* app iPhone (app-ios/): native.js gắn CV_IOS trước khi chạy tệp này */
const IPHONE=window.CV_IOS,rung=()=>IPHONE&&IPHONE.rung();

/* ảnh: trang thật dùng thẳng địa chỉ; bản xem thử tự gắn CV_ANH để lấy ảnh từ gói */
const nhin=window.CV_ANH&&new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){nhin.unobserve(e.target);window.CV_ANH(e.target.dataset.a).then(u=>e.target.src=u).catch(()=>{})}}),{rootMargin:'300px'});
const anh=(u,alt,them='')=>`<img ${nhin?'data-a':'loading="lazy" decoding="async" src'}="${ho(u)}" alt="${ho(alt)}" width="800" height="800" ${them}>`;
const ve=(g,h)=>{g.innerHTML=h;if(nhin)$$('img[data-a]',g).forEach(i=>nhin.observe(i))};

/* hình Vi cute, cùng tệp với trang chủ web */
const VICUTE=(lop,alt='')=>`<img class="cute ${lop}" src="img/vi-cute.webp" width="602" height="672" alt="${alt}">`;
/* mẫu yêu thích, chỉ nằm trên máy của khách */
let thich=kho.doc('cv_thich',[]).filter(i=>THEO[i]);
const TIM='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20C5 15 3 11.500 3.500 8.500 4.200 5 9.500 3.800 12 8c2.500-4.200 7.800-3 8.500.500.500 3-1.500 6.500-8.500 11.500z"/></svg>';
const nutTim=m=>`<button type="button" class="tim" data-tim="${m.id}" aria-pressed="${thich.includes(m.id)}" aria-label="Lưu mẫu ${ho(m.ten)}">${TIM}</button>`;
const the=m=>`<div class="the"><a href="#tranh-${m.id}">${anh(m.anh,'Tranh vải '+m.ten)}<b>${ho(m.ten)}</b><small>${LV[m.lv]}${m.n?', '+m.n+' mảng':''}</small></a>${PDF.includes(m.id)?'<span class="mp">Miễn phí</span>':''}${nutTim(m)}</div>`;
const oNhom=(k,the='a')=>`<${the} ${the==='a'?`href="#mau-${k}"`:`type="button" data-nhom="${k}"`}>${anh(bia(k).anh,'')}${ho(TEN[k])}</${the}>`;
let henBao;const bao=t=>{const b=$('#bao');b.textContent=t;b.classList.add('hien');clearTimeout(henBao);henBao=setTimeout(()=>b.classList.remove('hien'),2600)};

/* ---------- Trang chủ ---------- */
const homNay=new Date,nd=(homNay.getMonth()+1)*100+homNay.getDate();
const MUA=nd>=1226||nd<=215?['tet','Tranh Tết tự tay làm','Dê con, hoa mai, đèn lồng. Chọn một mẫu, thong thả làm trước Giao thừa.']
 :nd>=1101?['gs','Giáng sinh ấm trong khung vải','Người tuyết, tuần lộc, cây thông, để treo nhà hoặc làm quà.']
 :nd>=815&&nd<=930?['tt','Trung thu trên nền vải','Chị Hằng, đèn ông sao và trăng tròn.']
 :['canh','Tự tay làm tranh vải Nhật','Không kim, không chỉ. Chỉ cần thong thả ấn từng mảnh vải vào khe.'];
/* tấm bìa giống trang chủ web (index.html): tranh pc02 kéo qua lại với bản vẽ khe */
const BIANET='img/phong-canh/net-lien/pc02-netlien.webp';
function trangChu(g){
 const b=bia(MUA[0]),ngay=Math.floor((homNay-homNay.getTimezoneOffset()*6e4)/864e5),goi=[0,1,2,3,4,5].map(i=>CHUNG[(ngay*7+i*89)%CHUNG.length]);
 ve(g,`<div class="bia"><div class="loi"><h1>Tự tay làm tranh vải Nhật, <span>không kim, không chỉ</span></h1><p>Mỗi bộ kit có xốp khắc sẵn, vải chọn sẵn và hướng dẫn từng bước, để bạn chỉ việc thong thả ấn từng mảnh vải vào khe.</p><div><a class="nut chinh" href="#mau-tranh">Chọn mẫu tranh</a><a class="nut" href="#xem-cach-lam">Xem cách làm</a></div></div>
 <p class="kj" lang="ja" aria-hidden="true">絹彩画</p>
 <figure><div class="bang">${anh(THEO.pc02.anh,'Mẫu tranh vải hồ tĩnh lặng dưới núi tuyết, chiếc thuyền gỗ bên bờ')}${anh(BIANET,'','class="ln"')}<i aria-hidden="true"></i><input type="range" min="0" max="100" value="56" aria-label="Kéo để ấn vải vào bản vẽ khe">${VICUTE('goc','Hình vẽ Vi cầm bông hoa, nháy mắt')}</div><figcaption><span>Kéo qua lại để ấn vải vào bản vẽ</span><a href="#tranh-pc02">Xem mẫu này</a></figcaption></figure></div>
 <a class="mua" href="#mau-${MUA[0]}">${anh(b.anh,'Tranh vải '+b.ten)}<div><h2>${MUA[1]}</h2><p>${MUA[2]}</p><span>Xem ${MAU.filter(m=>m.nhom===MUA[0]).length} mẫu</span></div></a>
 <a class="choi" href="#tro-choi">${anh(THEO.gs19.anh,'')}<div><h2>Chơi ấn vải vào khe</h2><p>Kéo từng miếng vải vào tranh, miết cho phồng lên.</p><span>Chơi ngay</span></div></a>
 <div class="kho"><h2>Chọn theo điều bạn thích</h2><div class="cd">${NHOM.map(n=>oNhom(n[0])).join('')}</div></div>
 <div class="kho"><h2>Gợi ý hôm nay</h2><div class="luoi goi">${goi.map(the).join('')}</div></div>
 <div class="kho moi"><h2>Mới làm lần đầu?</h2><p>In một mẫu miễn phí ra giấy, làm thử với vải vụn ở nhà.</p><div class="luoi">${PDF.map(i=>the(THEO[i])).join('')}</div><a class="nut" href="#xem-cach-lam">Xem 7 bước làm tranh</a></div>`);
 const k=$('.bang input',g);k.oninput=()=>k.parentNode.style.setProperty('--x',k.value+'%')}

/* ---------- Thư viện mẫu ---------- */
let loc={q:'',nhom:'',lv:0},hien=24;
function thuVien(g){
 g.innerHTML=`<div class="loc"><input type="search" id="q" placeholder="Tìm mẫu, ví dụ: mèo, hoa sen" aria-label="Tìm mẫu tranh" autocomplete="off" enterkeyhint="search"><div><button type="button" id="lnhom"></button><button type="button" id="llv"></button></div></div><p class="dem" id="dem" role="status"></p><div class="kq" id="kq"></div><div id="cuoi" style="height:1px"></div>`;
 $('#q').oninput=e=>{loc.q=e.target.value;ketQua(1)};$('#q').onkeydown=e=>{if(e.key==='Enter')e.target.blur()};
 $('#lnhom').onclick=()=>mo('Chọn chủ đề',`<button type="button" class="nut" data-nhom="">Tất cả ${CHUNG.length} mẫu</button><div class="cd">${NHOM.map(n=>oNhom(n[0],'button')).join('')}</div>`,d=>$$('[data-nhom]',d).forEach(b=>{b.setAttribute('aria-pressed',b.dataset.nhom===loc.nhom);b.onclick=()=>{dong();const h=b.dataset.nhom?'#mau-'+b.dataset.nhom:'#mau-tranh';if(location.hash===h){loc.nhom=b.dataset.nhom;ketQua(1)}else location.replace(h)}}));
 $('#llv').onclick=()=>mo('Chọn cấp độ',`<div class="chon">${[0,6,1,2,3,4,5].map(i=>`<button type="button" data-lv="${i}" aria-pressed="${loc.lv===i}">${i?`<img src="${LVH[i]}" alt="">`:''}<span>${LV[i]||'Mọi cấp độ'}${i?`<small>${LVT[i]}</small>`:''}</span></button>`).join('')}</div>`,d=>$$('[data-lv]',d).forEach(b=>b.onclick=()=>{loc.lv=+b.dataset.lv;dong();ketQua(1)}));
 new IntersectionObserver(e=>{if(e[0].isIntersecting&&!g.hidden&&hien<loc_().length){hien+=24;ketQua()}},{rootMargin:'600px'}).observe($('#cuoi'))}
function loc_(){const tu=goc(loc.q).split(/\s+/).filter(Boolean);return MAU.filter(m=>(loc.nhom?m.nhom===loc.nhom:m.nhom!=='yc'||tu.length)&&(!loc.lv||m.lv===loc.lv)&&tu.every(t=>(' '+goc(m.ten+' '+TEN[m.nhom]+' '+m.id)).includes(' '+t)))}
let daVe=0;
function ketQua(lai){
 if(lai){hien=24;daVe=0}
 const L=loc_(),kq=$('#kq');
 $('#lnhom').textContent=loc.nhom?TEN[loc.nhom]:'Mọi chủ đề';$('#lnhom').classList.toggle('co',!!loc.nhom);
 $('#llv').textContent=loc.lv?LV[loc.lv]:'Mọi cấp độ';$('#llv').classList.toggle('co',!!loc.lv);
 $('#dem').textContent=L.length?L.length+' mẫu':'';
 if(!L.length){kq.innerHTML='<div class="trong">'+VICUTE('trn')+'<h2>Chưa có mẫu này</h2><p>Bạn thử từ khác, hoặc nhắn Vi để vẽ riêng cho bạn.</p><button type="button" class="nut" id="xoaloc">Xem lại tất cả mẫu</button></div>';$('#xoaloc').onclick=()=>{loc={q:'',nhom:'',lv:0};$('#q').value='';if(location.hash==='#mau-tranh')ketQua(1);else location.replace('#mau-tranh')};return}
 if(!daVe)kq.innerHTML='<div class="luoi"></div>';
 const d=document.createElement('div');ve(d,L.slice(daVe,hien).map(the).join(''));$('.luoi',kq).append(...d.children);daVe=Math.min(hien,L.length);
 if(lai)scrollTo(0,0)}

/* ---------- Một bức tranh ---------- */
const trangMau=m=>window.CV_TRANG?window.CV_TRANG(m.id):fetch(m.trang).then(r=>{if(!r.ok)throw 0;return r.text()});
let dangXem='';
async function tranh(g,m){
 dangXem=m.id;g.innerHTML='<p class="cho">Đang mở tranh…</p>';let t;
 try{t=new DOMParser().parseFromString(await trangMau(m),'text/html')}catch(e){if(dangXem===m.id){ve(g,`<div class="truot"><figure>${anh(m.anh,m.ten)}</figure></div><div class="trong"><p>Chưa tải được phần còn lại của mẫu này.</p><button type="button" class="nut" id="thulai">Thử lại</button></div>`);$('#thulai').onclick=()=>tranh(g,m)}return}
 if(dangXem!==m.id)return;
 const lay=(e,a)=>e?bo(e.getAttribute(a)||''):'';
 const mau=$$('.vb[data-src]',t).map(b=>lay(b,'data-src')),net=lay($('img.l',t),'src'),pdf=lay($('a[href*="tai-mien-phi/"]',t),'href');
 if(!mau.length)mau.push(m.anh);
 const so=Object.fromEntries($$('.mdl>div',t).map(d=>[$('dt',d).textContent,$('dd',d).textContent]));
 const tam=[...mau.map((u,i)=>['Màu '+'ABC'[i],u,'']),...(net?[['Bản vẽ',net,'net']]:[])];
 const y=$('.art',t),doan=y?$$('p',y).map(p=>`<p>${ho(p.textContent)}</p>`).join(''):'',meo=y?$$('li',y).filter(l=>!/^Phương án [ABC]:/.test(l.textContent)).map(l=>`<li>${ho(l.textContent)}</li>`).join(''):'';
 const li=y?$$('li',y).map(l=>l.textContent):[],ghi=mau.map((u,i)=>(li.find(t=>t.startsWith('Phương án '+'ABC'[i]+':'))||'').replace(/^[^:]*:\s*/,'').replace(/^./,c=>c.toUpperCase()));
 const gan=MAU.filter(x=>x.nhom===m.nhom&&x!==m),k=MAU.indexOf(m)%Math.max(gan.length,1),cung=[...gan.slice(k),...gan.slice(0,k)].slice(0,6);
 ve(g,`<div class="xem"><div><div class="truot" tabindex="0" aria-label="Các phương án màu và bản vẽ">${tam.map(x=>`<figure class="${x[2]}">${anh(x[1],m.ten+', '+x[0])}</figure>`).join('')}</div>
 <div class="pa" style="grid-template-columns:repeat(${tam.length},minmax(0,1fr))">${tam.map((x,i)=>`<button type="button" aria-pressed="${!i}">${x[0]}</button>`).join('')}</div><p class="ghi" aria-live="polite">${ho(ghi[0]||'')}</p></div></div>
 <div class="tin"><div class="dautranh"><h1>${ho(m.ten)}</h1>${nutTim(m)}</div>
 <div class="so"><div><b>${LV[m.lv]}</b><small>Cấp độ</small></div><div><b>${ho(so['Khổ tranh']||'')}</b><small>Khổ tranh</small></div><div><b>${m.n||''}</b><small>Mảng vải</small></div></div>
 <div class="lam"><a class="nut chinh" href="#phoi-${m.id}">Tự chọn vải cho tranh này</a>${CHOI.includes(m.id)?`<a class="nut" href="#tro-choi-${m.id}">Chơi ấn vải với bức này</a>`:''}${pdf?`<a class="nut" href="${ho(pdf)}" target="_blank" rel="noopener" data-pdf>${IPHONE?'Lưu hoặc in mẫu miễn phí (PDF)':'Tải mẫu miễn phí (PDF)'}</a>`:''}<button type="button" class="nut" id="nhan">${m.nhom==='yc'?'Nhắn Vi đặt tranh chân dung':pdf?'Nhắn Vi về mẫu này':'Nhắn Vi để lấy mẫu này'}</button>${IPHONE?'<button type="button" class="nut" id="guianh">Gửi ảnh tranh cho bạn bè</button>':''}</div>
 <div class="chu"><h2>Ý nghĩa bức tranh</h2>${doan}</div>${meo?`<div class="chu"><h3>Gợi ý chọn vải</h3><ul>${meo}</ul></div>`:''}</div>
 ${cung.length?`<div class="kho"><h2>Cùng chủ đề ${ho(TEN[m.nhom])}</h2><div class="luoi goi">${cung.map(the).join('')}</div></div>`:''}`);
 const tr=$('.truot',g),nut=$$('.pa button',g);let so_=0;
 nut.forEach((b,i)=>b.onclick=()=>tr.scrollTo({left:i*tr.clientWidth,behavior:'smooth'}));
 tr.onscroll=()=>{const i=Math.round(tr.scrollLeft/tr.clientWidth);if(i!==so_){so_=i;nut.forEach((b,j)=>b.setAttribute('aria-pressed',i===j));$('.ghi',g).textContent=i<mau.length?ghi[i]||'':'Bản vẽ khe, mỗi ô là một mảnh vải.'}};
 if(IPHONE){$('#guianh').onclick=()=>IPHONE.gui(tam[so_][1],m.ten);const a=$('[data-pdf]',g);if(a)a.onclick=e=>{e.preventDefault();IPHONE.gui(pdf,m.ten)}}
 $('#nhan').onclick=()=>nhanVi(m.nhom==='yc'?'Vi ơi, mình muốn đặt tranh chân dung làm theo ảnh của mình, giống mẫu "'+m.ten+'". Vi tư vấn giúp mình nhé!':`Vi ơi, mình thích mẫu "${m.ten}" (mã ${m.id.toUpperCase()})${so_<mau.length&&mau.length>1?', phương án màu '+'ABC'[so_]:''}. Vi tư vấn giúp mình nhé!`)}
function nhanVi(t){mo('Nhắn Vi qua Zalo',`<div class="loivi">${VICUTE('trn')}<p>Vi soạn sẵn cho bạn, sửa lại tùy ý. Bấm nút bên dưới để chép, sang Zalo rồi dán vào khung chat.</p></div><textarea id="tin" rows="4" aria-label="Tin nhắn cho Vi">${ho(t)}</textarea><a class="nut chinh" href="${ZALO}" target="_blank" rel="noopener" id="guiz">Chép tin và mở Zalo</a>`,()=>{$('#guiz').onclick=()=>{const v=$('#tin').value;(navigator.clipboard?navigator.clipboard.writeText(v):Promise.reject()).then(()=>bao('Đã chép, sang Zalo dán vào nhé'),()=>{$('#tin')?.select();bao('Giữ vào tin nhắn để chép nhé')})}})}

/* ---------- Đã lưu ---------- */
function daLuu(g){
 const phoi=[];try{for(let i=0;i<localStorage.length;i++){const x=/^kv_phoi_([a-z0-9]+)_/.exec(localStorage.key(i));if(x&&THEO[x[1]]&&Object.keys(kho.doc(localStorage.key(i),{})||{}).length&&!phoi.includes(x[1]))phoi.push(x[1])}}catch(e){}
 if(!thich.length&&!phoi.length){g.innerHTML=`<div class="trong">${VICUTE('trn')}<h2>Chưa có gì ở đây</h2><p>Bấm hình trái tim trên bức tranh bạn thích, mẫu sẽ nằm sẵn ở mục này.</p><a class="nut chinh" href="#mau-tranh">Xem mẫu tranh</a></div>`;return}
 ve(g,(thich.length?`<div class="kho"><h2>Mẫu bạn thích</h2><div class="luoi">${thich.map(i=>the(THEO[i])).join('')}</div></div><div class="kho"><button type="button" class="nut chinh" id="guids">Gửi danh sách này cho Vi</button></div>`:'')+
 (phoi.length?`<div class="kho"><h2>Tranh bạn đã phối vải</h2><p>Mở lại để làm tiếp hoặc gửi cho Vi.</p><div class="luoi">${phoi.map(i=>`<div class="the"><a href="#phoi-${i}">${anh(THEO[i].anh,THEO[i].ten)}<b>${ho(THEO[i].ten)}</b><small>Phối tiếp</small></a></div>`).join('')}</div></div>`:'')+'<p class="dem">Những mẫu này chỉ lưu trên điện thoại của bạn.</p>');
 const n=$('#guids');if(n)n.onclick=()=>nhanVi('Vi ơi, mình thích những mẫu này:\n'+thich.map(i=>'- '+THEO[i].ten+' ('+i.toUpperCase()+')').join('\n')+'\nVi tư vấn giúp mình nhé!')}

/* ---------- Cùng Vi ---------- */
const TRANG={'cach-lam':['kinusaiga-la-gi.html','Cách làm tranh'],'cap-do':['cap-do-kit.html','Các cấp độ kit'],'hinh-that':['hinh-anh-that.html','Hình ảnh thật'],'thanh-toan':['chinh-sach/thanh-toan.html','Thanh toán'],'doi-tra':['chinh-sach/doi-tra.html','Đổi trả và hoàn tiền'],'van-chuyen':['chinh-sach/van-chuyen.html','Vận chuyển'],'bao-mat':['chinh-sach/bao-mat.html','Bảo mật thông tin'],'rieng-tu':['chinh-sach/ung-dung.html','Quyền riêng tư của app']};
function cungVi(g){
 const dong=(h,t,s,ngoai)=>`<li><a href="${h}"${ngoai?' target="_blank" rel="noopener"':''}><span>${t}${s?`<small>${s}</small>`:''}</span></a></li>`;
 g.innerHTML=`<div class="vi"><img src="img/anh-that/vi-chon-vai.webp" width="900" height="1125" alt="Vi đang chọn vải hoa và vải chấm bi để làm tranh">${VICUTE('goc','Hình vẽ Vi cầm bông hoa, nháy mắt')}</div>
 <div class="chu"><h1>Câu chuyện của Vi</h1><p>Hai mươi năm trước, một cô sinh viên đã say mê những bức tranh ghép từ từng mảnh vải nhỏ. Rồi cuộc sống cuốn đi, niềm đam mê ấy ngủ yên thật lâu.</p><p>Đến một ngày, tình yêu ấy thức dậy. Vi tin rằng ai cũng có thể sáng tạo, chỉ cần một chút yêu thích, một chút kiên nhẫn.</p><p>Thương mến, Tường Vi</p></div>
 <div class="lam"><a class="nut chinh" href="${ZALO}" target="_blank" rel="noopener">Nhắn Zalo cho Vi: 0976 976 804</a><button type="button" class="nut" id="kitanh">Gửi ảnh để Vi vẽ thành kit riêng</button></div>
 <div class="kho"><h2>Tìm hiểu</h2><ul class="ds">${dong('#xem-cach-lam','Cách làm tranh','Kinusaiga là gì, 7 bước làm và mẹo')}${dong('#xem-cap-do','Các cấp độ kit','Chọn cấp hợp với thời gian của bạn')}${dong('#xem-hinh-that','Hình ảnh thật','Sự kiện, tranh khách làm, video của Vi')}</ul></div>
 <div class="kho"><h2>Kênh của Cùng Vi</h2><ul class="ds">${dong('https://www.youtube.com/@cungvidiy','YouTube','@cungvidiy',1)}${dong('https://www.tiktok.com/@cungvidiy','TikTok','@cungvidiy',1)}${dong('https://www.facebook.com/profile.php?id=61597487587784','Facebook','Cùng Vi',1)}${dong('https://www.instagram.com/cungvidiy/','Instagram','@cungvidiy',1)}</ul></div>
 <div class="kho"><h2>${IPHONE?'Quyền riêng tư':'Chính sách'}</h2><ul class="ds">${(IPHONE?['rieng-tu']:['thanh-toan','doi-tra','van-chuyen','bao-mat','rieng-tu']).map(k=>dong('#xem-'+k,TRANG[k][1])).join('')}</ul></div>
 <div class="kho" id="muccai"><h2>${IPHONE?'Chia sẻ':MAYTINH?'App Cùng Vi':'App trên điện thoại'}</h2><ul class="ds">${IPHONE?'':'<li><button type="button" data-cai><span>'+(MAYTINH?'Cài app lên máy tính':'Cài app lên màn hình chính')+'<small>Mở nhanh như một app thường</small></span></button></li>'}<li><button type="button" id="chiase"><span>Gửi app cho bạn bè</span></button></li></ul></div>`;
 $('#kitanh').onclick=()=>nhanVi('Vi ơi, mình muốn đặt kit riêng từ ảnh của mình. Mình gửi ảnh ở tin nhắn sau nhé!');
 nutCai();$('#chiase').onclick=()=>{const u=IPHONE?'https://kinusaiga.vn':'https://kinusaiga.vn/app.html';if(IPHONE)IPHONE.guiChu('Tự tay làm tranh vải Nhật cùng Vi',u);else if(navigator.share)navigator.share({title:'App Cùng Vi',text:'Tự tay làm tranh vải Nhật cùng Vi',url:u}).catch(()=>{});else(navigator.clipboard?navigator.clipboard.writeText(u):Promise.reject()).then(()=>bao('Đã chép liên kết app'),()=>bao(u))}}

/* ---------- Trang có sẵn của web, mở trong app ---------- */
const AN='nav:not(.toc),#chon>a.nut[href="/"],#chon>h1,footer,.fab,.vcount,.crumb,.pv-head{display:none!important}body{padding-bottom:24px}body:has(#choi){padding-bottom:0}.band{padding-block:28px!important}.pv-dinh{background:var(--bg)!important}';
let khungDang='';
/* trò chơi có nhạc và ván đang dở, nên rời màn hình là đóng hẳn (trò chơi tự lưu ván) */
function dongChoi(){if(/^tro-choi/.test(khungDang)){$('#khung iframe')?.remove();khungDang=''}}
function khung(u){
 const k=$('#khung');k.hidden=false;document.body.style.overflow='hidden';if(khungDang===u)return;dongChoi();khungDang=u;
 $('iframe',k)?.remove();const f=document.createElement('iframe');f.title='Nội dung';f.allow='web-share; clipboard-write';
 f.onload=()=>{let d=null;try{d=f.contentDocument}catch(e){}
  if(d&&d.head&&!window.CV_ANH){const s=d.createElement('style');s.textContent=AN;d.head.append(s);
   d.addEventListener('click',e=>{const a=e.target.closest&&e.target.closest('a[href]');if(!a||a.target==='_blank'||a.hasAttribute('download'))return;const l=new URL(a.href,d.baseURI);if(l.origin!==location.origin||l.pathname===f.contentWindow.location.pathname)return;e.preventDefault();sang(l.pathname+l.search)});
   f.contentWindow.dispatchEvent(new Event('resize'));if(IPHONE)IPHONE.trang(d,u)}
  f.classList.add('xong')};
 f.src=window.CV_KHUNG?window.CV_KHUNG(u):u;k.append(f)}
function sang(p){let x;p=bo(p);
 if(x=/^mau\/([a-z0-9]+)/.exec(p))location.hash='tranh-'+x[1];
 else if(x=/^phoi-vai(?:\.html)?(?:\?mau=([a-z0-9]+))?/.exec(p))location.hash=x[1]?'phoi-'+x[1]:'chon-vai';
 else if(x=/^tro-choi\/?(?:index\.html)?(?:\?tranh=([a-z0-9]+))?/.exec(p))location.hash=x[1]?'tro-choi-'+x[1]:'tro-choi';
 else if(/^thu-vien/.test(p))location.hash='mau-tranh';
 else if(x=Object.entries(TRANG).find(([,v])=>v[0].replace('.html','')===p.replace(/\.html.*|\?.*/,'')))location.hash='xem-'+x[0];
 else if(!p||p==='index.html')location.hash='trang-chu';
 else window.open('/'+p,'_blank','noopener')}
addEventListener('message',e=>{const f=$('#khung iframe');if(f&&e.source===f.contentWindow&&typeof e.data?.cvDi==='string')sang(e.data.cvDi)});

/* ---------- Tờ trượt lên từ dưới ---------- */
const to=$('#to'),dong=()=>to.open&&to.close();
function mo(ten,h,gan){ve(to,`<header><h2>${ten}</h2><button type="button">Đóng</button></header>${h}`);$('header button',to).onclick=dong;gan&&gan(to);to.showModal();to.scrollTop=0}
to.onclick=e=>{if(e.target===to)dong()};

/* ---------- Chuyển màn hình ---------- */
const VE={'trang-chu':trangChu,'mau-tranh':thuVien,'da-luu':daLuu,'cung-vi':cungVi},da={},cuon={};let truoc='',sau=0;history.scrollRestoration='manual';
function di(){
 dong();if(truoc)cuon[truoc]=scrollY;
 const h=location.hash.slice(1)||'trang-chu';let x,man='trang-chu',tab=null,ten='',kh='';
 if((x=/^tranh-([a-z0-9]+)$/.exec(h))&&THEO[x[1]]){man='tranh';tab='mau-tranh';ten=THEO[x[1]].ten}
 else if((x=/^phoi-([a-z0-9]+)$/.exec(h))&&THEO[x[1]]){kh='phoi-vai.html?mau='+x[1];tab='chon-vai';ten='Chọn vải: '+THEO[x[1]].ten}
 else if((x=/^tro-choi(?:-([a-z0-9]+))?$/.exec(h))&&(!x[1]||CHOI.includes(x[1]))){kh='tro-choi/index.html'+(x[1]?'?tranh='+x[1]:'');tab='trang-chu';ten='Ấn vải vào khe'}
 else if(h==='chon-vai'){kh='phoi-vai.html';tab='chon-vai'}
 else if((x=/^xem-([a-z-]+)$/.exec(h))&&TRANG[x[1]]){kh=TRANG[x[1]][0];tab='cung-vi';ten=TRANG[x[1]][1]}
 else if((x=/^mau-([a-z]+)$/.exec(h))&&(TEN[x[1]]||x[1]==='tranh')){man='mau-tranh'}
 else if(VE[h])man=h;
 tab=tab||man;
 $$('#thanh a').forEach(a=>a.hash==='#'+tab?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current'));
 $('#dau').classList.toggle('con',!!ten);$('#ten').hidden=$('#lui').hidden=!ten;$('#ten').textContent=ten;$('#caidat').hidden=!!ten||!caiDuoc();
 document.title=ten?ten+' | Cùng Vi':'App Cùng Vi';
 document.body.classList.toggle('dangchoi',/^tro-choi/.test(kh));
 if(kh)khung(kh);else{
  dongChoi();
  $('#khung').hidden=true;document.body.style.overflow='';
  $$('#man>section').forEach(s=>s.hidden=s.dataset.man!==man);const g=$(`[data-man="${man}"]`);
  if(man==='tranh'){if(dangXem!==x[1])tranh(g,THEO[x[1]])}
  else if(man==='da-luu')daLuu(g);
  else if(!da[man]){da[man]=1;VE[man](g)}
  if(man==='mau-tranh'){const n=x&&x[1]!=='tranh'?x[1]:'';if(n!==loc.nhom||!daVe){if(n!==loc.nhom){loc.q='';loc.lv=0;$('#q').value=''}loc.nhom=n;ketQua(1);delete cuon[h]}}
  $$('[data-tim]',g).forEach(b=>b.setAttribute('aria-pressed',thich.includes(b.dataset.tim)));
  scrollTo(0,cuon[h]||0)}
 truoc=kh?'':h}
addEventListener('hashchange',()=>{sau++;di()});
$('#lui').onclick=()=>{if(sau)history.back();else location.replace($('#thanh a[aria-current]').hash)};
document.addEventListener('click',e=>{
 const t=e.target.closest('[data-tim]');
 if(t){const i=t.dataset.tim,co=thich.includes(i);thich=co?thich.filter(x=>x!==i):[i,...thich];kho.ghi('cv_thich',thich);$$(`[data-tim="${i}"]`).forEach(b=>b.setAttribute('aria-pressed',!co));rung();bao(co?'Đã bỏ khỏi mục Đã lưu':'Đã lưu mẫu này');if(truoc==='da-luu')daLuu($('[data-man="da-luu"]'));return}
 if(e.target.closest('[data-cai],#caidat'))return cai();
 const a=e.target.closest('#thanh a');if(a&&a.hash===location.hash&&!truoc.startsWith('tranh-'))scrollTo({top:0,behavior:'smooth'})});
document.addEventListener('contextmenu',e=>{if(e.target.closest('img'))e.preventDefault()});

/* ---------- Cài lên màn hình chính, xem khi mất mạng ---------- */
let loiMoi=null;const UA=navigator.userAgent,IOS=/iPhone|iPad|iPod/.test(UA)||(/Macintosh/.test(UA)&&navigator.maxTouchPoints>1),TRONG=/FBAN|FBAV|Zalo|Instagram|TikTok|musical_ly|Line\//i.test(UA),MAYTINH=!IOS&&/Macintosh|Windows|CrOS|X11/.test(UA);
const RIENG=matchMedia('(display-mode:standalone),(display-mode:minimal-ui),(display-mode:window-controls-overlay)'),daCai=()=>RIENG.matches||navigator.standalone===true;
/* Máy đã cài thì nhớ lại, để mở bằng thẻ trình duyệt thường cũng không nhắc cài nữa. Trang chủ web (index.html) đọc cùng khóa này. */
const KHOACAI='cungvi-da-cai',nhoCai=v=>{try{v?localStorage.setItem(KHOACAI,'1'):localStorage.removeItem(KHOACAI)}catch(e){}},coNho=()=>{try{return localStorage.getItem(KHOACAI)==='1'}catch(e){return false}};
function caiDuoc(){if(IPHONE)return false;if(daCai()){nhoCai(1);return false}return !coNho()}
/* Chrome chuyển thẻ đang mở sang cửa sổ app mà không tải lại trang, nên phải xem lại nút khi kiểu cửa sổ đổi */
const nutCai=()=>{const c=caiDuoc();$('#caidat').hidden=!$('#ten').hidden||!c;$$('[data-cai]').forEach(b=>b.closest('li').hidden=!c)};RIENG.addEventListener?.('change',nutCai);addEventListener('focus',nutCai);
addEventListener('beforeinstallprompt',e=>{e.preventDefault();loiMoi=e;nhoCai(0);nutCai()});
addEventListener('appinstalled',()=>{loiMoi=null;nhoCai(1);nutCai();bao('Đã cài app Cùng Vi')});
function caiMayTinh(){
 const dt='<h3>Muốn có app trên điện thoại</h3><p>Mở <b>kinusaiga.vn</b> bằng điện thoại, rồi bấm nút Cài app ở đó.</p>';
 if(/Firefox/.test(UA))return '<p>Firefox không cài được app này. Bạn mở <b>kinusaiga.vn/app.html</b> bằng Chrome, rồi bấm Cài app.</p>'+dt;
 if(/Macintosh/.test(UA)&&!/Chrome/.test(UA))return '<ol><li>Trên thanh menu ở đầu màn hình, bấm <b>Tệp</b> (File).</li><li>Chọn <b>Thêm vào Dock</b> (Add to Dock).</li><li>Bấm <b>Thêm</b> (Add). Biểu tượng Cùng Vi sẽ nằm trên thanh Dock.</li></ol>'+dt;
 return `<h3>Nếu máy đã cài app rồi</h3><p>Bấm biểu tượng ô vuông có mũi tên <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true" style="vertical-align:-4px"><path d="M11 4H4v16h16v-7M14 4h6v6M20 4l-9 9"/></svg> ở cuối thanh địa chỉ, cạnh ngôi sao. App sẽ mở ra trong cửa sổ riêng.</p><h3>Nếu máy chưa cài</h3><ol><li>Tải lại trang này, đợi vài giây rồi bấm <b>Cài app</b> lần nữa.</li><li>Trình duyệt hỏi lại thì bấm <b>Cài đặt</b> (Install).</li></ol>`+dt}
function cai(){
 if(window.CV_ANH)return mo('Đây là bản xem thử','<p>Khi app lên trang kinusaiga.vn, nút này sẽ đưa biểu tượng Cùng Vi ra màn hình chính của điện thoại.</p>');
 if(daCai())return bao('Bạn đang dùng app rồi');
 if(loiMoi){const l=loiMoi;loiMoi=null;l.prompt();return}
 if(MAYTINH)return mo('Cài app lên máy tính',caiMayTinh());
 const m=TRONG?`<p>Bạn đang mở trong một ứng dụng khác nên chưa cài được.</p><ol><li>Bấm dấu ba chấm ở góc màn hình.</li><li>Chọn mở bằng ${IOS?'Safari':'Chrome'}.</li><li>Bấm lại nút Cài app.</li></ol>`
 :IOS?'<ol><li>Bấm nút Chia sẻ của trình duyệt (hình vuông có mũi tên lên). Nếu không thấy nút đó, bấm hình ba gạch ngang <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true" style="vertical-align:-4px"><path d="M4 7h14M4 12h16M4 17h9"/></svg> bên trái ô địa chỉ, hoặc bấm dấu ba chấm, rồi chọn <b>Chia sẻ</b>.</li><li>Kéo xuống, chọn <b>Thêm vào MH chính</b>.</li><li>Bấm <b>Thêm</b>. Biểu tượng Cùng Vi sẽ nằm trên màn hình.</li></ol>'
 :'<ol><li>Bấm dấu ba chấm ở góc trên trình duyệt Chrome.</li><li>Chọn <b>Thêm vào màn hình chính</b> hoặc <b>Cài đặt ứng dụng</b>.</li><li>Bấm <b>Cài đặt</b>. Biểu tượng Cùng Vi sẽ nằm trên màn hình.</li></ol>';
 mo('Cài app lên điện thoại',m)}
const mang=()=>{$('#matmang').hidden=!!IPHONE||navigator.onLine!==false};addEventListener('online',mang);addEventListener('offline',mang);mang();
if('serviceWorker'in navigator&&!window.CV_ANH&&!IPHONE)navigator.serviceWorker.register('sw.js').catch(()=>{});
if(!window.CV_ANH&&!IPHONE){const s=document.createElement('script');s.src='counter.js';document.body.append(s)}
di();
}
