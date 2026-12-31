// Phần riêng của app iPhone: rung nhẹ, bảng chia sẻ của iOS, giữ dữ liệu của khách. Chạy trước app.js.
import {Share} from '@capacitor/share';
import {Haptics, ImpactStyle} from '@capacitor/haptics';
import {Filesystem, Directory} from '@capacitor/filesystem';
import {Preferences} from '@capacitor/preferences';
import {App} from '@capacitor/app';

const rung = () => Haptics.impact({style: ImpactStyle.Light}).catch(() => {});
const ma64 = b => new Promise((ok, no) => { const f = new FileReader; f.onload = () => ok(f.result.split(',')[1]); f.onerror = no; f.readAsDataURL(b); });
const tenTep = (t, duoi) => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D').replace(/[^\w]+/g, '-').replace(/^-|-$/g, '') + '.' + duoi;
// ảnh webp đổi sang jpg để gửi Zalo, lưu vào Ảnh được
async function sangJpg(b) {
  const a = await createImageBitmap(b), c = document.createElement('canvas'); c.width = a.width; c.height = a.height;
  const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(a, 0, 0);
  return new Promise(ok => c.toBlob(ok, 'image/jpeg', .95));
}
async function guiTep(b, ten, loi) {
  try {
    const {uri} = await Filesystem.writeFile({path: ten, data: await ma64(b), directory: Directory.Cache});
    await Share.share({files: [uri], ...(loi ? {text: loi} : {})});
  } catch (e) { if (!/cancel/i.test(e?.message || '')) console.warn('Chia sẻ:', e); }
}
async function gui(u, ten) {
  const b = await (await fetch(u)).blob();
  return /\.pdf$/.test(u) ? guiTep(b, tenTep(ten, 'pdf')) : guiTep(await sangJpg(b), tenTep(ten, 'jpg'));
}
// các trang web mở trong app
function trang(d, u) {
  const ngoai = () => d.querySelectorAll('a[href^="http"]').forEach(a => { a.target = '_blank'; });
  ngoai();
  if (/^phoi-vai/.test(u)) {
    const tai = d.getElementById('pv-dl'), chia = d.getElementById('pv-share');
    const luu = async e => { e.preventDefault(); e.stopImmediatePropagation(); if (tai.href) guiTep(await (await fetch(tai.href)).blob(), tai.download || 'bang-phoi-vai.png'); };
    tai.textContent = 'Lưu hoặc gửi ảnh'; tai.addEventListener('click', luu, true); chia.style.display = 'none';
    d.addEventListener('click', e => { if (e.target.closest?.('.pv-fab,[data-fab]')) rung(); });
  }
  // YouTube không cho phát trong khung của app, nên mở bằng app YouTube hoặc Safari
  d.addEventListener('click', e => { const k = e.target.closest?.('.khv[data-yt]'); if (k && k.querySelector('button')) { e.preventDefault(); e.stopImmediatePropagation(); window.open('https://www.youtube.com/watch?v=' + k.dataset.yt, '_blank'); } }, true);
}
window.CV_IOS = {rung, gui, trang, guiChu: (text, url) => Share.share({text, url}).catch(() => {})};

// iOS có thể dọn localStorage khi máy đầy, nên giữ thêm một bản trong Preferences
const GIU = /^(cv_thich$|kv_phoi_|anvai_)/;
async function cat() {
  const o = {}; for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (GIU.test(k)) o[k] = localStorage.getItem(k); }
  await Preferences.set({key: 'sao', value: JSON.stringify(o)});
}
async function lay() {
  for (let i = 0; i < localStorage.length; i++) if (GIU.test(localStorage.key(i))) return;
  const {value} = await Preferences.get({key: 'sao'}); if (value) for (const [k, v] of Object.entries(JSON.parse(value))) localStorage.setItem(k, v);
}
App.addListener('appStateChange', s => { if (!s.isActive) cat().catch(() => {}); });
Promise.race([lay().catch(() => {}), new Promise(r => setTimeout(r, 1500))]).then(() => { const s = document.createElement('script'); s.src = 'app.js'; document.body.append(s); });
