class ProviderError extends Error {
  constructor(status, message, extra = {}) { super(message); this.status = status; this.extra = extra; }
}

// 共用的 HTTP 小工具：逾時、JSON 解析、錯誤訊息
async function requestJson(url, { method = 'POST', headers = {}, body, timeoutMs = 30000 } = {}) {
  const res = await fetch(url, {
    method,
    headers: { 'Content-Type': 'application/json', Accept: 'application/json', ...headers },
    body: body === undefined ? undefined : JSON.stringify(body),
    signal: AbortSignal.timeout(timeoutMs)
  });
  const text = await res.text();
  let json;
  try { json = JSON.parse(text); } catch { throw new ProviderError(502, `通路回傳非 JSON（HTTP ${res.status}）`, { manual: true }); }
  if (!res.ok) throw new ProviderError(502, `通路回傳錯誤（HTTP ${res.status}）`, { manual: true });
  return json;
}

module.exports = { ProviderError, requestJson };
