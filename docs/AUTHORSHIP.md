# 誰寫了什麼（AI vs 你）

這是你的複習工具。這份文件誠實記錄每個檔案是誰寫的，方便你知道哪些東西「要自己再檢查一次」。
規則：之後你自己改了或新寫了什麼，就在表格裡加一行。

## AI（Claude）寫的（2026-11-22 ～ 11-25）

| 檔案 | 內容 | 備註 |
|---|---|---|
| `docs/SCOPE.md` | 學測自然的範圍、題型、計分（查證大考中心原文）、四科單元地圖 | 116 考試日期只查到新聞轉述，待你用 116 簡章核對 |
| `index.html`、`ui/style.css` | 版面與亮／暗色主題 | 版面沿用 amp-quest |
| `ui/app.js`、`ui/map.js`、`ui/lesson.js`、`ui/practice.js`、`ui/review.js` | 學習地圖、上課、3 題測驗跳過、學測練習卷、錯題本 | `lesson.js` 改寫自 amp-quest 的 `ui/learn.js` |
| `ui/scoring.js` | 學測計分規則（單選、多選 (n−2k)/n、數值、自評） | 依 114 學測自然試題本的「選擇題計分方式」 |
| `ui/storage.js`、`ui/format.js`、`ui/dom.js` | 存檔、數字解析、DOM 小工具 | |
| `ui/install.js`、`sw.js`、`manifest.webmanifest`、`serve.py`、`play.bat` | 離線安裝（PWA）與本機伺服器 | 改寫自 amp-quest |
| `ui/widgets/*.js` | 所有動畫（彈簧波、都卜勒、惠更斯、折射波場、水波槽干涉、雙狹縫、單狹縫、門口繞射、電磁波、電磁波譜） | 畫面上的波都由 `sim/waves.js` 的公式即時算出 |
| `sim/waves.js` | 波動與光的物理計算 | 測試會檢查 |
| `content/index.js`、`content/kit.js` | 地圖資料（四科單元與考點）、寫課程用的工具 | |
| `content/physics/p3-1.js` ～ `p3-6.js` | P3 波動、光及聲音 6 課：說明、考點、陷阱、小測驗、學測練習 | 練習題是原創題，沒有照抄歷屆試題 |
| `tests/*.js` | 計分、物理、內容格式、答案重算 | `node tests/run.js` |
| `content/labroom/data.js`、`ui/labroom.js` | 實驗室的化學反應台：39 種藥品、三個燒杯、手寫反應＋依溶解度規則自動產生的沉澱（共 69 條規則、62 張圖鑑卡）、檢驗工具、焰色、21 個任務、神秘溶液挑戰 | 方程式的原子守恆、神秘溶液「分得出來」由 `tests/labroom.test.js` 檢查 |
| `ui/sfx.js`、`ui/labicons.js` | 實驗室的音效（Web Audio 合成）與插圖（內嵌 SVG） | |
| `content/labroom/stations.js`、`ui/stations.js`、`sim/labsim.js` | 物理、生物、地科 10 個實驗台（頻閃測 g、折射率、電磁感應、顯微鏡、過氧化氫酶、葉盤、地震定位、乾濕球、寶特瓶造雲、放射性定年） | 公式與來源見 `docs/SCOPE.md` 4.5 節；標「示意」的曲線不是實測值 |
| `tools/make_icons.py`、`icons/*` | App 圖示 | |

## 你寫的

| 檔案 | 內容 | 日期 |
|---|---|---|
| （還沒有） | | |

## 建議你親手做的小任務（考前有空再做，不做也沒關係）

1. **抓錯**：挑一課的學測練習，自己先算一遍再看解析。覺得哪題的敘述、答案或解析有問題，把題號寫下來——你是最後一道把關。
2. **出一題**：在 `content/physics/p3-1.js` 的 `practice.items` 裡照格式加一題你自己出的單選題，跑 `node tests/run.js`，看格式檢查有沒有過。
3. **改一個動畫參數**：在 `content/physics/p3-2.js` 把救護車的警笛頻率 `F0` 從 700 改成你喜歡的音，重新整理後聽聽看。
