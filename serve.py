# serve.py：開發用的小伺服器（照 amp-quest 的同名檔案改寫）。
# 和 `python -m http.server` 一樣，只多做三件事：
#   1. 叫瀏覽器不要快取（Cache-Control: no-store）。
#      為什麼：改完 .js 按重新整理時，瀏覽器可能還在用舊的模組，看起來像「改了沒反應」。
#   2. 強制 .js 用 text/javascript 送出。
#      為什麼：有些 Windows 的登錄檔把 .js 對應到別的類型，瀏覽器就會拒絕載入 ES 模組。
#   3. 提供 /files.json：遊戲用到的所有檔案清單 + 一個「版本」（所有檔案內容算出來的雜湊）。
#      為什麼：安裝好的 App（sw.js）照這份清單把每個檔案都存起來，離線時每一課都打得開；
#      版本一變（新增了單元、改了題目），App 下次打開就知道要重新同步。
#      清單是每次請求時當場算的，永遠和資料夾裡的檔案一致。
# 只聽 127.0.0.1（這台電腦），同一個網路上的其他電腦連不進來。
#
# 用法：python serve.py           然後開 http://localhost:8100
#       python serve.py 8200      換一個連接埠
#       python serve.py --list    只印出檔案清單（測試用），不開伺服器
# 預設用 8100，不和 amp-quest 的 8000 打架，兩個遊戲可以同時開。

import datetime
import hashlib
import http.server
import json
import os
import sys

# 不屬於遊戲本體的資料夾：測試、文件、工具、編輯器設定。App 不需要它們。
SKIP_DIRS = {"tests", "docs", "tools", "node_modules", "__pycache__"}
# 遊戲會用到的檔案類型（.md、.py、.bat 是給人看或開發用的，不放進 App）
APP_EXT = {".html", ".js", ".mjs", ".css", ".json", ".webmanifest",
           ".png", ".svg", ".jpg", ".jpeg", ".ico", ".woff2", ".wav", ".mp3", ".ogg"}
# package.json 只是告訴 Node 怎麼跑測試；sw.js 由瀏覽器自己管理（它不能把自己放進快取）
SKIP_FILES = {"package.json", "sw.js"}


def file_list(root="."):
    """走過整個資料夾，回傳 {version, updated, count, bytes, files}。"""
    files, total, newest = [], 0, 0.0
    h = hashlib.sha1()
    for dirpath, dirnames, filenames in os.walk(root):
        # 排序：每台電腦走訪的順序都一樣，算出來的版本才會一樣
        dirnames[:] = sorted(d for d in dirnames if d not in SKIP_DIRS and not d.startswith("."))
        for name in sorted(filenames):
            path = os.path.join(dirpath, name)
            rel = os.path.relpath(path, root).replace(os.sep, "/")
            if name in SKIP_FILES or name.startswith(".") or os.path.splitext(name)[1].lower() not in APP_EXT:
                continue
            with open(path, "rb") as f:
                data = f.read()
            h.update(rel.encode("utf-8") + b"\0" + data + b"\0")
            files.append(rel)
            total += len(data)
            newest = max(newest, os.path.getmtime(path))
    return {
        "version": h.hexdigest()[:10],
        # 給人看的「版本時間」：最新改過的那個檔案的時間（這台電腦的時區）
        "updated": datetime.datetime.fromtimestamp(newest).isoformat(timespec="minutes") if files else None,
        "count": len(files),
        "bytes": total,
        "files": files,
    }


class NoCacheHandler(http.server.SimpleHTTPRequestHandler):
    extensions_map = {
        **http.server.SimpleHTTPRequestHandler.extensions_map,
        ".js": "text/javascript",
        ".mjs": "text/javascript",
        ".webmanifest": "application/manifest+json",
    }

    def do_GET(self):
        if self.path.split("?", 1)[0] == "/files.json":
            body = json.dumps(file_list(self.directory), ensure_ascii=False).encode("utf-8")
            self.send_response(200)
            self.send_header("Content-Type", "application/json; charset=utf-8")
            self.send_header("Content-Length", str(len(body)))
            self.end_headers()
            self.wfile.write(body)
            return
        super().do_GET()

    def end_headers(self):
        self.send_header("Cache-Control", "no-store")
        super().end_headers()


if __name__ == "__main__":
    if "--list" in sys.argv:
        sys.stdout.reconfigure(encoding="utf-8")
        print(json.dumps(file_list("."), ensure_ascii=False, indent=1))
        sys.exit(0)
    port = int(sys.argv[1]) if len(sys.argv) > 1 else 8100
    print(f"gsat-science: http://localhost:{port}  (Ctrl+C to stop)")
    http.server.ThreadingHTTPServer(("127.0.0.1", port), NoCacheHandler).serve_forever()
