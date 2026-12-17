(function(){var d=document;
function img(t){return t&&t.closest&&t.closest("img,figure,.pic,.vipic,svg.il")}
d.addEventListener("contextmenu",function(e){if(img(e.target))e.preventDefault()});
d.addEventListener("dragstart",function(e){if(img(e.target))e.preventDefault()});
d.addEventListener("copy",function(e){var s=String(getSelection());if(s.length>400){e.preventDefault();e.clipboardData.setData("text/plain",s.slice(0,400)+"… © Cùng Vi – kinusaiga.vn")}});
var st=d.createElement("style");st.textContent="img,svg.il{-webkit-user-drag:none;user-select:none;-webkit-touch-callout:none}.pic,.vipic{position:relative}.pic:after,.vipic:after{content:'';position:absolute;inset:0}";d.head.appendChild(st);
d.querySelectorAll("table.cmp").forEach(function(t){var h=[].map.call(t.querySelectorAll("thead th"),function(x){return x.textContent.trim()});if(h.some(function(x){return x.length>14}))t.classList.add("stk");t.querySelectorAll("tbody tr").forEach(function(r){[].forEach.call(r.children,function(c,i){c.setAttribute("data-label",h[i]||"")})})});
if(document.getElementById("shr")){var q=document.createElement("script");q.src="/share.js";document.body.appendChild(q)}
})();
