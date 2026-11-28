// ui/review.js：錯題本——每一課最近一次練習沒拿滿分的題目。
// 為什麼只記「最近一次」：重做一次全對，那題就從錯題本消失，錯題本永遠是「現在還不會的」。

import { LESSONS } from '../content/index.js';
import { practiceState, exportCode, importCode, replaceState } from './storage.js';
import { el } from './dom.js';
import { flatten } from './practice.js';

/** 把題目的 HTML 變成純文字（只用在作者寫的固定內容）。 */
function plain(html) {
  const d = document.createElement('div');
  d.innerHTML = html;
  return d.textContent.replace(/\s+/g, ' ').trim();
}

export class ReviewView {
  constructor(root, { state, save, onChange }) {
    this.root = root;
    this.state = state;
    this.save = save;
    this.onChange = onChange;
  }

  leave() {}

  show() {
    const blocks = [];
    let total = 0;
    for (const l of LESSONS.values()) {
      if (!l.practice) continue;
      const ps = practiceState(this.state, l.id);
      if (!ps.wrong?.length) continue;
      const byKey = new Map();
      for (const e of flatten(l.practice)) for (const it of e.group ? e.items.map((x) => ({ ...x, stem: e.group.title })) : [e]) byKey.set(it.key, it);
      const items = ps.wrong.map((k) => byKey.get(k)).filter(Boolean);
      if (!items.length) continue;
      total += items.length;
      blocks.push(el('section', { class: 'card' },
        el('div', { class: 'unit-head' },
          el('h2', {}, `${l.id} ${l.title}`),
          el('a', { class: 'btn small primary', href: `#practice-${l.id}` }, '重做這份練習'),
          el('a', { class: 'btn small', href: `#learn-${l.id}` }, '回去看動畫')),
        el('ul', {}, items.map((it) => el('li', { class: 'review-item' },
          el('b', {}, `第 ${it.no} 題${it.stem ? `（題組：${it.stem}）` : ''}　`),
          el('span', { class: 'q-text' }, plain(it.q).slice(0, 90) + (plain(it.q).length > 90 ? '…' : '')))))));
    }
    this.root.replaceChildren(
      el('div', { class: 'review' },
        el('div', { class: 'map-head' },
          el('h1', {}, '錯題本'),
          el('p', {}, total ? `目前有 ${total} 題還沒拿滿分。重做那份練習、拿到滿分，它就會從這裡消失。` : '目前沒有錯題。做完任何一份學測練習，沒拿滿分的題目會列在這裡。')),
        ...blocks,
        el('a', { class: 'btn', href: '#map' }, '回地圖'),
        this._transfer()));
  }

  /** 進度搬家：手機、平板、電腦各自存進度，用一串「進度碼」互相搬。 */
  _transfer() {
    const msg = el('p', { class: 'small', role: 'status' });
    const ask = el('div', { class: 'ctl-row confirm-row' });
    const box = el('textarea', { class: 'code-box', rows: 3, spellcheck: 'false', 'aria-label': '進度碼', placeholder: '在另一台裝置按「複製進度碼」，貼到這裡' });
    const copy = el('button', { class: 'btn', onclick: async () => {
      const code = exportCode(this.state);
      box.value = code;
      try { await navigator.clipboard.writeText(code); msg.textContent = '已複製。到另一台裝置打開錯題本，貼上後按「讀入」。'; }
      catch { box.select(); msg.textContent = '已放進框框裡，請自己全選複製。'; }
    } }, '複製進度碼');
    const load = el('button', { class: 'btn primary', onclick: () => {
      const next = importCode(box.value);
      if (!next) { msg.textContent = '看不懂這串進度碼，請確認有完整複製（開頭是 GSAT1:）。'; return; }
      // 不用 confirm()：放在 Claude 的 artifact 裡時瀏覽器對話框不會出現。改成頁面上的確認列。
      ask.replaceChildren(
        el('span', {}, '讀入後，這台裝置目前的進度會被取代。'),
        el('button', { class: 'btn primary small', onclick: () => {
          replaceState(this.state, next);
          this.save();
          this.onChange?.();
          this.show();
          this.root.querySelector('[role="status"]').textContent = '讀入完成！';
        } }, '確定讀入'),
        el('button', { class: 'btn ghost small', onclick: () => ask.replaceChildren() }, '取消'));
    } }, '讀入');
    return el('section', { class: 'card transfer' },
      el('h2', {}, '換裝置接著玩'),
      el('p', { class: 'small muted' }, '進度只存在這台裝置的瀏覽器裡。要換到手機、平板或另一台電腦：在這裡複製進度碼，到另一台打開同一個網址的錯題本，貼上讀入。'),
      el('div', { class: 'ctl-row' }, copy, load),
      ask,
      box, msg);
  }
}
