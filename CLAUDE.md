# twcalc 台灣試算（公開網站）

純靜態網站，GitHub Pages 從 `main` 的根目錄部署：https://vic-gx.github.io/twcalc/

- 改內容改 `src/*.html` 與 `assets/*`，然後 `python3 tools/build.py` 重新產生各資料夾的 `index.html`、`sitemap.xml`、`robots.txt`。
- 所有費率、分級表與試算函式都在 `assets/tw.js`。改完一定要跑 `node tests/tw.test.mjs`。
- Gumroad 商品連結在 `tools/build.py` 的 `PACK_*` 常數；留空時網站顯示「即將上架」。

付費商品與產生程式不在這裡，**任何付費檔案都不能放進這個公開 repo**。