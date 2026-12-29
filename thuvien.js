(function(){
if(/^\/thu-vien\/./.test(location.pathname)){var tl=document.querySelector('.tiles');if(tl)tl.classList.add('sm')}
var g=document.getElementById('tvg');if(!g)return;
var cards=[].slice.call(g.querySelectorAll('.tcard')),step=+g.dataset.step||12,shown=step,lv='';
var more=document.getElementById('tvmore'),cnt=document.getElementById('tvcount'),none=document.getElementById('lvn');
function render(){
 var m=cards.filter(function(c){return !lv||c.dataset.lv===lv});
 cards.forEach(function(c){c.hidden=true});
 m.slice(0,shown).forEach(function(c){c.hidden=false});
 var left=m.length-shown;
 if(more){more.hidden=left<=0;more.textContent='Xem thêm '+Math.min(step,Math.max(left,0))+' mẫu ('+Math.max(left,0)+' mẫu nữa)'}
 if(cnt)cnt.textContent=m.length?('Đang hiện '+Math.min(shown,m.length)+' / '+m.length+' mẫu'):'';
 if(none)none.hidden=m.length>0;
}
document.querySelectorAll('#lvf button').forEach(function(b){b.onclick=function(){lv=b.dataset.lv;shown=step;document.querySelectorAll('#lvf button').forEach(function(x){x.classList.toggle('on',x===b)});render()}});
if(more)more.onclick=function(){shown+=step;render()};
/* bản vẽ khe chỉ tải khi khách muốn xem, để ảnh màu hiện nhanh */
function net(c){var l=c.querySelector('img.l[data-src]');if(l){l.loading='eager';l.src=l.dataset.src;l.removeAttribute('data-src')}}
g.addEventListener('mouseover',function(e){var c=e.target.closest('.tcard');if(c)net(c)});
g.addEventListener('click',function(e){var t=e.target.closest('.ltg');if(!t)return;e.preventDefault();var c=t.closest('.tcard');net(c);var on=c.classList.toggle('mix1');t.setAttribute('aria-pressed',on)});
/* cấp chưa có mẫu trong chủ đề này: không gạch, bấm vào sẽ sang mẫu cùng cấp ở các chủ đề khác */
var KHO='cv-cap',di=document.querySelector('.crumb a[href$="/thu-vien"],.crumb a[href="#mau-tat-ca"]');
document.querySelectorAll('#lvf button').forEach(function(b){var l=b.dataset.lv,n=cards.filter(function(c){return !l||c.dataset.lv===l}).length;
 if(n||!di){b.textContent+=' ('+n+')';return}
 b.classList.add('xa');b.textContent+=' (ở chủ đề khác)';b.title='Xem mẫu cấp này ở các chủ đề khác';b.onclick=function(){window.cvCap=l;try{sessionStorage.setItem(KHO,l)}catch(e){}di.click()}});
if(!di){var c0=window.cvCap||'';try{c0=c0||sessionStorage.getItem(KHO)||'';sessionStorage.removeItem(KHO)}catch(e){}window.cvCap='';
 var b0=c0&&document.querySelector('#lvf button[data-lv="'+c0+'"]');if(b0){b0.click();setTimeout(function(){document.getElementById('lvf').scrollIntoView({block:'center'})},80)}}
render();
})();
