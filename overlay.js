// OBS 疊加頁面共用：需先載入 config.js、common.js
const Q = new URLSearchParams(location.search);
const $ = id => document.getElementById(id);
if (Q.get('bg') !== null && Q.get('bg') !== '0') document.body.classList.add('bgdark');
{ const sc = parseFloat(Q.get('scale')); if (sc > 0 && sc < 6) document.documentElement.style.fontSize = (16 * sc) + 'px'; }
const fmtN = n => Number(n).toLocaleString('en-US');
const EMO_ONLY = /^(?:\p{Extended_Pictographic}|\p{Emoji_Modifier}|\u200d|\ufe0f|\s){1,12}$/u;
function hueOf(s) { let h = 0; for (const ch of String(s)) h = (h * 31 + ch.codePointAt(0)) % 360; return h; }
function tween(el, from, to, ms) {
  const t0 = performance.now();
  (function step(t) {
    const k = Math.min(1, (t - t0) / ms), e = 1 - Math.pow(1 - k, 3);
    el.textContent = fmtN(Math.round(from + (to - from) * e));
    if (k < 1) requestAnimationFrame(step);
  })(t0);
}
function popDelta(el, d) {
  if (!d) return;
  el.textContent = (d > 0 ? '+' : '') + fmtN(d); el.classList.toggle('neg', d < 0);
  el.classList.remove('show'); void el.offsetWidth; el.classList.add('show');
}
function showStatus(msg) { const s = $('st'); if (!s) return; s.textContent = msg || ''; s.classList.toggle('on', !!msg); }
function yErrText(e, msg) {
  const m = {
    nokey: '尚未設定 YouTube API 金鑰（管理員頁 → YouTube 即時資料）',
    nochannel: '尚未設定頻道（管理員頁 → YouTube 即時資料）',
    nolive: '尚未設定 YouTube 直播網址（管理員頁 → YouTube 即時資料）',
    nochat: '找不到進行中的聊天室（直播還沒開始、已結束，或關閉了聊天室）',
    channel_not_found: '找不到這個頻道，請檢查頻道 @帳號 或 ID',
    video_not_found: '找不到這支直播影片，請檢查直播網址',
    keyInvalid: 'API 金鑰無效', badRequest: 'API 金鑰或參數有誤',
    quotaExceeded: '今天的 YouTube API 配額用完了（太平洋時間午夜重置），可調長更新秒數',
    accessNotConfigured: 'Google Cloud 尚未啟用 YouTube Data API v3',
    forbidden: 'API 金鑰被拒絕：請確認已啟用 YouTube Data API v3，且金鑰沒有限制「網站來源」',
    ipRefererBlocked: '金鑰限制了網站來源，請改為「不限制」或只限制 API',
    liveChatDisabled: '這場直播關閉了聊天室', liveChatEnded: '直播聊天室已結束', liveChatNotFound: '找不到直播聊天室',
    rateLimitExceeded: '請求太頻繁，稍後會自動重試', fetch: '後端連不上 YouTube'
  }[e];
  return '⚠ ' + (m || ('YouTube API 錯誤：' + e)) + (msg && !m ? '（' + msg + '）' : '');
}
function poll(fn, ms) {
  let busy = false;
  const run = async () => { if (busy) return; busy = true; try { await fn(); } catch (e) { showStatus('⚠ 連不上後端（請檢查 config.js 與部署權限）'); } busy = false; };
  run(); return setInterval(run, ms);
}
