# serve.py：開發用的小伺服器（改寫自 amp-quest 的同名檔案）。
# 和 `python -m http.server` 一樣，只多做兩件事：
#   1. 叫瀏覽器不要快取（Cache-Control: no-store）。
#      為什麼：改完 .js 按重新整理時，瀏覽器可能還在用舊的模組，看起來像「改了沒反應」。
#      （離線用的檔案由 sw.js 另外存，不受這個影響。）
#   2. 強制 .js 用 text/javascript 送出。
#      為什麼：有些 Windows 的登錄檔把 .js 對應到別的類型，瀏覽器就會拒絕載入 ES 模組。
# 只聽 127.0.0.1（這台電腦），同一個網路上的其他電腦連不進來。
#
# 用法：python serve.py         然後開 http://localhost:8100
#       python serve.py 8200    換一個連接埠
# 預設用 8100，不和 amp-quest 的 8000 打架，兩個遊戲可以同時開。

import http.server
import sys


class NoCacheHandler(http.server.SimpleHTTPRequestHandler):
    extensions_map = {
        **http.server.SimpleHTTPRequestHandler.extensions_map,
        ".js": "text/javascript",
        ".mjs": "text/javascript",
        ".webmanifest": "application/manifest+json",
    }

    def end_headers(self):
        self.send_header("Cache-Control", "no-store")
        super().end_headers()


if __name__ == "__main__":
    port = int(sys.argv[1]) if len(sys.argv) > 1 else 8100
    print(f"gsat-science: http://localhost:{port}  (Ctrl+C to stop)")
    http.server.ThreadingHTTPServer(("127.0.0.1", port), NoCacheHandler).serve_forever()
