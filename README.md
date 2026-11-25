# 學測自然 動手複習

116 學測自然考科的互動複習遊戲：每個觀念先用「算出來的」動畫看懂，再用學測格式（單選、多選部分給分、題組）練習。

## 線上玩（手機、平板、電腦都可以）
**https://benjaminwz.github.io/gameclicker/**

- 第一次打開後就能離線玩。
- 裝成 App：Android／電腦的 Chrome、Edge 按上方「安裝成 App」；iPhone／iPad 用 Safari →「分享」→「加入主畫面」。
- 換裝置：進度存在各裝置的瀏覽器裡。到「錯題本」最下面複製進度碼，在另一台貼上讀入。

## 在自己電腦上跑
- Windows：雙擊 `play.bat`，會打開 http://localhost:8100
- 其他系統：`python3 serve.py 8100`

## 測試與發布
- `node tests/run.js`：重算每一題數字題的答案，檢查計分規則、課程格式、進度碼。
- 推到 `main` 後，GitHub Actions 會先跑測試，全過才發布到 GitHub Pages（`.github/workflows/pages.yml`）。

## 進度
- 物理 P3 波動、光及聲音：P3-1～P3-6 完成
- 其他單元（物理 P1/P2/P4–P6、化學、生物、地科、探究與實作）：製作中

範圍與考試規格見 `docs/SCOPE.md`；誰做了什麼見 `docs/AUTHORSHIP.md`。
