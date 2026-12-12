const API = window.APP_CONFIG.API_URL;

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
