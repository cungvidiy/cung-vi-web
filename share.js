(function(){var h=document.getElementById("shr");if(!h)return;
var W='fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"';
var I={
Facebook:['#1877F2','<path fill="#fff" d="M13.4 21v-7.2h2.4l.4-2.9h-2.8V9.1c0-.8.3-1.4 1.4-1.4h1.5V5.1c-.3 0-1.2-.1-2.2-.1-2.2 0-3.6 1.300-3.6 3.700v2.200H8.200v2.900h2.300V21z"/>'],
Messenger:['#0A7CFF','<path fill="#fff" d="M12 4C7.600 4 4.200 7.300 4.200 11.500c0 2.300 1 4.300 2.700 5.700V20l2.600-1.400c.8.200 1.600.3 2.500.3 4.400 0 7.800-3.300 7.800-7.500S16.400 4 12 4zm.8 10l-2-2.100-3.900 2.100 4.300-4.600 2 2.100 3.800-2.100z"/>'],
Zalo:['#0068FF','<svg x="5" y="5" width="14" height="14"><use href="#zl"/></svg>'],
X:['#111','<path '+W+' d="M6.500 6.500l11 11M17.500 6.500l-11 11"/>'],
Pinterest:['#E60023','<path fill="#fff" d="M12.100 4.500c-4 0-6.100 2.700-6.100 5.600 0 1.300.7 3 1.800 3.500.2.100.3 0 .3-.2l.3-1.100c0-.1 0-.2-.1-.3-.4-.5-.7-1.300-.7-2.100 0-2 1.500-3.900 4.100-3.900 2.200 0 3.800 1.500 3.800 3.700 0 2.500-1.200 4.200-2.800 4.200-.9 0-1.600-.7-1.300-1.700.3-1.100.8-2.300.8-3.100 0-.7-.4-1.300-1.200-1.300-.9 0-1.700 1-1.700 2.300 0 .8.3 1.400.3 1.400l-1.200 4.800c-.2 1-.1 2.200 0 2.900h.2c.5-.7 1.300-1.800 1.600-2.800l.5-1.900c.3.500 1.100 1 1.900 1 2.500 0 4.200-2.300 4.200-5.300 0-2.300-2-4.400-5-4.400z"/>'],
Threads:['#111','<path '+W+' d="M16.500 8.800c-.7-2-2.200-3-4.400-3-3 0-4.700 2.100-4.700 6.200s1.700 6.200 4.700 6.200c2.500 0 4-1.300 4-3.200 0-1.800-1.500-2.800-3.500-2.800-1.600 0-2.700.7-2.700 1.800 0 1 .9 1.600 1.900 1.600 1.600 0 2.500-1.200 2.500-4.100"/>'],
Telegram:['#229ED9','<path fill="#fff" d="M18.600 6.200L4.800 11.500c-.9.400-.9.900-.2 1.100l3.500 1.100 1.400 4.300c.2.500.1.700.6.700.4 0 .6-.2.800-.4l1.700-1.700 3.600 2.700c.7.400 1.100.2 1.300-.6l2.300-11c.3-1-.4-1.500-1.200-1.100zm-9.100 7.200l7.100-4.500c.3-.2.600-.1.400.1l-5.800 5.300-.3 2.600z"/>'],
Email:['#EA4335','<path '+W+' d="M5.500 7.500h13v9h-13zM5.800 8l6.200 4.800L18.200 8"/>'],
"Sao chép liên kết":['#D6336C','<path '+W+' d="M9.500 9.500h8v9h-8zM14.500 9.500v-3h-8v9h3"/>'],
"Chia sẻ qua điện thoại":['#D6336C','<path '+W+' d="M12 15V5.500M8.500 8.800L12 5.300l3.500 3.500M6.500 12v6.500h11V12"/>']};
function fix(){[].slice.call(h.children).forEach(function(a){if(a.dataset.ic)return;var k=a.textContent.trim(),d=I[k];if(!d)return;a.dataset.ic=1;a.setAttribute("aria-label",k);a.title=k;a.className=(a.className||"")+" ic";a.dataset.k=k;a.innerHTML='<svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true"><circle cx="12" cy="12" r="12" fill="'+d[0]+'"/>'+d[1]+'</svg>'});}
var st=document.createElement("style");st.textContent=".shr a.ic,.shr button.ic{padding:0;min-height:0;width:48px;height:48px;border:0;background:none;border-radius:50%;justify-content:center;transition:transform .15s}.shr a.ic svg,.shr button.ic svg{width:48px;height:48px}.shr a.ic:hover,.shr button.ic:hover{background:none;transform:translateY(-3px)}.shr{gap:12px}";document.head.appendChild(st);
fix();
var c=h.querySelector('[data-k="Sao chép liên kết"]');if(c){var ic=c.innerHTML;new MutationObserver(function(){if(!c.querySelector("svg")){c.innerHTML=ic;c.title="Đã sao chép";var t=document.createElement("span");t.textContent="Đã sao chép liên kết";t.style.cssText="font:700 14px Nunito,sans-serif;align-self:center;color:#D6336C";h.appendChild(t);setTimeout(function(){t.remove();c.title="Sao chép liên kết"},2000)}}).observe(c,{childList:true})}
})();
