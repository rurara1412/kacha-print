// 7-ELEVEN ibon 文件上傳 Open API（官方）
// 申請：print.ibon.com.tw 首頁「公司申請」→ 簽名蓋章上傳 → 審核通過後取得 API 文件與金鑰。
//
// 需要的 Vercel 環境變數（名稱可依官方文件調整）：
//   IBON_ENABLED   = 1           ← 完成下方 upload() 並測試通過後才打開
//   IBON_API_BASE  = 官方提供的 API 網址（測試環境 / 正式環境）
//   IBON_API_KEY   = 官方提供的金鑰或憑證
//
// ⚠️ 下面刻意沒有寫任何 ibon 端點或欄位名稱：官方規格要審核通過才會提供，
//    請依官方文件填入，不要用猜的或用非官方的網頁流程。

const { ProviderError /*, requestJson */ } = require('./errors');

// 前端的紙張選項 → ibon 官方參數（依官方文件填入）
const PAPER_MAP = {
  photo4x6: null,    // TODO: 4×6 相片紙代碼
  sticker4x6: null,  // TODO: 4×6 貼紙代碼
  a4: null,          // TODO: A4 彩色一般紙代碼
  any: null          // TODO: 不指定 / 到機台選擇
};

module.exports = {
  id: 'ibon',
  name: '7-11 ibon',

  configured() {
    return process.env.IBON_ENABLED === '1' && !!process.env.IBON_API_BASE && !!process.env.IBON_API_KEY;
  },

  /**
   * @param {{buffer: Buffer, fileName: string, paper: string}} input
   * @returns {Promise<{code: string, deadline?: string}>}
   */
  async upload({ buffer, fileName, paper }) {
    const base = process.env.IBON_API_BASE;
    const key = process.env.IBON_API_KEY;
    const paperCode = PAPER_MAP[paper];
    void base; void key; void paperCode; void buffer; void fileName;

    // TODO：依官方文件實作，大致會是：
    //   1. 用 key 取得授權（或直接帶在 header）
    //   2. 上傳檔案（可能需要分塊）＋列印參數（紙張、彩色、期限、密碼…）
    //   3. 取得列印碼與列印期限
    //   const r = await requestJson(`${base}/...`, { headers: { ... }, body: { ... } });
    //   return { code: r.xxx, deadline: r.yyy };

    throw new ProviderError(501, 'ibon 官方串接尚未完成', { manual: true });
  }
};
