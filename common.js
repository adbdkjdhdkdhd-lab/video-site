const API = String((window.APP_CONFIG && window.APP_CONFIG.API_URL) || '').trim();

function parseVideo(u) {
  u = (u || '').trim();
  try { new URL(u); } catch (e) { return null; }
  const m = u.match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?(?:.*&)?v=|shorts\/|embed\/|live\/))([\w-]{11})/);
  if (m) return { type: 'yt', id: m[1] };
  if (/\.(mp4|webm|ogg)(\?.*)?$/i.test(u)) return { type: 'file', src: u };
  return null;
}
async function apiGet() {
  const r = await fetch(API + '?t=' + Date.now());
  return r.json();
}
async function apiPost(body) {
  const r = await fetch(API, {
    method: 'POST',
    headers: { 'Content-Type': 'text/plain;charset=utf-8' },
    body: JSON.stringify(body)
  });
  return r.json();
}
function esc(s) {
  return String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}
async function fetchTitle(url) {
  try {
    const c = new AbortController(); setTimeout(() => c.abort(), 3000);
    const r = await fetch('https://noembed.com/embed?url=' + encodeURIComponent(url), { signal: c.signal });
    const j = await r.json();
    return (j.title || '').slice(0, 60);
  } catch (e) { return ''; }
}

function mmss(ms) {
  const s = Math.max(0, Math.ceil(ms / 1000));
  return String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0');
}
function thumbUrl(url) {
  const p = parseVideo(url);
  return p && p.type === 'yt' ? 'https://i.ytimg.com/vi/' + p.id + '/mqdefault.jpg' : '';
}
function toast(msg) {
  let t = document.getElementById('toast');
  if (!t) { t = document.createElement('div'); t.id = 'toast'; document.body.appendChild(t); }
  t.textContent = msg; t.classList.add('show');
  clearTimeout(t._h); t._h = setTimeout(() => t.classList.remove('show'), 2600);
}

function getClientId() {
  try {
    let id = localStorage.getItem('vid');
    if (!id) {
      id = 'v' + Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);
      localStorage.setItem('vid', id);
    }
    return id;
  } catch (e) { return 'v' + Math.random().toString(36).slice(2, 12); }
}

async function embeddable(url) {
  const p = parseVideo(url);
  if (!p || p.type !== 'yt') return true;
  try {
    const c = new AbortController(); setTimeout(() => c.abort(), 4000);
    const r = await fetch('https://noembed.com/embed?url=' + encodeURIComponent('https://www.youtube.com/watch?v=' + p.id), { signal: c.signal });
    const j = await r.json();
    if (j.error && /40[13]|not allowed|embed|private|unavailable/i.test(String(j.error))) return false;
    return true;
  } catch (e) { return true; }
}

// 若是直接用本機檔案(file://)開啟，YouTube 會報錯 153，先提醒
document.addEventListener('DOMContentLoaded', () => {
  if (location.protocol !== 'file:') return;
  const d = document.createElement('div');
  d.style.cssText = 'position:fixed;left:0;right:0;top:0;z-index:99999;background:#ff5c7a;color:#fff;padding:10px 14px;font:600 14px system-ui,sans-serif;text-align:center';
  d.textContent = '⚠ 你正在用本機檔案開啟，YouTube 會顯示錯誤 153。請改用 GitHub Pages 的 https 網址開啟。';
  document.body.appendChild(d);
});

// LINE / FB / IG 等內建瀏覽器常不送來源資訊，YouTube 會出錯誤 153
document.addEventListener('DOMContentLoaded', () => {
  if (!/Line\/|FBAN|FBAV|Instagram|MicroMessenger/i.test(navigator.userAgent)) return;
  const d = document.createElement('div');
  d.style.cssText = 'position:fixed;left:0;right:0;bottom:0;z-index:99999;background:#ffb020;color:#311;padding:10px 14px;font:600 14px system-ui,sans-serif;text-align:center';
  d.textContent = '⚠ 偵測到內建瀏覽器，影片可能無法播放（錯誤 153）。請點右上角選單「用瀏覽器開啟」。';
  document.body.appendChild(d);
});
