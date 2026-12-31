// Gom phần app cần từ trang web vào www/ để đóng vào app iPhone. Không tải gì từ mạng khi app chạy.
import fs from 'node:fs'; import path from 'node:path'; import {buildSync} from 'esbuild';
const W = path.resolve('..'), O = path.resolve('www');
fs.rmSync(O, {recursive: true, force: true}); fs.mkdirSync(O, {recursive: true});
const doc = f => fs.readFileSync(path.join(W, f), 'utf8');
const ghi = (f, s) => { const p = path.join(O, f); fs.mkdirSync(path.dirname(p), {recursive: true}); fs.writeFileSync(p, s); };
const chep = f => { f = f.replace(/^\//, ''); const p = path.join(O, f); if (fs.existsSync(p)) return; fs.mkdirSync(path.dirname(p), {recursive: true}); fs.copyFileSync(path.join(W, f), p); };

// phông chữ nằm sẵn trong app
const PHONG = [['noto-serif', [500, 600]], ['noto-serif-display', [500]], ['be-vietnam-pro', [400, 500, 600, 700, 800]]]; let css = '';
for (const [t, w] of PHONG) for (const n of w) for (const bo of ['latin', 'latin-ext', 'vietnamese']) {
  const d = `node_modules/@fontsource/${t}`, f = `${d}/${bo}-${n}.css`; if (!fs.existsSync(f)) continue;
  const full = fs.readFileSync(`${d}/${n}.css`, 'utf8').match(new RegExp(`/\\* [\\w-]*-${bo}-${n}-normal \\*/\\s*@font-face \\{[^}]*\\}`))?.[0] ?? fs.readFileSync(f, 'utf8');
  const ten = full.match(/files\/([\w-]+\.woff2)/)[1]; fs.mkdirSync(path.join(O, 'phong'), {recursive: true}); fs.copyFileSync(`${d}/files/${ten}`, path.join(O, 'phong', ten));
  css += full.replace(/src:[^;]*;/, `src:url(/phong/${ten}) format("woff2");`) + '\n';
}
ghi('phong/phong.css', css);

const BO = /<link[^>]*(fonts\.(googleapis|gstatic)\.com|rel="(manifest|canonical|apple-touch-icon|alternate)")[^>]*>\s*|<script[^>]*src="[^"]*(counter|share)\.js"[^>]*><\/script>\s*|<script type="application\/ld\+json">[\s\S]*?<\/script>\s*/g;
const trang = f => doc(f).replace(BO, '').replace('</head>', '<link rel="stylesheet" href="/phong/phong.css">\n</head>');

ghi('index.html', trang('app.html').replace('<script src="app.js"></script>', '<script src="native.js"></script>'));
for (const f of ['app.css', 'app.js', 'site.css', 'thuvien.css', 'guard.js', 'shell.js', 'vai-data.js', 'chinh-sach/cs.css']) ghi(f, doc(f));
// nhãn còn tạm trên web thì không đưa vào app (Apple không nhận nội dung giữ chỗ)
const cat = (s, a, b = '') => { if (!s.includes(a)) throw Error('không thấy: ' + a); return s.replace(a, b); };
ghi('phoi-vai.html', cat(trang('phoi-vai.html'), 'Tải ảnh về”', 'Lưu hoặc gửi ảnh”'));
ghi('tro-choi/index.html', trang('tro-choi/index.html')); chep('tro-choi/choi.js'); chep('tro-choi/tranh.js');
ghi('hinh-anh-that.html', trang('hinh-anh-that.html'));
ghi('cap-do-kit.html', trang('cap-do-kit.html'));
let k = trang('kinusaiga-la-gi.html'); const v = k.match(/<section class="band" id="video">[\s\S]*?<\/section>/)[0];
ghi('kinusaiga-la-gi.html', cat(k, v, '<div id="vgrid" hidden></div>').replace(/<a href="#video">[^<]*<\/a>/, '').replace(', kèm các video infographic của Cùng Vi', ''));
ghi('chinh-sach/ung-dung.html', trang('chinh-sach/ung-dung.html'));

// mẫu tranh: ba phương án màu và bản vẽ, giữ nguyên chất lượng ảnh
let ds = doc('phoi-vai-data.js'); const M = [...ds.matchAll(/^(\["[a-z]+\d+",.*\]),?$/gm)].map(m => JSON.parse(m[1]));
for (const m of M) {
  const h = doc(m[6].slice(1)), main = h.match(/<main>[\s\S]*?<\/main>/)[0].split('<h2>Mẫu cùng')[0];
  const net = h.match(/<img class="l" src="([^"]+)"/)[1];
  for (const x of h.matchAll(/class="vb[^>]*data-src="([^"]+)"/g)) chep(x[1]);
  chep(net); chep(m[5]); ds = ds.replace(`"${m[4]}"`, `"${net}"`);
  ghi(m[6].slice(1), '<!DOCTYPE html><html lang="vi"><body>' + main + '</body></html>');
}
ghi('phoi-vai-data.js', ds);
for (const f of fs.readdirSync(path.join(W, 'tai-mien-phi'))) chep('tai-mien-phi/' + f);
for (const x of doc('vai-data.js').matchAll(/"src":\s*"([^"]+)"/g)) { chep(x[1]); chep(x[1].replace(/\.webp$/, '-n.webp')); }
// ảnh mà các trang và mã dùng tới
for (const f of ['index.html', 'app.js', 'shell.js', 'app.css', 'site.css', 'thuvien.css', 'phoi-vai.html', 'hinh-anh-that.html', 'cap-do-kit.html', 'kinusaiga-la-gi.html', 'chinh-sach/ung-dung.html'])
  for (const x of fs.readFileSync(path.join(O, f), 'utf8').matchAll(/\/?((?:img|vai)\/[\w./-]+\.(?:webp|png|jpe?g|svg))/g)) if (fs.existsSync(path.join(W, x[1]))) chep(x[1]);
buildSync({entryPoints: ['native.js'], bundle: true, format: 'iife', target: 'safari16', outfile: path.join(O, 'native.js')});

// CV_THU=1: bản để chụp màn hình trên máy ảo, tự đi qua các màn hình chính
if (process.env.CV_THU) fs.appendFileSync(path.join(O, 'native.js'), `
;const T0=Math.round(performance.now());(()=>{const LAN=+(localStorage.lan_thu||0)+1;localStorage.lan_thu=LAN;if(LAN>1){setTimeout(()=>{const d=document.createElement('pre');d.textContent='lần '+LAN+' | native '+T0+' | giữ mẫu thích '+localStorage.cv_thich;d.style.cssText='position:fixed;inset:120px 10px auto;background:#fff;color:#000;font:16px/1.5 monospace;padding:12px;z-index:99999;white-space:pre-wrap';document.body.append(d)},2500);return}
const H=['trang-chu','tro-choi','tro-choi-gs19','mau-hl','tranh-hl01','phoi-hv02','da-luu','xem-cach-lam','xem-hinh-that','cung-vi'];localStorage.setItem('cv_thich','["tet35","hl01","dv01","nb14"]');
localStorage.setItem('kv_phoi_hv02_11','{"1":"C097","2":"C018","3":"C013","4":"C097","5":"C116","6":"C088","7":"N234","8":"C003","9":"C088","10":"C013"}');
const T=['native '+Math.round(performance.now())],B=18000;let i=0;
const doi=(ten,f)=>{const t=performance.now(),k=setInterval(()=>{let r;try{r=f()}catch(e){}if(r||performance.now()-t>15000){clearInterval(k);T.push(ten+' '+Math.round(performance.now()-t)+(r?'':' QUÁ GIỜ'))}},30)};
const khung=()=>{const f=document.querySelector('#khung iframe');return f&&f.contentDocument.readyState=='complete'&&f.contentDocument.body.innerText.length>80};
doi('app.js',()=>document.querySelector('#man img, main img'));addEventListener('error',e=>T.push('LỖI '+e.message));addEventListener('unhandledrejection',e=>T.push('LỖI '+e.reason));
const di=()=>{location.hash=H[i];if(/^(phoi|xem|tro)/.test(H[i]))doi(H[i],khung);
if(H[i]=='phoi-hv02')setTimeout(()=>document.querySelector('#khung iframe').contentDocument.getElementById('pv-cu').click(),7000);
if(++i<H.length)setTimeout(di,B);else setTimeout(()=>{const d=document.createElement('pre');performance.getEntriesByType('paint').forEach(p=>T.push(p.name+' '+Math.round(p.startTime)));d.textContent=T.join(' | ')+' | '+innerWidth+'x'+innerHeight;d.style.cssText='position:fixed;inset:120px 10px auto;background:#fff;color:#000;font:16px/1.5 monospace;padding:12px;z-index:99999;white-space:pre-wrap';document.body.append(d);
setTimeout(()=>{d.remove();location.hash='tranh-hv02';setTimeout(()=>document.getElementById('guianh').click(),5000)},B)},B)};setTimeout(di,1500)})();`);
let n = 0, b = 0; for (const e of fs.readdirSync(O, {recursive: true, withFileTypes: true})) if (e.isFile()) { n++; b += fs.statSync(path.join(e.parentPath, e.name)).size; }
console.log(`www: ${M.length} mẫu, ${n} tệp, ${(b / 1e6).toFixed(0)} MB`);
