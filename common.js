const API = String((window.APP_CONFIG && window.APP_CONFIG.API_URL) || '').trim();

function parseVideo(u) {
  u = (u || '').trim();
  let url;
  try { url = new URL(u); } catch (e) { return null; }
  if (!/^https?:$/.test(url.protocol)) return null;
  const h = url.hostname.replace(/^(www|m|mobile|web)\./, '');
  let m = u.match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?(?:.*&)?v=|shorts\/|embed\/|live\/))([\w-]{11})/);
  if (m) return { type: 'yt', id: m[1], label: 'YouTube' };
  if (/\.(mp4|webm|ogg)(\?.*)?$/i.test(u)) return { type: 'file', src: u, label: '影片檔' };
  if (/(^|\.)facebook\.com$/.test(h) || h === 'fb.watch')
    return { type: 'embed', label: 'Facebook', src: 'https://www.facebook.com/plugins/video.php?href=' + encodeURIComponent(u) + '&show_text=false&autoplay=true&allowfullscreen=true' };
  if (h === 'instagram.com') {
    m = url.pathname.match(/\/(p|reel|reels|tv)\/([\w-]+)/);
    if (m) return { type: 'embed', label: 'Instagram', src: 'https://www.instagram.com/' + (m[1] === 'reels' ? 'reel' : m[1]) + '/' + m[2] + '/embed/' };
  }
  if (h === 'bilibili.com') {
    m = url.pathname.match(/\/video\/(BV\w+|av\d+)/i);
    if (m) {
      const q = /^BV/i.test(m[1]) ? 'bvid=' + m[1] : 'aid=' + m[1].slice(2);
      return { type: 'embed', label: 'Bilibili', src: 'https://player.bilibili.com/player.html?' + q + '&autoplay=1&danmaku=0&high_quality=1' };
    }
  }
  if (/(^|\.)tiktok\.com$/.test(h)) {
    m = url.pathname.match(/\/video\/(\d+)/);
    if (m) return { type: 'embed', label: 'TikTok', src: 'https://www.tiktok.com/embed/v2/' + m[1] };
  }
  return null;
}
async function apiGet(extra) {
  const c = new AbortController(); const t = setTimeout(() => c.abort(), 25000);
  try { const r = await fetch(API + '?t=' + Date.now() + (extra ? '&' + extra : ''), { signal: c.signal }); return await r.json(); }
  finally { clearTimeout(t); }
}
async function apiPost(body) {
  const c = new AbortController(); const t = setTimeout(() => c.abort(), 30000);
  try {
    const r = await fetch(API, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(body), signal: c.signal });
    return await r.json();
  } finally { clearTimeout(t); }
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

// 裝置特徵碼：無痕模式下瀏覽器 ID 會變，但這組特徵通常不變，後端用它防止無痕繞過冷卻
function getFp() {
  if (window.__fp) return window.__fp;
  let cv = '';
  try {
    const k = document.createElement('canvas'); k.width = 220; k.height = 40;
    const x = k.getContext('2d'); x.textBaseline = 'top'; x.font = '16px Arial';
    x.fillStyle = '#f60'; x.fillRect(10, 5, 80, 20); x.fillStyle = '#069'; x.fillText('vid-fp 影片 ☺', 4, 8);
    cv = k.toDataURL();
  } catch (e) {}
  let tz = ''; try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone; } catch (e) {}
  const n = navigator, s = screen;
  const raw = [n.userAgent, n.language, (n.languages || []).join(','), n.platform, n.hardwareConcurrency, n.maxTouchPoints,
    s.width, s.height, s.colorDepth, window.devicePixelRatio, new Date().getTimezoneOffset(), tz, cv].join('|');
  let h1 = 0xdeadbeef, h2 = 0x41c6ce57;   // cyrb53
  for (let i = 0; i < raw.length; i++) { const ch = raw.charCodeAt(i); h1 = Math.imul(h1 ^ ch, 2654435761); h2 = Math.imul(h2 ^ ch, 1597334677); }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  return (window.__fp = 'f' + (4294967296 * (2097151 & h2) + (h1 >>> 0)).toString(36));
}

// 查詢自己的公開 IP（無痕模式下 IP 不會變，後端用它一起判斷冷卻）。失敗就回傳空字串，不影響投稿。
async function getIp() {
  if (window.__ip !== undefined) return window.__ip;
  const tryGet = async (u, parse) => {
    const c = new AbortController(); const t = setTimeout(() => c.abort(), 3500);
    try { const r = await fetch(u, { signal: c.signal, cache: 'no-store' }); return parse(await r.text()); }
    catch (e) { return ''; } finally { clearTimeout(t); }
  };
  let ip = await tryGet('https://api.ipify.org?format=json', t => (JSON.parse(t).ip || ''));
  if (!ip) ip = await tryGet('https://www.cloudflare.com/cdn-cgi/trace', t => ((t.match(/^ip=(.+)$/m) || [])[1] || ''));
  return (window.__ip = String(ip || '').trim());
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
