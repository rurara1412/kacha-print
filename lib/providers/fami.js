// 全家 FamiPort 雲端列印
// 目前沒有公開 API，需透過 FamiPort 官網「廠商合作」洽談。
// 談成並取得規格後，比照 ibon.js 實作 upload()，並設定：
//   FAMI_ENABLED = 1、FAMI_API_BASE、FAMI_API_KEY（名稱依對方規格調整）

const { ProviderError } = require('./errors');

const PAPER_MAP = { photo4x6: null, sticker4x6: null, a4: null, any: null }; // TODO

module.exports = {
  id: 'fami',
  name: '全家 FamiPort',

  configured() {
    return process.env.FAMI_ENABLED === '1' && !!process.env.FAMI_API_BASE && !!process.env.FAMI_API_KEY;
  },

  async upload({ buffer, fileName, paper }) {
    void buffer; void fileName; void PAPER_MAP[paper];
    // TODO：依全家提供的規格實作，回傳 { code, deadline }
    throw new ProviderError(501, '全家串接尚未完成', { manual: true });
  }
};
