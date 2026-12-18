咔嚓印印｜部署說明

【一、上線】
1. 把這個資料夾全部檔案（含 api、lib 資料夾）放進一個 GitHub repository。
2. 到 https://vercel.com 用 GitHub 登入 →「Add New → Project」→ 匯入 → Deploy。
3. 建議綁定自己的網域（Vercel 專案 Settings → Domains），審核申請時比較有公信力。
4. 上線前先把 terms.html、privacy.html、contact.html 裡【】的地方改成你的資料。

【二、送到超商（目前狀態）】
・網站已移除所有非官方的 ibon 上傳程式。
・現在按「取得列印碼」會產生 PDF 並顯示手動上傳步驟（7-11 / 全家都有），使用者拿到列印碼後可貼回網站保存並產生 QR code。
・後端入口：api/print-upload.js；各通路模組：lib/providers/ibon.js、lib/providers/fami.js。

【三、取得官方 API 後要做的事】
1. 依官方文件完成 lib/providers/ibon.js（或 fami.js）裡標示 TODO 的 upload() 與紙張代碼。
2. 在 Vercel 專案 Settings → Environment Variables 設定：
     IBON_API_BASE、IBON_API_KEY（名稱可依官方文件調整）
     IBON_ENABLED = 1   ← 測試通過後才設定
     ALLOWED_ORIGINS = https://你的網域   （只允許自己的網站呼叫）
   全家同理：FAMI_API_BASE、FAMI_API_KEY、FAMI_ENABLED。
3. 重新部署。網站會自動偵測，按鈕變成「上傳到 7-11 ibon 取得列印碼」。
4. 到門市實測各版型尺寸，把結果回報，就能設定成預設校正值。
金鑰只能放在環境變數，絕對不要寫進 index.html 或上傳到 GitHub。

【四、素材庫】
・底圖、外框、貼紙存在使用者裝置的瀏覽器（IndexedDB），不會上傳到伺服器。
・index.html 裡的 LIB_LIMIT 可以設定每種素材的上限（0 = 不限制；之後做免費版上限可改成 5）。
  注意：裝置端的限制可以被繞過，正式收費時要搭配帳號與伺服器端檢查。

【五、安裝到手機主畫面】
・iPhone（Safari）：分享 →「加入主畫面」
・Android（Chrome）：網站右上角「加到主畫面」

【六、更新網站】
修改後請把 sw.js 第二行的 kacha-v9 改成 kacha-v10（依此類推），手機才會抓到新版本。
