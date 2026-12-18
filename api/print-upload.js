// 咔嚓印印：送到超商取得列印碼（Vercel Serverless Function）
//
// GET  /api/print-upload        → 回傳各通路是否已設定好自動上傳
// POST /api/print-upload        → { provider, paper, fileName, data(base64) } → { code, deadline, provider }
//
// 每個通路是 lib/providers/ 底下的一個模組。取得官方 API 規格與金鑰後，
// 只需要完成該模組的 upload()，並在 Vercel 設定環境變數，前端不用改。
// 通路尚未設定時回傳 501 + manual:true，前端會自動改成手動上傳引導。

const PROVIDERS = {
  ibon: require('../lib/providers/ibon'),
  fami: require('../lib/providers/fami')
};
const { ProviderError } = require('../lib/providers/errors');

const MAX_BYTES = 4 * 1024 * 1024;
const PAPERS = new Set(['photo4x6', 'sticker4x6', 'a4', 'any']);
const EXT = new Set(['pdf', 'jpg', 'jpeg', 'png']);

// 簡易頻率限制：每個 IP 10 分鐘內最多 10 次。
// 注意：serverless 各執行個體的記憶體不共用，這只能擋掉單純的連續濫用；
// 正式上線建議改用 Vercel KV / Upstash 等共用儲存做限制。
const WINDOW_MS = 10 * 60 * 1000, LIMIT = 10;
const hits = new Map();
function rateLimited(ip) {
  const now = Date.now();
  const list = (hits.get(ip) || []).filter(t => now - t < WINDOW_MS);
  list.push(now); hits.set(ip, list);
  if (hits.size > 5000) hits.clear();
  return list.length > LIMIT;
}

function clientIp(req) {
  return String(req.headers['x-forwarded-for'] || '').split(',')[0].trim() || req.socket?.remoteAddress || 'unknown';
}

function originAllowed(req) {
  const allow = process.env.ALLOWED_ORIGINS; // 例如 https://kacha.example.com,https://www.kacha.example.com
  if (!allow) return true;
  const origin = req.headers.origin || '';
  return allow.split(',').map(s => s.trim()).includes(origin);
}

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');

  if (req.method === 'GET') {
    const providers = {};
    for (const [id, p] of Object.entries(PROVIDERS)) providers[id] = { name: p.name, configured: p.configured() };
    return res.status(200).json({ providers });
  }
  if (req.method !== 'POST') { res.setHeader('Allow', 'GET, POST'); return res.status(405).json({ error: '只接受 GET 或 POST' }); }
  if (!originAllowed(req)) return res.status(403).json({ error: '來源不允許' });
  if (rateLimited(clientIp(req))) return res.status(429).json({ error: '上傳太頻繁，請稍後再試' });

  try {
    let body = req.body;
    if (typeof body === 'string') body = JSON.parse(body);
    const { provider, paper = 'any', fileName = 'kacha.pdf', data } = body || {};

    const p = PROVIDERS[provider];
    if (!p) throw new ProviderError(400, '不支援的通路');
    if (!p.configured()) throw new ProviderError(501, `${p.name} 自動上傳尚未開通`, { manual: true });

    if (!data || typeof data !== 'string') throw new ProviderError(400, '缺少檔案內容');
    const safeName = String(fileName).replace(/[^\w.\-]/g, '_').slice(0, 80);
    const ext = safeName.split('.').pop().toLowerCase();
    if (!EXT.has(ext)) throw new ProviderError(400, '只接受 PDF / JPG / PNG');
    const buffer = Buffer.from(data, 'base64');
    if (!buffer.length) throw new ProviderError(400, '檔案是空的');
    if (buffer.length > MAX_BYTES) throw new ProviderError(400, '檔案超過 4MB');

    const result = await p.upload({ buffer, fileName: safeName, paper: PAPERS.has(paper) ? paper : 'any' });
    // 只記錄結果，不記錄檔案內容
    console.log(JSON.stringify({ at: new Date().toISOString(), provider, ok: true, code: result.code }));
    return res.status(200).json({ provider, code: result.code, deadline: result.deadline || '' });
  } catch (err) {
    const status = err instanceof ProviderError ? err.status : 502;
    const extra = err instanceof ProviderError ? err.extra : { manual: true };
    if (!(err instanceof ProviderError)) console.error('print-upload error:', err);
    return res.status(status).json({ error: String(err.message || err), ...extra });
  }
};
