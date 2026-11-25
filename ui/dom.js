// ui/dom.js：建立 DOM 元素的小工具（地圖、課程、練習共用）。
// 動態文字一律走 textContent（不用 innerHTML），避免把文字當成 HTML 執行；
// 只有課程作者寫好的固定內容（html: 屬性）才用 innerHTML。

export function el(tag, props = {}, ...children) {
  const n = document.createElement(tag);
  for (const [k, v] of Object.entries(props)) {
    if (k === 'class') n.className = v;
    else if (k === 'html') n.innerHTML = v; // 只用在課程作者寫好的固定內容
    else if (k.startsWith('on')) n.addEventListener(k.slice(2), v);
    else if (v !== undefined && v !== null && v !== false) n.setAttribute(k, v === true ? '' : v);
  }
  for (const c of children.flat()) if (c !== null && c !== undefined && c !== false) n.append(c);
  return n;
}

/** ★★☆ 這種字串。 */
export const starText = (n, of = 3) => '★'.repeat(n) + '☆'.repeat(Math.max(0, of - n));

export const LETTERS = ['A', 'B', 'C', 'D', 'E', 'F', 'G'];
